import type { PixelGrid } from '../sprites'
import { createGrid, line, outline, px, rect } from './grid'

/**
 * 주인공 "토리": 빨간 모자, 콧수염, 빨간 셔츠에 파란 멜빵바지, 흰 장갑, 갈색 부츠의 배관공풍 오리지널 캐릭터. 2등신, 16x24 도트.
 * 도안은 부품(머리, 몸통, 팔, 다리)을 도트 단위로 그려 만든 2차원 팔레트 인덱스 배열이다.
 */
export const TORI_PALETTE = [
  '#2b1a12', // 0 윤곽
  '#ffcfa0', // 1 피부
  '#e52521', // 2 모자(빨강)
  '#a31512', // 3 모자 챙/그늘
  '#ffffff', // 4 모자 무늬(흰 원)
  '#6b3a1a', // 5 머리카락, 콧수염
  '#e52521', // 6 셔츠(빨강)
  '#a31512', // 7 셔츠 그늘
  '#2a5bd7', // 8 멜빵바지
  '#7a4a20', // 9 부츠
  '#1d3f9c', // 10 바지 그늘
  '#1a1a2e', // 11 눈
  '#ffd23f', // 12 단추
  '#ffffff', // 13 장갑
  '#ff9aa2', // 14 볼
]
const OUT = 0, SKIN = 1, CAP = 2, CAP_SHADE = 3, EMBLEM = 4, HAIR = 5, SHIRT = 6, SHIRT_SHADE = 7, OVERALL = 8, BOOT = 9, OVERALL_SHADE = 10, EYE = 11, BUTTON = 12, GLOVE = 13, BLUSH = 14

export const TORI_WIDTH = 16
export const TORI_HEIGHT = 24

type Legs = 'stand' | 'stepA' | 'stepB' | 'jump' | 'sit'
type Arms = 'down' | 'swingA' | 'swingB' | 'fist' | 'catch' | 'victory' | 'sit'
type Eyes = 'open' | 'happy' | 'dizzy'
interface ToriSpec {
  /** 머리가 1도트 내려간 숨쉬기/달리기 자세 */
  bob?: 0 | 1
  legs: Legs
  arms: Arms
  eyes: Eyes
  hat: boolean
  sit?: boolean
}

function drawLegs(g: PixelGrid, legs: Legs): void {
  switch (legs) {
    case 'stand':
      rect(g, 5, 20, 3, 2, OVERALL); rect(g, 8, 20, 3, 2, OVERALL)
      rect(g, 4, 22, 4, 2, BOOT); rect(g, 8, 22, 4, 2, BOOT)
      break
    case 'stepA':
      rect(g, 5, 20, 3, 1, OVERALL); rect(g, 8, 20, 3, 2, OVERALL)
      rect(g, 3, 21, 4, 2, BOOT); rect(g, 8, 22, 5, 2, BOOT)
      break
    case 'stepB':
      rect(g, 5, 20, 3, 2, OVERALL); rect(g, 8, 20, 3, 1, OVERALL)
      rect(g, 3, 22, 5, 2, BOOT); rect(g, 9, 21, 4, 2, BOOT)
      break
    case 'jump':
      rect(g, 5, 20, 2, 1, OVERALL); rect(g, 9, 20, 2, 1, OVERALL)
      rect(g, 3, 21, 4, 2, BOOT); rect(g, 9, 21, 4, 2, BOOT)
      break
    case 'sit':
      rect(g, 2, 21, 3, 2, OVERALL); rect(g, 11, 21, 3, 2, OVERALL)
      rect(g, 0, 22, 3, 2, BOOT); rect(g, 13, 22, 3, 2, BOOT)
      break
  }
}

function drawTorso(g: PixelGrid, sit: boolean): void {
  if (sit) {
    rect(g, 4, 19, 8, 4, SHIRT)
    rect(g, 5, 20, 6, 3, OVERALL)
    return
  }
  rect(g, 4, 13, 8, 7, SHIRT)
  rect(g, 5, 15, 6, 5, OVERALL) // 멜빵바지
  rect(g, 5, 13, 1, 2, OVERALL); rect(g, 10, 13, 1, 2, OVERALL) // 멜빵끈
  px(g, 5, 15, BUTTON); px(g, 10, 15, BUTTON)
  rect(g, 5, 19, 6, 1, OVERALL_SHADE)
  rect(g, 4, 19, 1, 1, SHIRT_SHADE); rect(g, 11, 19, 1, 1, SHIRT_SHADE)
}

function drawArms(g: PixelGrid, arms: Arms): void {
  switch (arms) {
    case 'down':
      rect(g, 2, 14, 2, 4, SHIRT); rect(g, 2, 18, 2, 2, GLOVE)
      rect(g, 12, 14, 2, 4, SHIRT); rect(g, 12, 18, 2, 2, GLOVE)
      break
    case 'swingA':
      rect(g, 2, 13, 2, 3, SHIRT); rect(g, 2, 16, 2, 2, GLOVE)
      rect(g, 12, 15, 2, 4, SHIRT); rect(g, 12, 19, 2, 2, GLOVE)
      break
    case 'swingB':
      rect(g, 2, 15, 2, 4, SHIRT); rect(g, 2, 19, 2, 2, GLOVE)
      rect(g, 12, 13, 2, 3, SHIRT); rect(g, 12, 16, 2, 2, GLOVE)
      break
    case 'fist':
      rect(g, 2, 14, 2, 4, SHIRT); rect(g, 2, 18, 2, 2, GLOVE)
      rect(g, 12, 10, 2, 5, SHIRT); rect(g, 12, 8, 2, 2, GLOVE)
      break
    case 'catch':
      rect(g, 1, 11, 2, 4, SHIRT); rect(g, 1, 9, 2, 2, GLOVE)
      rect(g, 13, 11, 2, 4, SHIRT); rect(g, 13, 9, 2, 2, GLOVE)
      break
    case 'victory':
      for (const [x, y] of [[3, 14], [2, 12], [1, 10]]) rect(g, x, y, 2, 2, SHIRT)
      rect(g, 0, 8, 2, 2, GLOVE)
      for (const [x, y] of [[11, 14], [12, 12], [13, 10]]) rect(g, x, y, 2, 2, SHIRT)
      rect(g, 14, 8, 2, 2, GLOVE)
      break
    case 'sit':
      rect(g, 1, 19, 2, 3, SHIRT); rect(g, 13, 19, 2, 3, SHIRT)
      break
  }
}

function drawHead(g: PixelGrid, hy: number, hat: boolean, eyes: Eyes): void {
  rect(g, 3, 8 + hy, 10, 5, SKIN) // 얼굴
  if (hat) {
    rect(g, 3, 8 + hy, 1, 3, HAIR); rect(g, 12, 8 + hy, 1, 3, HAIR) // 구레나룻
    rect(g, 6, 1 + hy, 4, 2, CAP)
    rect(g, 4, 3 + hy, 8, 2, CAP)
    rect(g, 3, 5 + hy, 10, 2, CAP)
    rect(g, 7, 3 + hy, 2, 2, EMBLEM) // 모자 앞 흰 원
    rect(g, 2, 7 + hy, 12, 1, CAP_SHADE) // 챙
  } else {
    rect(g, 4, 5 + hy, 8, 1, HAIR)
    rect(g, 3, 6 + hy, 10, 3, HAIR)
    rect(g, 3, 8 + hy, 1, 3, HAIR); rect(g, 12, 8 + hy, 1, 3, HAIR)
  }
  const ey = 9 + hy
  if (eyes === 'open') {
    rect(g, 5, ey, 1, 2, EYE); rect(g, 10, ey, 1, 2, EYE)
  } else if (eyes === 'happy') {
    for (const x0 of [4, 9]) { px(g, x0, ey + 1, EYE); px(g, x0 + 1, ey, EYE); px(g, x0 + 2, ey + 1, EYE) }
  } else {
    rect(g, 5, ey, 2, 2, EYE); rect(g, 9, ey, 2, 2, EYE)
  }
  px(g, 7, 10 + hy, SKIN); px(g, 8, 10 + hy, SKIN)
  rect(g, 4, 11 + hy, 8, 1, HAIR) // 콧수염
  px(g, 3, 11 + hy, BLUSH); px(g, 12, 11 + hy, BLUSH)
}

export function buildToriGrid(spec: ToriSpec): PixelGrid {
  const g = createGrid(TORI_WIDTH, TORI_HEIGHT)
  const sit = spec.sit ?? false
  drawLegs(g, spec.legs)
  drawTorso(g, sit)
  drawArms(g, spec.arms)
  drawHead(g, (spec.bob ?? 0) + (sit ? 8 : 0), spec.hat, spec.eyes)
  return outline(g, OUT)
}

/** 포즈별 프레임. idle 2프레임, run 4프레임, 나머지 1프레임 */
export const TORI_FRAMES = {
  idle: [
    buildToriGrid({ bob: 0, legs: 'stand', arms: 'down', eyes: 'open', hat: true }),
    buildToriGrid({ bob: 1, legs: 'stand', arms: 'down', eyes: 'open', hat: true }),
  ],
  run: [
    buildToriGrid({ bob: 1, legs: 'stand', arms: 'swingA', eyes: 'open', hat: true }),
    buildToriGrid({ bob: 0, legs: 'stepA', arms: 'swingB', eyes: 'open', hat: true }),
    buildToriGrid({ bob: 1, legs: 'stand', arms: 'swingB', eyes: 'open', hat: true }),
    buildToriGrid({ bob: 0, legs: 'stepB', arms: 'swingA', eyes: 'open', hat: true }),
  ],
  hit: [buildToriGrid({ bob: 0, legs: 'stand', arms: 'fist', eyes: 'open', hat: true })],
  catch: [buildToriGrid({ bob: 0, legs: 'stand', arms: 'catch', eyes: 'open', hat: true })],
  slump: [buildToriGrid({ legs: 'sit', arms: 'sit', eyes: 'dizzy', hat: false, sit: true })],
  victory: [buildToriGrid({ bob: 0, legs: 'jump', arms: 'victory', eyes: 'happy', hat: true })],
}
export type ToriPose = keyof typeof TORI_FRAMES

/** 날아가는 모자 (LIFE 상실 연출)와 HUD의 LIFE 아이콘. 12x7 도트 */
function buildHat(): PixelGrid {
  const g = createGrid(12, 7)
  rect(g, 4, 1, 4, 1, CAP)
  rect(g, 3, 2, 6, 2, CAP)
  rect(g, 2, 4, 8, 1, CAP)
  rect(g, 5, 2, 2, 2, EMBLEM)
  rect(g, 1, 5, 10, 1, CAP_SHADE)
  line(g, 9, 5, 11, 5, CAP_SHADE) // 앞으로 튀어나온 챙
  return outline(g, OUT)
}
export const HAT_PIXELS = buildHat()
