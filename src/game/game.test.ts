import { describe, expect, it, vi } from 'vitest'
import { BALL_SPEED, INITIAL_LIFE } from '../config'
import { createBall } from './ball'
import type { Block } from './blocks'
import { stageDifficulty } from './difficulty'
import { createGame, loseLife, newGame, nextStage, updateGame } from './game'
import { createInputState } from './input'

const DT = 1 / 120

function metal(x = 100, y = 100): Block {
  return { col: 0, row: 0, x, y, width: 96, height: 32, kind: 'metal', hp: 1, color: '#999', alive: true }
}
function normal(x = 400, y = 100): Block {
  return { col: 0, row: 0, x, y, width: 96, height: 32, kind: 'normal', hp: 1, color: '#f00', alive: true }
}

describe('createGame', () => {
  it('점수 0, LIFE 3, 스테이지 1이고 막대 위에 공이 대기한다', () => {
    const g = createGame()
    expect(g.score.value).toBe(0)
    expect(g.life).toBe(INITIAL_LIFE)
    expect(g.life).toBe(3)
    expect(g.stage).toBe(1)
    expect(g.status).toBe('playing')
    expect(g.balls).toHaveLength(1)
    expect(g.balls[0].state).toBe('ready')
    expect(g.balls[0].y + g.balls[0].radius).toBe(g.paddle.y)
  })

  it('스테이지 1에는 메탈·강화 블록이 없다', () => {
    for (let i = 0; i < 30; i++) {
      const g = createGame()
      expect(g.blocks.every((b) => b.kind === 'normal')).toBe(true)
    }
  })
})

describe('LIFE 감소', () => {
  it('공이 바닥으로 나가면 LIFE가 1 줄고 막대 위에 새 공이 놓인다', () => {
    const g = createGame()
    g.paddle.x = 300
    g.balls[0].state = 'lost'
    updateGame(g, createInputState(), DT)
    expect(g.life).toBe(2)
    expect(g.status).toBe('playing')
    expect(g.balls).toHaveLength(1)
    expect(g.balls[0].state).toBe('ready')
    expect(g.balls[0].x).toBe(g.paddle.x)
    expect(g.balls[0].y + g.balls[0].radius).toBe(g.paddle.y)
  })

  it('공이 여러 개일 때 하나만 나가면 LIFE는 줄지 않는다', () => {
    const g = createGame()
    const second = createBall(g.paddle)
    second.state = 'moving'
    second.x = 600
    second.y = 400
    second.vx = 100
    second.vy = -300
    g.balls.push(second)
    g.balls[0].state = 'lost'
    updateGame(g, createInputState(), DT)
    expect(g.life).toBe(3)
    expect(g.balls).toHaveLength(1)
    expect(g.balls[0]).toBe(second)
  })

  it('공이 여러 개일 때 모두 나가야 LIFE가 1 준다', () => {
    const g = createGame()
    g.balls.push(createBall(g.paddle), createBall(g.paddle))
    g.balls.forEach((b) => (b.state = 'lost'))
    updateGame(g, createInputState(), DT)
    expect(g.life).toBe(2)
    expect(g.balls).toHaveLength(1)
  })

  it('LIFE를 잃을 때 onLifeLost 훅이 호출된다', () => {
    const onLifeLost = vi.fn()
    const g = createGame({ hooks: { onLifeLost } })
    g.balls[0].state = 'lost'
    updateGame(g, createInputState(), DT)
    expect(onLifeLost).toHaveBeenCalledTimes(1)
    expect(onLifeLost).toHaveBeenCalledWith(g)
  })

  it('새 공은 현재 스테이지의 기본 속도를 가진다', () => {
    const g = createGame()
    g.stage = 4
    loseLife(g)
    expect(g.balls[0].speed).toBeCloseTo(stageDifficulty(4).ballSpeed)
  })

  it('LIFE가 0이 되면 게임 오버가 된다', () => {
    const g = createGame()
    for (let i = 0; i < 3; i++) {
      expect(g.status).toBe('playing')
      g.balls[0].state = 'lost'
      updateGame(g, createInputState(), DT)
    }
    expect(g.life).toBe(0)
    expect(g.status).toBe('gameOver')
  })

  it('게임 오버 후에는 갱신하지 않는다', () => {
    const g = createGame()
    g.life = 1
    g.balls[0].state = 'lost'
    updateGame(g, createInputState(), DT)
    expect(g.status).toBe('gameOver')
    const blocks = g.blocks.length
    g.paddle.x = 100
    const input = createInputState()
    input.launchPressed = true
    updateGame(g, input, DT)
    expect(g.life).toBe(0)
    expect(g.blocks).toHaveLength(blocks)
    expect(input.launchPressed).toBe(true) // 입력도 소비하지 않는다
  })
})

describe('스테이지 클리어', () => {
  it('메탈만 남으면 다음 스테이지가 시작된다', () => {
    const g = createGame()
    g.score.value = 700
    g.life = 2
    g.blocks = [metal(), metal(300), metal(500)]
    updateGame(g, createInputState(), DT)
    expect(g.stage).toBe(2)
    expect(g.score.value).toBe(700)
    expect(g.life).toBe(2)
    expect(g.balls).toHaveLength(1)
    expect(g.balls[0].state).toBe('ready')
    expect(g.balls[0].speed).toBeCloseTo(stageDifficulty(2).ballSpeed)
    expect(g.blocks.length).toBeGreaterThanOrEqual(39)
  })

  it('파괴 가능한 블록이 남아 있으면 클리어되지 않는다', () => {
    const g = createGame()
    g.blocks = [metal(), normal()]
    updateGame(g, createInputState(), DT)
    expect(g.stage).toBe(1)
  })

  it('블록을 모두 깨는 순간 다음 스테이지가 시작된다 (공이 마지막 블록을 맞힘)', () => {
    const g = createGame()
    const last = normal(600, 200)
    g.blocks = [last]
    const ball = g.balls[0]
    ball.state = 'moving'
    ball.x = ball.prevX = 640
    ball.y = ball.prevY = 232 + ball.radius + 1
    ball.vx = 0
    ball.vy = -BALL_SPEED
    updateGame(g, createInputState(), DT)
    expect(g.score.value).toBe(100)
    expect(g.stage).toBe(2)
    expect(g.balls[0].state).toBe('ready')
  })

  it('다음 스테이지에는 난이도 규칙의 메탈·강화 블록이 포함되고 일부는 파괴 가능하다', () => {
    const g = createGame()
    g.stage = 9 // 다음은 10: 메탈 10% 상한, 강화 27%
    nextStage(g)
    expect(g.stage).toBe(10)
    const n = g.blocks.length
    expect(g.blocks.filter((b) => b.kind === 'metal').length).toBe(Math.round(n * 0.1))
    expect(g.blocks.filter((b) => b.kind === 'reinforced').length).toBe(Math.round(n * 0.27))
    expect(g.blocks.some((b) => b.kind !== 'metal')).toBe(true)
  })

  it('스테이지 시작 시 onStageStart 훅이 호출된다', () => {
    const onStageStart = vi.fn()
    const g = createGame({ hooks: { onStageStart } })
    expect(onStageStart).toHaveBeenCalledTimes(1)
    nextStage(g)
    expect(onStageStart).toHaveBeenCalledTimes(2)
  })

  it('스테이지를 올려도 날아다니던 공은 정리되고 대기 공 1개만 남는다', () => {
    const g = createGame()
    g.balls.push(createBall(g.paddle), createBall(g.paddle))
    nextStage(g)
    expect(g.balls).toHaveLength(1)
    expect(g.balls[0].state).toBe('ready')
  })
})

describe('newGame', () => {
  it('점수 0, LIFE 3, 스테이지 1로 초기화한다', () => {
    const g = createGame()
    g.stage = 7
    g.life = 0
    g.status = 'gameOver'
    g.score.value = 5400
    g.paddle.x = 123
    newGame(g)
    expect(g.stage).toBe(1)
    expect(g.life).toBe(3)
    expect(g.score.value).toBe(0)
    expect(g.status).toBe('playing')
    expect(g.balls).toHaveLength(1)
    expect(g.balls[0].state).toBe('ready')
    expect(g.balls[0].speed).toBe(BALL_SPEED)
    expect(g.blocks.every((b) => b.kind === 'normal')).toBe(true)
  })
})
