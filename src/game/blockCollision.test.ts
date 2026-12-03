import { describe, expect, it } from 'vitest'
import { BALL_RADIUS, BALL_SPEED, LOGICAL_WIDTH } from '../config'
import { createBall, updateBall } from './ball'
import { circleOverlapsBlock, collisionAxis, resolveBlockCollisions } from './blockCollision'
import { generateStage, type Block } from './blocks'
import { createPaddle } from './paddle'

const DT = 1 / 120
const R = BALL_RADIUS

function block(x: number, y: number, kind: Block['kind'] = 'normal'): Block {
  return { col: 0, row: 0, x, y, width: 96, height: 32, kind, hp: kind === 'reinforced' ? 2 : 1, color: '#fff', alive: true }
}
function ball(x: number, y: number, vx: number, vy: number) {
  return { x, y, vx, vy, radius: R }
}

describe('circleOverlapsBlock / collisionAxis', () => {
  const b = block(100, 100)

  it('떨어져 있으면 겹치지 않는다', () => {
    expect(circleOverlapsBlock(ball(50, 50, 0, 0), b)).toBe(false)
  })

  it('블록 모서리와 반지름 이내이면 겹친다', () => {
    expect(circleOverlapsBlock(ball(95, 95, 0, 0), b)).toBe(true) // 대각선 거리 7.07 < 반지름
    expect(circleOverlapsBlock(ball(85, 85, 0, 0), b)).toBe(false) // 대각선 거리 21.2 > 반지름
  })

  it('아래쪽 면에 얕게 닿으면 y축', () => {
    expect(collisionAxis(ball(150, 132 + R - 2, 0, -300), b)).toBe('y')
  })

  it('옆면에 얕게 닿으면 x축', () => {
    expect(collisionAxis(ball(100 - R + 2, 116, 300, 0), b)).toBe('x')
  })

  it('겹침이 더 적은 축을 고른다 (모서리)', () => {
    // x 겹침 3, y 겹침 6 → x축
    expect(collisionAxis(ball(100 - R + 3, 100 - R + 6, 300, 300), b)).toBe('x')
    // x 겹침 6, y 겹침 3 → y축
    expect(collisionAxis(ball(100 - R + 6, 100 - R + 3, 300, 300), b)).toBe('y')
  })
})

describe('resolveBlockCollisions', () => {
  it('아래에서 올라와 부딪히면 수직 반사하고 블록 아래로 밀려난다', () => {
    const b = block(100, 100)
    const ba = ball(150, 132 + R - 2, 100, -300)
    const hits = resolveBlockCollisions(ba, [b])
    expect(hits).toHaveLength(1)
    expect(ba.vy).toBeGreaterThan(0)
    expect(ba.vx).toBe(100)
    expect(ba.y).toBeCloseTo(132 + R)
    expect(circleOverlapsBlock(ba, b)).toBe(false)
  })

  it('옆에서 부딪히면 좌우 반사한다', () => {
    const b = block(100, 100)
    const ba = ball(100 - R + 2, 116, 300, -100)
    resolveBlockCollisions(ba, [b])
    expect(ba.vx).toBeLessThan(0)
    expect(ba.vy).toBe(-100)
    expect(ba.x).toBeCloseTo(100 - R)
  })

  it('두 블록 사이 이음새에 아래에서 닿아도 한 번만 반사하고 두 블록 모두 타격된다', () => {
    const left = block(100, 100)
    const right = block(196, 100)
    const ba = ball(196, 132 + R - 2, 0, -300)
    const hits = resolveBlockCollisions(ba, [left, right])
    expect(hits).toHaveLength(2)
    expect(ba.vy).toBeGreaterThan(0)
    expect(circleOverlapsBlock(ba, left)).toBe(false)
    expect(circleOverlapsBlock(ba, right)).toBe(false)
  })

  it('이미 깨진 블록과는 충돌하지 않는다', () => {
    const b = block(100, 100)
    b.alive = false
    const ba = ball(150, 116, 0, -300)
    expect(resolveBlockCollisions(ba, [b])).toHaveLength(0)
    expect(ba.vy).toBe(-300)
  })

  it('메탈 블록은 공만 반사하고 블록은 그대로다', () => {
    const b = block(100, 100, 'metal')
    const ba = ball(150, 132 + R - 2, 0, -300)
    const hits = resolveBlockCollisions(ba, [b])
    expect(hits).toHaveLength(1)
    expect(hits[0].destroyed).toBe(false)
    expect(b.alive).toBe(true)
    expect(ba.vy).toBeGreaterThan(0)
  })

  it('강화 블록은 첫 타격에 남는다', () => {
    const b = block(100, 100, 'reinforced')
    const ba = ball(150, 132 + R - 2, 0, -300)
    const hits = resolveBlockCollisions(ba, [b])
    expect(hits[0].destroyed).toBe(false)
    expect(b.alive).toBe(true)
    expect(b.hp).toBe(1)
  })

  it('블록 모서리에 대각선으로 맞아도 겹침 없이 밀려난다', () => {
    const b = block(100, 100)
    const ba = ball(96, 96, 300, 300) // 왼쪽 위 모서리
    const hits = resolveBlockCollisions(ba, [b])
    expect(hits).toHaveLength(1)
    expect(circleOverlapsBlock(ba, b)).toBe(false)
    expect(ba.vx < 0 || ba.vy < 0).toBe(true)
  })
})

describe('updateBall과 블록 통합', () => {
  it('블록에 맞으면 타격 결과를 돌려주고 속력을 유지한다', () => {
    const p = createPaddle()
    const b = block(600, 200)
    const ba = createBall(p)
    ba.state = 'moving'
    ba.x = ba.prevX = 640
    ba.y = ba.prevY = 232 + R + 1
    ba.vx = 0
    ba.vy = -BALL_SPEED
    const hits = updateBall(ba, p, DT, [b])
    expect(hits).toHaveLength(1)
    expect(hits[0].block).toBe(b)
    expect(b.alive).toBe(false)
    expect(ba.vy).toBeGreaterThan(0)
    expect(Math.hypot(ba.vx, ba.vy)).toBeCloseTo(BALL_SPEED)
  })

  it('아주 빠른 공도 블록을 통과하지 않는다', () => {
    const p = createPaddle()
    for (const speed of [1500, 4000, 8000]) {
      const b = block(600, 200, 'metal')
      const ba = createBall(p)
      ba.state = 'moving'
      ba.speed = speed
      ba.x = ba.prevX = 640
      ba.y = ba.prevY = 400
      ba.vx = 0
      ba.vy = -speed
      let reflected = false
      for (let i = 0; i < 30 && !reflected; i++) {
        updateBall(ba, p, DT, [b])
        if (ba.vy > 0) reflected = true
      }
      expect(reflected).toBe(true)
      expect(ba.y).toBeGreaterThan(200 + 32) // 블록 아래쪽에 머문다
    }
  })

  it('블록 밭에서 오래 튕겨도 공이 블록 안에 끼거나 통과하지 않는다', () => {
    const p = createPaddle()
    // 파괴되지 않도록 전부 메탈로 채운 밭
    const blocks = generateStage({ metalRatio: 1, reinforcedRatio: 0 }, () => 0.5)
    blocks.forEach((b) => {
      b.kind = 'metal'
    })
    const angles = [20, 33, 45, 60, 75]
    for (const deg of angles) {
      const ba = createBall(p)
      ba.state = 'moving'
      ba.x = ba.prevX = 640
      ba.y = ba.prevY = 600
      ba.vx = BALL_SPEED * Math.cos((deg * Math.PI) / 180)
      ba.vy = -BALL_SPEED * Math.sin((deg * Math.PI) / 180)
      for (let i = 0; i < 6000; i++) {
        updateBall(ba, p, DT, blocks)
        if ((ba.state as string) === 'lost') {
          // 바닥으로 나가면 다시 쏜다
          ba.state = 'moving'
          ba.x = 640
          ba.y = 600
          ba.vx = BALL_SPEED * Math.cos((deg * Math.PI) / 180)
          ba.vy = -BALL_SPEED * Math.sin((deg * Math.PI) / 180)
        }
        for (const b of blocks) {
          // 블록 안쪽으로 반지름 절반 이상 파고들지 않는다
          const inside = ba.x > b.x + R / 2 && ba.x < b.x + b.width - R / 2 && ba.y > b.y + R / 2 && ba.y < b.y + b.height - R / 2
          expect(inside).toBe(false)
        }
        expect(ba.x).toBeGreaterThanOrEqual(0)
        expect(ba.x).toBeLessThanOrEqual(LOGICAL_WIDTH)
        expect(Math.hypot(ba.vx, ba.vy)).toBeCloseTo(BALL_SPEED, 3)
      }
    }
  })
})
