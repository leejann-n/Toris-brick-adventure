import { describe, expect, it } from 'vitest'
import { BLOCK_SCORE, BLOCK_HEIGHT, BLOCK_WIDTH, GRID_COLS, GRID_ROWS, MAX_BALLS, PADDLE_Y, UPDATE_STEP_SEC } from '../config'
import { createBall, launchBall, paddleBounce, type Ball } from './ball'
import { REINFORCED_HP, type Block } from './blocks'
import { createGame, updateGame, type Game } from './game'
import { createInputState, keyDown, mouseMove, type InputState } from './input'
import type { Item } from './items'
import { updatePaddle } from './paddle'

/** PRD 7장 수용 기준을 게임 로직 수준에서 확인한다. (pause·화면 전환은 pause/screens 테스트에서 확인) */

const DT = UPDATE_STEP_SEC
const block = (kind: Block['kind'], x = 600, y = 300): Block => ({
  col: 0, row: 0, x, y, width: BLOCK_WIDTH, height: BLOCK_HEIGHT, kind, hp: kind === 'reinforced' ? REINFORCED_HP : 1, color: '#fff', alive: true,
})
const farBlock = (): Block => block('normal', 0, 100)
const step = (g: Game, input: InputState = createInputState(), n = 1) => { for (let i = 0; i < n; i++) updateGame(g, input, DT) }
/** 블록 아래에서 위로 올라가는 공을 만든다 (다음 update에서 블록과 닿는다) */
const ballBelow = (g: Game, b: Block): Ball => {
  const ball = createBall(g.paddle, g.balls[0].speed)
  ball.state = 'moving'
  ball.x = ball.prevX = b.x + b.width / 2
  ball.y = ball.prevY = b.y + b.height + ball.radius - 2
  ball.vx = 0
  ball.vy = -ball.speed
  return ball
}
const item = (type: Item['type'], g: Game): Item => ({ type, x: g.paddle.x, y: PADDLE_Y - 5, prevY: PADDLE_Y - 5, vy: 30, radius: 16 })
const movingBalls = (g: Game, n: number) => {
  g.balls = []
  for (let i = 0; i < n; i++) {
    const b = createBall(g.paddle, 400)
    launchBall(b, () => 0.9)
    b.x = b.prevX = 200 + i * 150
    b.y = b.prevY = 400
    g.balls.push(b)
  }
}

describe('PRD 7장 수용 기준', () => {
  it('space를 누르면 공이 왼쪽 또는 오른쪽으로 발사된다', () => {
    for (const r of [0.1, 0.9]) {
      const g = createGame({ rng: () => r })
      const input = createInputState()
      keyDown(input, ' ')
      step(g, input)
      expect(g.balls[0].state).toBe('moving')
      expect(r < 0.5 ? g.balls[0].vx < 0 : g.balls[0].vx > 0).toBe(true)
    }
  })

  it('막대 가장자리에 맞으면 가운데보다 비스듬하게 튕긴다', () => {
    const g = createGame()
    const angleFromVertical = (dx: number) => {
      const b = createBall(g.paddle, 520)
      b.state = 'moving'
      b.x = g.paddle.x + dx
      paddleBounce(b, g.paddle)
      return Math.abs(Math.atan2(b.vx, -b.vy))
    }
    expect(angleFromVertical(g.paddle.width / 2 - 2)).toBeGreaterThan(angleFromVertical(0) + 0.5)
  })

  it('강화 블록: 1번째 타격은 남고 점수 변화 없음, 2번째에 깨지고 100점', () => {
    const g = createGame()
    const b = block('reinforced')
    g.blocks = [b, farBlock()]
    g.balls = [ballBelow(g, b)]
    step(g)
    expect(b.alive).toBe(true)
    expect(g.score.value).toBe(0)
    g.balls = [ballBelow(g, b)]
    step(g)
    expect(b.alive).toBe(false)
    expect(g.score.value).toBe(BLOCK_SCORE)
  })

  it('메탈 블록은 맞아도 깨지지 않는다', () => {
    const g = createGame()
    const m = block('metal')
    g.blocks = [m, farBlock()]
    for (let i = 0; i < 3; i++) {
      g.balls = [ballBelow(g, m)]
      step(g)
    }
    expect(g.blocks.includes(m)).toBe(true)
    expect(g.score.value).toBe(0)
  })

  it('공이 3개일 때 공 분산을 먹으면 6개가 되고 이후 늘지 않는다', () => {
    const g = createGame()
    movingBalls(g, 3)
    g.items.push(item('multiBall', g))
    step(g)
    expect(g.balls).toHaveLength(MAX_BALLS)
    g.items.push(item('multiBall', g))
    step(g)
    expect(g.balls).toHaveLength(MAX_BALLS)
  })

  it('공 속도 2배 상태에서 공 속도 -를 먹으면 기본 속도로 돌아간다', () => {
    const g = createGame()
    const base = g.balls[0].speed
    movingBalls(g, 1)
    g.balls[0].speed = base
    g.items.push(item('speedUp', g)); step(g)
    expect(g.balls[0].speed).toBeCloseTo(base * 2, 3)
    g.items.push(item('speedDown', g)); step(g)
    expect(g.balls[0].speed).toBeCloseTo(base, 3)
  })

  it('막대 길이 + 재습득 시 남은 시간이 10초로 갱신된다', () => {
    const g = createGame()
    movingBalls(g, 1)
    g.items.push(item('paddleLong', g)); step(g)
    step(g, createInputState(), 120 * 4)
    expect(g.effects.paddleSec).toBeLessThan(6.1)
    g.items.push(item('paddleLong', g)); step(g)
    expect(g.effects.paddleSec).toBeGreaterThan(9.9)
  })

  it('점수 + 효과 중 일반 블록이 깨지면 200점', () => {
    const g = createGame()
    const b = block('normal')
    g.blocks = [b, farBlock()]
    g.effects.scoreSec = 5
    g.balls = [ballBelow(g, b)]
    step(g)
    expect(g.score.value).toBe(BLOCK_SCORE * 2)
  })

  it('공이 여러 개일 때 하나만 떨어져도 LIFE는 줄지 않는다', () => {
    const g = createGame()
    movingBalls(g, 3)
    g.balls[0].y = g.balls[0].prevY = 900
    step(g)
    expect(g.balls).toHaveLength(2)
    expect(g.life).toBe(3)
  })

  it('LIFE 1에서 마지막 공이 떨어지면 GAME OVER, 점수는 유지', () => {
    const g = createGame()
    g.life = 1
    g.score.value = 700
    movingBalls(g, 1)
    g.balls[0].y = g.balls[0].prevY = 900
    step(g)
    expect(g.status).toBe('gameOver')
    expect(g.score.value).toBe(700)
  })

  it('메탈만 남고 마지막 일반·강화 블록이 깨지면 다음 스테이지', () => {
    const g = createGame()
    const last = block('normal')
    g.blocks = [block('metal', 100, 300), last]
    g.balls = [ballBelow(g, last)]
    step(g)
    expect(g.stage).toBe(2)
    expect(g.blocks.length).toBeGreaterThanOrEqual(39)
  })

  it('마우스를 움직인 뒤 방향키를 누르면 키보드가 막대를 제어한다', () => {
    const g = createGame()
    const input = createInputState()
    mouseMove(input, 300)
    updatePaddle(g.paddle, input, DT)
    expect(g.paddle.x).toBe(300)
    keyDown(input, 'ArrowRight')
    const before = g.paddle.x
    updatePaddle(g.paddle, input, DT)
    expect(g.paddle.x).toBeGreaterThan(before)
    expect(g.paddle.x).toBeLessThan(before + 20) // 마우스 위치로 되돌아가지 않는다
  })
})

describe('통합 플레이 시뮬레이션', () => {
  /** 공을 따라다니는 봇으로 플레이한다. */
  function play(g: Game, input: InputState, seconds: number, track: boolean) {
    keyDown(input, ' ')
    for (let i = 0; i < seconds * 120 && g.status === 'playing'; i++) {
      if (track) {
        const lowest = g.balls.reduce<Ball | null>((m, b) => (!m || b.y > m.y ? b : m), null)
        // 공 바로 밑에만 서면 공이 같은 세로줄만 오르내리므로, 맞는 위치를 조금씩 바꾼다.
        if (lowest) mouseMove(input, lowest.x + Math.sin(i / 37) * g.paddle.width * 0.35)
      }
      if (g.balls.some((b) => b.state === 'ready')) keyDown(input, ' ')
      updateGame(g, input, DT)
    }
  }

  it('title 이후 여러 스테이지를 넘기고 GAME OVER까지 완주한다', () => {
    let seed = 12345
    const rng = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296)
    const g = createGame({ rng })
    const input = createInputState()
    play(g, input, 900, true)
    expect(g.stage).toBeGreaterThanOrEqual(3)
    expect(g.status).toBe('playing')
    // 봇이 멈추면 공을 놓쳐 LIFE가 줄다가 GAME OVER
    play(g, input, 900, false)
    expect(g.status).toBe('gameOver')
    expect(g.life).toBe(0)
    expect(g.score.value).toBeGreaterThan(0)
  })

  it('6종 아이템이 시뮬레이션 중 모두 한 번 이상 나오고 처리된다', () => {
    let seed = 777
    const rng = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296)
    const seen = new Set<string>()
    const g = createGame({ rng, hooks: { onItemCollected: (_g, it) => seen.add(it.type) } })
    const input = createInputState()
    // 드롭이 확률적이라 6종이 모두 나올 때까지 (상한 안에서) 이어서 플레이한다.
    for (let i = 0; i < 60 && seen.size < 6 && g.status === 'playing'; i++) play(g, input, 60, true)
    expect(seen.size).toBe(6)
  })

  it('공 6개, 블록 96개에서 update 비용이 프레임 예산 안에 있다', () => {
    const g = createGame()
    g.blocks = []
    for (let r = 0; r < GRID_ROWS; r++)
      for (let c = 0; c < GRID_COLS; c++) {
        g.blocks.push({ ...block(c % 7 === 0 ? 'metal' : 'normal', 0, 0), col: c, row: r, x: 32 + c * BLOCK_WIDTH, y: 100 + r * BLOCK_HEIGHT, hp: 1000 })
      }
    g.blocks.forEach((b) => (b.hp = 1000)) // 깨지지 않게 두고 충돌 비용만 잰다
    g.balls = []
    for (let i = 0; i < MAX_BALLS; i++) {
      const b = createBall(g.paddle, 1000)
      launchBall(b, () => (i % 2 ? 0.1 : 0.9))
      b.y = b.prevY = 400 + i * 20
      g.balls.push(b)
    }
    const input = createInputState()
    const n = 1200
    const t0 = performance.now()
    for (let i = 0; i < n; i++) {
      for (const b of g.balls) if (b.y > PADDLE_Y - 20) b.y = b.prevY = 420 // 바닥으로 안 떨어지게 유지
      updateGame(g, input, DT)
    }
    const perUpdateMs = (performance.now() - t0) / n
    expect(perUpdateMs).toBeLessThan(2) // 60fps 프레임(16.7ms) 안에 update 2회가 충분히 들어간다
  })
})
