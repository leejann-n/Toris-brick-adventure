import { MAX_FRAME_SEC, UPDATE_STEP_SEC } from '../config'

const EPSILON = 1e-9

/** 프레임 시간을 고정 간격 갱신 횟수로 바꿔주는 누적기. React/브라우저에 의존하지 않는다. */
export function createFixedStepper(stepSec: number = UPDATE_STEP_SEC, maxFrameSec: number = MAX_FRAME_SEC) {
  let acc = 0
  return {
    /** 프레임 경과 시간(초)을 넣으면 이번 프레임에 실행할 update 횟수를 돌려준다. */
    advance(frameSec: number): number {
      acc += Math.min(Math.max(frameSec, 0), maxFrameSec)
      let steps = 0
      // 부동소수점 누적 오차로 update가 한 번씩 빠지지 않도록 아주 작은 허용치를 둔다.
      while (acc >= stepSec - EPSILON) {
        acc -= stepSec
        steps++
      }
      if (acc < 0) acc = 0
      return steps
    },
    /** 렌더링 보간 비율 (0 이상 1 미만) */
    get alpha(): number {
      return acc / stepSec
    },
    reset(): void {
      acc = 0
    },
  }
}

/**
 * 시각(ms)과 pause 여부로 이번 프레임에 실행할 update 횟수를 정한다.
 * pause 중에는 update를 하지 않고 시간도 쌓지 않으므로, 재개해도 멈춘 동안의 시간을 따라잡지 않는다.
 * (게임 시간은 update 횟수로만 흐른다.)
 */
export function createFrameClock(stepper: ReturnType<typeof createFixedStepper>, startMs: number) {
  let last = startMs
  return {
    tick(nowMs: number, paused: boolean): number {
      const frameSec = (nowMs - last) / 1000
      last = nowMs
      return paused ? 0 : stepper.advance(frameSec)
    },
    get alpha(): number {
      return stepper.alpha
    },
  }
}

/** requestAnimationFrame 기반 루프를 시작하고, 중지 함수를 돌려준다. pause 중에도 렌더링은 계속한다. */
export function startGameLoop(
  update: (dtSec: number) => void,
  render: (alpha: number) => void,
  isPaused: () => boolean = () => false,
): () => void {
  const clock = createFrameClock(createFixedStepper(), performance.now())
  let rafId = 0
  let running = true

  const frame = (now: number) => {
    if (!running) return
    const steps = clock.tick(now, isPaused())
    for (let i = 0; i < steps; i++) update(UPDATE_STEP_SEC)
    render(clock.alpha)
    rafId = requestAnimationFrame(frame)
  }
  rafId = requestAnimationFrame(frame)

  return () => {
    running = false
    cancelAnimationFrame(rafId)
  }
}
