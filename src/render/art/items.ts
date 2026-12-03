import type { ItemType } from '../../game/items'
import type { PixelGrid } from '../sprites'
import { createGrid, line, outline, px, rect } from './grid'

/** 아이템 도안: 16x16 도트. 종류마다 모양이 달라 한눈에 구분된다. */
export interface ItemArt {
  pixels: PixelGrid
  palette: string[]
}

function diamond(g: PixelGrid, cx: number, cy: number, c: number, hi: number): void {
  px(g, cx, cy - 2, c)
  rect(g, cx - 1, cy - 1, 3, 1, c)
  rect(g, cx - 2, cy, 5, 1, c)
  rect(g, cx - 1, cy + 1, 3, 1, c)
  px(g, cx, cy + 2, c)
  px(g, cx - 1, cy - 1, hi)
}

/** 공 분산: 세 갈래로 갈라진 별 */
function multiBall(): ItemArt {
  const g = createGrid(16, 16)
  line(g, 8, 8, 8, 5, 1); line(g, 8, 8, 4, 11, 1); line(g, 8, 8, 12, 11, 1)
  diamond(g, 8, 3, 1, 2); diamond(g, 3, 12, 1, 2); diamond(g, 13, 12, 1, 2)
  rect(g, 7, 7, 3, 3, 1); px(g, 7, 7, 3)
  return { pixels: outline(g, 0), palette: ['#6b4a00', '#ffd34d', '#fff3b0', '#ffffff'] }
}

/** 공 속도 +: 날개 달린 부츠 */
function speedUp(): ItemArt {
  const g = createGrid(16, 16)
  rect(g, 8, 2, 4, 8, 1) // 목
  rect(g, 7, 2, 6, 2, 5) // 금빛 단
  rect(g, 6, 10, 8, 3, 1) // 발
  rect(g, 6, 13, 8, 1, 0) // 밑창
  px(g, 9, 5, 2); px(g, 9, 6, 2)
  // 날개
  rect(g, 5, 3, 2, 1, 3); rect(g, 3, 4, 4, 1, 3); rect(g, 2, 5, 5, 1, 3); rect(g, 1, 6, 6, 1, 3); rect(g, 2, 7, 5, 1, 3); rect(g, 4, 8, 3, 1, 3)
  rect(g, 3, 5, 4, 1, 4); rect(g, 2, 7, 4, 1, 4)
  return { pixels: outline(g, 0), palette: ['#2b1a12', '#8b5a2b', '#c98f4f', '#ffffff', '#bfe0ff', '#ffd34d'] }
}

/** 공 속도 -: 모래시계 */
function speedDown(): ItemArt {
  const g = createGrid(16, 16)
  rect(g, 3, 1, 10, 2, 1); rect(g, 3, 13, 10, 2, 1) // 나무 받침
  rect(g, 4, 3, 8, 1, 3); rect(g, 5, 4, 6, 1, 3); rect(g, 6, 5, 4, 1, 3); rect(g, 7, 6, 2, 3, 3) // 위 유리
  rect(g, 6, 9, 4, 1, 3); rect(g, 5, 10, 6, 1, 3); rect(g, 4, 11, 8, 2, 3) // 아래 유리
  rect(g, 6, 4, 4, 1, 4); rect(g, 7, 5, 2, 1, 4) // 남은 모래
  px(g, 7, 8, 4); px(g, 8, 8, 4) // 떨어지는 모래
  rect(g, 6, 10, 4, 1, 4); rect(g, 5, 11, 6, 2, 4) // 쌓인 모래
  px(g, 5, 4, 5)
  return { pixels: outline(g, 0), palette: ['#2a2038', '#8b5a2b', '#c98f4f', '#bfe6ff', '#ffd34d', '#ffffff'] }
}

/** 막대 길이 +: 긴 나무 판자 */
function paddleLong(): ItemArt {
  const g = createGrid(16, 16)
  rect(g, 0, 5, 16, 6, 1)
  rect(g, 0, 5, 16, 1, 2)
  rect(g, 0, 10, 16, 1, 3)
  for (const [x, y] of [[4, 7], [5, 7], [10, 8], [11, 8], [7, 6]]) px(g, x, y, 3)
  px(g, 1, 7, 4); px(g, 14, 7, 4) // 못
  // 늘어남 표시: 양쪽 화살촉
  px(g, 0, 13, 2); px(g, 1, 12, 2); px(g, 1, 14, 2); rect(g, 2, 13, 12, 1, 2); px(g, 15, 13, 2); px(g, 14, 12, 2); px(g, 14, 14, 2)
  return { pixels: outline(g, 0), palette: ['#3a2208', '#b07a3a', '#d9a45e', '#8a5a26', '#cfcfcf'] }
}

/** 막대 길이 -: 부러진 판자 */
function paddleShort(): ItemArt {
  const g = createGrid(16, 16)
  rect(g, 0, 3, 6, 5, 1); rect(g, 0, 3, 6, 1, 2)
  px(g, 6, 4, 1); px(g, 6, 6, 1); px(g, 7, 5, 1); px(g, 6, 7, 3)
  rect(g, 10, 8, 6, 5, 1); rect(g, 10, 8, 6, 1, 2)
  px(g, 9, 9, 1); px(g, 9, 11, 1); px(g, 8, 10, 1); px(g, 9, 12, 3)
  px(g, 1, 5, 3); px(g, 2, 5, 3); px(g, 12, 10, 3); px(g, 13, 10, 3)
  px(g, 1, 6, 4); px(g, 14, 12, 4)
  // 부서진 조각
  px(g, 7, 9, 3); px(g, 8, 8, 3)
  return { pixels: outline(g, 0), palette: ['#3a2208', '#b07a3a', '#d9a45e', '#6b4318', '#cfcfcf'] }
}

/** 점수 +: 커다란 보석 */
function scoreUp(): ItemArt {
  const g = createGrid(16, 16)
  const rows: [number, number, number][] = [
    [2, 5, 10], [3, 3, 12], [4, 2, 13], [5, 1, 14], [6, 2, 13], [7, 3, 12], [8, 4, 11], [9, 5, 10], [10, 6, 9], [11, 7, 8],
  ]
  for (const [y, x0, x1] of rows) {
    const mid = (x0 + x1) / 2
    for (let x = x0; x <= x1; x++) px(g, x, y, x <= mid ? 1 : 4)
  }
  rect(g, 5, 2, 6, 1, 2) // 윗면 반사
  rect(g, 2, 5, 12, 1, 2) // 허리선
  px(g, 4, 3, 3); px(g, 5, 3, 3); px(g, 4, 4, 3)
  px(g, 13, 1, 3); px(g, 12, 2, 3); px(g, 14, 2, 3); px(g, 13, 3, 3) // 반짝임
  return { pixels: outline(g, 0), palette: ['#3a0a4a', '#ff5ad9', '#ffb0ef', '#ffffff', '#b2178f'] }
}

export const ITEM_ART: Record<ItemType, ItemArt> = {
  multiBall: multiBall(),
  speedUp: speedUp(),
  speedDown: speedDown(),
  paddleLong: paddleLong(),
  paddleShort: paddleShort(),
  scoreUp: scoreUp(),
}
export const ITEM_SIZE = 16
