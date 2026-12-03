import { parseSprite } from '../sprites'

/** 빨간 버섯 공 4프레임 (7x7 도트): 흰 점 갓과 아이보리 대. 점 위치와 대가 살짝 달라지며 흔들린다. 0 갓, 1 흰 점, 2 대, 3 갓 그늘 */
export const BALL_PALETTE = ['#e8262a', '#ffffff', '#f6e3b4', '#8f1015']
const L = { r: 0, w: 1, s: 2, d: 3 }
export const BALL_FRAMES = [
  parseSprite(['..rrr..', '.rwwrr.', 'rrwwrwr', 'rrrrrrr', '.dsssd.', '..sss..', '..sss..'], L),
  parseSprite(['..rrr..', '.rrwrr.', 'rwwrrrr', 'rrrrwwr', '.dsssd.', '..sss..', '...ss..'], L),
  parseSprite(['..rrr..', '.rwwrr.', 'rrwwrrr', 'rrrrrwr', '.dsssd.', '..sss..', '..sss..'], L),
  parseSprite(['..rrr..', '.rrrwr.', 'rrrrwwr', 'rwrrrrr', '.dsssd.', '..sss..', '..ss...'], L),
]
