import {
  BLOCK_COLORS,
  BLOCK_HEIGHT,
  BLOCK_WIDTH,
  GRID_COLS,
  GRID_ORIGIN_X,
  GRID_ORIGIN_Y,
  GRID_ROWS,
  STAGE_FILL_MAX_RATIO,
  STAGE_FILL_MIN_RATIO,
} from '../config'

export type BlockKind = 'normal' | 'reinforced' | 'metal'

export interface Block {
  col: number
  row: number
  x: number
  y: number
  width: number
  height: number
  kind: BlockKind
  /** 남은 타격 횟수. 메탈은 의미 없음(깨지지 않음) */
  hp: number
  color: string
  alive: boolean
}

export interface BlockHit {
  block: Block
  /** 이번 타격으로 완전히 깨졌는지 (메탈은 항상 false) */
  destroyed: boolean
}

export interface StageOptions {
  /** 배치된 블록 중 메탈 블록 비율 (0~1) */
  metalRatio: number
  /** 배치된 블록 중 강화 블록 비율 (0~1) */
  reinforcedRatio: number
}

export const REINFORCED_HP = 2
const TOTAL_CELLS = GRID_COLS * GRID_ROWS

/** 강화 블록이 1번 맞아 손상된 상태인지 */
export function isDamaged(b: Block): boolean {
  return b.kind === 'reinforced' && b.hp < REINFORCED_HP
}

/** 공에 한 번 맞은 처리. 일반은 파괴, 강화는 1타 후 손상·2타 후 파괴, 메탈은 변화 없음. */
export function applyHit(block: Block): BlockHit {
  if (block.kind === 'metal') return { block, destroyed: false }
  block.hp -= 1
  if (block.hp <= 0) {
    block.alive = false
    return { block, destroyed: true }
  }
  return { block, destroyed: false }
}

/** 파괴 가능한(메탈이 아닌) 살아있는 블록 수 */
export function countBreakable(blocks: Block[]): number {
  return blocks.filter((b) => b.alive && b.kind !== 'metal').length
}

function shuffle<T>(arr: T[], rng: () => number): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

/**
 * 12x8 그리드(96칸)의 40~70%를 랜덤으로 채워 블록을 만든다.
 * 종류 비율은 옵션으로 받고, 파괴 가능한 블록이 최소 1개는 있도록 보장한다.
 */
export function generateStage(options: StageOptions, rng: () => number = Math.random): Block[] {
  const minCount = Math.ceil(TOTAL_CELLS * STAGE_FILL_MIN_RATIO)
  const maxCount = Math.floor(TOTAL_CELLS * STAGE_FILL_MAX_RATIO)
  const count = minCount + Math.floor(rng() * (maxCount - minCount + 1))

  const cells = shuffle(Array.from({ length: TOTAL_CELLS }, (_, i) => i), rng).slice(0, count)

  const metalCount = Math.min(Math.round(count * options.metalRatio), count - 1) // 파괴 가능한 블록 1개 이상
  const breakable = count - metalCount
  const reinforcedCount = Math.min(Math.round(count * options.reinforcedRatio), breakable)

  // 종류를 섞어서 배정
  const kinds: BlockKind[] = [
    ...Array<BlockKind>(metalCount).fill('metal'),
    ...Array<BlockKind>(reinforcedCount).fill('reinforced'),
    ...Array<BlockKind>(count - metalCount - reinforcedCount).fill('normal'),
  ]
  shuffle(kinds, rng)

  return cells.map((cell, i) => {
    const col = cell % GRID_COLS
    const row = Math.floor(cell / GRID_COLS)
    const kind = kinds[i]
    return {
      col,
      row,
      x: GRID_ORIGIN_X + col * BLOCK_WIDTH,
      y: GRID_ORIGIN_Y + row * BLOCK_HEIGHT,
      width: BLOCK_WIDTH,
      height: BLOCK_HEIGHT,
      kind,
      hp: kind === 'reinforced' ? REINFORCED_HP : 1,
      color: BLOCK_COLORS[Math.floor(rng() * BLOCK_COLORS.length)],
      alive: true,
    }
  })
}
