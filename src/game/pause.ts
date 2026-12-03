/**
 * pause 상태 전이.
 * - toggle: pause 버튼 또는 ESC
 * - hidden: 브라우저 탭이 비활성화됨 → 자동 pause
 * - visible: 탭이 다시 활성화됨 → 상태를 바꾸지 않는다 (돌아와도 pause 상태 유지)
 * - reset: 화면 전환/재시작 시 pause 해제
 */
export type PauseEvent = 'toggle' | 'hidden' | 'visible' | 'reset'

export function nextPaused(paused: boolean, event: PauseEvent): boolean {
  switch (event) {
    case 'toggle':
      return !paused
    case 'hidden':
      return true
    case 'visible':
      return paused
    case 'reset':
      return false
  }
}
