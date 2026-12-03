/** 화면 상태: title → playing → gameOver → title */
export type Screen =
  | { name: 'title' }
  | { name: 'playing' }
  | { name: 'gameOver'; score: number; stage: number }

export type ScreenEvent =
  | { type: 'start' } // title에서 Space
  | { type: 'gameOver'; score: number; stage: number } // 플레이 중 LIFE 소진
  | { type: 'toTitle' } // GAME OVER에서 Space
  | { type: 'exit' } // 플레이 중 pause 메뉴의 EXIT

export const INITIAL_SCREEN: Screen = { name: 'title' }

/** 허용되지 않은 전환은 무시하고 현재 화면을 그대로 돌려준다. */
export function reduceScreen(screen: Screen, event: ScreenEvent): Screen {
  switch (event.type) {
    case 'start':
      return screen.name === 'title' ? { name: 'playing' } : screen
    case 'gameOver':
      return screen.name === 'playing' ? { name: 'gameOver', score: event.score, stage: event.stage } : screen
    case 'toTitle':
      return screen.name === 'gameOver' ? { name: 'title' } : screen
    case 'exit':
      return screen.name === 'playing' ? { name: 'title' } : screen
  }
}
