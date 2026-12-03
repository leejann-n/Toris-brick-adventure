import { describe, expect, it } from 'vitest'
import { BLOCK_COLORS, BLOCK_HEIGHT, BLOCK_WIDTH, GRID_COLS, GRID_ORIGIN_X, GRID_ORIGIN_Y, GRID_ROWS } from '../config'
import { applyHit, countBreakable, generateStage, isDamaged, type Block } from './blocks'

/** 테스트용 시드 난수 (mulberry32) */
function seeded(seed: number): () => number {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const TOTAL = GRID_COLS * GRID_ROWS
const OPTS = { metalRatio: 0.1, reinforcedRatio: 0.2 }

function makeBlock(kind: Block['kind']): Block {
  return { col: 0, row: 0, x: 0, y: 0, width: BLOCK_WIDTH, height: BLOCK_HEIGHT, kind, hp: kind === 'reinforced' ? 2 : 1, color: '#fff', alive: true }
}

describe('generateStage 배치와 밀도', () => {
  it('블록 수는 항상 96칸의 40~70% 범위이다', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const n = generateStage(OPTS, seeded(seed)).length
      expect(n).toBeGreaterThanOrEqual(TOTAL * 0.4)
      expect(n).toBeLessThanOrEqual(TOTAL * 0.7)
    }
  })

  it('난수 양 끝값에서도 40~70%를 벗어나지 않는다', () => {
    const min = generateStage(OPTS, () => 0).length
    const max = generateStage(OPTS, () => 0.999999).length
    expect(min).toBeGreaterThanOrEqual(TOTAL * 0.4)
    expect(max).toBeLessThanOrEqual(TOTAL * 0.7)
    expect(max).toBeGreaterThan(min)
  })

  it('스테이지마다 블록 수가 달라질 수 있다', () => {
    const counts = new Set<number>()
    for (let seed = 1; seed <= 50; seed++) counts.add(generateStage(OPTS, seeded(seed)).length)
    expect(counts.size).toBeGreaterThan(5)
  })

  it('칸이 겹치지 않고 12x8 범위 안에 있으며 좌표가 칸과 일치한다', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const blocks = generateStage(OPTS, seeded(seed))
      const seen = new Set<number>()
      for (const b of blocks) {
        expect(b.col).toBeGreaterThanOrEqual(0)
        expect(b.col).toBeLessThan(GRID_COLS)
        expect(b.row).toBeGreaterThanOrEqual(0)
        expect(b.row).toBeLessThan(GRID_ROWS)
        expect(b.x).toBe(GRID_ORIGIN_X + b.col * BLOCK_WIDTH)
        expect(b.y).toBe(GRID_ORIGIN_Y + b.row * BLOCK_HEIGHT)
        const key = b.row * GRID_COLS + b.col
        expect(seen.has(key)).toBe(false)
        seen.add(key)
      }
    }
  })

  it('블록이 화면 가로 범위 안에 있다', () => {
    const blocks = generateStage(OPTS, seeded(7))
    for (const b of blocks) {
      expect(b.x).toBeGreaterThanOrEqual(0)
      expect(b.x + b.width).toBeLessThanOrEqual(1280)
    }
  })
})

describe('generateStage 종류 비율', () => {
  it('입력한 비율대로 메탈/강화/일반을 배치한다', () => {
    const blocks = generateStage({ metalRatio: 0.1, reinforcedRatio: 0.2 }, seeded(3))
    const n = blocks.length
    expect(blocks.filter((b) => b.kind === 'metal').length).toBe(Math.round(n * 0.1))
    expect(blocks.filter((b) => b.kind === 'reinforced').length).toBe(Math.round(n * 0.2))
    expect(blocks.filter((b) => b.kind === 'normal').length).toBe(n - Math.round(n * 0.1) - Math.round(n * 0.2))
  })

  it('비율이 0이면 일반 블록만 만든다', () => {
    const blocks = generateStage({ metalRatio: 0, reinforcedRatio: 0 }, seeded(5))
    expect(blocks.every((b) => b.kind === 'normal')).toBe(true)
  })

  it('메탈 비율을 100%로 줘도 파괴 가능한 블록이 최소 1개 있다', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const blocks = generateStage({ metalRatio: 1, reinforcedRatio: 0 }, seeded(seed))
      expect(countBreakable(blocks)).toBeGreaterThanOrEqual(1)
    }
  })

  it('메탈+강화 합이 100%를 넘어도 칸 수를 넘기지 않고 파괴 가능 블록이 있다', () => {
    const blocks = generateStage({ metalRatio: 0.8, reinforcedRatio: 0.8 }, seeded(11))
    expect(countBreakable(blocks)).toBeGreaterThanOrEqual(1)
    const kinds = blocks.length
    expect(kinds).toBeGreaterThanOrEqual(TOTAL * 0.4)
  })

  it('강화 블록 hp는 2, 나머지는 1이다', () => {
    const blocks = generateStage(OPTS, seeded(9))
    for (const b of blocks) expect(b.hp).toBe(b.kind === 'reinforced' ? 2 : 1)
  })

  it('일반 블록은 여러 색을 사용한다', () => {
    const blocks = generateStage({ metalRatio: 0, reinforcedRatio: 0 }, seeded(2))
    const colors = new Set(blocks.map((b) => b.color))
    expect(colors.size).toBeGreaterThanOrEqual(3)
    for (const c of colors) expect(BLOCK_COLORS).toContain(c)
  })
})

describe('applyHit', () => {
  it('일반 블록은 1번 맞으면 파괴된다', () => {
    const b = makeBlock('normal')
    const hit = applyHit(b)
    expect(hit.destroyed).toBe(true)
    expect(b.alive).toBe(false)
  })

  it('강화 블록은 1번 맞으면 남고 손상되며, 2번째에 파괴된다', () => {
    const b = makeBlock('reinforced')
    expect(isDamaged(b)).toBe(false)
    const first = applyHit(b)
    expect(first.destroyed).toBe(false)
    expect(b.alive).toBe(true)
    expect(isDamaged(b)).toBe(true)
    const second = applyHit(b)
    expect(second.destroyed).toBe(true)
    expect(b.alive).toBe(false)
  })

  it('메탈 블록은 몇 번을 맞아도 변하지 않는다', () => {
    const b = makeBlock('metal')
    for (let i = 0; i < 20; i++) {
      expect(applyHit(b).destroyed).toBe(false)
    }
    expect(b.alive).toBe(true)
    expect(b.hp).toBe(1)
    expect(isDamaged(b)).toBe(false)
  })
})
