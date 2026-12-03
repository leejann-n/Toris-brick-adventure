import { describe, expect, it } from 'vitest'
import { LOGICAL_HEIGHT, LOGICAL_WIDTH } from '../config'
import { clientToLogical, computeScale } from './coords'

describe('computeScale', () => {
  it('가로가 더 좁으면 가로 기준으로 맞춘다', () => {
    expect(computeScale(640, 1000)).toBeCloseTo(0.5)
  })

  it('세로가 더 좁으면 세로 기준으로 맞춘다', () => {
    expect(computeScale(3000, 360)).toBeCloseTo(0.5)
  })

  it('어떤 창 크기에서도 16:9 비율이 유지된다', () => {
    for (const [w, h] of [[1920, 1080], [800, 900], [1000, 300], [1366, 768]]) {
      const s = computeScale(w, h)
      expect((LOGICAL_WIDTH * s) / (LOGICAL_HEIGHT * s)).toBeCloseTo(16 / 9)
    }
  })

  it('크기가 0 이하면 0을 돌려준다', () => {
    expect(computeScale(0, 100)).toBe(0)
  })
})

describe('clientToLogical', () => {
  const rect = { left: 100, top: 50, width: 640, height: 360 } // 0.5배

  it('왼쪽 위 모서리는 (0,0)', () => {
    expect(clientToLogical(100, 50, rect)).toEqual({ x: 0, y: 0 })
  })

  it('오른쪽 아래 모서리는 (1280,720)', () => {
    const p = clientToLogical(740, 410, rect)
    expect(p.x).toBeCloseTo(LOGICAL_WIDTH)
    expect(p.y).toBeCloseTo(LOGICAL_HEIGHT)
  })

  it('중앙은 (640,360)', () => {
    const p = clientToLogical(420, 230, rect)
    expect(p.x).toBeCloseTo(640)
    expect(p.y).toBeCloseTo(360)
  })

  it('영역 크기가 0이면 (0,0)', () => {
    expect(clientToLogical(10, 10, { left: 0, top: 0, width: 0, height: 0 })).toEqual({ x: 0, y: 0 })
  })
})
