import { describe, expect, it } from 'vitest'
import { BALL_SPEED } from '../config'
import { stageDifficulty } from './difficulty'

describe('stageDifficulty', () => {
  it('스테이지 1은 기본 속도이고 메탈·강화 블록이 없다', () => {
    const d = stageDifficulty(1)
    expect(d.ballSpeed).toBe(BALL_SPEED)
    expect(d.metalRatio).toBe(0)
    expect(d.reinforcedRatio).toBe(0)
  })

  it('스테이지 2는 속도 +5%, 메탈·강화 각각 3%이다', () => {
    const d = stageDifficulty(2)
    expect(d.ballSpeed).toBeCloseTo(BALL_SPEED * 1.05)
    expect(d.metalRatio).toBeCloseTo(0.03)
    expect(d.reinforcedRatio).toBeCloseTo(0.03)
  })

  it('스테이지 5는 속도 +20%, 강화 12%이고 메탈은 12%가 아니라 상한 10%이다', () => {
    const d = stageDifficulty(5)
    expect(d.ballSpeed).toBeCloseTo(BALL_SPEED * 1.2)
    expect(d.metalRatio).toBeCloseTo(0.1) // 12%가 아니라 상한 10%
    expect(d.reinforcedRatio).toBeCloseTo(0.12)
  })

  it('상한을 넘지 않는다: 속도 2배, 메탈 10%, 강화 30%', () => {
    const d = stageDifficulty(1000)
    expect(d.ballSpeed).toBeCloseTo(BALL_SPEED * 2)
    expect(d.metalRatio).toBeCloseTo(0.1)
    expect(d.reinforcedRatio).toBeCloseTo(0.3)
  })

  it('상한에 정확히 도달하는 스테이지에서도 넘지 않는다', () => {
    expect(stageDifficulty(21).ballSpeed).toBeCloseTo(BALL_SPEED * 2) // 1 + 0.05*20
    expect(stageDifficulty(22).ballSpeed).toBeCloseTo(BALL_SPEED * 2)
    expect(stageDifficulty(11).reinforcedRatio).toBeCloseTo(0.3)
    expect(stageDifficulty(12).reinforcedRatio).toBeCloseTo(0.3)
  })

  it('스테이지가 오를수록 값이 줄어들지 않는다', () => {
    let prev = stageDifficulty(1)
    for (let s = 2; s <= 60; s++) {
      const d = stageDifficulty(s)
      expect(d.ballSpeed).toBeGreaterThanOrEqual(prev.ballSpeed)
      expect(d.metalRatio).toBeGreaterThanOrEqual(prev.metalRatio)
      expect(d.reinforcedRatio).toBeGreaterThanOrEqual(prev.reinforcedRatio)
      prev = d
    }
  })

  it('1보다 작은 값이 들어와도 스테이지 1로 취급한다', () => {
    expect(stageDifficulty(0)).toEqual(stageDifficulty(1))
    expect(stageDifficulty(-3)).toEqual(stageDifficulty(1))
  })
})
