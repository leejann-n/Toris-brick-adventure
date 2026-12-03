import { describe, expect, it } from 'vitest'
import { consumeLaunch, createInputState, keyDown, keyUp, mouseMove, releaseAllKeys } from './input'

describe('input', () => {
  it('방향키를 누르고 떼면 상태가 바뀐다', () => {
    const s = createInputState()
    expect(keyDown(s, 'ArrowLeft')).toBe(true)
    expect(s.left).toBe(true)
    keyUp(s, 'ArrowLeft')
    expect(s.left).toBe(false)
  })

  it('방향키가 아닌 키는 무시한다', () => {
    const s = createInputState()
    expect(keyDown(s, 'a')).toBe(false)
    expect(s.lastDevice).toBeNull()
  })

  it('마지막 입력 장치를 기록한다', () => {
    const s = createInputState()
    mouseMove(s, 100)
    expect(s.lastDevice).toBe('mouse')
    keyDown(s, 'ArrowRight')
    expect(s.lastDevice).toBe('keyboard')
    mouseMove(s, 200)
    expect(s.lastDevice).toBe('mouse')
  })

  it('키를 떼는 것만으로는 장치 우선순위가 바뀌지 않는다', () => {
    const s = createInputState()
    keyDown(s, 'ArrowRight')
    keyUp(s, 'ArrowRight')
    expect(s.lastDevice).toBe('keyboard')
  })

  it('Space는 발사 입력으로 한 번만 소비된다', () => {
    const s = createInputState()
    expect(consumeLaunch(s)).toBe(false)
    expect(keyDown(s, ' ')).toBe(true)
    expect(s.lastDevice).toBeNull() // 막대 제어 장치에는 영향 없음
    expect(consumeLaunch(s)).toBe(true)
    expect(consumeLaunch(s)).toBe(false)
  })

  it('releaseAllKeys는 눌린 키를 모두 해제한다', () => {
    const s = createInputState()
    keyDown(s, 'ArrowLeft')
    keyDown(s, 'ArrowRight')
    releaseAllKeys(s)
    expect(s.left || s.right).toBe(false)
  })
})
