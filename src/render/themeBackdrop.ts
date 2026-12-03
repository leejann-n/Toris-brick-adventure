import { mix } from './art/colors'
import type { ThemePalette } from '../theme/palettes'
import { drawSkyBands } from './backdrop'

/**
 * 스테이지 테마별 배경. 320x180 도트 버퍼 좌표로 그리고, 층마다 다른 속도로 천천히 흘러간다(패럴랙스).
 * time은 게임 시간(초, pause 중에는 멈춤). light는 동굴의 헤드램프 위치(도트).
 */
export interface Light {
  x: number
  y: number
}

/** x를 [−margin, w+margin) 범위로 감아 무한히 흐르는 것처럼 보이게 한다 */
const wrap = (x: number, w: number, margin: number): number => ((((x + margin) % (w + 2 * margin)) + (w + 2 * margin)) % (w + 2 * margin)) - margin

function cloud(ctx: CanvasRenderingContext2D, x: number, y: number, color: string): void {
  ctx.fillStyle = color
  ctx.fillRect(x + 3, y, 8, 2)
  ctx.fillRect(x + 1, y + 2, 12, 2)
  ctx.fillRect(x, y + 4, 14, 2)
}

function tree(ctx: CanvasRenderingContext2D, x: number, groundY: number, crown: string, trunk: string): void {
  ctx.fillStyle = trunk
  ctx.fillRect(x + 3, groundY - 5, 2, 5)
  ctx.fillStyle = crown
  ctx.fillRect(x + 1, groundY - 12, 6, 8)
  ctx.fillRect(x, groundY - 10, 8, 4)
  ctx.fillRect(x + 2, groundY - 14, 4, 2)
}

function meadow(ctx: CanvasRenderingContext2D, t: ThemePalette, time: number, w: number, h: number): void {
  drawSkyBands(ctx, t, w, h)
  // 1층: 구름 (가장 느림 → 멀다)
  for (const [x, y] of [[20, 22], [120, 40], [210, 16], [270, 52], [70, 64]]) {
    const cx = Math.round(wrap(x - time * 2.5, w, 16))
    cloud(ctx, cx + 1, y + 1, 'rgba(120,170,220,0.45)')
    cloud(ctx, cx, y, '#ffffff')
  }
  // 2층: 먼 언덕, 3층: 가까운 언덕과 나무 (더 빠름)
  const farOff = time * 4
  const midOff = time * 8
  for (let x = 0; x < w; x++) {
    const far = 118 + Math.round(7 * Math.sin((x + farOff) / 31))
    ctx.fillStyle = t.far
    ctx.fillRect(x, far, 1, h - far)
    const mid = 138 + Math.round(6 * Math.sin((x + midOff) / 19 + 1.3))
    ctx.fillStyle = t.mid
    ctx.fillRect(x, mid, 1, h - mid)
  }
  for (const x of [14, 62, 118, 176, 232, 284]) {
    const tx = Math.round(wrap(x - midOff, w, 10))
    tree(ctx, tx, 138 + Math.round(6 * Math.sin((tx + midOff) / 19 + 1.3)), t.near, '#5a3a1a')
  }
  ctx.fillStyle = t.near
  ctx.fillRect(0, 168, w, h - 168)
}

function crystalCave(ctx: CanvasRenderingContext2D, t: ThemePalette, time: number, w: number, h: number, light?: Light): void {
  drawSkyBands(ctx, t, w, h)
  // 1층: 먼 종유석 (느림)
  ctx.fillStyle = t.far
  for (let i = 0; i < 9; i++) {
    const x = Math.round(wrap(i * 40 - time * 3, w, 20))
    const len = 18 + ((i * 7) % 5) * 6
    for (let y = 0; y < len; y++) ctx.fillRect(x - Math.floor((len - y) / 5), y, Math.max(1, Math.floor((len - y) / 2.5)), 1)
  }
  // 2층: 빛나는 수정 (깜빡임)
  for (let i = 0; i < 7; i++) {
    const x = Math.round(wrap(i * 52 + 14 - time * 6, w, 12))
    const y = 120 + ((i * 13) % 4) * 8
    const glow = 0.55 + 0.45 * Math.sin(time * 2 + i * 1.7)
    ctx.fillStyle = t.mid
    ctx.fillRect(x - 3, y + 6, 8, 6)
    ctx.globalAlpha = glow
    ctx.fillStyle = t.accent
    ctx.fillRect(x, y, 3, 12)
    ctx.fillRect(x - 3, y + 4, 3, 8)
    ctx.fillRect(x + 3, y + 5, 3, 7)
    ctx.globalAlpha = 1
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(x, y, 1, 3)
  }
  // 3층: 가까운 바닥 바위 (빠름)
  ctx.fillStyle = t.near
  for (let x = 0; x < w; x++) ctx.fillRect(x, 160 + Math.round(4 * Math.sin((x + time * 10) / 9)), 1, h)
  // 헤드램프 불빛: 따뜻한 빛이 단계적으로 밝아진다
  if (light) {
    for (const [r, a] of [[56, 0.06], [40, 0.07], [26, 0.09], [14, 0.1]] as const) {
      ctx.fillStyle = `rgba(255,236,170,${a})`
      for (let y = -r; y <= r; y++) {
        const half = Math.round(Math.sqrt(r * r - y * y))
        ctx.fillRect(light.x - half, light.y + y, half * 2, 1)
      }
    }
  }
}

function island(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, grass: string, rock: string): void {
  ctx.fillStyle = grass
  ctx.fillRect(x, y, size, 2)
  ctx.fillStyle = rock
  for (let i = 0; i * 2 < size; i++) ctx.fillRect(x + i, y + 2 + i, size - i * 2, 2)
}

function skyIsland(ctx: CanvasRenderingContext2D, t: ThemePalette, time: number, w: number, h: number): void {
  drawSkyBands(ctx, t, w, h)
  ctx.fillStyle = 'rgba(255,255,255,0.35)'
  ctx.fillRect(0, 150, w, 2)
  // 1층: 멀리 떠 있는 섬 (느림, 위아래로 둥실)
  for (const [x, y, s] of [[40, 110, 36], [190, 126, 44], [290, 104, 28]]) {
    island(ctx, Math.round(wrap(x - time * 1.5, w, 30)), y + Math.round(Math.sin(time + x) * 1.5), s, t.far, mix(t.far, '#000000', 0.45))
  }
  // 2층: 가까운 섬
  for (const [x, y, s] of [[110, 140, 52], [250, 150, 40]]) {
    island(ctx, Math.round(wrap(x - time * 3.5, w, 30)), y + Math.round(Math.sin(time * 1.3 + x) * 2), s, t.mid, mix(t.near, '#000000', 0.2))
  }
  // 3층: 빠르게 지나가는 구름
  for (const [x, y] of [[30, 30], [150, 60], [240, 20], [90, 84], [300, 72]]) {
    const cx = Math.round(wrap(x - time * 16, w, 16))
    cloud(ctx, cx, y, t.accent)
  }
}

function volcanoFortress(ctx: CanvasRenderingContext2D, t: ThemePalette, time: number, w: number, h: number): void {
  drawSkyBands(ctx, t, w, h)
  // 1층: 먼 화산 실루엣과 용암 빛 (깜빡임)
  const flicker = 0.35 + 0.25 * Math.sin(time * 5) * Math.sin(time * 3.1)
  ctx.fillStyle = t.far
  for (let x = 0; x < w; x++) {
    const peak = 108 + Math.round(Math.abs(Math.sin((x + time * 2) / 40)) * -22 + 22)
    ctx.fillRect(x, peak, 1, h - peak)
  }
  ctx.globalAlpha = flicker
  ctx.fillStyle = t.accent
  for (let x = 0; x < w; x += 40) ctx.fillRect(Math.round(wrap(x - time * 2, w, 10)), 112, 3, 2)
  ctx.globalAlpha = 1
  // 2층: 성벽 실루엣과 창문 불빛
  const wallOff = time * 5
  ctx.fillStyle = t.mid
  ctx.fillRect(0, 142, w, h - 142)
  for (let x = -8; x < w + 8; x += 12) ctx.fillRect(Math.round(wrap(x - wallOff, w, 8)), 136, 7, 6)
  for (let x = 6; x < w; x += 36) {
    const lit = Math.sin(time * 4 + x) > -0.3
    ctx.fillStyle = lit ? t.accent : t.far
    ctx.fillRect(Math.round(wrap(x - wallOff, w, 8)), 150, 3, 5)
  }
  // 3층: 앞 성벽과 튀어 오르는 불씨 (빠름)
  ctx.fillStyle = t.near
  ctx.fillRect(0, 166, w, h - 166)
  ctx.fillStyle = t.accent
  for (let i = 0; i < 14; i++) {
    const x = Math.round(wrap(i * 23 - time * 9, w, 4))
    const y = 176 - Math.round(((time * 14 + i * 31) % 90))
    ctx.fillRect(x, y, 1, 1)
  }
}

const px1 = (ctx: CanvasRenderingContext2D, x: number, y: number, c: string, a = 1): void => {
  ctx.globalAlpha = a
  ctx.fillStyle = c
  ctx.fillRect(Math.round(x), Math.round(y), 1, 1)
  ctx.globalAlpha = 1
}

/** 초록 토관(굴뚝). 윗부분이 더 넓고 왼쪽이 밝다. */
function pipe(ctx: CanvasRenderingContext2D, x: number, base: number, h: number, body: string, light: string, dark: string): void {
  const top = base - h
  ctx.fillStyle = dark
  ctx.fillRect(x - 1, top - 1, 16, 7)
  ctx.fillRect(x + 1, top + 5, 12, h - 5)
  ctx.fillStyle = body
  ctx.fillRect(x, top, 14, 5)
  ctx.fillRect(x + 2, top + 5, 10, h - 5)
  ctx.fillStyle = light
  ctx.fillRect(x + 1, top + 1, 3, 3)
  ctx.fillRect(x + 3, top + 5, 2, h - 5)
}

function bush(ctx: CanvasRenderingContext2D, x: number, base: number, body: string, light: string): void {
  ctx.fillStyle = body
  ctx.fillRect(x + 3, base - 8, 10, 8)
  ctx.fillRect(x, base - 5, 16, 5)
  ctx.fillRect(x + 5, base - 10, 6, 2)
  ctx.fillStyle = light
  ctx.fillRect(x + 4, base - 7, 2, 2)
  ctx.fillRect(x + 10, base - 5, 2, 2)
}

/** 큰 꽃: 줄기, 잎, 다섯 장 꽃잎. 바람에 살랑인다. */
function flower(ctx: CanvasRenderingContext2D, x: number, base: number, petal: string, time: number): void {
  const sway = Math.round(Math.sin(time * 2 + x) * 1)
  ctx.fillStyle = '#2e7d32'
  ctx.fillRect(x, base - 10, 1, 10)
  ctx.fillRect(x - 2, base - 4, 2, 1)
  ctx.fillRect(x + 1, base - 6, 2, 1)
  ctx.fillStyle = petal
  ctx.fillRect(x - 2 + sway, base - 14, 5, 5)
  ctx.fillRect(x - 1 + sway, base - 15, 3, 7)
  ctx.fillStyle = '#ffd93d'
  ctx.fillRect(x + sway, base - 12, 1, 1)
}

/** 테마마다 땅 위에 놓이는 소품: 토관(굴뚝), 덤불, 꽃 등. 가까운 층과 같은 속도로 흐른다. */
function props(ctx: CanvasRenderingContext2D, t: ThemePalette, time: number, w: number): void {
  switch (t.id) {
    case 'meadow': {
      const off = time * 8
      for (const x of [26, 168, 296]) pipe(ctx, Math.round(wrap(x - off, w, 20)), 169, 22, '#3cb043', '#9be58f', '#14501a')
      for (const x of [78, 232]) bush(ctx, Math.round(wrap(x - off, w, 20)), 169, '#2f9e44', '#8fe28a')
      ;['#ff5d73', '#ffd93d', '#ffffff', '#ff9f43', '#b197fc'].forEach((c, i) => flower(ctx, Math.round(wrap(i * 66 + 45 - off, w, 6)), 170, c, time))
      return
    }
    case 'crystalCave': {
      const off = time * 10
      for (const x of [60, 220]) pipe(ctx, Math.round(wrap(x - off, w, 20)), 164, 18, '#3aa7a0', '#9ff5ee', '#12403f')
      // 빛나는 버섯
      for (const x of [130, 290]) {
        const mx = Math.round(wrap(x - off, w, 10))
        ctx.fillStyle = '#e8f7ff'
        ctx.fillRect(mx + 2, 160, 3, 5)
        ctx.globalAlpha = 0.6 + 0.4 * Math.sin(time * 2 + x)
        ctx.fillStyle = '#7df9ff'
        ctx.fillRect(mx, 157, 7, 3)
        ctx.fillRect(mx + 1, 156, 5, 1)
        ctx.globalAlpha = 1
      }
      return
    }
    case 'skyIsland': {
      // 가까운 섬 위에 토관과 꽃이 서 있다 (섬과 같은 위치·속도)
      const a = Math.round(wrap(110 - time * 3.5, w, 30))
      const ay = 140 + Math.round(Math.sin(time * 1.3 + 110) * 2)
      pipe(ctx, a + 8, ay, 14, '#3cb043', '#9be58f', '#14501a')
      flower(ctx, a + 34, ay, '#ff5d73', time)
      const b = Math.round(wrap(250 - time * 3.5, w, 30))
      const by = 150 + Math.round(Math.sin(time * 1.3 + 250) * 2)
      bush(ctx, b + 4, by, '#2f9e44', '#8fe28a')
      flower(ctx, b + 28, by, '#ffd93d', time)
      return
    }
    case 'volcanoFortress': {
      // 성벽 위 굴뚝에서 연기가 피어오른다
      const off = time * 5
      for (const x of [50, 190, 300]) {
        const cx = Math.round(wrap(x - off, w, 20))
        pipe(ctx, cx, 144, 14, '#4a4a58', '#8a8a9a', '#16161e')
        for (let i = 0; i < 3; i++) {
          const ph = (time * 0.5 + i / 3 + x / 97) % 1
          ctx.globalAlpha = 0.5 * (1 - ph)
          ctx.fillStyle = '#9a9aa8'
          const r = 2 + Math.round(ph * 3)
          ctx.fillRect(cx + 4 + Math.round(Math.sin(ph * 6 + x) * 3), Math.round(128 - ph * 36), r, r)
        }
        ctx.globalAlpha = 1
      }
    }
  }
}

/** 단계 1 이상에서 추가되는 장식. 스테이지가 오를수록 요소가 하나씩 늘어난다. */
function meadowExtras(ctx: CanvasRenderingContext2D, _t: ThemePalette, time: number, w: number, tier: number): void {
  if (tier >= 1) {
    // 새 떼
    for (let i = 0; i < 3; i++) {
      const x = wrap(i * 70 + 20 + time * 12, w, 12)
      const y = 38 + i * 14 + Math.sin(time * 3 + i) * 2
      const flap = Math.floor(time * 6 + i) % 2
      ctx.fillStyle = '#2a3a5a'
      ctx.fillRect(Math.round(x), Math.round(y) + flap, 2, 1)
      ctx.fillRect(Math.round(x) + 2, Math.round(y) + 1 - flap, 2, 1)
      ctx.fillRect(Math.round(x) + 4, Math.round(y) + flap, 2, 1)
    }
    // 앞 풀밭의 꽃
    for (let x = 4; x < w; x += 11) px1(ctx, wrap(x - time * 8, w, 4), 170 + (x % 3), ['#ff5d73', '#ffd93d', '#ffffff'][(x / 11) % 3 | 0])
  }
  if (tier >= 2) {
    // 풍차: 먼 언덕 위에서 날개가 돈다
    const x = Math.round(wrap(230 - time * 4, w, 20))
    ctx.fillStyle = '#e8e0d0'
    ctx.fillRect(x - 2, 118, 5, 16)
    ctx.fillStyle = '#b05a3a'
    ctx.fillRect(x - 3, 116, 7, 3)
    const a = time * 1.5
    ctx.fillStyle = '#ffffff'
    for (let k = 0; k < 4; k++) {
      const ang = a + (k * Math.PI) / 2
      for (let r = 2; r <= 11; r++) ctx.fillRect(Math.round(x + Math.cos(ang) * r), Math.round(117 + Math.sin(ang) * r), 1, 1)
    }
  }
  if (tier >= 3) {
    // 해와 빛줄기
    const pulse = 0.5 + 0.5 * Math.sin(time * 2)
    ctx.fillStyle = '#fff3a0'
    for (let y = -9; y <= 9; y++) {
      const half = Math.round(Math.sqrt(81 - y * y))
      ctx.fillRect(280 - half, 22 + y, half * 2, 1)
    }
    ctx.globalAlpha = 0.25 + pulse * 0.2
    ctx.fillRect(264, 21, 32, 2)
    ctx.fillRect(279, 6, 2, 32)
    ctx.globalAlpha = 1
  }
}

function caveExtras(ctx: CanvasRenderingContext2D, t: ThemePalette, time: number, w: number, tier: number): void {
  if (tier >= 1) {
    // 종유석 끝에서 떨어지는 물방울
    for (let i = 0; i < 4; i++) {
      const x = 40 + i * 70
      const y = 40 + ((time * 50 + i * 37) % 110)
      px1(ctx, x, y, '#9fe9ff')
      px1(ctx, x, y - 1, '#9fe9ff', 0.5)
    }
  }
  if (tier >= 2) {
    // 반딧불
    for (let i = 0; i < 9; i++) {
      const x = wrap(i * 37 + Math.sin(time * 0.8 + i) * 14 - time * 2, w, 6)
      const y = 90 + ((i * 29) % 70) + Math.cos(time * 1.1 + i * 2) * 8
      px1(ctx, x, y, '#d8ff7a', 0.5 + 0.5 * Math.sin(time * 4 + i))
    }
  }
  if (tier >= 3) {
    // 바닥의 거대한 수정 무리와 반짝이는 별가루
    const x = Math.round(wrap(250 - time * 6, w, 40))
    for (const [dx, hgt] of [[-10, 26], [0, 40], [9, 30]]) {
      ctx.fillStyle = t.accent
      ctx.globalAlpha = 0.55 + 0.35 * Math.sin(time * 2 + dx)
      ctx.fillRect(x + dx, 172 - hgt, 6, hgt)
      ctx.globalAlpha = 1
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(x + dx, 172 - hgt, 1, hgt / 2)
    }
    for (let i = 0; i < 12; i++) px1(ctx, (i * 53) % w, 6 + ((i * 31) % 50), '#ffffff', 0.4 + 0.6 * Math.abs(Math.sin(time * 1.5 + i)))
  }
}

function skyExtras(ctx: CanvasRenderingContext2D, _t: ThemePalette, time: number, w: number, tier: number): void {
  if (tier >= 1) {
    // 지는 해
    ctx.fillStyle = '#fff3c4'
    for (let y = -14; y <= 0; y++) {
      const half = Math.round(Math.sqrt(196 - y * y))
      ctx.fillRect(250 - half, 152 + y, half * 2, 1)
    }
    ctx.globalAlpha = 0.35
    ctx.fillRect(228, 152, 44, 2)
    ctx.globalAlpha = 1
  }
  if (tier >= 2) {
    // 비행선이 천천히 지나간다
    const x = Math.round(wrap(-time * 5 + 200, w, 30))
    ctx.fillStyle = '#6b2d1a'
    ctx.fillRect(x, 66, 22, 8)
    ctx.fillRect(x + 3, 64, 16, 2)
    ctx.fillRect(x + 3, 74, 16, 1)
    ctx.fillStyle = '#c0392b'
    ctx.fillRect(x + 22, 68, 3, 4)
    ctx.fillStyle = '#f4d58d'
    ctx.fillRect(x + 7, 76, 8, 4)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(x + 4, 68, 14, 1)
  }
  if (tier >= 3) {
    // 폭포: 큰 섬 옆으로 물이 떨어진다
    const x = Math.round(wrap(150 - time * 3.5, w, 30)) + 12
    for (let y = 146; y < 180; y++) {
      const bright = (Math.floor(y / 3 + time * 12) % 3) === 0
      ctx.fillStyle = bright ? '#ffffff' : '#9fd8ff'
      ctx.fillRect(x, y, 2, 1)
    }
    for (let i = 0; i < 5; i++) px1(ctx, x - 2 + ((time * 8 + i * 3) % 7), 176 - ((time * 10 + i * 5) % 6), '#ffffff', 0.7)
  }
}

function volcanoExtras(ctx: CanvasRenderingContext2D, t: ThemePalette, time: number, w: number, tier: number): void {
  if (tier >= 1) {
    // 화산 분출: 포물선으로 튀는 용암 덩이
    for (let k = 0; k < 6; k++) {
      const phase = (time * 0.9 + k * 0.37) % 1
      const px0 = [60, 150, 240][k % 3]
      const x = px0 + (k < 3 ? -1 : 1) * phase * 22
      const y = 112 - Math.sin(phase * Math.PI) * 38
      ctx.fillStyle = k % 2 ? t.accent : '#ffd34d'
      ctx.fillRect(Math.round(x), Math.round(y), 2, 2)
    }
  }
  if (tier >= 2) {
    // 용암 강과 성벽 깃발
    for (let x = 0; x < w; x += 2) {
      const c = Math.sin(time * 3 + x / 7) > 0 ? '#ff9d2e' : '#ff5d1a'
      ctx.fillStyle = c
      ctx.fillRect(x, 174 + ((x / 2) % 2 === 0 ? 0 : 1), 2, 6)
    }
    const wave = Math.round(Math.sin(time * 5) * 1)
    for (const fx of [40, 150, 270]) {
      ctx.fillStyle = '#6b6b78'
      ctx.fillRect(fx, 120, 1, 16)
      ctx.fillStyle = '#c0392b'
      ctx.fillRect(fx + 1, 121, 6 + wave, 4)
    }
  }
  if (tier >= 3) {
    // 번개: 몇 초마다 번쩍
    const c = (time % 4.5)
    if (c < 0.12 || (c > 0.25 && c < 0.31)) {
      ctx.globalAlpha = 0.22
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, w, 180)
      ctx.globalAlpha = 1
      ctx.fillStyle = '#fff6c0'
      let bx = 80 + Math.floor(time / 4.5) * 47 % 160
      for (let y = 0; y < 104; y += 4) {
        ctx.fillRect(bx, y, 2, 4)
        bx += y % 8 === 0 ? 2 : -2
      }
    }
  }
}

export function drawThemeBackdrop(ctx: CanvasRenderingContext2D, theme: ThemePalette, time: number, w: number, h: number, light?: Light, tier = 0): void {
  switch (theme.id) {
    case 'meadow':
      meadow(ctx, theme, time, w, h)
      props(ctx, theme, time, w)
      return meadowExtras(ctx, theme, time, w, tier)
    case 'crystalCave':
      crystalCave(ctx, theme, time, w, h, light)
      props(ctx, theme, time, w)
      return caveExtras(ctx, theme, time, w, tier)
    case 'skyIsland':
      skyIsland(ctx, theme, time, w, h)
      props(ctx, theme, time, w)
      return skyExtras(ctx, theme, time, w, tier)
    case 'volcanoFortress':
      volcanoFortress(ctx, theme, time, w, h)
      props(ctx, theme, time, w)
      return volcanoExtras(ctx, theme, time, w, tier)
  }
}
