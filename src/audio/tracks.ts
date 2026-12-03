/** 곡 이름: title, 그리고 스테이지 테마 id (테마가 바뀌면 곡도 바뀐다) */
export type TrackName = 'title' | 'meadow' | 'crystalCave' | 'skyIsland' | 'volcanoFortress'

export interface Track {
  /** 한 스텝의 길이(초) */
  stepSec: number
  /** 스텝마다의 주파수. 0이면 쉼표 */
  lead: number[]
  bass: number[]
  leadWave: 'square' | 'triangle'
  leadGain: number
  /** 선택: 4스텝마다 치는 노이즈 하이햇 등 리듬 (스텝별 세기 0~1) */
  perc?: number[]
}

const SEMI: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
/** 음 이름("C#4", "Eb3")을 주파수로. "-"는 쉼표(0). */
export function noteFreq(name: string): number {
  if (name === '-') return 0
  const m = /^([A-G])([#b]?)(\d)$/.exec(name)
  if (!m) throw new Error(`잘못된 음 이름: ${name}`)
  const midi = 12 * (Number(m[3]) + 1) + SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0)
  return 440 * 2 ** ((midi - 69) / 12)
}
const seq = (s: string): number[] => s.trim().split(/\s+/).map(noteFreq)
const rhythm = (s: string): number[] => s.trim().split(/\s+/).map(Number)

/** title: 느린 아르페지오 (A단조), 4마디 루프 */
export const TITLE_TRACK: Track = {
  stepSec: 0.3,
  leadWave: 'square',
  leadGain: 0.5,
  lead: seq('A4 C5 E5 C5 A4 C5 E5 A5 G5 E5 C5 E5 G5 E5 C5 E5 F5 A4 C5 A4 F5 C5 A4 C5 E5 B4 D5 B4 E5 D5 B4 -'),
  bass: seq('A2 - - - A2 - - - C3 - - - C3 - - - F3 - - - F3 - - - E3 - - - E3 - - -'),
}

/** 초원: 경쾌한 C장조, 빠른 템포. 통통 튀는 멜로디와 오프비트 베이스 */
export const MEADOW_TRACK: Track = {
  stepSec: 0.11,
  leadWave: 'square',
  leadGain: 0.42,
  lead: seq(`
    E5 G5 C6 G5 E5 G5 C6 -  D5 F5 B5 F5 D5 F5 B5 -
    C5 E5 A5 E5 C5 E5 A5 -  D5 G5 B5 G5 C6 B5 G5 E5
    E5 G5 C6 G5 E5 G5 E6 -  D6 B5 G5 B5 D6 B5 G5 -
    A5 C6 E6 C6 A5 C6 E6 C6 B5 D6 G5 B5 C6 - - -`),
  bass: seq(`
    C3 - G3 - C3 - G3 -  G2 - D3 - G2 - D3 -
    A2 - E3 - A2 - E3 -  F2 - C3 - G2 - D3 -
    C3 - G3 - C3 - G3 -  G2 - D3 - G2 - D3 -
    F2 - C3 - F2 - C3 -  G2 - D3 - C3 - - -`),
  perc: rhythm('1 0 0 0 0 0 1 0 1 0 0 0 0 0 1 0 1 0 0 0 0 0 1 0 1 0 0 0 0 0 1 0 1 0 0 0 0 0 1 0 1 0 0 0 0 0 1 0 1 0 0 0 0 0 1 0 1 0 0 0 0 0 1 0'),
}

/** 크리스탈 동굴: 낮은 베이스가 천천히 깔리고, 물방울 같은 높은 음이 드문드문 떨어진다 (A단조) */
export const CRYSTAL_CAVE_TRACK: Track = {
  stepSec: 0.24,
  leadWave: 'triangle',
  leadGain: 0.55,
  lead: seq(`
    - - - - E6 - - -  - - - - - - A5 -  - - - - - - - -  C6 - - - - - - -
    - - - - D6 - - -  - - E6 - - - - -  - - - - - - - -  B5 - - - - - G5 -`),
  bass: seq(`
    A2 - - - - - A2 -  - - - - E3 - - -  F2 - - - - - F2 -  - - - - C3 - - -
    D2 - - - - - D2 -  - - - - A2 - - -  E2 - - - - - E2 -  - - - - B2 - - -`),
}

/** 하늘섬: 부드럽고 밝은 왈츠 (F장조, 3박자). 3스텝이 한 마디 */
export const SKY_ISLAND_TRACK: Track = {
  stepSec: 0.2,
  leadWave: 'triangle',
  leadGain: 0.6,
  lead: seq(`
    A5 - C6  F5 - A5  G5 - Bb5  C6 - E6
    D6 - C6  A5 - F5  G5 - E5  F5 - -
    C6 - E6  D6 - F6  E6 - C6  A5 - C6
    Bb5 - G5  A5 - F5  G5 - E5  F5 - -`),
  bass: seq(`
    F3 - -  F3 C4 -  C3 - -  C3 G3 -
    Bb2 - -  F3 - -  C3 - -  F3 - -
    F3 - -  Bb2 F3 -  C3 - -  F3 C4 -
    Bb2 - -  F3 - -  C3 - -  F3 - -`),
}

/** 화산 요새: 단조(D단조), 긴장감 있는 맥박 리듬과 반음 베이스 */
export const VOLCANO_FORTRESS_TRACK: Track = {
  stepSec: 0.13,
  leadWave: 'square',
  leadGain: 0.4,
  lead: seq(`
    D5 - D5 F5 - D5 - A4  D5 - D5 F5 - A5 G5 -
    Bb4 - Bb4 D5 - Bb4 - F4  A4 - A4 C#5 - E5 D5 -
    D5 - D5 F5 - D5 - A4  D5 - F5 A5 - C6 Bb5 -
    G5 - F5 E5 - D5 C#5 -  D5 - A4 - D5 - - -`),
  bass: seq(`
    D2 D2 - D2 D2 - Eb2 -  D2 D2 - D2 D2 - A2 -
    Bb1 Bb1 - Bb1 Bb1 - B1 -  A1 A1 - A1 A1 - E2 -
    D2 D2 - D2 D2 - Eb2 -  D2 D2 - D2 D2 - F2 -
    G2 G2 - G2 A2 A2 - A2  D2 D2 - D2 D2 - - -`),
  perc: rhythm('1 0 0 0 1 0 0 0 1 0 0 0 1 0 0 1 1 0 0 0 1 0 0 0 1 0 0 0 1 0 0 1 1 0 0 0 1 0 0 0 1 0 0 0 1 0 0 1 1 0 0 1 1 0 0 0 1 0 0 0 1 1 1 1'),
}

export const TRACKS: Record<TrackName, Track> = {
  title: TITLE_TRACK,
  meadow: MEADOW_TRACK,
  crystalCave: CRYSTAL_CAVE_TRACK,
  skyIsland: SKY_ISLAND_TRACK,
  volcanoFortress: VOLCANO_FORTRESS_TRACK,
}
