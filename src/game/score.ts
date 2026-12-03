import { BLOCK_SCORE } from '../config'
import type { BlockHit } from './blocks'

export interface Score {
  value: number
}

export function createScore(): Score {
  return { value: 0 }
}

/** 블록 타격 결과에 대한 점수. 블록이 완전히 깨질 때만 BLOCK_SCORE (강화 블록은 두 번째 타격, 메탈은 0). */
export function scoreForHit(hit: BlockHit, perBlock: number = BLOCK_SCORE): number {
  return hit.destroyed ? perBlock : 0
}

export function addHits(score: Score, hits: BlockHit[], perBlock: number = BLOCK_SCORE): number {
  let gained = 0
  for (const h of hits) gained += scoreForHit(h, perBlock)
  score.value += gained
  return gained
}
