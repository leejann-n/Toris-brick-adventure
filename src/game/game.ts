import { INITIAL_LIFE, MAX_BALLS, SPLIT_ANGLE_DEG } from '../config'
import { createBall, launchBall, setBallSpeed, splitBall, updateBall, type Ball } from './ball'
import { countBreakable, generateStage, type Block } from './blocks'
import { stageDifficulty } from './difficulty'
import { applyItemEffect, blockScore, createEffects, paddleWidth, resetSpeedEffect, speedMultiplier, tickEffects, type Effects } from './effects'
import { maybeDropItem, updateItems, type Item } from './items'
import { consumeLaunch, type InputState } from './input'
import { clampPaddleX, createPaddle, updatePaddle, type Paddle } from './paddle'
import { addHits, createScore, type Score } from './score'

export type GameStatus = 'playing' | 'gameOver'

/** 나중 task(아이템 등)가 연결할 수 있는 훅 */
/** 효과음 등이 구독하는 게임 이벤트 */
export type GameEvent = 'launch' | 'wall' | 'paddle' | 'blockBreak' | 'blockHard' | 'itemPickup' | 'lifeLost' | 'stageClear' | 'gameOver'

export interface GameHooks {
  /** 게임 안에서 일어난 일을 알린다 */
  onEvent?: (event: GameEvent) => void
  /** LIFE를 잃고 새 공을 놓을 때 호출. 공 속도 효과 등을 초기화하는 용도 (Task 9에서 연결) */
  onLifeLost?: (game: Game) => void
  /** 스테이지가 시작될 때 호출 (새 게임 포함) */
  onStageStart?: (game: Game) => void
  /** 막대가 아이템을 습득했을 때 호출 (실제 효과는 Task 9에서 연결) */
  onItemCollected?: (game: Game, item: Item) => void
}

export interface Game {
  stage: number
  life: number
  score: Score
  paddle: Paddle
  /** 필드 위의 모든 공. 공이 여러 개일 수 있다. */
  balls: Ball[]
  blocks: Block[]
  /** 낙하 중인 아이템. LIFE 상실·스테이지 전환에도 유지된다. */
  items: Item[]
  /** 아이템 효과 상태 */
  effects: Effects
  status: GameStatus
  rng: () => number
  hooks: GameHooks
}

export interface GameOptions {
  rng?: () => number
  hooks?: GameHooks
}

/** 현재 스테이지의 블록을 만들고 막대 위에 공을 대기시킨다. */
/** 현재 효과를 반영한 공 속력 */
function currentBallSpeed(game: Game): number {
  return stageDifficulty(game.stage).ballSpeed * speedMultiplier(game.effects)
}

/** 막대 길이를 효과 상태에 맞추고, 벽 밖으로 나가지 않게 위치를 보정한다. */
function syncPaddleWidth(game: Game): void {
  game.paddle.width = paddleWidth(game.effects)
  game.paddle.x = clampPaddleX(game.paddle.x, game.paddle.width)
  game.paddle.prevX = clampPaddleX(game.paddle.prevX, game.paddle.width)
}

/** 아이템 습득 효과 적용 */
function collectItem(game: Game, item: Item): void {
  if (item.type === 'multiBall') {
    // 이동 중인 공마다 방향이 다른 공 2개를 추가한다. 최대 MAX_BALLS개까지.
    for (const b of [...game.balls]) {
      if (b.state !== 'moving') continue
      for (const angle of [SPLIT_ANGLE_DEG, -SPLIT_ANGLE_DEG]) {
        if (game.balls.length >= MAX_BALLS) break
        game.balls.push(splitBall(b, angle))
      }
    }
  } else {
    applyItemEffect(game.effects, item.type)
    if (item.type === 'speedUp' || item.type === 'speedDown') {
      const speed = currentBallSpeed(game)
      for (const b of game.balls) setBallSpeed(b, speed)
    }
    syncPaddleWidth(game)
  }
  game.hooks.onEvent?.('itemPickup')
  game.hooks.onItemCollected?.(game, item)
}

function startStage(game: Game): void {
  resetSpeedEffect(game.effects)
  const d = stageDifficulty(game.stage)
  game.blocks = generateStage({ metalRatio: d.metalRatio, reinforcedRatio: d.reinforcedRatio }, game.rng)
  game.balls = [createBall(game.paddle, d.ballSpeed)]
  game.hooks.onStageStart?.(game)
}

export function createGame(options: GameOptions = {}): Game {
  const game: Game = {
    stage: 1,
    life: INITIAL_LIFE,
    score: createScore(),
    paddle: createPaddle(),
    balls: [],
    blocks: [],
    items: [],
    effects: createEffects(),
    status: 'playing',
    rng: options.rng ?? Math.random,
    hooks: options.hooks ?? {},
  }
  startStage(game)
  return game
}

/** 새 게임 시작: 점수 0, LIFE 3, 스테이지 1로 초기화한다. (restart와 title 시작에서 재사용) */
export function newGame(game: Game): void {
  game.stage = 1
  game.life = INITIAL_LIFE
  game.score = createScore()
  game.paddle = createPaddle()
  game.status = 'playing'
  game.items = []
  game.effects = createEffects()
  syncPaddleWidth(game)
  startStage(game)
}

/** 다음 스테이지 시작: 남은 공을 치우고 새 블록과 대기 중인 공을 만든다. 점수와 LIFE는 유지한다. */
export function nextStage(game: Game): void {
  game.stage += 1
  startStage(game)
}

/** 모든 공이 바닥으로 나갔을 때: LIFE 1 감소. 0이면 게임 오버, 아니면 막대 위에 새 공을 놓는다. */
export function loseLife(game: Game): void {
  game.life -= 1
  if (game.life <= 0) {
    game.life = 0
    game.status = 'gameOver'
    game.balls = []
    return
  }
  resetSpeedEffect(game.effects)
  game.balls = [createBall(game.paddle, currentBallSpeed(game))]
  game.hooks.onLifeLost?.(game)
}

/** 한 번의 고정 간격 갱신. */
export function updateGame(game: Game, input: InputState, dtSec: number): void {
  if (game.status !== 'playing') return

  updatePaddle(game.paddle, input, dtSec)

  if (consumeLaunch(input)) {
    const waiting = game.balls.some((b) => b.state === 'ready')
    for (const b of game.balls) launchBall(b, game.rng)
    if (waiting) game.hooks.onEvent?.('launch')
  }

  for (const b of game.balls) {
    const hits = updateBall(b, game.paddle, dtSec, game.blocks, (kind) => game.hooks.onEvent?.(kind))
    if (hits.length > 0) addHits(game.score, hits, blockScore(game.effects))
    for (const h of hits) {
      game.hooks.onEvent?.(h.destroyed ? 'blockBreak' : 'blockHard')
      if (!h.destroyed) continue
      const item = maybeDropItem(h.block, game.rng)
      if (item) game.items.push(item)
    }
  }

  const { remaining, collected } = updateItems(game.items, game.paddle, dtSec)
  game.items = remaining
  for (const it of collected) collectItem(game, it)

  // 효과 타이머는 게임 시간(update)으로만 줄어든다. pause 중에는 update가 호출되지 않는다.
  tickEffects(game.effects, dtSec)
  syncPaddleWidth(game)
  game.blocks = game.blocks.filter((b) => b.alive)
  game.balls = game.balls.filter((b) => b.state !== 'lost')

  // 메탈을 제외한 모든 블록이 깨지면 다음 스테이지 (같은 프레임에 공이 떨어졌어도 클리어가 우선)
  if (countBreakable(game.blocks) === 0) {
    game.hooks.onEvent?.('stageClear')
    nextStage(game)
    return
  }

  // 공이 여러 개일 때는 모든 공이 나가야 LIFE가 줄어든다.
  if (game.balls.length === 0) {
    loseLife(game)
    game.hooks.onEvent?.((game.status as GameStatus) === 'gameOver' ? 'gameOver' : 'lifeLost')
  }
}
