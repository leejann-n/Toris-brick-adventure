const KEY = 'blockBreaker.highScore'

/** 최소한의 저장소 모양 (localStorage 호환). 테스트에서 가짜로 바꿀 수 있다. */
export interface KeyValueStore {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

function defaultStore(): KeyValueStore | null {
  try {
    return window.localStorage
  } catch {
    return null // 저장소 접근이 막힌 환경(시크릿 모드 등)에서는 저장 없이 동작한다
  }
}

/** 저장된 최고 점수. 없거나 값이 이상하면 0 */
export function loadHighScore(store: KeyValueStore | null = defaultStore()): number {
  try {
    const n = Number(store?.getItem(KEY))
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0
  } catch {
    return 0
  }
}

/** score가 기존 최고 점수보다 높을 때만 저장한다. 새로 저장했으면 true */
export function saveHighScore(score: number, store: KeyValueStore | null = defaultStore()): boolean {
  if (score <= loadHighScore(store)) return false
  try {
    store?.setItem(KEY, String(Math.floor(score)))
    return true
  } catch {
    return false
  }
}
