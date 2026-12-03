import { BLOCK_SCORE, PIXEL_BUFFER_HEIGHT, PIXEL_BUFFER_WIDTH } from '../config'
import { isDamaged, type Block } from '../game/blocks'
import type { Ball } from '../game/ball'
import type { Game, GameEvent } from '../game/game'
import type { ThemePalette } from '../theme/palettes'
import { backdropTier, themeForStage } from '../theme/themes'
import { BALL_FRAMES, BALL_PALETTE } from './art/ball'
import { BRICK_PIXELS, GEM_FRAMES, GEM_PALETTE, METAL_FLASH_PIXELS, METAL_PALETTE, METAL_PIXELS, brickPalette } from './art/blocks'
import { ITEM_ART, ITEM_SIZE } from './art/items'
import { PLANK_PALETTE, plankGrid } from './art/plank'
import { HAT_PIXELS, TORI_FRAMES, TORI_HEIGHT, TORI_PALETTE, TORI_WIDTH } from './art/tori'
import { drawThemeBackdrop } from './themeBackdrop'
import { ballTouchesBlock, createBlockTracker } from './blockTracker'
import { createEffects, particleAlpha } from './effects'
import { toDot, toDotLength, type PixelBuffer } from './pixelBuffer'
import { drawPixelText } from './pixelFont'
import type { SpriteCache } from './sprites'
import { createToriState, toriEvent, toriFrame, updateTori, type ToriEvent } from './toriAnimator'
import { beginStageChange, createFlow, fadeAlpha, flowBlocking, gameOverDarkness, irisRadius, updateFlow, GAME_OVER_FADE_SEC, type StageFlow } from './transitions'

const TRAIL_LENGTH = 4
const TRAIL_ALPHA = [0.45, 0.3, 0.18, 0.1]
const TORI_EVENTS: GameEvent[] = ['paddle', 'itemPickup', 'lifeLost', 'stageClear', 'gameOver']

export interface GameRenderer {
  /** 게임 이벤트(효과음과 같은 것)를 받아 연출을 시작한다 */
  onEvent(e: GameEvent): void
  /** 게임 update 직후에 호출: 스테이지 전환과 게임 오버를 알아챈다 */
  afterUpdate(): void
  /** 렌더 프레임마다: 연출 시간을 진행하고 내부 버퍼에 그린다. paused이면 시간이 흐르지 않는다. */
  frame(dtRealSec: number, alpha: number, paused: boolean): void
  /** 연출 중이라 게임 갱신과 입력을 막아야 하는지 */
  blocking(): boolean
  /** 게임 오버 연출(서서히 어두워짐)이 끝났는지 */
  gameOverReady(): boolean
}

/**
 * 게임 상태(src/game)를 읽어서 테마 그래픽과 연출을 그린다. 게임 로직은 수정하지 않는다.
 * 블록이 깨졌는지, 맞았는지는 프레임 사이의 상태 차이로 알아낸다.
 */
export function createGameRenderer(game: Game, buffer: PixelBuffer, sprites: SpriteCache, rng: () => number = Math.random): GameRenderer {
  const ctx = buffer.ctx
  const tori = createToriState()
  const fx = createEffects(rng)
  const tracker = createBlockTracker()
  const flow: StageFlow = createFlow(game.stage)
  const trails = new WeakMap<Ball, { x: number; y: number }[]>()
  let time = 0
  let knownStage = game.stage
  let lastBlocks: Block[] = game.blocks
  let clearBlocks: Block[] | null = null
  let prevScore = game.score.value
  let gameOverT: number | null = null

  const brickColor = (b: Block, theme: ThemePalette) => theme.blocks[b.row % theme.blocks.length]

  function drawBlocks(blocks: Block[], theme: ThemePalette): void {
    for (const b of blocks) {
      const x = toDot(b.x)
      const y = toDot(b.y) - tracker.bounceDots(b)
      let sprite: HTMLCanvasElement
      if (b.kind === 'metal') {
        const flash = tracker.isFlashing(b)
        sprite = sprites.get(flash ? 'metal:flash' : 'metal', flash ? METAL_FLASH_PIXELS : METAL_PIXELS, METAL_PALETTE)
      } else if (b.kind === 'reinforced') {
        const f = ((Math.floor(time * 3) + b.col) % 2) + (isDamaged(b) ? 2 : 0)
        sprite = sprites.get(`gem:${f}`, GEM_FRAMES[f], GEM_PALETTE)
      } else {
        const color = brickColor(b, theme)
        sprite = sprites.get(`brick:${color}`, BRICK_PIXELS, brickPalette(color))
      }
      ctx.drawImage(sprite, x, y)
    }
  }

  function drawParticles(): void {
    for (const p of fx.particles) {
      const a = particleAlpha(p)
      ctx.globalAlpha = a
      if (p.kind === 'fragment') {
        ctx.fillStyle = p.color
        ctx.fillRect(toDot(p.x), toDot(p.y), p.w, p.h)
        ctx.fillStyle = 'rgba(0,0,0,0.3)'
        ctx.fillRect(toDot(p.x), toDot(p.y) + p.h - 1, p.w, 1)
      } else if (p.kind === 'star') {
        ctx.fillStyle = p.color
        const x = toDot(p.x)
        const y = toDot(p.y)
        ctx.fillRect(x + 1, y, 1, 3)
        ctx.fillRect(x, y + 1, 3, 1)
      } else if (p.text) {
        drawPixelText(ctx, p.text, toDot(p.x), toDot(p.y), { size: 8, color: p.color, shadow: '#3a1d00', align: 'center' })
      }
    }
    ctx.globalAlpha = 1
  }

  function drawItems(alpha: number): void {
    for (const it of game.items) {
      const art = ITEM_ART[it.type]
      const sprite = sprites.get(`item:${it.type}`, art.pixels, art.palette)
      const y = it.prevY + (it.y - it.prevY) * alpha
      const sway = Math.round(Math.sin(it.y / 14) * 2) // 떨어지며 좌우로 살짝 흔들린다
      // 16x16 그림의 아랫면을 판정 원의 아랫면에 맞춘다: 그림이 판자에 닿을 때 습득된다
      ctx.drawImage(sprite, toDot(it.x) + sway - ITEM_SIZE / 2, toDot(y + it.radius) - ITEM_SIZE)
    }
  }

  function drawTori(alpha: number): void {
    const { paddle } = game
    const px = paddle.prevX + (paddle.x - paddle.prevX) * alpha
    const plankW = toDotLength(paddle.width)
    const plankX = toDot(px - paddle.width / 2)
    const plankY = toDot(paddle.y)
    ctx.drawImage(sprites.get(`plank:${plankW}`, plankGrid(plankW), PLANK_PALETTE), plankX, plankY)

    const f = toriFrame(tori)
    const toriX = toDot(px) - TORI_WIDTH / 2
    const toriY = plankY - TORI_HEIGHT - f.jump
    const pixels = TORI_FRAMES[f.pose][f.frame % TORI_FRAMES[f.pose].length]
    ctx.drawImage(sprites.get(`tori:${f.pose}:${f.frame}:${f.flip ? 1 : 0}`, pixels, TORI_PALETTE, f.flip), toriX, toriY)
    if (f.hat) ctx.drawImage(sprites.get('hat', HAT_PIXELS, TORI_PALETTE), toriX + 2 + f.hat.dx, toriY + f.hat.dy)
  }

  function trailColor(): string {
    return game.effects.speed === 'fast' ? '#ff9a2e' : game.effects.speed === 'slow' ? '#4db8ff' : '#fff0a0'
  }

  function drawBalls(alpha: number, sample: boolean): void {
    const frame = Math.floor(time * 12) % 4
    const sprite = sprites.get(`ball:${frame}`, BALL_FRAMES[frame], BALL_PALETTE)
    for (const ball of game.balls) {
      const bx = ball.prevX + (ball.x - ball.prevX) * alpha
      const by = ball.prevY + (ball.y - ball.prevY) * alpha
      let trail = trails.get(ball)
      if (!trail) trails.set(ball, (trail = []))
      if (ball.state === 'moving') {
        if (sample) {
          trail.unshift({ x: toDot(bx), y: toDot(by) })
          if (trail.length > TRAIL_LENGTH + 1) trail.pop()
        }
        ctx.fillStyle = trailColor()
        for (let i = 1; i < trail.length; i++) {
          ctx.globalAlpha = TRAIL_ALPHA[i - 1]
          ctx.fillRect(trail[i].x - 2, trail[i].y - 2, 5, 5)
        }
        ctx.globalAlpha = 1
      } else {
        trail.length = 0
      }
      ctx.drawImage(sprite, toDot(bx) - 3, toDot(by) - 3)
    }
  }

  /** 아이리스: 원 바깥을 검게. 도트 행 단위로 칠해 가장자리가 계단 모양으로 선명하다. */
  function drawIris(cx: number, cy: number, r: number): void {
    ctx.fillStyle = '#000'
    for (let y = 0; y < PIXEL_BUFFER_HEIGHT; y++) {
      const dy = y + 0.5 - cy
      const half = r > Math.abs(dy) ? Math.sqrt(r * r - dy * dy) : 0
      if (half <= 0) ctx.fillRect(0, y, PIXEL_BUFFER_WIDTH, 1)
      else {
        const left = Math.max(0, Math.round(cx - half))
        const right = Math.min(PIXEL_BUFFER_WIDTH, Math.round(cx + half))
        ctx.fillRect(0, y, left, 1)
        ctx.fillRect(right, y, PIXEL_BUFFER_WIDTH - right, 1)
      }
    }
  }

  function drawStageTitle(): void {
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, PIXEL_BUFFER_WIDTH, PIXEL_BUFFER_HEIGHT)
    const theme = themeForStage(flow.stage)
    drawPixelText(ctx, `STAGE ${flow.stage}`, PIXEL_BUFFER_WIDTH / 2, 72, { size: 16, color: theme.text, shadow: theme.textShadow, align: 'center' })
    drawPixelText(ctx, theme.name, PIXEL_BUFFER_WIDTH / 2, 100, { size: 8, color: theme.accent, align: 'center' })
  }

  function draw(alpha: number, sample: boolean): void {
    if (flow.phase === 'title') {
      drawStageTitle()
      return
    }
    const showOld = flow.phase === 'clear' || flow.phase === 'closing'
    const theme = themeForStage(showOld ? flow.fromStage : game.stage)
    drawThemeBackdrop(ctx, theme, time, PIXEL_BUFFER_WIDTH, PIXEL_BUFFER_HEIGHT, { x: toDot(game.paddle.x), y: toDot(game.paddle.y) - 12 }, backdropTier(showOld ? flow.fromStage : game.stage))
    drawBlocks(showOld ? (clearBlocks ?? []) : game.blocks, theme)
    drawParticles()
    drawItems(alpha)
    drawTori(alpha)
    if (!showOld) drawBalls(alpha, sample)

    if (flow.phase === 'closing' || flow.phase === 'opening') {
      if (flow.iris) {
        const cx = toDot(game.paddle.x)
        const cy = toDot(game.paddle.y) - TORI_HEIGHT / 2
        const maxR = Math.hypot(Math.max(cx, PIXEL_BUFFER_WIDTH - cx), Math.max(cy, PIXEL_BUFFER_HEIGHT - cy))
        drawIris(cx, cy, irisRadius(flow, maxR))
      } else {
        ctx.globalAlpha = fadeAlpha(flow)
        ctx.fillStyle = '#000'
        ctx.fillRect(0, 0, PIXEL_BUFFER_WIDTH, PIXEL_BUFFER_HEIGHT)
        ctx.globalAlpha = 1
      }
    }
    if (gameOverT !== null) {
      ctx.globalAlpha = gameOverDarkness(gameOverT)
      ctx.fillStyle = '#05060f'
      ctx.fillRect(0, 0, PIXEL_BUFFER_WIDTH, PIXEL_BUFFER_HEIGHT)
      ctx.globalAlpha = 1
    }
  }

  return {
    onEvent(e) {
      if (TORI_EVENTS.includes(e)) toriEvent(tori, e as ToriEvent)
      if (e === 'blockHard') {
        // 어느 블록이 맞았는지는 알려주지 않으므로, 방금 반사된 공 근처의 메탈 블록을 번쩍이게 한다
        for (const ball of game.balls) for (const b of game.blocks) if (b.kind === 'metal' && ballTouchesBlock(ball, b)) tracker.flash(b)
      }
    },
    afterUpdate() {
      if (game.stage !== knownStage) {
        clearBlocks = lastBlocks.filter((b) => b.alive) // 마지막 블록이 깨진 직후의 빈 판 (메탈만 남음)
        beginStageChange(flow, knownStage, game.stage)
        knownStage = game.stage
      }
      if (game.status === 'gameOver' && gameOverT === null) gameOverT = 0
    },
    frame(dtRealSec, alpha, paused) {
      const dt = paused ? 0 : Math.min(dtRealSec, 0.05)
      time += dt
      updateTori(tori, dt, game.paddle.x)
      tracker.update(dt)
      fx.update(dt)

      const { destroyed } = tracker.sync(game.blocks, game.stage)
      const delta = game.score.value - prevScore
      prevScore = game.score.value
      if (destroyed.length > 0) {
        const points = delta > 0 ? Math.round(delta / destroyed.length) : BLOCK_SCORE
        const theme = themeForStage(flow.phase === 'clear' || flow.phase === 'closing' ? flow.fromStage : game.stage)
        for (const b of destroyed) fx.spawnBlockBreak(b, b.kind === 'reinforced' ? '#8fa3e6' : brickColor(b, theme), points)
      }

      updateFlow(flow, dt)
      if (gameOverT !== null) gameOverT += dt
      if (flow.phase !== 'clear' && flow.phase !== 'closing') lastBlocks = game.blocks
      draw(alpha, dt > 0)
    },
    blocking() {
      return flowBlocking(flow) || gameOverT !== null
    },
    gameOverReady() {
      return gameOverT !== null && gameOverT >= GAME_OVER_FADE_SEC
    },
  }
}

