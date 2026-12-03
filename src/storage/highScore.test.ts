import { describe, expect, it } from 'vitest'
import { loadHighScore, saveHighScore, type KeyValueStore } from './highScore'

const fake = (): KeyValueStore & { data: Record<string, string> } => {
  const data: Record<string, string> = {}
  return { data, getItem: (k) => data[k] ?? null, setItem: (k, v) => void (data[k] = v) }
}

describe('highScore', () => {
  it('저장된 값이 없으면 0', () => {
    expect(loadHighScore(fake())).toBe(0)
  })
  it('더 높을 때만 저장하고, 새로고침(다시 읽기) 후에도 남는다', () => {
    const s = fake()
    expect(saveHighScore(500, s)).toBe(true)
    expect(saveHighScore(300, s)).toBe(false)
    expect(saveHighScore(500, s)).toBe(false)
    expect(loadHighScore(s)).toBe(500)
    expect(saveHighScore(900, s)).toBe(true)
    expect(loadHighScore(s)).toBe(900)
  })
  it('깨진 값이나 접근 오류에도 죽지 않는다', () => {
    const s = fake()
    s.data['blockBreaker.highScore'] = 'abc'
    expect(loadHighScore(s)).toBe(0)
    const broken: KeyValueStore = { getItem: () => { throw new Error('x') }, setItem: () => { throw new Error('x') } }
    expect(loadHighScore(broken)).toBe(0)
    expect(saveHighScore(10, broken)).toBe(false)
    expect(loadHighScore(null)).toBe(0)
  })
})
