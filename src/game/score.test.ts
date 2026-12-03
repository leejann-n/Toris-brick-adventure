import { describe, expect, it } from 'vitest'
import { BLOCK_SCORE } from '../config'
import { applyHit, type Block } from './blocks'
import { addHits, createScore, scoreForHit } from './score'

function makeBlock(kind: Block['kind']): Block {
  return { col: 0, row: 0, x: 0, y: 0, width: 96, height: 32, kind, hp: kind === 'reinforced' ? 2 : 1, color: '#fff', alive: true }
}

describe('score', () => {
  it('일반 블록이 깨지면 100점이다', () => {
    const s = createScore()
    addHits(s, [applyHit(makeBlock('normal'))])
    expect(s.value).toBe(BLOCK_SCORE)
    expect(BLOCK_SCORE).toBe(100)
  })

  it('강화 블록은 첫 타격 0점, 두 번째 타격 100점이다', () => {
    const s = createScore()
    const b = makeBlock('reinforced')
    addHits(s, [applyHit(b)])
    expect(s.value).toBe(0)
    addHits(s, [applyHit(b)])
    expect(s.value).toBe(100)
  })

  it('메탈 블록은 점수가 오르지 않는다', () => {
    const s = createScore()
    const b = makeBlock('metal')
    for (let i = 0; i < 5; i++) addHits(s, [applyHit(b)])
    expect(s.value).toBe(0)
  })

  it('한 번에 여러 블록이 깨지면 합산한다', () => {
    const s = createScore()
    const gained = addHits(s, [applyHit(makeBlock('normal')), applyHit(makeBlock('normal')), applyHit(makeBlock('metal'))])
    expect(gained).toBe(200)
    expect(s.value).toBe(200)
  })

  it('scoreForHit은 파괴되지 않은 타격에 0을 준다', () => {
    expect(scoreForHit({ block: makeBlock('normal'), destroyed: false })).toBe(0)
  })
})
