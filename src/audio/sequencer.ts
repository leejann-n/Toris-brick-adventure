/**
 * BGM용 단순 스텝 스케줄러. setInterval로 tick을 자주 불러주면, 오디오 시계 기준으로
 * 앞으로 lookaheadSec 안에 올 스텝을 미리 예약한다. (타이머가 흔들려도 박자가 안 밀린다)
 */
export function createStepScheduler(stepSec: number, lookaheadSec: number) {
  let running = false
  let nextTime = 0
  let index = 0
  return {
    get running(): boolean {
      return running
    },
    get index(): number {
      return index
    },
    /** 현재 스텝 위치에서 (다시) 시작한다. 일시정지에서 재개할 때도 쓴다. */
    start(now: number): void {
      running = true
      nextTime = now + 0.05
    },
    stop(): void {
      running = false
    },
    /** 처음 스텝으로 되감는다 (곡이 바뀔 때). */
    rewind(): void {
      index = 0
    },
    tick(now: number, length: number, schedule: (stepIndex: number, time: number) => void): void {
      if (!running) return
      while (nextTime < now + lookaheadSec) {
        schedule(index, nextTime)
        nextTime += stepSec
        index = (index + 1) % length
      }
    },
  }
}
