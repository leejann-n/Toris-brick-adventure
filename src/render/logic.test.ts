import { describe, expect, it } from 'vitest'
import { BLOCK_HEIGHT, BLOCK_WIDTH } from '../config'
import type { Block } from '../game/blocks'
import { BALL_FRAMES, BALL_PALETTE } from './art/ball'
import { BRICK_PIXELS, GEM_FRAMES, GEM_PALETTE, METAL_FLASH_PIXELS, METAL_PALETTE, METAL_PIXELS, brickPalette } from './art/blocks'
import { createGrid, line, outline, px, rect } from './art/grid'
import { ITEM_ART, ITEM_SIZE } from './art/items'
import { PLANK_HEIGHT, PLANK_PALETTE, plankGrid } from './art/plank'
import { HAT_PIXELS, TORI_FRAMES, TORI_HEIGHT, TORI_PALETTE, TORI_WIDTH } from './art/tori'
import { createBlockTracker, ballTouchesBlock } from './blockTracker'
import { MAX_PARTICLES, createEffects, particleAlpha } from './effects'
import { TRANSPARENT, spriteSize, type PixelGrid } from './sprites'
import { CATCH_SEC, HIT_SEC, SLUMP_SEC, VICTORY_SEC, createToriState, hatOffset, toriEvent, toriFrame, updateTori } from './toriAnimator'
import { CLEAR_SEC, CLOSE_SEC, OPEN_SEC, TITLE_SEC, beginStageChange, createFlow, fadeAlpha, flowBlocking, gameOverDarkness, irisRadius, updateFlow } from './transitions'

const block = (kind: Block['kind'] = 'normal', hp = 1): Block => ({ col: 0, row: 0, x: 100, y: 100, width: BLOCK_WIDTH, height: BLOCK_HEIGHT, kind, hp, color: '#f00', alive: true })

const maxIndex = (g: PixelGrid) => Math.max(...g.flat())

describe('도트 그리기 도구', () => {
  it('rect/px/line은 범위를 벗어나도 오류 없이 그린다', () => {
    const g = createGrid(4, 4)
    rect(g, -2, -2, 4, 4, 1)
    px(g, 9, 9, 1)
    line(g, 0, 0, 3, 3, 2)
    expect(g[0][0]).toBe(2)
    expect(g[3][3]).toBe(2)
  })
  it('outline은 그려진 도트 주변 빈 칸에 윤곽을 채운다', () => {
    const g = createGrid(3, 3)
    px(g, 1, 1, 1)
    const o = outline(g, 0)
    expect(o[0][1]).toBe(0)
    expect(o[1][0]).toBe(0)
    expect(o[0][0]).toBe(TRANSPARENT) // 대각선은 채우지 않는다
    expect(o[1][1]).toBe(1)
  })
})

describe('스프라이트 도안 크기와 팔레트', () => {
  it('토리는 16x24이고 모든 프레임이 같은 크기이며 팔레트 범위 안이다', () => {
    for (const frames of Object.values(TORI_FRAMES)) {
      for (const f of frames) {
        expect(spriteSize(f)).toEqual({ width: TORI_WIDTH, height: TORI_HEIGHT })
        expect(maxIndex(f)).toBeLessThan(TORI_PALETTE.length)
      }
    }
    expect(TORI_FRAMES.idle).toHaveLength(2)
    expect(TORI_FRAMES.run).toHaveLength(4)
  })
  it('포즈마다 그림이 서로 다르다', () => {
    const all = [...TORI_FRAMES.idle, ...TORI_FRAMES.run, ...TORI_FRAMES.hit, ...TORI_FRAMES.catch, ...TORI_FRAMES.slump, ...TORI_FRAMES.victory].map((f) => JSON.stringify(f))
    expect(new Set(all).size).toBe(all.length)
  })
  it('토리의 발이 맨 아래 줄에 닿는다 (발판 위에 서 있다)', () => {
    const bottom = TORI_FRAMES.idle[0][TORI_HEIGHT - 1]
    expect(bottom.some((c) => c !== TRANSPARENT)).toBe(true)
  })
  it('안전모 아이콘은 12x7이다', () => {
    expect(spriteSize(HAT_PIXELS)).toEqual({ width: 12, height: 7 })
  })
  it('공은 4프레임 7x7이다', () => {
    expect(BALL_FRAMES).toHaveLength(4)
    for (const f of BALL_FRAMES) {
      expect(spriteSize(f)).toEqual({ width: 7, height: 7 })
      expect(maxIndex(f)).toBeLessThan(BALL_PALETTE.length)
    }
  })
  it('블록은 모두 24x8이고 강화 4프레임/메탈 2종이 있다', () => {
    for (const g of [BRICK_PIXELS, ...GEM_FRAMES, METAL_PIXELS, METAL_FLASH_PIXELS]) expect(spriteSize(g)).toEqual({ width: 24, height: 8 })
    expect(maxIndex(BRICK_PIXELS)).toBeLessThan(brickPalette('#ff0000').length)
    for (const g of GEM_FRAMES) expect(maxIndex(g)).toBeLessThan(GEM_PALETTE.length)
    expect(maxIndex(METAL_PIXELS)).toBeLessThan(METAL_PALETTE.length)
    expect(JSON.stringify(GEM_FRAMES[0])).not.toBe(JSON.stringify(GEM_FRAMES[2])) // 금이 간 모양이 다르다
    expect(JSON.stringify(METAL_PIXELS)).not.toBe(JSON.stringify(METAL_FLASH_PIXELS))
  })
  it('벽돌 도안은 오른쪽 열과 아래 행을 틈으로 비워 둔다', () => {
    for (let y = 0; y < 8; y++) expect(BRICK_PIXELS[y][23]).toBe(TRANSPARENT)
    for (let x = 0; x < 24; x++) expect(BRICK_PIXELS[7][x]).toBe(TRANSPARENT)
  })
  it('아이템 6종은 모두 16x16이고 서로 다른 모양이다', () => {
    const shapes = new Set<string>()
    for (const art of Object.values(ITEM_ART)) {
      expect(spriteSize(art.pixels)).toEqual({ width: ITEM_SIZE, height: ITEM_SIZE })
      expect(maxIndex(art.pixels)).toBeLessThan(art.palette.length)
      shapes.add(JSON.stringify(art.pixels))
    }
    expect(Object.keys(ITEM_ART)).toHaveLength(6)
    expect(shapes.size).toBe(6)
  })
  it('나무 판자는 높이 4도트이고 길이에 맞게 만들어진다', () => {
    for (const w of [20, 35, 53]) {
      const g = plankGrid(w)
      expect(spriteSize(g)).toEqual({ width: w, height: PLANK_HEIGHT })
      expect(maxIndex(g)).toBeLessThan(PLANK_PALETTE.length)
    }
  })
})

describe('토리 애니메이션', () => {
  const run = (s: ReturnType<typeof createToriState>, x: number, dt = 0.016) => updateTori(s, dt, x)
  it('가만히 있으면 2프레임 숨쉬기 대기', () => {
    const s = createToriState()
    run(s, 100)
    expect(toriFrame(s).pose).toBe('idle')
    const frames = new Set<number>()
    for (let i = 0; i < 100; i++) { run(s, 100); frames.add(toriFrame(s).frame) }
    expect(frames).toEqual(new Set([0, 1]))
  })
  it('움직이면 4프레임 달리기, 방향에 따라 좌우 반전', () => {
    const s = createToriState()
    run(s, 100)
    run(s, 110)
    expect(toriFrame(s).pose).toBe('run')
    expect(toriFrame(s).flip).toBe(false)
    run(s, 90)
    expect(toriFrame(s).flip).toBe(true)
    const frames = new Set<number>()
    for (let i = 0; i < 40; i++) { run(s, 90 - i * 3); frames.add(toriFrame(s).frame) }
    expect(frames).toEqual(new Set([0, 1, 2, 3]))
  })
  it('멈추면 잠시 뒤 대기로 돌아간다', () => {
    const s = createToriState()
    run(s, 100); run(s, 110)
    for (let i = 0; i < 20; i++) run(s, 110)
    expect(toriFrame(s).pose).toBe('idle')
  })
  it('공이 발판에 맞으면 곡괭이 포즈가 잠깐 나오고 끝나면 돌아간다', () => {
    const s = createToriState()
    run(s, 100)
    toriEvent(s, 'paddle')
    expect(toriFrame(s).pose).toBe('hit')
    run(s, 100, HIT_SEC + 0.01)
    expect(toriFrame(s).pose).toBe('idle')
  })
  it('아이템을 받으면 받는 포즈', () => {
    const s = createToriState()
    toriEvent(s, 'itemPickup')
    expect(toriFrame(s).pose).toBe('catch')
    run(s, 100, CATCH_SEC + 0.01)
    expect(toriFrame(s).pose).not.toBe('catch')
  })
  it('스테이지 클리어는 브이 포즈로 점프했다가 내려온다', () => {
    const s = createToriState()
    toriEvent(s, 'stageClear')
    let max = 0
    for (let t = 0; t < VICTORY_SEC; t += 0.02) { run(s, 100, 0.02); max = Math.max(max, toriFrame(s).jump) }
    expect(max).toBeGreaterThan(5)
    run(s, 100, 0.2)
    expect(toriFrame(s).pose).not.toBe('victory')
    expect(toriFrame(s).jump).toBe(0)
  })
  it('LIFE 상실은 엉덩방아와 날아가는 안전모, 우선순위가 가장 높다', () => {
    const s = createToriState()
    toriEvent(s, 'paddle')
    toriEvent(s, 'itemPickup')
    toriEvent(s, 'lifeLost')
    const f = toriFrame(s)
    expect(f.pose).toBe('slump')
    expect(f.hat).not.toBeNull()
    run(s, 100, SLUMP_SEC + 0.1)
    expect(toriFrame(s).pose).toBe('idle')
    expect(toriFrame(s).hat).toBeNull()
  })
  it('게임 오버에서는 계속 주저앉아 있다', () => {
    const s = createToriState()
    toriEvent(s, 'gameOver')
    run(s, 100, 10)
    expect(toriFrame(s).pose).toBe('slump')
  })
  it('안전모는 위로 올라갔다가 바닥에 떨어져 머문다', () => {
    expect(hatOffset(0, 1).dy).toBe(0)
    expect(hatOffset(0.28, 1).dy).toBeLessThan(-3)
    expect(hatOffset(1, 1).dy).toBe(17)
    expect(hatOffset(0.3, 1).dx).toBeLessThan(0) // 오른쪽을 보고 있으면 안전모는 왼쪽(뒤)으로
    expect(hatOffset(0.3, -1).dx).toBeGreaterThan(0)
  })
  it('pause 중(dt=0)에는 시간이 흐르지 않는다', () => {
    const s = createToriState()
    toriEvent(s, 'paddle')
    run(s, 100, 0)
    run(s, 100, 0)
    expect(toriFrame(s).pose).toBe('hit')
  })
})

describe('블록 변화 감지', () => {
  it('강화 블록의 첫 타격은 hit, 깨지면 destroyed', () => {
    const t = createBlockTracker()
    const r = block('reinforced', 2)
    const other = block('normal')
    t.sync([r, other], 1)
    r.hp = 1
    expect(t.sync([r, other], 1)).toEqual({ destroyed: [], hit: [r] })
    r.hp = 0
    r.alive = false
    expect(t.sync([other], 1)).toEqual({ destroyed: [r], hit: [] })
  })
  it('스테이지가 바뀌어 사라진 살아 있는 블록은 깨진 것으로 보지 않는다 (마지막 블록만 깨짐)', () => {
    const t = createBlockTracker()
    const metal = block('metal')
    const last = block('normal')
    t.sync([metal, last], 1)
    last.alive = false
    const next = [block('normal')]
    expect(t.sync(next, 2)).toEqual({ destroyed: [last], hit: [] })
  })
  it('타격 바운스는 최대 2도트 올라갔다가 돌아온다', () => {
    const t = createBlockTracker()
    const b = block('reinforced', 2)
    t.sync([b], 1)
    t.flash(b)
    let max = 0
    for (let i = 0; i < 20; i++) { t.update(0.01); max = Math.max(max, t.bounceDots(b)) }
    expect(max).toBe(2)
    t.update(0.2)
    expect(t.bounceDots(b)).toBe(0)
  })
  it('번쩍임은 아주 짧게만 지속된다', () => {
    const t = createBlockTracker()
    const b = block('metal')
    t.flash(b)
    expect(t.isFlashing(b)).toBe(true)
    t.update(0.1)
    expect(t.isFlashing(b)).toBe(false)
  })
  it('공이 닿은 블록을 찾는다', () => {
    const b = block()
    expect(ballTouchesBlock({ x: 148, y: 100 - 11, radius: 10 }, b)).toBe(true)
    expect(ballTouchesBlock({ x: 148, y: 300, radius: 10 }, b)).toBe(false)
  })
})

describe('파괴 이펙트', () => {
  const seeded = () => { let s = 1; return () => ((s = (s * 16807) % 2147483647) / 2147483647) }
  it('벽돌 4조각, 별조각, "+점수" 텍스트가 나온다', () => {
    const fx = createEffects(seeded())
    fx.spawnBlockBreak(block(), '#f00', 200)
    const kinds = fx.particles.map((p) => p.kind)
    expect(kinds.filter((k) => k === 'fragment')).toHaveLength(4)
    expect(kinds.filter((k) => k === 'star').length).toBeGreaterThan(0)
    expect(fx.particles.find((p) => p.kind === 'text')?.text).toBe('+200')
  })
  it('조각은 포물선으로 떨어지고(위로 올랐다 내려옴), 텍스트는 위로 떠오른다', () => {
    const fx = createEffects(seeded())
    fx.spawnBlockBreak(block(), '#f00', 100)
    const frag = fx.particles.find((p) => p.kind === 'fragment')!
    const text = fx.particles.find((p) => p.kind === 'text')!
    const startY = frag.y
    const ty = text.y
    let minY = startY
    for (let i = 0; i < 60; i++) { fx.update(0.016); minY = Math.min(minY, frag.y) }
    expect(minY).toBeLessThan(startY)
    expect(frag.y).toBeGreaterThan(minY)
    expect(text.y).toBeLessThan(ty) // 텍스트는 위로 떠올랐다
  })
  it('수명이 끝난 입자는 사라진다', () => {
    const fx = createEffects(seeded())
    fx.spawnBlockBreak(block(), '#f00', 100)
    for (let i = 0; i < 100; i++) fx.update(0.05)
    expect(fx.particles).toHaveLength(0)
  })
  it('입자 수에 상한이 있다', () => {
    const fx = createEffects(seeded())
    for (let i = 0; i < 100; i++) fx.spawnBlockBreak(block(), '#f00', 100)
    expect(fx.particles.length).toBeLessThanOrEqual(MAX_PARTICLES)
  })
  it('pause 중(dt=0)에는 움직이지 않는다', () => {
    const fx = createEffects(seeded())
    fx.spawnBlockBreak(block(), '#f00', 100)
    const before = JSON.stringify(fx.particles)
    fx.update(0)
    expect(JSON.stringify(fx.particles)).toBe(before)
  })
  it('수명 끝에서 서서히 투명해진다', () => {
    const fx = createEffects(seeded())
    fx.spawnBlockBreak(block(), '#f00', 100)
    const p = fx.particles[0]
    expect(particleAlpha(p)).toBe(1)
    p.age = p.life - 0.1
    expect(particleAlpha(p)).toBeLessThan(1)
  })
})

describe('스테이지 전환 연출 흐름', () => {
  it('게임 시작은 검은 화면 "STAGE N"으로 시작해 1.5초 뒤 열리고 플레이로 넘어간다', () => {
    const f = createFlow(1)
    expect(f.phase).toBe('title')
    expect(flowBlocking(f)).toBe(true)
    updateFlow(f, TITLE_SEC - 0.01)
    expect(f.phase).toBe('title')
    updateFlow(f, 0.02)
    expect(f.phase).toBe('opening')
    updateFlow(f, OPEN_SEC + 0.01)
    expect(f.phase).toBe('play')
    expect(flowBlocking(f)).toBe(false)
  })
  it('스테이지 전환: 클리어 → 닫힘 → STAGE N → 열림 → 플레이', () => {
    const f = createFlow(1)
    updateFlow(f, 10)
    beginStageChange(f, 1, 2)
    const seen: string[] = [f.phase]
    for (let i = 0; i < 500; i++) { updateFlow(f, 0.01); if (seen[seen.length - 1] !== f.phase) seen.push(f.phase) }
    expect(seen).toEqual(['clear', 'closing', 'title', 'opening', 'play'])
  })
  it('테마가 바뀌는 전환만 아이리스를 쓴다', () => {
    const f = createFlow(1)
    beginStageChange(f, 1, 2)
    expect(f.iris).toBe(false)
    beginStageChange(f, 3, 4)
    expect(f.iris).toBe(true)
    beginStageChange(f, 12, 13)
    expect(f.iris).toBe(true)
  })
  it('아이리스 반지름은 닫힘에서 줄고 열림에서 커진다', () => {
    const f = createFlow(1)
    beginStageChange(f, 3, 4)
    updateFlow(f, CLEAR_SEC)
    expect(f.phase).toBe('closing')
    const r0 = irisRadius(f, 100)
    updateFlow(f, CLOSE_SEC / 2)
    expect(irisRadius(f, 100)).toBeLessThan(r0)
    updateFlow(f, CLOSE_SEC / 2 + 0.01)
    expect(f.phase).toBe('title')
    expect(irisRadius(f, 100)).toBe(0)
    updateFlow(f, TITLE_SEC)
    expect(f.phase).toBe('opening')
    const o0 = irisRadius(f, 100)
    updateFlow(f, OPEN_SEC / 2)
    expect(irisRadius(f, 100)).toBeGreaterThan(o0)
  })
  it('페이드는 4단계로 끊어서 어두워졌다 밝아진다', () => {
    const f = createFlow(1)
    beginStageChange(f, 1, 2)
    updateFlow(f, CLEAR_SEC + CLOSE_SEC / 2)
    expect([0.25, 0.5, 0.75]).toContain(fadeAlpha(f))
    updateFlow(f, CLOSE_SEC)
    expect(fadeAlpha(f)).toBe(1)
  })
  it('pause 중(dt=0)에는 연출이 진행되지 않는다', () => {
    const f = createFlow(1)
    updateFlow(f, 0)
    expect(f.t).toBe(0)
  })
  it('게임 오버 어두워짐은 0에서 1까지 8단계', () => {
    expect(gameOverDarkness(0)).toBe(0)
    expect(gameOverDarkness(0.8)).toBe(0.5)
    expect(gameOverDarkness(5)).toBe(1)
  })
})

describe('테마 배경', () => {
  // DOM 없이 그리기 호출만 기록하는 가짜 컨텍스트
  const fake = () => {
    const colors = new Set<string>()
    let calls = 0
    const ctx = new Proxy({ globalAlpha: 1 } as Record<string, unknown>, {
      get: (t, k) => (k === 'fillStyle' ? t.fillStyle : k in t ? t[k as string] : () => { calls++ }),
      set: (t, k, v) => { t[k as string] = v; if (k === 'fillStyle') colors.add(String(v)); return true },
    }) as unknown as CanvasRenderingContext2D
    return { ctx, colors, calls: () => calls }
  }
  it('4개 테마 모두 그려지고 서로 다른 그림이다', async () => {
    const { drawThemeBackdrop } = await import('./themeBackdrop')
    const { THEMES } = await import('../theme/themes')
    const sigs = THEMES.map((t) => {
      const f = fake()
      expect(() => drawThemeBackdrop(f.ctx, t, 3.3, 320, 180, { x: 160, y: 150 })).not.toThrow()
      expect(f.calls()).toBeGreaterThan(20)
      return [...f.colors].sort().join(',')
    })
    expect(new Set(sigs).size).toBe(4)
  })
  it('시간이 지나면 배경이 움직인다(패럴랙스): 같은 테마도 시각에 따라 그리는 위치가 다르다', async () => {
    const { drawThemeBackdrop } = await import('./themeBackdrop')
    const { THEMES } = await import('../theme/themes')
    for (const t of THEMES) {
      const rects = (time: number) => {
        const out: string[] = []
        const ctx = new Proxy({} as Record<string, unknown>, {
          get: (o, k) => (k === 'fillRect' ? (...a: number[]) => out.push(a.join(',')) : o[k as string] ?? (() => {})),
          set: (o, k, v) => { o[k as string] = v; return true },
        }) as unknown as CanvasRenderingContext2D
        drawThemeBackdrop(ctx, t, time, 320, 180)
        return out.join('|')
      }
      expect(rects(0)).not.toBe(rects(5))
    }
  })
})

describe('스테이지별 배경 단계', () => {
  it('테마 안에서 1/2/3번째 스테이지는 단계 0/1/2, 반복 구간(13~)은 한 단계 더', async () => {
    const { backdropTier } = await import('../theme/themes')
    expect([1, 2, 3, 4, 5, 6, 7, 9, 10, 12].map(backdropTier)).toEqual([0, 1, 2, 0, 1, 2, 0, 2, 0, 2])
    expect([13, 14, 15, 16, 18, 25].map(backdropTier)).toEqual([1, 2, 3, 1, 3, 1])
  })
  it('단계가 오를수록 4개 테마 모두 그리는 요소가 늘어난다', async () => {
    const { drawThemeBackdrop } = await import('./themeBackdrop')
    const { THEMES } = await import('../theme/themes')
    for (const t of THEMES) {
      const counts = [0, 1, 2, 3].map((tier) => {
        let n = 0
        const ctx = new Proxy({} as Record<string, unknown>, {
          get: (o, k) => (k === 'fillRect' ? () => { n++ } : o[k as string] ?? (() => {})),
          set: (o, k, v) => { o[k as string] = v; return true },
        }) as unknown as CanvasRenderingContext2D
        drawThemeBackdrop(ctx, t, 0.05, 320, 180, { x: 160, y: 150 }, tier)
        return n
      })
      expect(counts[1]).toBeGreaterThan(counts[0])
      expect(counts[2]).toBeGreaterThan(counts[1])
      expect(counts[3]).toBeGreaterThan(counts[2])
    }
  })
})
