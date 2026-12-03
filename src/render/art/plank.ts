import type { PixelGrid } from '../sprites'
import { createGrid, px, rect } from './grid'

/** 막대: 나무 판자 발판. 높이 4도트, 길이는 막대 길이에 맞춘다. 0 윤곽, 1 바탕, 2 윗면 하이라이트, 3 나뭇결, 4 못 */
export const PLANK_PALETTE = ['#4a2e12', '#b07a3a', '#d9a45e', '#8a5a26', '#5a5a5a']
export const PLANK_HEIGHT = 4

export function plankGrid(widthDots: number): PixelGrid {
  const w = Math.max(6, widthDots)
  const g = createGrid(w, PLANK_HEIGHT)
  rect(g, 0, 0, w, PLANK_HEIGHT, 1)
  rect(g, 0, 0, w, 1, 2)
  rect(g, 0, PLANK_HEIGHT - 1, w, 1, 0)
  rect(g, 0, 0, 1, PLANK_HEIGHT, 0)
  rect(g, w - 1, 0, 1, PLANK_HEIGHT, 0)
  for (let x = 4; x < w - 4; x += 7) {
    px(g, x, 1, 3); px(g, x + 1, 1, 3)
    px(g, x + 3, 2, 3); px(g, x + 4, 2, 3)
  }
  px(g, 2, 1, 4); px(g, w - 3, 1, 4) // 못
  return g
}
