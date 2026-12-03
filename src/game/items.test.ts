import { describe, expect, it } from 'vitest'
import { ITEM_FALL_SPEED, LOGICAL_HEIGHT, PADDLE_Y } from '../config'
import type { Block } from './blocks'
import { createGame, loseLife, nextStage, updateGame } from './game'
import { createInputState } from './input'
import { ITEM_TYPES, itemTouchesPaddle, maybeDropItem, updateItem, updateItems, type Item } from './items'
import { createPaddle } from './paddle'

const blk = (kind: Block['kind']): Block => ({ col: 0, row: 0, x: 100, y: 100, width: 96, height: 32, kind, hp: 1, color: '#fff', alive: false })
const seq = (...v: number[]) => { let i = 0; return () => v[i++ % v.length] }
const item = (o: Partial<Item> = {}): Item => ({ type: 'scoreUp', x: 640, y: 300, prevY: 300, vy: 30, radius: 16, ...o })

describe('maybeDropItem', () => {
  it('확률 미만이면 드롭, 이상이면 드롭 없음', () => {
    expect(maybeDropItem(blk('normal'), seq(0.149, 0), 0.15)).not.toBeNull()
    expect(maybeDropItem(blk('normal'), seq(0.15, 0), 0.15)).toBeNull()
  })
  it('블록 중앙에서 생성된다', () => {
    const it = maybeDropItem(blk('normal'), seq(0, 0))!
    expect(it.x).toBe(148)
    expect(it.y).toBe(116)
  })
  it('메탈 블록에서는 나오지 않는다', () => {
    expect(maybeDropItem(blk('metal'), seq(0, 0))).toBeNull()
  })
  it('6종이 동일 확률로 나온다', () => {
    const counts = new Map<string, number>()
    for (let i = 0; i < ITEM_TYPES.length; i++) {
      const it = maybeDropItem(blk('normal'), seq(0, (i + 0.5) / ITEM_TYPES.length))!
      counts.set(it.type, (counts.get(it.type) ?? 0) + 1)
    }
    expect(counts.size).toBe(6)
  })
  it('실제 난수로 약 15%가 드롭된다', () => {
    let n = 0
    for (let i = 0; i < 20000; i++) if (maybeDropItem(blk('normal'), Math.random)) n++
    expect(n / 20000).toBeGreaterThan(0.135)
    expect(n / 20000).toBeLessThan(0.165)
  })
})

describe('낙하', () => {
  it('가속되며 떨어지고 최대 속도를 넘지 않는다', () => {
    const it = item()
    updateItem(it, 0.1)
    const v1 = it.vy
    updateItem(it, 0.1)
    expect(it.vy).toBeGreaterThan(v1)
    for (let i = 0; i < 1000; i++) updateItem(it, 0.1)
    expect(it.vy).toBe(ITEM_FALL_SPEED)
  })
})

describe('습득/제거', () => {
  it('막대에 닿으면 습득되어 목록에서 사라진다', () => {
    const p = createPaddle()
    const { remaining, collected } = updateItems([item({ x: p.x, y: PADDLE_Y - 10 })], p, 1 / 120)
    expect(collected).toHaveLength(1)
    expect(remaining).toHaveLength(0)
  })
  it('막대 밖이면 닿지 않는다', () => {
    const p = createPaddle()
    expect(itemTouchesPaddle(item({ x: p.x + 300, y: PADDLE_Y }), p)).toBe(false)
  })
  it('막대를 놓치면 화면 아래에서 제거된다', () => {
    const p = createPaddle()
    let items = [item({ x: 50, y: LOGICAL_HEIGHT + 30 })]
    items = updateItems(items, p, 1 / 120).remaining
    expect(items).toHaveLength(0)
  })
})

describe('게임 연동', () => {
  it('습득 시 onItemCollected 훅이 호출된다', () => {
    const got: string[] = []
    const g = createGame({ hooks: { onItemCollected: (_g, i) => got.push(i.type) } })
    g.items.push(item({ type: 'speedUp', x: g.paddle.x, y: PADDLE_Y - 5 }))
    updateGame(g, createInputState(), 1 / 120)
    expect(got).toEqual(['speedUp'])
    expect(g.items).toHaveLength(0)
  })
  it('LIFE 상실과 스테이지 전환에도 낙하 중인 아이템이 유지된다', () => {
    const g = createGame()
    g.items.push(item())
    loseLife(g)
    expect(g.items).toHaveLength(1)
    nextStage(g)
    expect(g.items).toHaveLength(1)
  })
})
