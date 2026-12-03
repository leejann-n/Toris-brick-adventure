import type { GameEvent } from '../game/game'

/**
 * 효과음의 한 음 (칩튠: 사각파, 삼각파, 노이즈 채널만 쓴다).
 * 오실레이터는 from→to 주파수로 미끄러지고, 노이즈는 from→to가 재생 속도(음높이) 배율이다.
 */
export interface Tone {
  type: 'square' | 'triangle' | 'noise'
  from: number
  to: number
  /** 시작 지연(초) */
  at: number
  dur: number
  gain: number
}

const sq = (f: number, at: number, dur: number, gain = 0.3): Tone => ({ type: 'square', from: f, to: f, at, dur, gain })

/** 게임 이벤트별 효과음. 파형·음높이·길이로 서로 구분된다. */
export const SOUNDS: Record<GameEvent, Tone[]> = {
  // 발사: 올라가는 "뿅"
  launch: [{ type: 'square', from: 280, to: 1100, at: 0, dur: 0.14, gain: 0.3 }],
  wall: [{ type: 'square', from: 220, to: 200, at: 0, dur: 0.05, gain: 0.25 }],
  paddle: [{ type: 'triangle', from: 440, to: 380, at: 0, dur: 0.07, gain: 0.5 }],
  // 블록 파괴: 노이즈 "퍽" + 별조각 "띵"
  blockBreak: [
    { type: 'noise', from: 1.2, to: 0.6, at: 0, dur: 0.09, gain: 0.5 },
    sq(1568, 0.04, 0.12, 0.22),
  ],
  // 메탈 타격: 높고 짧은 "팅"
  blockHard: [sq(1865, 0, 0.05, 0.3), sq(2489, 0.04, 0.1, 0.25)],
  // 아이템 획득: 상승 아르페지오
  itemPickup: [sq(523, 0, 0.06), sq(659, 0.06, 0.06), sq(784, 0.12, 0.06), sq(1047, 0.18, 0.14)],
  // LIFE 상실: 하강 멜로디
  lifeLost: [
    { type: 'triangle', from: 523, to: 523, at: 0, dur: 0.14, gain: 0.55 },
    { type: 'triangle', from: 440, to: 440, at: 0.14, dur: 0.14, gain: 0.55 },
    { type: 'triangle', from: 349, to: 349, at: 0.28, dur: 0.14, gain: 0.55 },
    { type: 'triangle', from: 262, to: 131, at: 0.42, dur: 0.4, gain: 0.55 },
  ],
  // 스테이지 클리어: 짧은 팡파르
  stageClear: [
    sq(523, 0, 0.1, 0.3), sq(523, 0.12, 0.1, 0.3), sq(523, 0.24, 0.1, 0.3), sq(659, 0.36, 0.14, 0.3), sq(523, 0.54, 0.1, 0.3), sq(784, 0.66, 0.4, 0.3),
    { type: 'triangle', from: 131, to: 131, at: 0.36, dur: 0.7, gain: 0.5 },
  ],
  gameOver: [
    { type: 'triangle', from: 330, to: 330, at: 0, dur: 0.25, gain: 0.5 },
    { type: 'triangle', from: 262, to: 262, at: 0.25, dur: 0.25, gain: 0.5 },
    { type: 'triangle', from: 196, to: 196, at: 0.5, dur: 0.6, gain: 0.5 },
    { type: 'noise', from: 0.5, to: 0.3, at: 0.5, dur: 0.5, gain: 0.12 },
  ],
}
