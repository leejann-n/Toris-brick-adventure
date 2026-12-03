import {
  BALL_SPEED,
  BALL_SPEED_MAX_MULTIPLIER,
  BALL_SPEED_STAGE_STEP,
  METAL_RATIO_MAX,
  METAL_RATIO_STEP,
  REINFORCED_RATIO_MAX,
  REINFORCED_RATIO_STEP,
} from '../config'

export interface StageDifficulty {
  /** 공 기본 속력 (px/s) */
  ballSpeed: number
  /** 배치된 블록 중 메탈 블록 비율 (0~1) */
  metalRatio: number
  /** 배치된 블록 중 강화 블록 비율 (0~1) */
  reinforcedRatio: number
}

/**
 * 스테이지 번호(1부터)에 따른 난이도 값.
 * 스테이지 1은 메탈·강화 블록이 없고 기본 속도이다. 이후 스테이지마다 속도 +5%(최대 2배), 메탈·강화 비율 각각 +3%p(메탈 최대 10%, 강화 최대 30%).
 */
export function stageDifficulty(stage: number): StageDifficulty {
  const n = Math.max(0, Math.floor(stage) - 1) // 스테이지 1에서 몇 단계 올랐는지
  return {
    ballSpeed: BALL_SPEED * Math.min(1 + BALL_SPEED_STAGE_STEP * n, BALL_SPEED_MAX_MULTIPLIER),
    metalRatio: Math.min(METAL_RATIO_STEP * n, METAL_RATIO_MAX),
    reinforcedRatio: Math.min(REINFORCED_RATIO_STEP * n, REINFORCED_RATIO_MAX),
  }
}
