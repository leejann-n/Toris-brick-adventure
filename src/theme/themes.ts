import { CRYSTAL_CAVE, MEADOW, SKY_ISLAND, VOLCANO_FORTRESS, type ThemePalette } from './palettes'

/** 스테이지 테마 순서. 3스테이지마다 바뀌고 4종을 순환한다. */
export const THEMES: ThemePalette[] = [MEADOW, CRYSTAL_CAVE, SKY_ISLAND, VOLCANO_FORTRESS]
export const STAGES_PER_THEME = 3

/** 1~3 초원, 4~6 크리스탈 동굴, 7~9 하늘섬, 10~12 화산 요새, 13~15 다시 초원 … */
export function themeForStage(stage: number): ThemePalette {
  const s = Math.max(1, Math.floor(stage))
  return THEMES[Math.floor((s - 1) / STAGES_PER_THEME) % THEMES.length]
}

/** 이 스테이지가 이전 스테이지와 다른 테마로 바뀌는 첫 스테이지인지 (아이리스 전환용) */
export function isThemeChange(stage: number): boolean {
  return stage > 1 && themeForStage(stage).id !== themeForStage(stage - 1).id
}

/**
 * 배경 단계(0~3). 같은 테마 안에서 1번째 스테이지는 0, 2번째 1, 3번째 2이고,
 * 13스테이지부터 반복되는 구간은 한 단계 더 화려한 3이 된다.
 */
export function backdropTier(stage: number): number {
  const s = Math.max(1, Math.floor(stage))
  const inTheme = Math.floor((s - 1) % STAGES_PER_THEME)
  const repeated = s > STAGES_PER_THEME * THEMES.length
  return Math.min(3, inTheme + (repeated ? 1 : 0))
}
