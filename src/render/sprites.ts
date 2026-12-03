/**
 * 스프라이트 시스템. 스프라이트는 코드 안의 2차원 배열(팔레트 인덱스)로 정의하고,
 * 팔레트를 입혀 offscreen canvas에 한 번만 그린 뒤 캐시한다. 외부 이미지 파일은 쓰지 않는다.
 */

/** 투명 픽셀 */
export const TRANSPARENT = -1

/** 팔레트 인덱스 2차원 배열. pixels[y][x] */
export type PixelGrid = number[][]

/**
 * 문자열 행을 팔레트 인덱스 배열로 바꾼다. legend에 없는 글자('.' 포함)는 투명이다.
 * 모든 행의 길이가 같아야 한다.
 */
export function parseSprite(rows: string[], legend: Record<string, number>): PixelGrid {
  const width = rows[0]?.length ?? 0
  return rows.map((row, y) => {
    if (row.length !== width) throw new Error(`sprite row ${y} has length ${row.length}, expected ${width}`)
    return Array.from(row, (ch) => (ch in legend ? legend[ch] : TRANSPARENT))
  })
}

export function spriteSize(pixels: PixelGrid): { width: number; height: number } {
  return { width: pixels[0]?.length ?? 0, height: pixels.length }
}

/** 좌우 반전한 배열 */
export function flipGridX(pixels: PixelGrid): PixelGrid {
  return pixels.map((row) => [...row].reverse())
}

function createCanvas(width: number, height: number): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = width
  c.height = height
  return c
}

/** 팔레트를 입혀 offscreen canvas에 그린다. 도트 1칸 = 캔버스 1픽셀 (확대는 화면에 그릴 때 한다). */
export function bakeSprite(pixels: PixelGrid, palette: string[], flipX = false): HTMLCanvasElement {
  const grid = flipX ? flipGridX(pixels) : pixels
  const { width, height } = spriteSize(grid)
  const canvas = createCanvas(width, height)
  const ctx = canvas.getContext('2d')!
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = grid[y][x]
      if (idx === TRANSPARENT) continue
      ctx.fillStyle = palette[idx]
      ctx.fillRect(x, y, 1, 1)
    }
  }
  return canvas
}

/** 이름 + 팔레트 + 반전 여부로 구운 스프라이트를 캐시한다. 같은 조합은 다시 굽지 않는다. */
export function createSpriteCache() {
  const cache = new Map<string, HTMLCanvasElement>()
  let bakeCount = 0
  return {
    get(name: string, pixels: PixelGrid, palette: string[], flipX = false): HTMLCanvasElement {
      const key = `${name}|${palette.join(',')}|${flipX ? 1 : 0}`
      let c = cache.get(key)
      if (!c) {
        c = bakeSprite(pixels, palette, flipX)
        cache.set(key, c)
        bakeCount++
      }
      return c
    },
    /** 지금까지 실제로 구운 횟수 (캐시가 동작하는지 확인용) */
    get bakeCount(): number {
      return bakeCount
    },
  }
}

export type SpriteCache = ReturnType<typeof createSpriteCache>
