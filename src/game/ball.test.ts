import { describe, expect, it } from 'vitest'
import {
  BALL_RADIUS,
  BALL_SPEED,
  LAUNCH_ANGLE_DEG,
  LOGICAL_HEIGHT,
  LOGICAL_WIDTH,
  MIN_BOUNCE_ANGLE_DEG,
  PADDLE_MAX_BOUNCE_ANGLE_DEG,
} from '../config'
import { createBall, enforceMinAngle, launchBall, paddleBounce, resetBall, updateBall, type Ball } from './ball'
import { createPaddle } from './paddle'

const DEG = Math.PI / 180
const DT = 1 / 120
/** 수평 기준 각도(도) */
const angleOf = (b: { vx: number; vy: number }) => Math.atan2(Math.abs(b.vy), Math.abs(b.vx)) / DEG
const speedOf = (b: { vx: number; vy: number }) => Math.hypot(b.vx, b.vy)

function movingBall(x: number, y: number, vx: number, vy: number): Ball {
  const paddle = createPaddle()
  const b = createBall(paddle)
  b.x = b.prevX = x
  b.y = b.prevY = y
  b.vx = vx
  b.vy = vy
  b.state = 'moving'
  return b
}

describe('enforceMinAngle', () => {
  it('15도보다 완만하면 15도로 보정하고 속력과 방향을 유지한다', () => {
    const v = enforceMinAngle(500, -10)
    expect(angleOf(v)).toBeCloseTo(MIN_BOUNCE_ANGLE_DEG)
    expect(speedOf(v)).toBeCloseTo(Math.hypot(500, 10))
    expect(v.vx).toBeGreaterThan(0)
    expect(v.vy).toBeLessThan(0)
  })

  it('왼쪽/아래 방향도 부호를 유지한다', () => {
    const v = enforceMinAngle(-500, 10)
    expect(v.vx).toBeLessThan(0)
    expect(v.vy).toBeGreaterThan(0)
    expect(angleOf(v)).toBeCloseTo(MIN_BOUNCE_ANGLE_DEG)
  })

  it('완전히 수평이면 위쪽으로 보정한다', () => {
    const v = enforceMinAngle(500, 0)
    expect(v.vy).toBeLessThan(0)
    expect(angleOf(v)).toBeCloseTo(MIN_BOUNCE_ANGLE_DEG)
  })

  it('15도 이상이면 그대로 둔다', () => {
    expect(enforceMinAngle(300, -300)).toEqual({ vx: 300, vy: -300 })
    expect(enforceMinAngle(0, -500)).toEqual({ vx: 0, vy: -500 })
  })

  it('정확히 15도는 그대로 둔다', () => {
    const vx = 500 * Math.cos(15 * DEG)
    const vy = -500 * Math.sin(15 * DEG)
    const v = enforceMinAngle(vx, vy)
    expect(v.vx).toBeCloseTo(vx)
    expect(v.vy).toBeCloseTo(vy)
  })

  it('속도가 0이면 그대로', () => {
    expect(enforceMinAngle(0, 0)).toEqual({ vx: 0, vy: 0 })
  })
})

describe('대기와 발사', () => {
  it('공은 막대 위에서 시작한다', () => {
    const p = createPaddle()
    const b = createBall(p)
    expect(b.state).toBe('ready')
    expect(b.x).toBe(p.x)
    expect(b.y + b.radius).toBe(p.y)
  })

  it('막대를 움직이면 대기 중인 공이 같이 움직인다', () => {
    const p = createPaddle()
    const b = createBall(p)
    p.x = 321
    updateBall(b, p, DT)
    expect(b.x).toBe(321)
    expect(b.y + b.radius).toBe(p.y)
    expect(b.state).toBe('ready')
  })

  it('발사하면 45도 위쪽으로 기본 속력으로 나간다', () => {
    const b = createBall(createPaddle())
    launchBall(b, () => 0.9)
    expect(b.state).toBe('moving')
    expect(b.vy).toBeLessThan(0)
    expect(angleOf(b)).toBeCloseTo(LAUNCH_ANGLE_DEG)
    expect(speedOf(b)).toBeCloseTo(BALL_SPEED)
  })

  it('난수에 따라 왼쪽 또는 오른쪽으로 발사한다', () => {
    const left = createBall(createPaddle())
    launchBall(left, () => 0.1)
    expect(left.vx).toBeLessThan(0)
    const right = createBall(createPaddle())
    launchBall(right, () => 0.9)
    expect(right.vx).toBeGreaterThan(0)
  })

  it('이미 이동 중인 공은 다시 발사되지 않는다', () => {
    const b = movingBall(500, 300, 100, 200)
    launchBall(b, () => 0.1)
    expect(b.vx).toBe(100)
    expect(b.vy).toBe(200)
  })

  it('resetBall은 대기 상태로 막대 위에 되돌린다', () => {
    const p = createPaddle()
    const b = movingBall(10, 10, 100, 100)
    b.state = 'lost'
    resetBall(b, p)
    expect(b.state).toBe('ready')
    expect(b.x).toBe(p.x)
    expect(b.vx).toBe(0)
  })
})

describe('벽 충돌', () => {
  it('왼쪽 벽에서 반사된다', () => {
    const b = movingBall(BALL_RADIUS + 2, 300, -400, -300)
    updateBall(b, createPaddle(), DT)
    expect(b.vx).toBeGreaterThan(0)
    expect(b.x).toBeGreaterThanOrEqual(BALL_RADIUS)
  })

  it('오른쪽 벽에서 반사된다', () => {
    const b = movingBall(LOGICAL_WIDTH - BALL_RADIUS - 2, 300, 400, -300)
    updateBall(b, createPaddle(), DT)
    expect(b.vx).toBeLessThan(0)
    expect(b.x).toBeLessThanOrEqual(LOGICAL_WIDTH - BALL_RADIUS)
  })

  it('위쪽 벽에서 반사된다', () => {
    const b = movingBall(600, BALL_RADIUS + 2, 300, -400)
    updateBall(b, createPaddle(), DT)
    expect(b.vy).toBeGreaterThan(0)
    expect(b.y).toBeGreaterThanOrEqual(BALL_RADIUS)
  })

  it('반사 후에도 속력이 유지된다', () => {
    const b = movingBall(BALL_RADIUS + 1, 300, -300, -300)
    const before = speedOf(b)
    updateBall(b, createPaddle(), DT)
    expect(speedOf(b)).toBeCloseTo(before)
  })

  it('거의 수평으로 벽에 맞아도 반사 후 15도 이상이다', () => {
    const b = movingBall(BALL_RADIUS + 1, 300, -520, -5)
    updateBall(b, createPaddle(), DT)
    expect(b.vx).toBeGreaterThan(0)
    expect(angleOf(b)).toBeGreaterThanOrEqual(MIN_BOUNCE_ANGLE_DEG - 1e-9)
  })

  it('거의 수평으로 천장에 맞아도 반사 후 15도 이상이다', () => {
    const b = movingBall(600, BALL_RADIUS + 0.1, 520, -30)
    updateBall(b, createPaddle(), DT)
    expect(b.vy).toBeGreaterThan(0)
    expect(angleOf(b)).toBeGreaterThanOrEqual(MIN_BOUNCE_ANGLE_DEG - 1e-9)
  })
})

describe('막대 충돌', () => {
  it('가운데에 맞으면 수직으로 튕긴다', () => {
    const p = createPaddle()
    const b = movingBall(p.x, p.y - BALL_RADIUS - 2, 0, 400)
    updateBall(b, p, DT)
    expect(b.vy).toBeLessThan(0)
    expect(Math.abs(b.vx)).toBeLessThan(1e-6)
    expect(speedOf(b)).toBeCloseTo(BALL_SPEED)
  })

  it('오른쪽 가장자리에 맞으면 오른쪽으로 비스듬히 튕긴다', () => {
    const p = createPaddle()
    const b = movingBall(p.x + p.width / 2, p.y - BALL_RADIUS - 2, 0, 400)
    updateBall(b, p, DT)
    expect(b.vx).toBeGreaterThan(0)
    expect(b.vy).toBeLessThan(0)
    expect(angleOf(b)).toBeCloseTo(90 - PADDLE_MAX_BOUNCE_ANGLE_DEG, 0)
  })

  it('왼쪽 가장자리에 맞으면 왼쪽으로 비스듬히 튕긴다', () => {
    const p = createPaddle()
    const b = movingBall(p.x - p.width / 2, p.y - BALL_RADIUS - 2, 0, 400)
    updateBall(b, p, DT)
    expect(b.vx).toBeLessThan(0)
  })

  it('가장자리일수록 더 비스듬하다 (수평에 가깝다)', () => {
    const p = createPaddle()
    const angles = [0, 0.3, 0.6, 1].map((o) => {
      const b = movingBall(p.x + (o * p.width) / 2, p.y - BALL_RADIUS - 2, 0, 400)
      updateBall(b, p, DT)
      return angleOf(b)
    })
    for (let i = 1; i < angles.length; i++) expect(angles[i]).toBeLessThan(angles[i - 1])
  })

  it('paddleBounce는 속력을 유지하고 항상 위로 향하며 15도 이상이다', () => {
    const p = createPaddle()
    for (let o = -1.5; o <= 1.5; o += 0.1) {
      const b = movingBall(p.x + (o * p.width) / 2, p.y - BALL_RADIUS, 0, 300)
      paddleBounce(b, p)
      expect(b.vy).toBeLessThan(0)
      expect(speedOf(b)).toBeCloseTo(BALL_SPEED)
      expect(angleOf(b)).toBeGreaterThanOrEqual(MIN_BOUNCE_ANGLE_DEG)
    }
  })

  it('막대 옆으로 벗어나 있으면 맞지 않는다', () => {
    const p = createPaddle()
    const b = movingBall(p.x + p.width / 2 + BALL_RADIUS + 50, p.y - BALL_RADIUS - 2, 0, 400)
    for (let i = 0; i < 20; i++) updateBall(b, p, DT)
    expect(b.vy).toBeGreaterThan(0)
  })
})

describe('터널링 방지', () => {
  it('아주 빠른 공도 막대를 통과하지 않는다', () => {
    const p = createPaddle()
    for (const speed of [1500, 4000, 9000]) {
      const b = movingBall(p.x + 20, p.y - 120, 0, speed)
      b.speed = speed
      let bounced = false
      for (let i = 0; i < 60 && !bounced; i++) {
        updateBall(b, p, DT)
        if (b.vy < 0) bounced = true
        expect(b.state).toBe('moving')
      }
      expect(bounced).toBe(true)
      expect(b.y + b.radius).toBeLessThanOrEqual(p.y + 1e-6)
    }
  })

  it('빠른 공이 벽을 통과하지 않는다', () => {
    const p = createPaddle()
    const b = movingBall(100, 300, -6000, -100)
    b.speed = Math.hypot(b.vx, b.vy)
    updateBall(b, p, DT)
    expect(b.x).toBeGreaterThanOrEqual(BALL_RADIUS)
    expect(b.x).toBeLessThanOrEqual(LOGICAL_WIDTH - BALL_RADIUS)
  })
})

describe('바닥 감지', () => {
  it('막대 아래로 떨어지면 lost 상태가 된다', () => {
    const p = createPaddle()
    const b = movingBall(100, p.y - 5, 0, 400) // 막대에서 멀리 떨어진 곳
    for (let i = 0; i < 300 && b.state === 'moving'; i++) updateBall(b, p, DT)
    expect(b.state).toBe('lost')
    expect(b.y - b.radius).toBeGreaterThan(LOGICAL_HEIGHT)
  })

  it('lost 상태의 공은 더 움직이지 않는다', () => {
    const p = createPaddle()
    const b = movingBall(100, LOGICAL_HEIGHT + 50, 0, 400)
    b.state = 'lost'
    const y = b.y
    updateBall(b, p, DT)
    expect(b.y).toBe(y)
  })
})
