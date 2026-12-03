import { describe, expect, it } from 'vitest'
import type { GameEvent } from '../game/game'
import { createAudioEngine } from './audio'
import { createVoiceLimiter } from './limiter'
import { SOUNDS } from './sounds'

const EVENTS: GameEvent[] = ['launch', 'wall', 'paddle', 'blockBreak', 'blockHard', 'itemPickup', 'lifeLost', 'stageClear', 'gameOver']

describe('효과음 정의', () => {
  it('모든 게임 이벤트에 소리가 있다', () => {
    for (const e of EVENTS) expect(SOUNDS[e].length).toBeGreaterThan(0)
  })
  it('소리마다 구성이 달라 서로 구분된다', () => {
    const sig = EVENTS.map((e) => JSON.stringify(SOUNDS[e]))
    expect(new Set(sig).size).toBe(EVENTS.length)
  })
})

describe('칩튠 파형', () => {
  it('효과음은 사각파, 삼각파, 노이즈만 쓰고 노이즈 채널이 있다', () => {
    const types = new Set(EVENTS.flatMap((e) => SOUNDS[e].map((t) => t.type)))
    expect([...types].every((t) => ['square', 'triangle', 'noise'].includes(t))).toBe(true)
    expect(types.has('noise')).toBe(true)
  })
})

describe('createVoiceLimiter', () => {
  it('같은 소리는 최소 간격 안에 다시 재생하지 않는다', () => {
    const l = createVoiceLimiter(0.04, 10)
    expect(l.tryPlay('a', 0, 0.1)).toBe(true)
    expect(l.tryPlay('a', 0.01, 0.1)).toBe(false)
    expect(l.tryPlay('a', 0.05, 0.1)).toBe(true)
  })
  it('다른 소리는 겹쳐서 재생할 수 있다', () => {
    const l = createVoiceLimiter(0.04, 10)
    expect(l.tryPlay('a', 0, 0.1)).toBe(true)
    expect(l.tryPlay('b', 0, 0.1)).toBe(true)
  })
  it('동시에 울리는 소리 수에 상한이 있고, 끝나면 다시 쓸 수 있다', () => {
    const l = createVoiceLimiter(0, 3)
    expect(l.tryPlay('a', 0, 1)).toBe(true)
    expect(l.tryPlay('b', 0, 1)).toBe(true)
    expect(l.tryPlay('c', 0, 1)).toBe(true)
    expect(l.tryPlay('d', 0.5, 1)).toBe(false)
    expect(l.tryPlay('d', 1.1, 1)).toBe(true)
  })
  it('공 6개가 같은 순간 부딪혀도 재생되는 소리는 상한 이하이다', () => {
    const l = createVoiceLimiter(0.04, 10)
    let played = 0
    for (let i = 0; i < 100; i++) if (l.tryPlay(i % 2 ? 'wall' : 'blockBreak', 0.001 * i, 0.1)) played++
    expect(played).toBeLessThanOrEqual(10)
  })
})

describe('오디오 엔진', () => {
  it('unlock 전에는 오류 없이 무음이다', () => {
    const a = createAudioEngine()
    expect(() => EVENTS.forEach((e) => a.play(e))).not.toThrow()
    expect(a.masterGain).toBeNull()
  })
})

describe('볼륨과 음소거 상태', () => {
  it('음소거를 켜고 꺼도 볼륨 값은 유지된다', () => {
    const a = createAudioEngine()
    a.setMasterVolume(0.3)
    a.toggleMute()
    expect(a.getState()).toEqual({ volume: 0.3, muted: true })
    a.toggleMute()
    expect(a.getState()).toEqual({ volume: 0.3, muted: false })
  })
  it('볼륨은 0~1로 제한되고 구독자에게 알린다', () => {
    const a = createAudioEngine()
    let n = 0
    const off = a.subscribe(() => n++)
    a.setMasterVolume(5)
    expect(a.getState().volume).toBe(1)
    a.setMasterVolume(-1)
    expect(a.getState().volume).toBe(0)
    off()
    a.setMasterVolume(0.5)
    expect(n).toBe(2)
  })
  it('unlock 전에 BGM을 지정하거나 pause해도 오류가 없다', () => {
    const a = createAudioEngine()
    expect(() => { a.setBgm('title'); a.setBgmPaused(true); a.setBgmPaused(false); a.setBgm(null) }).not.toThrow()
  })
})
