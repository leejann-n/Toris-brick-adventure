import { LOGICAL_HEIGHT, LOGICAL_WIDTH } from '../config'

export interface Point {
  x: number
  y: number
}

export interface Rect {
  left: number
  top: number
  width: number
  height: number
}

/** 뷰포트 안에 16:9 논리 영역이 들어가도록 하는 배율. */
export function computeScale(viewportWidth: number, viewportHeight: number): number {
  if (viewportWidth <= 0 || viewportHeight <= 0) return 0
  return Math.min(viewportWidth / LOGICAL_WIDTH, viewportHeight / LOGICAL_HEIGHT)
}

/** 화면(클라이언트) 좌표를 논리 좌표(1280x720)로 변환한다. rect는 스케일된 논리 영역의 화면상 사각형. */
export function clientToLogical(clientX: number, clientY: number, rect: Rect): Point {
  if (rect.width <= 0 || rect.height <= 0) return { x: 0, y: 0 }
  return {
    x: ((clientX - rect.left) / rect.width) * LOGICAL_WIDTH,
    y: ((clientY - rect.top) / rect.height) * LOGICAL_HEIGHT,
  }
}
