import { BLOCK_SCORE, EFFECT_DURATION_SEC, PADDLE_LONG_MULTIPLIER, PADDLE_SHORT_MULTIPLIER, PADDLE_WIDTH, SCORE_ITEM_MULTIPLIER, SPEED_ITEM_MULTIPLIER } from '../config'
import type { ItemType } from './items'

export type SpeedLevel = 'normal' | 'fast' | 'slow'
export type PaddleEffect = 'long' | 'short' | null

/** 아이템 효과 상태 (순수 데이터). 시간은 게임 시간(update 단위)으로만 흐른다. */
export interface Effects {
  /** 공 속도 상태. 지속 시간 없음 */
  speed: SpeedLevel
  /** 막대 길이 상태와 남은 시간(초) */
  paddle: PaddleEffect
  paddleSec: number
  /** 점수 + 남은 시간(초). 0이면 꺼짐 */
  scoreSec: number
}

export function createEffects(): Effects {
  return { speed: 'normal', paddle: null, paddleSec: 0, scoreSec: 0 }
}

/**
 * 아이템 습득을 효과 상태에 반영한다. 공 분산은 상태가 없으므로 여기서 다루지 않는다.
 * - 공 속도: 누적 없음. 반대 아이템이면 기본으로 돌아온다.
 * - 막대 길이: 반대 아이템이면 상쇄(기본), 같은 아이템이면 10초로 갱신.
 * - 점수 +: 10초로 갱신.
 */
export function applyItemEffect(e: Effects, type: ItemType): void {
  switch (type) {
    case 'speedUp':
      e.speed = e.speed === 'slow' ? 'normal' : 'fast'
      break
    case 'speedDown':
      e.speed = e.speed === 'fast' ? 'normal' : 'slow'
      break
    case 'paddleLong':
      applyPaddle(e, 'long', 'short')
      break
    case 'paddleShort':
      applyPaddle(e, 'short', 'long')
      break
    case 'scoreUp':
      e.scoreSec = EFFECT_DURATION_SEC
      break
    case 'multiBall':
      break
  }
}

function applyPaddle(e: Effects, kind: 'long' | 'short', opposite: 'long' | 'short'): void {
  if (e.paddle === opposite) {
    e.paddle = null
    e.paddleSec = 0
  } else {
    e.paddle = kind
    e.paddleSec = EFFECT_DURATION_SEC
  }
}

/** 게임 시간 dtSec만큼 타이머를 줄이고, 만료된 효과를 끈다. */
export function tickEffects(e: Effects, dtSec: number): void {
  if (e.paddle) {
    e.paddleSec -= dtSec
    if (e.paddleSec <= 1e-9) {
      e.paddle = null
      e.paddleSec = 0
    }
  }
  if (e.scoreSec > 0) {
    e.scoreSec -= dtSec
    if (e.scoreSec <= 1e-9) e.scoreSec = 0
  }
}

/** LIFE 상실, 스테이지 클리어 때: 공 속도만 기본으로 되돌린다. (막대·점수 효과는 남은 시간 유지) */
export function resetSpeedEffect(e: Effects): void {
  e.speed = 'normal'
}

export function speedMultiplier(e: Effects): number {
  return e.speed === 'fast' ? SPEED_ITEM_MULTIPLIER : e.speed === 'slow' ? 1 / SPEED_ITEM_MULTIPLIER : 1
}

export function paddleWidth(e: Effects): number {
  return e.paddle === 'long' ? PADDLE_WIDTH * PADDLE_LONG_MULTIPLIER : e.paddle === 'short' ? PADDLE_WIDTH * PADDLE_SHORT_MULTIPLIER : PADDLE_WIDTH
}

/** 블록 하나가 깨질 때 받는 점수 */
export function blockScore(e: Effects): number {
  return e.scoreSec > 0 ? BLOCK_SCORE * SCORE_ITEM_MULTIPLIER : BLOCK_SCORE
}

/** HUD 표시용 요약. 남은 시간은 올림한 초라서 1초에 한 번만 값이 바뀐다. */
export interface EffectsHud {
  speed: SpeedLevel
  paddle: PaddleEffect
  paddleSec: number
  scoreSec: number
}

/** 남은 시간을 올림한 초로 (음수·-0 방지) */
function ceilSec(sec: number): number {
  return Math.max(0, Math.ceil(sec - 1e-9)) + 0
}

export function snapshotEffects(e: Effects): EffectsHud {
  return { speed: e.speed, paddle: e.paddle, paddleSec: ceilSec(e.paddleSec), scoreSec: ceilSec(e.scoreSec) }
}
