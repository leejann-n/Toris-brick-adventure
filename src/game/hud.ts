import { snapshotEffects, type EffectsHud } from './effects'
import type { Game } from './game'

/** HUD에 표시하는 값. React는 이 값이 바뀔 때만 다시 그린다. */
export interface HudData {
  stage: number
  score: number
  life: number
  /** 활성 아이템 효과 */
  effects: EffectsHud
}

export function snapshotHud(game: Game): HudData {
  return { stage: game.stage, score: game.score.value, life: game.life, effects: snapshotEffects(game.effects) }
}

export function sameHud(a: HudData, b: HudData): boolean {
  return a.stage === b.stage && a.score === b.score && a.life === b.life &&
    a.effects.speed === b.effects.speed &&
    a.effects.paddle === b.effects.paddle &&
    a.effects.paddleSec === b.effects.paddleSec &&
    a.effects.scoreSec === b.effects.scoreSec
}
