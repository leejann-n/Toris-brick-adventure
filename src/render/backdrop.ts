import type { ThemePalette } from '../theme/palettes'
import { mix } from './art/colors'
import { parseSprite } from './sprites'

/** 하늘을 위에서 아래로 8단계 띠로 칠한다 (도트 느낌의 단계 그라데이션). */
export function drawSkyBands(ctx: CanvasRenderingContext2D, theme: ThemePalette, w: number, h: number, bands = 8): void {
  const bandH = Math.ceil(h / bands)
  for (let i = 0; i < bands; i++) {
    ctx.fillStyle = mix(theme.skyTop, theme.skyBottom, i / (bands - 1))
    ctx.fillRect(0, i * bandH, w, bandH)
  }
}

const CLOUD = parseSprite(
  ['....xxxx......', '..xxxxxxxx....', '.xxxxxxxxxxxx.', 'xxxxxxxxxxxxxx', '.xxxxxxxxxxxx.'],
  { x: 0 },
)

function drawGrid(ctx: CanvasRenderingContext2D, g: number[][], x: number, y: number, color: string): void {
  ctx.fillStyle = color
  for (let yy = 0; yy < g.length; yy++) for (let xx = 0; xx < g[yy].length; xx++) if (g[yy][xx] >= 0) ctx.fillRect(x + xx, y + yy, 1, 1)
}

function drawTree(ctx: CanvasRenderingContext2D, x: number, groundY: number, crown: string, trunk: string): void {
  ctx.fillStyle = trunk
  ctx.fillRect(x + 3, groundY - 5, 2, 5)
  ctx.fillStyle = crown
  ctx.fillRect(x + 1, groundY - 12, 6, 8)
  ctx.fillRect(x, groundY - 10, 8, 4)
  ctx.fillRect(x + 2, groundY - 14, 4, 2)
}

/** 초원 풍경 (title 화면용): 하늘, 흰 구름, 초록 언덕, 나무 실루엣. 도트 버퍼(320x180) 좌표. */
export function drawMeadowBackdrop(ctx: CanvasRenderingContext2D, theme: ThemePalette, w: number, h: number): void {
  drawSkyBands(ctx, theme, w, h)
  for (const [x, y] of [[20, 22], [120, 40], [210, 16], [270, 52], [70, 64]]) {
    drawGrid(ctx, CLOUD, x + 1, y + 1, 'rgba(120,170,220,0.45)')
    drawGrid(ctx, CLOUD, x, y, '#ffffff')
  }
  // 먼 언덕, 가까운 언덕
  for (let x = 0; x < w; x++) {
    const far = 112 + Math.round(7 * Math.sin(x / 31))
    ctx.fillStyle = theme.far
    ctx.fillRect(x, far, 1, h - far)
    const mid = 132 + Math.round(6 * Math.sin(x / 19 + 1.3))
    ctx.fillStyle = theme.mid
    ctx.fillRect(x, mid, 1, h - mid)
  }
  // 나무 실루엣
  for (const x of [14, 52, 96, 232, 284, 306]) drawTree(ctx, x, 140 + Math.round(6 * Math.sin(x / 19 + 1.3)), theme.near, '#5a3a1a')
  // 앞쪽 풀밭
  ctx.fillStyle = theme.near
  ctx.fillRect(0, 164, w, h - 164)
  ctx.fillStyle = theme.mid
  for (let x = 0; x < w; x += 6) ctx.fillRect(x, 164, 3, 1)
}
