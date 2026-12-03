import { TRANSPARENT, type PixelGrid } from '../sprites'

/** 도트 그리기 도구. 스프라이트 도안(2차원 팔레트 인덱스 배열)을 코드로 그린다. */
export function createGrid(width: number, height: number): PixelGrid {
  return Array.from({ length: height }, () => new Array<number>(width).fill(TRANSPARENT))
}

export function px(g: PixelGrid, x: number, y: number, c: number): void {
  if (y >= 0 && y < g.length && x >= 0 && x < g[0].length) g[y][x] = c
}

export function rect(g: PixelGrid, x: number, y: number, w: number, h: number, c: number): void {
  for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) px(g, xx, yy, c)
}

/** 브레젠험 직선 */
export function line(g: PixelGrid, x0: number, y0: number, x1: number, y1: number, c: number): void {
  const dx = Math.abs(x1 - x0)
  const dy = -Math.abs(y1 - y0)
  const sx = x0 < x1 ? 1 : -1
  const sy = y0 < y1 ? 1 : -1
  let err = dx + dy
  let x = x0
  let y = y0
  for (;;) {
    px(g, x, y, c)
    if (x === x1 && y === y1) break
    const e2 = 2 * err
    if (e2 >= dy) {
      err += dy
      x += sx
    }
    if (e2 <= dx) {
      err += dx
      y += sy
    }
  }
}

/** 그려진 도트 주변(상하좌우)의 빈 칸에 윤곽 색을 채운 새 배열 */
export function outline(g: PixelGrid, c: number): PixelGrid {
  const out = g.map((row) => [...row])
  const h = g.length
  const w = g[0].length
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (g[y][x] !== TRANSPARENT) continue
      const near = (g[y - 1]?.[x] ?? TRANSPARENT) !== TRANSPARENT || (g[y + 1]?.[x] ?? TRANSPARENT) !== TRANSPARENT || (g[y][x - 1] ?? TRANSPARENT) !== TRANSPARENT || (g[y][x + 1] ?? TRANSPARENT) !== TRANSPARENT
      if (near) out[y][x] = c
    }
  }
  return out
}
