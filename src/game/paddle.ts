import { LOGICAL_WIDTH, PADDLE_SPEED, PADDLE_WIDTH, PADDLE_Y } from '../config'
import type { InputState } from './input'

export interface Paddle {
  /** 중심 x (논리 좌표) */
  x: number
  /** 이전 update의 x (렌더링 보간용) */
  prevX: number
  y: number
  width: number
}

export function createPaddle(): Paddle {
  const x = LOGICAL_WIDTH / 2
  return { x, prevX: x, y: PADDLE_Y, width: PADDLE_WIDTH }
}

/** 막대가 좌우 벽 안쪽에 머물도록 중심 x를 제한한다. */
export function clampPaddleX(x: number, width: number): number {
  const half = width / 2
  return Math.min(Math.max(x, half), LOGICAL_WIDTH - half)
}

/** 가장 최근에 입력된 장치가 막대를 제어한다. */
export function updatePaddle(p: Paddle, input: InputState, dtSec: number): void {
  p.prevX = p.x
  if (input.lastDevice === 'keyboard') {
    const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0)
    p.x += dir * PADDLE_SPEED * dtSec
  } else if (input.lastDevice === 'mouse' && input.mouseX !== null) {
    p.x = input.mouseX
  }
  p.x = clampPaddleX(p.x, p.width)
}
