import { describe, expect, it } from 'vitest'
import { LOGICAL_WIDTH, PADDLE_SPEED } from '../config'
import { createInputState, keyDown, keyUp, mouseMove } from './input'
import { clampPaddleX, createPaddle, updatePaddle } from './paddle'

const DT = 1 / 120

describe('updatePaddle', () => {
  it('입력이 없으면 가운데에서 움직이지 않는다', () => {
    const p = createPaddle()
    updatePaddle(p, createInputState(), DT)
    expect(p.x).toBe(LOGICAL_WIDTH / 2)
  })

  it('→ 키를 누르고 있는 동안 연속으로 오른쪽 이동한다', () => {
    const p = createPaddle()
    const s = createInputState()
    keyDown(s, 'ArrowRight')
    const start = p.x
    for (let i = 0; i < 12; i++) updatePaddle(p, s, DT)
    expect(p.x).toBeCloseTo(start + PADDLE_SPEED * DT * 12)
  })

  it('← 키는 왼쪽으로 이동하고, 떼면 멈춘다', () => {
    const p = createPaddle()
    const s = createInputState()
    keyDown(s, 'ArrowLeft')
    for (let i = 0; i < 10; i++) updatePaddle(p, s, DT)
    const moved = p.x
    expect(moved).toBeLessThan(LOGICAL_WIDTH / 2)
    keyUp(s, 'ArrowLeft')
    for (let i = 0; i < 10; i++) updatePaddle(p, s, DT)
    expect(p.x).toBe(moved)
  })

  it('두 방향키를 같이 누르면 상쇄되어 멈춘다', () => {
    const p = createPaddle()
    const s = createInputState()
    keyDown(s, 'ArrowLeft')
    keyDown(s, 'ArrowRight')
    updatePaddle(p, s, DT)
    expect(p.x).toBe(LOGICAL_WIDTH / 2)
  })

  it('마우스 x 좌표를 따라간다', () => {
    const p = createPaddle()
    const s = createInputState()
    mouseMove(s, 300)
    updatePaddle(p, s, DT)
    expect(p.x).toBe(300)
  })

  it('마우스 후 키보드를 누르면 키보드가, 다시 마우스를 움직이면 마우스가 제어한다', () => {
    const p = createPaddle()
    const s = createInputState()
    mouseMove(s, 300)
    updatePaddle(p, s, DT)

    keyDown(s, 'ArrowRight')
    updatePaddle(p, s, DT)
    expect(p.x).toBeCloseTo(300 + PADDLE_SPEED * DT) // 마우스 위치로 돌아가지 않는다
    updatePaddle(p, s, DT)
    expect(p.x).toBeCloseTo(300 + PADDLE_SPEED * DT * 2)

    mouseMove(s, 800)
    updatePaddle(p, s, DT)
    expect(p.x).toBe(800)
  })

  it('키보드 사용 중에는 정지한 마우스가 막대를 되돌리지 않는다', () => {
    const p = createPaddle()
    const s = createInputState()
    mouseMove(s, 100)
    updatePaddle(p, s, DT)
    keyDown(s, 'ArrowRight')
    keyUp(s, 'ArrowRight')
    for (let i = 0; i < 5; i++) updatePaddle(p, s, DT)
    expect(p.x).toBe(100)
  })

  it('좌우 벽 밖으로 나가지 않는다 (마우스)', () => {
    const p = createPaddle()
    const s = createInputState()
    mouseMove(s, -500)
    updatePaddle(p, s, DT)
    expect(p.x).toBe(p.width / 2)
    mouseMove(s, 99999)
    updatePaddle(p, s, DT)
    expect(p.x).toBe(LOGICAL_WIDTH - p.width / 2)
  })

  it('좌우 벽 밖으로 나가지 않는다 (키보드)', () => {
    const p = createPaddle()
    const s = createInputState()
    keyDown(s, 'ArrowLeft')
    for (let i = 0; i < 1000; i++) updatePaddle(p, s, DT)
    expect(p.x).toBe(p.width / 2)
    keyUp(s, 'ArrowLeft')
    keyDown(s, 'ArrowRight')
    for (let i = 0; i < 2000; i++) updatePaddle(p, s, DT)
    expect(p.x).toBe(LOGICAL_WIDTH - p.width / 2)
  })

  it('prevX에 직전 위치를 남긴다', () => {
    const p = createPaddle()
    const s = createInputState()
    mouseMove(s, 400)
    updatePaddle(p, s, DT)
    expect(p.prevX).toBe(LOGICAL_WIDTH / 2)
  })
})

describe('clampPaddleX', () => {
  it('범위 안의 값은 그대로 둔다', () => {
    expect(clampPaddleX(640, 140)).toBe(640)
  })
})
