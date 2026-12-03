import { describe, expect, it } from 'vitest'
import { UPDATE_STEP_SEC } from '../config'
import { createFixedStepper, createFrameClock } from './loop'
import { nextPaused } from './pause'

describe('nextPaused', () => {
  it('toggle은 pause와 재개를 번갈아 한다', () => {
    expect(nextPaused(false, 'toggle')).toBe(true)
    expect(nextPaused(true, 'toggle')).toBe(false)
  })

  it('탭이 비활성화되면(hidden) 자동으로 pause된다', () => {
    expect(nextPaused(false, 'hidden')).toBe(true)
    expect(nextPaused(true, 'hidden')).toBe(true)
  })

  it('탭으로 돌아와도(visible) pause 상태가 유지된다', () => {
    expect(nextPaused(true, 'visible')).toBe(true)
    expect(nextPaused(false, 'visible')).toBe(false)
  })

  it('다른 탭에 갔다가 돌아오면 pause 상태이다', () => {
    let p = false
    p = nextPaused(p, 'hidden')
    p = nextPaused(p, 'visible')
    expect(p).toBe(true)
  })

  it('reset은 pause를 해제한다 (재시작/화면 전환)', () => {
    expect(nextPaused(true, 'reset')).toBe(false)
    expect(nextPaused(false, 'reset')).toBe(false)
  })
})

describe('createFrameClock (pause 중 게임 시간)', () => {
  const frame = UPDATE_STEP_SEC * 1000 // 1 update 분량(ms)

  it('pause가 아니면 경과 시간만큼 update한다', () => {
    const clock = createFrameClock(createFixedStepper(), 0)
    expect(clock.tick(frame * 3, false)).toBe(3)
  })

  it('pause 중에는 시간이 얼마나 지나도 update하지 않는다', () => {
    const clock = createFrameClock(createFixedStepper(), 0)
    let total = 0
    for (let t = 1; t <= 600; t++) total += clock.tick(t * 100, true) // 60초
    expect(total).toBe(0)
  })

  it('재개해도 멈춘 동안의 시간을 따라잡지 않는다', () => {
    const clock = createFrameClock(createFixedStepper(), 0)
    clock.tick(frame * 2, false)
    // 60초 pause
    for (let t = 1; t <= 600; t++) clock.tick(frame * 2 + t * 100, true)
    const resumeAt = frame * 2 + 60000 + frame
    const steps = clock.tick(resumeAt, false)
    expect(steps).toBeLessThanOrEqual(1) // 재개 첫 프레임은 한 프레임 분량뿐
  })

  it('pause 중에는 보간 비율이 그대로이다 (화면이 멈춘 위치에 머문다)', () => {
    const clock = createFrameClock(createFixedStepper(), 0)
    clock.tick(frame * 1.5, false)
    const alpha = clock.alpha
    for (let t = 1; t <= 50; t++) clock.tick(frame * 1.5 + t * 16, true)
    expect(clock.alpha).toBe(alpha)
  })

  it('탭이 오래 비활성화됐다 돌아와도 폭주하지 않는다 (pause 아님이어도 프레임 상한)', () => {
    const clock = createFrameClock(createFixedStepper(), 0)
    const steps = clock.tick(10 * 60 * 1000, false) // 10분
    expect(steps).toBeLessThanOrEqual(Math.ceil(0.25 / UPDATE_STEP_SEC))
  })
})
