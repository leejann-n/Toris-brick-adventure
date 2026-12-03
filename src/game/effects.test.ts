import { describe, expect, it } from 'vitest'
import { BLOCK_SCORE, EFFECT_DURATION_SEC, MAX_BALLS, PADDLE_LONG_MULTIPLIER, PADDLE_SHORT_MULTIPLIER, PADDLE_WIDTH, PADDLE_Y } from '../config'
import { launchBall } from './ball'
import { applyItemEffect, blockScore, createEffects, paddleWidth, resetSpeedEffect, snapshotEffects, speedMultiplier, tickEffects } from './effects'
import { createGame, loseLife, nextStage, updateGame } from './game'
import { createInputState } from './input'
import type { Item, ItemType } from './items'

const item = (type: ItemType, x: number, y = PADDLE_Y - 5): Item => ({ type, x, y, prevY: y, vy: 30, radius: 16 })
const collect = (g: ReturnType<typeof createGame>, type: ItemType) => {
  g.items.push(item(type, g.paddle.x))
  updateGame(g, createInputState(), 1 / 120)
}
const launched = () => {
  const g = createGame({ rng: () => 0.9 })
  launchBall(g.balls[0], () => 0.9)
  return g
}

describe('공 속도 효과', () => {
  it('+는 2배, 다시 먹어도 누적되지 않는다', () => {
    const e = createEffects()
    applyItemEffect(e, 'speedUp')
    applyItemEffect(e, 'speedUp')
    expect(speedMultiplier(e)).toBe(2)
  })
  it('반대 아이템을 먹으면 기본으로, 반대도 동일', () => {
    const e = createEffects()
    applyItemEffect(e, 'speedUp')
    applyItemEffect(e, 'speedDown')
    expect(speedMultiplier(e)).toBe(1)
    applyItemEffect(e, 'speedDown')
    applyItemEffect(e, 'speedDown')
    expect(speedMultiplier(e)).toBe(0.5)
    applyItemEffect(e, 'speedUp')
    expect(speedMultiplier(e)).toBe(1)
  })
  it('시간이 지나도 사라지지 않는다 (지속 시간 없음)', () => {
    const e = createEffects()
    applyItemEffect(e, 'speedUp')
    tickEffects(e, 100)
    expect(e.speed).toBe('fast')
  })
  it('resetSpeedEffect는 기본으로 되돌린다', () => {
    const e = createEffects()
    applyItemEffect(e, 'speedDown')
    resetSpeedEffect(e)
    expect(e.speed).toBe('normal')
  })
})

describe('막대 길이 효과', () => {
  it('+/-는 1.5배/0.6배, 10초 후 원래 길이로 복귀', () => {
    const e = createEffects()
    applyItemEffect(e, 'paddleLong')
    expect(paddleWidth(e)).toBe(PADDLE_WIDTH * PADDLE_LONG_MULTIPLIER)
    tickEffects(e, EFFECT_DURATION_SEC - 0.1)
    expect(paddleWidth(e)).toBe(PADDLE_WIDTH * PADDLE_LONG_MULTIPLIER)
    tickEffects(e, 0.1)
    expect(paddleWidth(e)).toBe(PADDLE_WIDTH)
    applyItemEffect(e, 'paddleShort')
    expect(paddleWidth(e)).toBe(PADDLE_WIDTH * PADDLE_SHORT_MULTIPLIER)
  })
  it('반대 아이템은 상쇄되어 기본 길이', () => {
    const e = createEffects()
    applyItemEffect(e, 'paddleLong')
    applyItemEffect(e, 'paddleShort')
    expect(paddleWidth(e)).toBe(PADDLE_WIDTH)
    expect(e.paddleSec).toBe(0)
  })
  it('같은 아이템 재습득 시 10초로 갱신', () => {
    const e = createEffects()
    applyItemEffect(e, 'paddleShort')
    tickEffects(e, 7)
    applyItemEffect(e, 'paddleShort')
    expect(e.paddleSec).toBe(EFFECT_DURATION_SEC)
  })
})

describe('점수 + 효과', () => {
  it('10초 동안 200점, 이후 100점, 재습득 시 갱신', () => {
    const e = createEffects()
    expect(blockScore(e)).toBe(BLOCK_SCORE)
    applyItemEffect(e, 'scoreUp')
    expect(blockScore(e)).toBe(BLOCK_SCORE * 2)
    tickEffects(e, 6)
    applyItemEffect(e, 'scoreUp')
    tickEffects(e, 6)
    expect(blockScore(e)).toBe(BLOCK_SCORE * 2)
    tickEffects(e, 4)
    expect(blockScore(e)).toBe(BLOCK_SCORE)
  })
  it('HUD 요약의 남은 시간은 올림한 초', () => {
    const e = createEffects()
    applyItemEffect(e, 'scoreUp')
    tickEffects(e, 0.5)
    expect(snapshotEffects(e).scoreSec).toBe(10)
    tickEffects(e, 0.6)
    expect(snapshotEffects(e).scoreSec).toBe(9)
  })
})

describe('게임 연동', () => {
  it('공 분산: 공이 3배가 되고 6개를 넘지 않는다', () => {
    const g = launched()
    collect(g, 'multiBall')
    expect(g.balls).toHaveLength(3)
    collect(g, 'multiBall')
    expect(g.balls).toHaveLength(MAX_BALLS)
    collect(g, 'multiBall')
    expect(g.balls).toHaveLength(MAX_BALLS)
  })
  it('분산된 공은 방향이 서로 다르고 속력은 같다', () => {
    const g = launched()
    collect(g, 'multiBall')
    const dirs = new Set(g.balls.map((b) => Math.atan2(b.vy, b.vx).toFixed(3)))
    expect(dirs.size).toBe(3)
    for (const b of g.balls) expect(Math.hypot(b.vx, b.vy)).toBeCloseTo(g.balls[0].speed, 3)
  })
  it('공 속도 +: 모든 공이 2배가 되고, -를 먹으면 기본으로', () => {
    const g = launched()
    const base = g.balls[0].speed
    collect(g, 'speedUp')
    expect(Math.hypot(g.balls[0].vx, g.balls[0].vy)).toBeCloseTo(base * 2, 3)
    collect(g, 'speedUp')
    expect(g.balls[0].speed).toBeCloseTo(base * 2, 3)
    collect(g, 'speedDown')
    expect(g.balls[0].speed).toBeCloseTo(base, 3)
  })
  it('LIFE 상실과 스테이지 클리어 시 공 속도가 기본으로 초기화된다', () => {
    const g = launched()
    const base = g.balls[0].speed
    collect(g, 'speedUp')
    loseLife(g)
    expect(g.effects.speed).toBe('normal')
    expect(g.balls[0].speed).toBeCloseTo(base, 3)
    collect(g, 'speedDown')
    nextStage(g)
    expect(g.effects.speed).toBe('normal')
  })
  it('LIFE 상실·스테이지 클리어 후에도 막대·점수 효과는 유지된다', () => {
    const g = launched()
    collect(g, 'paddleLong')
    collect(g, 'scoreUp')
    loseLife(g)
    nextStage(g)
    expect(g.paddle.width).toBe(PADDLE_WIDTH * PADDLE_LONG_MULTIPLIER)
    expect(g.effects.scoreSec).toBeGreaterThan(9.9)
  })
  it('막대 +를 먹고 −를 먹으면 상쇄되어 기본 길이, 이후 − 한 번 더 먹으면 −가 새로 적용된다', () => {
    const g = launched()
    collect(g, 'paddleLong')
    collect(g, 'paddleShort')
    expect(g.effects.paddle).toBeNull()
    expect(g.paddle.width).toBe(PADDLE_WIDTH)
    collect(g, 'paddleShort')
    expect(g.paddle.width).toBe(PADDLE_WIDTH * PADDLE_SHORT_MULTIPLIER)
  })
  it('같은 막대 아이템을 다시 먹으면 길이는 그대로(누적 없음) 남은 시간만 10초로 갱신된다', () => {
    for (const [type, mult] of [['paddleLong', PADDLE_LONG_MULTIPLIER], ['paddleShort', PADDLE_SHORT_MULTIPLIER]] as const) {
      const g = launched()
      collect(g, type)
      for (let i = 0; i < 5 * 120; i++) updateGame(g, createInputState(), 1 / 120)
      expect(g.effects.paddleSec).toBeLessThan(5.1)
      collect(g, type)
      expect(g.paddle.width).toBe(PADDLE_WIDTH * mult)
      expect(g.effects.paddleSec).toBeGreaterThan(9.9)
    }
  })
  it('LIFE 상실 시 낙하 중인 아이템도 유지된다', () => {
    const g = launched()
    g.items.push({ type: 'scoreUp', x: 300, y: 300, prevY: 300, vy: 30, radius: 16 })
    loseLife(g)
    expect(g.items).toHaveLength(1)
  })
  it('막대 길이가 실제로 바뀌고 만료되면 복귀한다', () => {
    const g = launched()
    collect(g, 'paddleShort')
    expect(g.paddle.width).toBe(PADDLE_WIDTH * PADDLE_SHORT_MULTIPLIER)
    for (let i = 0; i < 10 * 120 + 5; i++) updateGame(g, createInputState(), 1 / 120)
    expect(g.paddle.width).toBe(PADDLE_WIDTH)
  })
  it('pause 중(update 미호출)에는 남은 시간이 줄지 않는다', () => {
    const g = launched()
    collect(g, 'scoreUp')
    const before = g.effects.scoreSec
    // pause: updateGame을 호출하지 않는다
    expect(g.effects.scoreSec).toBe(before)
    updateGame(g, createInputState(), 1 / 120)
    expect(g.effects.scoreSec).toBeLessThan(before)
  })
  it('새 게임에서는 모든 효과가 초기화된다', async () => {
    const { newGame } = await import('./game')
    const g = launched()
    collect(g, 'paddleLong')
    collect(g, 'scoreUp')
    newGame(g)
    expect(g.paddle.width).toBe(PADDLE_WIDTH)
    expect(g.effects).toEqual(createEffects())
  })
})
