/** 스테이지 테마별 팔레트. 색은 모두 여기에만 둔다. */
export interface ThemePalette {
  id: 'meadow' | 'crystalCave' | 'skyIsland' | 'volcanoFortress'
  name: string
  /** 하늘/배경 위쪽과 아래쪽 */
  skyTop: string
  skyBottom: string
  /** 패럴랙스 층 (먼 층 → 가까운 층) */
  far: string
  mid: string
  near: string
  /** 포인트 색 (수정, 용암 빛 등) */
  accent: string
  /** 일반 블록 행 색 (행마다 순환) */
  blocks: string[]
  /** 글자 색과 그림자 */
  text: string
  textShadow: string
}

export const MEADOW: ThemePalette = {
  id: 'meadow',
  name: 'MEADOW',
  skyTop: '#4aa8ff',
  skyBottom: '#bfe6ff',
  far: '#7fc8a0',
  mid: '#4caf50',
  near: '#2e7d32',
  accent: '#ffffff',
  blocks: ['#ff5d73', '#ff9f43', '#ffd93d', '#6bd66b', '#4dc3ff', '#9b7bff', '#ff7bd0'],
  text: '#ffffff',
  textShadow: '#1b3a6b',
}

export const CRYSTAL_CAVE: ThemePalette = {
  id: 'crystalCave',
  name: 'CRYSTAL CAVE',
  skyTop: '#0b1033',
  skyBottom: '#1a2260',
  far: '#232c74',
  mid: '#2f3a91',
  near: '#161d52',
  accent: '#7df9ff',
  blocks: ['#5ad1ff', '#7a8cff', '#b17aff', '#ff7ad9', '#5affc8', '#a0e8ff', '#e0a8ff'],
  text: '#e8f7ff',
  textShadow: '#050a28',
}

export const SKY_ISLAND: ThemePalette = {
  id: 'skyIsland',
  name: 'SKY ISLAND',
  skyTop: '#ff8a5c',
  skyBottom: '#ffd89b',
  far: '#ffb48a',
  mid: '#8bc34a',
  near: '#6d4c41',
  accent: '#fff3c4',
  blocks: ['#ff6b6b', '#ffa94d', '#ffe066', '#8ce99a', '#74c0fc', '#b197fc', '#f783ac'],
  text: '#fff8e6',
  textShadow: '#6b2d1a',
}

export const VOLCANO_FORTRESS: ThemePalette = {
  id: 'volcanoFortress',
  name: 'VOLCANO FORTRESS',
  skyTop: '#3b0a0a',
  skyBottom: '#c0392b',
  far: '#5a1a1a',
  mid: '#3d3d4a',
  near: '#22222c',
  accent: '#ff9d2e',
  blocks: ['#ff5d3a', '#ff8a3d', '#ffc13d', '#c9c0a8', '#9aa3b5', '#c26dff', '#ff6b9a'],
  text: '#fff1e0',
  textShadow: '#2a0707',
}
