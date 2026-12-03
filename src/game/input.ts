export type InputDevice = 'mouse' | 'keyboard'

export interface InputState {
  left: boolean
  right: boolean
  /** 마지막으로 받은 마우스 x (논리 좌표). 아직 없으면 null */
  mouseX: number | null
  /** 가장 최근에 입력된 장치 */
  lastDevice: InputDevice | null
  /** Space(발사) 입력이 아직 처리되지 않았는지. 게임이 소비한다. */
  launchPressed: boolean
}

export function createInputState(): InputState {
  return { left: false, right: false, mouseX: null, lastDevice: null, launchPressed: false }
}

/** 방향키/Space keydown. 처리한 키면 true */
export function keyDown(s: InputState, key: string): boolean {
  if (key === ' ' || key === 'Spacebar') {
    s.launchPressed = true
    return true
  }
  if (key === 'ArrowLeft') s.left = true
  else if (key === 'ArrowRight') s.right = true
  else return false
  s.lastDevice = 'keyboard'
  return true
}

/** 방향키/Space keyup. 처리한 키면 true */
export function keyUp(s: InputState, key: string): boolean {
  if (key === ' ' || key === 'Spacebar') return true
  if (key === 'ArrowLeft') s.left = false
  else if (key === 'ArrowRight') s.right = false
  else return false
  return true
}

/** 마우스 이동 (논리 좌표 x) */
export function mouseMove(s: InputState, logicalX: number): void {
  s.mouseX = logicalX
  s.lastDevice = 'mouse'
}

/** 발사 입력을 한 번 소비한다. 눌렸었다면 true를 돌려주고 플래그를 지운다. */
export function consumeLaunch(s: InputState): boolean {
  const pressed = s.launchPressed
  s.launchPressed = false
  return pressed
}

/** 창이 포커스를 잃으면 눌린 키를 모두 해제한다 (keyup을 놓쳐 막대가 계속 움직이는 것 방지) */
export function releaseAllKeys(s: InputState): void {
  s.left = false
  s.right = false
}
