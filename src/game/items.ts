import { ITEM_DROP_CHANCE, ITEM_FALL_SPEED, ITEM_GRAVITY, ITEM_INITIAL_SPEED, ITEM_RADIUS, LOGICAL_HEIGHT, PADDLE_HEIGHT } from '../config'
import type { Block } from './blocks'
import type { Paddle } from './paddle'

export type ItemType = 'multiBall' | 'speedUp' | 'speedDown' | 'paddleLong' | 'paddleShort' | 'scoreUp'

export const ITEM_TYPES: ItemType[] = ['multiBall', 'speedUp', 'speedDown', 'paddleLong', 'paddleShort', 'scoreUp']

export interface Item {
  type: ItemType
  x: number
  y: number
  /** 이전 update의 y (렌더링 보간용) */
  prevY: number
  /** 낙하 속도 (px/s) */
  vy: number
  radius: number
}

/** 블록 하나가 깨졌을 때 확률적으로 아이템을 만든다. 종류는 6종 동일 확률. */
export function maybeDropItem(block: Block, rng: () => number, chance: number = ITEM_DROP_CHANCE): Item | null {
  if (block.kind === 'metal') return null
  if (rng() >= chance) return null
  const type = ITEM_TYPES[Math.min(Math.floor(rng() * ITEM_TYPES.length), ITEM_TYPES.length - 1)]
  const x = block.x + block.width / 2
  const y = block.y + block.height / 2
  return { type, x, y, prevY: y, vy: ITEM_INITIAL_SPEED, radius: ITEM_RADIUS }
}

/** 중력으로 가속하며 낙하한다 (최대 속도 제한). */
export function updateItem(item: Item, dtSec: number): void {
  item.prevY = item.y
  item.vy = Math.min(item.vy + ITEM_GRAVITY * dtSec, ITEM_FALL_SPEED)
  item.y += item.vy * dtSec
}

/** 아이템(원)이 막대(사각형)와 닿았는지 */
export function itemTouchesPaddle(item: Item, paddle: Paddle): boolean {
  const left = paddle.x - paddle.width / 2
  const right = paddle.x + paddle.width / 2
  const cx = Math.min(Math.max(item.x, left), right)
  const cy = Math.min(Math.max(item.y, paddle.y), paddle.y + PADDLE_HEIGHT)
  return Math.hypot(item.x - cx, item.y - cy) <= item.radius
}

export function isItemOffScreen(item: Item): boolean {
  return item.y - item.radius > LOGICAL_HEIGHT
}

/**
 * 아이템 목록을 한 번 갱신한다. 막대에 닿은 아이템은 제거하고 습득 목록으로 돌려준다.
 * 화면 아래로 나간 아이템은 제거한다.
 */
export function updateItems(items: Item[], paddle: Paddle, dtSec: number): { remaining: Item[]; collected: Item[] } {
  const remaining: Item[] = []
  const collected: Item[] = []
  for (const it of items) {
    updateItem(it, dtSec)
    if (itemTouchesPaddle(it, paddle)) collected.push(it)
    else if (!isItemOffScreen(it)) remaining.push(it)
  }
  return { remaining, collected }
}
