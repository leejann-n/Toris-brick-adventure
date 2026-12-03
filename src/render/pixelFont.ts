/** Press Start 2P (OFL). 파일은 public/fonts에 있고 src/index.css의 @font-face로 등록한다. 외부 CDN은 쓰지 않는다. */
export const PIXEL_FONT_FAMILY = '"Press Start 2P"'

/** 이 글꼴은 모든 글자의 가로 폭이 글자 크기(1em)와 같다. */
export function pixelTextWidth(text: string, size: number): number {
  return text.length * size
}

interface FontSet {
  load(font: string): Promise<unknown[]>
  check(font: string): boolean
}

let loading: Promise<boolean> | null = null

/** 글꼴 로딩을 시작하고(한 번만), 끝나면 성공 여부를 돌려준다. */
export function loadPixelFont(fonts: FontSet = document.fonts): Promise<boolean> {
  if (!loading) {
    loading = fonts
      .load(`16px ${PIXEL_FONT_FAMILY}`)
      .then((faces) => faces.length > 0)
      .catch(() => false)
  }
  return loading
}

/** 글꼴이 이미 사용 가능한지 */
export function isPixelFontReady(fonts: FontSet = document.fonts): boolean {
  return fonts.check(`16px ${PIXEL_FONT_FAMILY}`)
}

export interface PixelTextOptions {
  size?: number
  color?: string
  /** 그림자 색 (오른쪽 아래 1도트) */
  shadow?: string
  align?: 'left' | 'center' | 'right'
}

/** 글자를 굽는 함수. 기본 구현은 임시 캔버스에 그린 뒤 투명도를 0/255로 잘라 안티앨리어싱 번짐을 없앤다. */
export type TextBaker = (text: string, size: number, color: string) => CanvasImageSource

const bakedText = new Map<string, HTMLCanvasElement>()

export const bakeCrispText: TextBaker = (text, size, color) => {
  const key = `${size}|${color}|${text}`
  const hit = bakedText.get(key)
  if (hit) return hit
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, pixelTextWidth(text, size))
  canvas.height = size
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.font = `${size}px ${PIXEL_FONT_FAMILY}`
  ctx.textBaseline = 'top'
  ctx.fillStyle = color
  ctx.fillText(text, 0, 0)
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height)
  for (let i = 3; i < img.data.length; i += 4) img.data[i] = img.data[i] >= 200 ? 255 : 0
  ctx.putImageData(img, 0, 0)
  if (bakedText.size > 500) bakedText.clear() // 점수처럼 계속 바뀌는 글자로 메모리가 늘지 않게 한다
  bakedText.set(key, canvas)
  return canvas
}

/**
 * 도트 버퍼 위에 글자를 그린다. 글꼴 로딩이 끝나기 전에는 아무것도 그리지 않고 false를 돌려준다.
 * (로딩 전에 그리면 대체 글꼴로 그려지고, 이후에도 캔버스는 다시 그려지지 않으면 그대로 남기 때문)
 * 글자는 한 번 구워 캐시하고, 가장자리 번짐 없이 도트 그대로 그린다.
 */
export function drawPixelText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  { size = 8, color = '#fff', shadow, align = 'left' }: PixelTextOptions = {},
  fonts: FontSet = document.fonts,
  bake: TextBaker = bakeCrispText,
): boolean {
  if (!isPixelFontReady(fonts)) return false
  const w = pixelTextWidth(text, size)
  const left = align === 'center' ? Math.round(x - w / 2) : align === 'right' ? Math.round(x - w) : Math.round(x)
  const top = Math.round(y)
  if (shadow) ctx.drawImage(bake(text, size, shadow), left + 1, top + 1)
  ctx.drawImage(bake(text, size, color), left, top)
  return true
}
