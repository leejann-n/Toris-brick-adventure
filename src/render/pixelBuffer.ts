import { LOGICAL_HEIGHT, LOGICAL_WIDTH, PIXEL_BUFFER_HEIGHT, PIXEL_BUFFER_WIDTH, PIXEL_SCALE } from '../config'

/** 논리 좌표(1280x720)를 도트 좌표(320x180)로. 도트 격자에 맞춰 반올림한다. */
export function toDot(logical: number): number {
  return Math.round(logical / PIXEL_SCALE)
}

/** 논리 길이를 도트 수로 (최소 1). */
export function toDotLength(logical: number): number {
  return Math.max(1, Math.round(logical / PIXEL_SCALE))
}

export interface PixelBuffer {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  /** 내부 버퍼를 정수 배율(4배)로 화면 캔버스에 그린다. 도트가 번지지 않는다. */
  present(target: CanvasRenderingContext2D): void
}

/** 320x180 내부 버퍼. 모든 게임 그림은 여기에 그리고 한 번에 4배로 확대해 보여준다. */
export function createPixelBuffer(): PixelBuffer {
  const canvas = document.createElement('canvas')
  canvas.width = PIXEL_BUFFER_WIDTH
  canvas.height = PIXEL_BUFFER_HEIGHT
  // alpha를 끄면(불투명) 브라우저가 글자에 서브픽셀(LCD) 번짐을 넣으므로 기본(투명 허용) 캔버스를 쓴다.
  const ctx = canvas.getContext('2d')!
  ctx.imageSmoothingEnabled = false
  return {
    canvas,
    ctx,
    present(target) {
      target.imageSmoothingEnabled = false
      target.drawImage(canvas, 0, 0, PIXEL_BUFFER_WIDTH, PIXEL_BUFFER_HEIGHT, 0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT)
    },
  }
}
