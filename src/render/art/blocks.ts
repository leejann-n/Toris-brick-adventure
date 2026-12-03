import type { PixelGrid } from '../sprites'
import { darken, lighten } from './colors'
import { createGrid, line, px, rect } from './grid'

/**
 * 블록 도안: 24x8 도트 (오른쪽 열과 아래 행은 이웃 블록과의 틈이라 비워 둔다. 실제 모양은 23x7).
 */

/** 일반 블록: 벽돌 무늬. 색은 팔레트로 바꿔 입힌다. 0 윤곽, 1 바탕, 2 하이라이트, 3 줄눈/그늘 */
function buildBrick(): PixelGrid {
  const g = createGrid(24, 8)
  rect(g, 0, 0, 23, 7, 0)
  rect(g, 1, 1, 21, 5, 1)
  rect(g, 1, 1, 21, 1, 2)
  rect(g, 1, 3, 21, 1, 3)
  rect(g, 1, 5, 21, 1, 3)
  px(g, 11, 2, 3)
  px(g, 5, 4, 3); px(g, 17, 4, 3)
  return g
}
export const BRICK_PIXELS = buildBrick()
export function brickPalette(color: string): string[] {
  return [darken(color, 0.5), color, lighten(color, 0.4), darken(color, 0.22)]
}

/** 강화 블록: 테두리가 두꺼운 원석 블록. 0 테두리, 1 돌, 2 돌 하이라이트, 3 원석, 4 원석 반짝임, 5 금, 6 원석 그늘 */
export const GEM_PALETTE = ['#222a55', '#566bb0', '#8fa3e6', '#6df5ff', '#ffffff', '#10142c', '#2aa5c8']
function buildGemBlock(sparkle: boolean, damaged: boolean): PixelGrid {
  const g = createGrid(24, 8)
  rect(g, 0, 0, 23, 7, 0)
  rect(g, 2, 2, 19, 3, 1)
  rect(g, 2, 2, 19, 1, 2)
  px(g, 4, 3, 2); px(g, 18, 3, 2)
  // 안쪽 원석
  rect(g, 10, 2, 3, 1, 3)
  rect(g, 9, 3, 5, 1, 3)
  rect(g, 10, 4, 3, 1, 6)
  px(g, 10, 3, 4)
  if (sparkle) {
    px(g, 11, 3, 4); px(g, 12, 2, 4)
    px(g, 8, 3, 4); px(g, 14, 3, 4)
  }
  if (damaged) {
    line(g, 6, 1, 8, 3, 5); line(g, 8, 3, 7, 5, 5)
    line(g, 15, 3, 17, 5, 5); px(g, 16, 2, 5)
    px(g, 12, 3, 4) // 금 사이로 원석이 더 밝게
  }
  return g
}
/** [온전-기본, 온전-반짝임, 손상-기본, 손상-반짝임] */
export const GEM_FRAMES = [buildGemBlock(false, false), buildGemBlock(true, false), buildGemBlock(false, true), buildGemBlock(true, true)]

/** 메탈 블록: 리벳이 박힌 강철. 0 윤곽, 1 바탕, 2 하이라이트, 3 리벳, 4 흰색, 5 그늘 */
export const METAL_PALETTE = ['#3c434c', '#9aa3b0', '#e6e9ee', '#2a2f36', '#ffffff', '#6b7380']
function buildMetal(flash: boolean): PixelGrid {
  const g = createGrid(24, 8)
  rect(g, 0, 0, 23, 7, 0)
  if (flash) {
    rect(g, 1, 1, 21, 5, 4)
    return g
  }
  rect(g, 1, 1, 21, 5, 1)
  rect(g, 1, 1, 21, 1, 2)
  rect(g, 1, 5, 21, 1, 5)
  px(g, 3, 3, 3); px(g, 19, 3, 3)
  line(g, 8, 4, 11, 2, 2)
  return g
}
export const METAL_PIXELS = buildMetal(false)
export const METAL_FLASH_PIXELS = buildMetal(true)
