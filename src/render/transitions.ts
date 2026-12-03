import { themeForStage } from '../theme/themes'

/** 스테이지 시작/전환 연출: 클리어 점프 → 닫힘(아이리스 또는 페이드) → "STAGE N" 검은 화면 → 열림 → 플레이 */
export const CLEAR_SEC = 0.9
export const CLOSE_SEC = 0.5
export const TITLE_SEC = 1.5
export const OPEN_SEC = 0.5
export const GAME_OVER_FADE_SEC = 1.6

export type FlowPhase = 'play' | 'clear' | 'closing' | 'title' | 'opening'

export interface StageFlow {
  phase: FlowPhase
  /** 현재 단계 경과 시간 */
  t: number
  fromStage: number
  stage: number
  /** 테마가 바뀌는 전환이면 아이리스, 아니면 페이드 */
  iris: boolean
}

const DURATION: Record<Exclude<FlowPhase, 'play'>, number> = { clear: CLEAR_SEC, closing: CLOSE_SEC, title: TITLE_SEC, opening: OPEN_SEC }
const NEXT: Record<Exclude<FlowPhase, 'play'>, FlowPhase> = { clear: 'closing', closing: 'title', title: 'opening', opening: 'play' }

/** 게임을 시작할 때: 검은 화면의 "STAGE N"부터 보여준다. */
export function createFlow(stage: number): StageFlow {
  return { phase: 'title', t: 0, fromStage: stage, stage, iris: false }
}

/** 스테이지가 넘어가는 순간부터 */
export function beginStageChange(flow: StageFlow, fromStage: number, toStage: number): void {
  flow.phase = 'clear'
  flow.t = 0
  flow.fromStage = fromStage
  flow.stage = toStage
  flow.iris = themeForStage(fromStage).id !== themeForStage(toStage).id
}

export function updateFlow(flow: StageFlow, dt: number): void {
  if (flow.phase === 'play' || dt <= 0) return
  flow.t += dt
  while (flow.phase !== 'play' && flow.t >= DURATION[flow.phase]) {
    flow.t -= DURATION[flow.phase]
    flow.phase = NEXT[flow.phase]
  }
  if (flow.phase === 'play') flow.t = 0
}

/** 게임 갱신과 입력을 막아야 하는 연출 중인지 */
export function flowBlocking(flow: StageFlow): boolean {
  return flow.phase !== 'play'
}

/** 현재 단계의 진행률 0~1 */
export function flowProgress(flow: StageFlow): number {
  if (flow.phase === 'play') return 1
  return Math.min(1, flow.t / DURATION[flow.phase])
}

/** 아이리스 원의 반지름. 닫힘에서는 줄어들고 열림에서는 커진다. */
export function irisRadius(flow: StageFlow, maxRadius: number): number {
  const p = flowProgress(flow)
  if (flow.phase === 'closing') return maxRadius * (1 - p)
  if (flow.phase === 'opening') return maxRadius * p
  return flow.phase === 'title' ? 0 : maxRadius
}

/** 페이드 검은 막의 투명도. 레트로 느낌으로 4단계로 끊는다. */
export function fadeAlpha(flow: StageFlow): number {
  const p = flowProgress(flow)
  const a = flow.phase === 'closing' ? p : flow.phase === 'opening' ? 1 - p : flow.phase === 'title' ? 1 : 0
  return Math.round(a * 4) / 4
}

/** 게임 오버 때 화면이 서서히 어두워지는 정도 (0~1, 8단계) */
export function gameOverDarkness(t: number): number {
  return Math.round(Math.min(1, Math.max(0, t / GAME_OVER_FADE_SEC)) * 8) / 8
}
