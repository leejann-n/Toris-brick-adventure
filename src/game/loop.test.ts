import { describe, expect, it } from 'vitest'
import { createFixedStepper } from './loop'

describe('createFixedStepper', () => {
  it('경과 시간에 비례해 update 횟수를 낸다', () => {
    const s = createFixedStepper(0.1, 1)
    expect(s.advance(0.35)).toBe(3)
    expect(s.alpha).toBeCloseTo(0.5)
  })

  it('프레임 간격이 달라도 총 update 횟수는 총 시간에 비례한다', () => {
    const a = createFixedStepper(0.01)
    const b = createFixedStepper(0.01)
    let countA = 0
    let countB = 0
    for (let i = 0; i < 100; i++) countA += a.advance(0.007)
    for (let i = 0; i < 10; i++) countB += b.advance(0.07)
    expect(countA).toBe(countB)
  })

  it('너무 긴 프레임은 상한으로 잘라 폭주를 막는다', () => {
    const s = createFixedStepper(0.1, 0.5)
    expect(s.advance(10)).toBe(5)
  })

  it('음수 시간은 무시한다', () => {
    const s = createFixedStepper(0.1)
    expect(s.advance(-1)).toBe(0)
  })

  it('reset하면 누적이 사라진다', () => {
    const s = createFixedStepper(0.1)
    s.advance(0.05)
    s.reset()
    expect(s.alpha).toBe(0)
  })
})
