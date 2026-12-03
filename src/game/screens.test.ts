import { describe, expect, it } from 'vitest'
import { createGame, newGame, updateGame } from './game'
import type { EffectsHud } from './effects'
import { sameHud, snapshotHud } from './hud'
import { createInputState } from './input'
import { INITIAL_SCREEN, reduceScreen, type Screen } from './screens'

const NOFX: EffectsHud = { speed: 'normal', paddle: null, paddleSec: 0, scoreSec: 0 }

describe('reduceScreen', () => {
  it('앱은 title 화면에서 시작한다', () => {
    expect(INITIAL_SCREEN).toEqual({ name: 'title' })
  })

  it('title에서 start하면 playing이 된다', () => {
    expect(reduceScreen({ name: 'title' }, { type: 'start' })).toEqual({ name: 'playing' })
  })

  it('playing에서 LIFE가 소진되면 최종 점수·스테이지와 함께 gameOver가 된다', () => {
    const s = reduceScreen({ name: 'playing' }, { type: 'gameOver', score: 4200, stage: 3 })
    expect(s).toEqual({ name: 'gameOver', score: 4200, stage: 3 })
  })

  it('gameOver에서 toTitle하면 title로 돌아간다', () => {
    const s = reduceScreen({ name: 'gameOver', score: 1, stage: 1 }, { type: 'toTitle' })
    expect(s).toEqual({ name: 'title' })
  })

  it('playing에서 exit하면 title로 간다', () => {
    expect(reduceScreen({ name: 'playing' }, { type: 'exit' })).toEqual({ name: 'title' })
  })

  it('playing이 아닐 때 exit는 무시한다', () => {
    const title: Screen = { name: 'title' }
    const over: Screen = { name: 'gameOver', score: 5, stage: 1 }
    expect(reduceScreen(title, { type: 'exit' })).toBe(title)
    expect(reduceScreen(over, { type: 'exit' })).toBe(over)
  })

  it('전체 흐름: title → playing → gameOver → title', () => {
    let s: Screen = INITIAL_SCREEN
    s = reduceScreen(s, { type: 'start' })
    expect(s.name).toBe('playing')
    s = reduceScreen(s, { type: 'gameOver', score: 900, stage: 2 })
    expect(s.name).toBe('gameOver')
    s = reduceScreen(s, { type: 'toTitle' })
    expect(s.name).toBe('title')
  })

  it('허용되지 않은 전환은 무시한다', () => {
    const title: Screen = { name: 'title' }
    const playing: Screen = { name: 'playing' }
    const over: Screen = { name: 'gameOver', score: 5, stage: 1 }
    expect(reduceScreen(title, { type: 'toTitle' })).toBe(title)
    expect(reduceScreen(title, { type: 'gameOver', score: 1, stage: 1 })).toBe(title)
    expect(reduceScreen(playing, { type: 'start' })).toBe(playing)
    expect(reduceScreen(playing, { type: 'toTitle' })).toBe(playing)
    expect(reduceScreen(over, { type: 'start' })).toBe(over)
    expect(reduceScreen(over, { type: 'gameOver', score: 9, stage: 9 })).toBe(over)
  })
})

describe('HUD 값', () => {
  it('게임 상태에서 Stage, Score, LIFE를 읽는다', () => {
    const g = createGame()
    g.stage = 3
    g.score.value = 1200
    g.life = 2
    expect(snapshotHud(g)).toEqual({ stage: 3, score: 1200, life: 2, effects: NOFX })
  })

  it('값이 같으면 같은 HUD이고 하나라도 다르면 다르다', () => {
    const a = { stage: 1, score: 0, life: 3, effects: NOFX }
    expect(sameHud(a, { ...a })).toBe(true)
    expect(sameHud(a, { ...a, score: 100 })).toBe(false)
    expect(sameHud(a, { ...a, life: 2 })).toBe(false)
    expect(sameHud(a, { ...a, stage: 2 })).toBe(false)
  })

  it('LIFE가 줄면 HUD 값이 바뀐다', () => {
    const g = createGame()
    const before = snapshotHud(g)
    g.balls[0].state = 'lost'
    updateGame(g, createInputState(), 1 / 120)
    expect(sameHud(before, snapshotHud(g))).toBe(false)
    expect(snapshotHud(g).life).toBe(2)
  })
})

describe('화면 전환 후 새 게임', () => {
  it('게임 오버 뒤 새 게임은 점수 0, LIFE 3, 스테이지 1에서 시작한다', () => {
    const g = createGame()
    g.score.value = 8800
    g.stage = 6
    g.life = 1
    g.balls[0].state = 'lost'
    updateGame(g, createInputState(), 1 / 120)
    expect(g.status).toBe('gameOver')

    // title로 갔다가 다시 시작하는 것과 같은 효과
    newGame(g)
    expect(snapshotHud(g)).toEqual({ stage: 1, score: 0, life: 3, effects: NOFX })
    expect(g.status).toBe('playing')
  })

  it('새로 만든 게임도 같은 초기 상태이다 (화면 진입마다 새로 만든다)', () => {
    expect(snapshotHud(createGame())).toEqual({ stage: 1, score: 0, life: 3, effects: NOFX })
  })
})
