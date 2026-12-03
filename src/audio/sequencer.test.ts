import { describe, expect, it } from 'vitest'
import { createStepScheduler } from './sequencer'
import { TRACKS, noteFreq } from './tracks'

describe('createStepScheduler', () => {
  it('start 전에는 예약하지 않는다', () => {
    const s = createStepScheduler(0.1, 0.25)
    const got: number[] = []
    s.tick(0, 4, (i) => got.push(i))
    expect(got).toEqual([])
  })
  it('앞으로의 스텝을 순서대로 예약하고 곡 길이에서 처음으로 돌아간다', () => {
    const s = createStepScheduler(0.1, 0.25)
    s.start(0)
    const got: number[] = []
    s.tick(0, 3, (i) => got.push(i))
    s.tick(0.3, 3, (i) => got.push(i))
    expect(got.slice(0, 6)).toEqual([0, 1, 2, 0, 1, 2])
  })
  it('같은 시각에 tick을 다시 불러도 중복 예약하지 않는다', () => {
    const s = createStepScheduler(0.1, 0.25)
    s.start(0)
    const got: number[] = []
    s.tick(0, 8, (i) => got.push(i))
    const n = got.length
    s.tick(0, 8, (i) => got.push(i))
    expect(got.length).toBe(n)
  })
  it('stop 후 start하면 멈춘 스텝에서 이어간다 (pause)', () => {
    const s = createStepScheduler(0.1, 0.25)
    s.start(0)
    const got: number[] = []
    s.tick(0, 100, (i) => got.push(i))
    const last = s.index
    s.stop()
    s.tick(50, 100, (i) => got.push(i))
    expect(s.index).toBe(last)
    s.start(50)
    const resumed: number[] = []
    s.tick(50, 100, (i) => resumed.push(i))
    expect(resumed[0]).toBe(last)
  })
  it('rewind는 처음 스텝으로 되감는다', () => {
    const s = createStepScheduler(0.1, 0.25)
    s.start(0)
    s.tick(0, 100, () => {})
    s.rewind()
    expect(s.index).toBe(0)
  })
})

describe('BGM 곡', () => {
  const names = Object.keys(TRACKS) as (keyof typeof TRACKS)[]
  it('5곡(title + 테마 4곡)이 있고 모두 서로 다르다', () => {
    expect(names).toHaveLength(5)
    const sig = names.map((n) => JSON.stringify(TRACKS[n].lead))
    expect(new Set(sig).size).toBe(5)
  })
  it('각 곡의 멜로디와 베이스 길이가 같고 음이 유효하다', () => {
    for (const n of names) {
      const t = TRACKS[n]
      expect(t.bass).toHaveLength(t.lead.length)
      for (const f of [...t.lead, ...t.bass]) expect(Number.isFinite(f)).toBe(true)
      expect(t.lead.some((f) => f > 0)).toBe(true)
    }
  })
  it('음 이름을 주파수로 바꾼다', () => {
    expect(noteFreq('A4')).toBeCloseTo(440)
    expect(noteFreq('C4')).toBeCloseTo(261.63, 1)
    expect(noteFreq('Bb4')).toBeCloseTo(466.16, 1)
    expect(noteFreq('-')).toBe(0)
    expect(() => noteFreq('H9')).toThrow()
  })
  it('템포와 박자가 곡마다 다르다 (왈츠는 3스텝 마디)', () => {
    expect(TRACKS.meadow.stepSec).toBeLessThan(TRACKS.crystalCave.stepSec)
    expect(TRACKS.skyIsland.lead.length % 3).toBe(0)
  })
})
