import type { ToriPose } from './art/tori'

/** 토리 애니메이션 상태. 게임 이벤트와 막대 움직임을 받아 지금 보여줄 포즈를 정한다. (그리기와 무관한 순수 로직) */
export const HIT_SEC = 0.18
export const CATCH_SEC = 0.35
export const VICTORY_SEC = 1.0
export const SLUMP_SEC = 1.4
export const IDLE_FRAME_SEC = 0.5
export const RUN_FRAME_SEC = 0.1
/** 이 시간 동안 움직임이 없으면 달리기를 멈춘다 */
const MOVE_HOLD_SEC = 0.12
/** 한 프레임에 이 거리(논리 px) 이상 움직이면 달리는 중 */
const MOVE_EPSILON = 0.3
export const VICTORY_JUMP_DOTS = 10

export type ToriEvent = 'paddle' | 'itemPickup' | 'lifeLost' | 'stageClear' | 'gameOver'

export interface ToriState {
  time: number
  facing: 1 | -1
  lastX: number | null
  moveHold: number
  hitLeft: number
  catchLeft: number
  victoryT: number | null
  /** 엉덩방아 경과 시간. null이면 아님 */
  slumpT: number | null
  /** gameOver면 계속 주저앉아 있는다 */
  slumpForever: boolean
}

export function createToriState(): ToriState {
  return { time: 0, facing: 1, lastX: null, moveHold: 0, hitLeft: 0, catchLeft: 0, victoryT: null, slumpT: null, slumpForever: false }
}

export function toriEvent(s: ToriState, e: ToriEvent): void {
  switch (e) {
    case 'paddle':
      s.hitLeft = HIT_SEC
      break
    case 'itemPickup':
      s.catchLeft = CATCH_SEC
      break
    case 'lifeLost':
      s.slumpT = 0
      s.victoryT = null
      break
    case 'gameOver':
      s.slumpT = 0
      s.slumpForever = true
      s.victoryT = null
      break
    case 'stageClear':
      s.victoryT = 0
      break
  }
}

/** 렌더 프레임마다 호출. dt는 pause 중 0이어야 한다. */
export function updateTori(s: ToriState, dt: number, paddleX: number): void {
  s.time += dt
  if (s.lastX !== null) {
    const dx = paddleX - s.lastX
    if (Math.abs(dx) > MOVE_EPSILON) {
      s.moveHold = MOVE_HOLD_SEC
      s.facing = dx > 0 ? 1 : -1
    }
  }
  s.lastX = paddleX
  if (dt <= 0) return
  s.moveHold = Math.max(0, s.moveHold - dt)
  s.hitLeft = Math.max(0, s.hitLeft - dt)
  s.catchLeft = Math.max(0, s.catchLeft - dt)
  if (s.victoryT !== null) {
    s.victoryT += dt
    if (s.victoryT >= VICTORY_SEC) s.victoryT = null
  }
  if (s.slumpT !== null) {
    s.slumpT += dt
    if (!s.slumpForever && s.slumpT >= SLUMP_SEC) s.slumpT = null
  }
}

export interface ToriFrame {
  pose: ToriPose
  frame: number
  /** 이동 방향이 왼쪽이면 좌우 반전 */
  flip: boolean
  /** 점프 높이(도트, 위쪽이 +) */
  jump: number
  /** 날아가는 안전모의 머리 기준 위치(도트). 엉덩방아 중에만 있다 */
  hat: { dx: number; dy: number } | null
}

/** 안전모가 포물선으로 날아가 바닥에 떨어진다. t는 엉덩방아 경과 시간. */
export function hatOffset(t: number, facing: 1 | -1): { dx: number; dy: number } {
  const dir = -facing
  const dx = Math.round(Math.min(t, 0.7) * 22) * dir
  const dy = Math.min(17, -Math.round(34 * t - 60 * t * t)) + 0 // + 0: -0 방지
  return { dx, dy }
}

/** 우선순위: 엉덩방아 > 클리어 점프 > 아이템 받기 > 공 타격 > 달리기 > 대기 */
export function toriFrame(s: ToriState): ToriFrame {
  const flip = s.facing === -1
  if (s.slumpT !== null) return { pose: 'slump', frame: 0, flip, jump: 0, hat: hatOffset(s.slumpT, s.facing) }
  if (s.victoryT !== null) {
    const jump = Math.round(Math.abs(Math.sin((Math.PI * s.victoryT) / (VICTORY_SEC / 2))) * VICTORY_JUMP_DOTS)
    return { pose: 'victory', frame: 0, flip: false, jump, hat: null }
  }
  if (s.catchLeft > 0) return { pose: 'catch', frame: 0, flip, jump: 0, hat: null }
  if (s.hitLeft > 0) return { pose: 'hit', frame: 0, flip, jump: 0, hat: null }
  if (s.moveHold > 0) return { pose: 'run', frame: Math.floor(s.time / RUN_FRAME_SEC) % 4, flip, jump: 0, hat: null }
  return { pose: 'idle', frame: Math.floor(s.time / IDLE_FRAME_SEC) % 2, flip, jump: 0, hat: null }
}
