import { describe, expect, it } from 'vitest'
import { BALL_RADIUS, PIXEL_BUFFER_HEIGHT, PIXEL_BUFFER_WIDTH, PIXEL_SCALE, LOGICAL_HEIGHT, LOGICAL_WIDTH } from '../config'
import { CRYSTAL_CAVE, MEADOW, SKY_ISLAND, VOLCANO_FORTRESS } from '../theme/palettes'
import { isThemeChange, themeForStage } from '../theme/themes'
import { toDot, toDotLength } from './pixelBuffer'
import { drawPixelText, isPixelFontReady, loadPixelFont, pixelTextWidth } from './pixelFont'
import { BALL_FRAMES } from './art/ball'
import { ITEM_ART } from './art/items'
import { TRANSPARENT, flipGridX, parseSprite, spriteSize } from './sprites'

describe('픽셀 버퍼 크기', () => {
  it('내부 버퍼의 정수 배율(4배)이 논리 해상도와 정확히 맞는다', () => {
    expect(PIXEL_BUFFER_WIDTH * PIXEL_SCALE).toBe(LOGICAL_WIDTH)
    expect(PIXEL_BUFFER_HEIGHT * PIXEL_SCALE).toBe(LOGICAL_HEIGHT)
    expect(Number.isInteger(PIXEL_BUFFER_WIDTH)).toBe(true)
  })
  it('논리 좌표를 도트 격자로 반올림한다', () => {
    expect(toDot(0)).toBe(0)
    expect(toDot(96)).toBe(24)
    expect(toDot(98)).toBe(25)
    expect(toDotLength(96)).toBe(24) // 블록 24x8 도트
    expect(toDotLength(32)).toBe(8)
    expect(toDotLength(1)).toBe(1) // 최소 1도트
  })
})

describe('스프라이트 데이터', () => {
  it('문자 행을 팔레트 인덱스 배열로 바꾸고 투명 픽셀을 표시한다', () => {
    const g = parseSprite(['.a', 'b.'], { a: 0, b: 1 })
    expect(g).toEqual([[TRANSPARENT, 0], [1, TRANSPARENT]])
  })
  it('행 길이가 다르면 오류', () => {
    expect(() => parseSprite(['..', '...'], {})).toThrow()
  })
  it('좌우 반전', () => {
    expect(flipGridX([[0, 1, 2]])).toEqual([[2, 1, 0]])
  })
  it('공은 7x7, 아이템은 16x16 도트이다', () => {
    expect(spriteSize(BALL_FRAMES[0])).toEqual({ width: 7, height: 7 })
    expect(spriteSize(ITEM_ART.multiBall.pixels)).toEqual({ width: 16, height: 16 })
  })
  it('공 지름(논리 28px)이 도트 7칸과 같다', () => {
    expect(BALL_RADIUS * 2).toBe(7 * PIXEL_SCALE)
  })
})

describe('테마 팔레트', () => {
  const all = [MEADOW, CRYSTAL_CAVE, SKY_ISLAND, VOLCANO_FORTRESS]
  it('4종이 서로 다른 id를 가지고 모든 색이 #rrggbb이다', () => {
    expect(new Set(all.map((p) => p.id)).size).toBe(4)
    for (const p of all) {
      const colors = [p.skyTop, p.skyBottom, p.far, p.mid, p.near, p.accent, p.text, p.textShadow, ...p.blocks]
      for (const c of colors) expect(c).toMatch(/^#[0-9a-f]{6}$/)
      expect(p.blocks.length).toBe(7)
    }
  })
  it('스테이지 1~3 초원, 4~6 동굴, 7~9 하늘섬, 10~12 화산 요새, 13부터 초원 반복', () => {
    const ids = (s: number) => themeForStage(s).id
    expect([1, 3].map(ids)).toEqual(['meadow', 'meadow'])
    expect([4, 6].map(ids)).toEqual(['crystalCave', 'crystalCave'])
    expect([7, 9].map(ids)).toEqual(['skyIsland', 'skyIsland'])
    expect([10, 12].map(ids)).toEqual(['volcanoFortress', 'volcanoFortress'])
    expect([13, 16, 19].map(ids)).toEqual(['meadow', 'crystalCave', 'skyIsland'])
  })
  it('테마가 바뀌는 첫 스테이지만 전환으로 판정한다', () => {
    expect([1, 2, 3].map(isThemeChange)).toEqual([false, false, false])
    expect([4, 7, 10, 13].map(isThemeChange)).toEqual([true, true, true, true])
    expect([5, 6, 8].map(isThemeChange)).toEqual([false, false, false])
  })
})

describe('픽셀 글꼴', () => {
  const fakeFonts = (ready: boolean) => ({ load: async () => (ready ? [{}] : []), check: () => ready })
  const fakeCtx = () => {
    const calls: string[] = []
    const ctx = {
      drawImage: (img: unknown, x: number, y: number) => calls.push(`${(img as { tag: string }).tag}@${x},${y}`),
    } as unknown as CanvasRenderingContext2D
    return { ctx, calls }
  }
  const bake = (text: string, size: number, color: string) => ({ tag: `${text}:${color}`, size }) as unknown as CanvasImageSource
  it('글자 폭은 글자 수 x 크기이다', () => {
    expect(pixelTextWidth('SCORE', 8)).toBe(40)
  })
  it('글꼴 로딩이 끝나기 전에는 아무것도 그리지 않는다', () => {
    const { ctx, calls } = fakeCtx()
    expect(drawPixelText(ctx, 'SCORE', 10, 10, {}, fakeFonts(false), bake)).toBe(false)
    expect(calls).toEqual([])
  })
  it('로딩이 끝나면 그린다 (그림자 포함, 가운데 정렬)', () => {
    const { ctx, calls } = fakeCtx()
    expect(drawPixelText(ctx, 'AB', 100, 20, { size: 8, color: '#fff', shadow: '#000', align: 'center' }, fakeFonts(true), bake)).toBe(true)
    expect(calls).toEqual(['AB:#000@93,21', 'AB:#fff@92,20'])
  })
  it('로딩 결과와 준비 여부를 돌려준다', async () => {
    expect(await loadPixelFont(fakeFonts(true))).toBe(true)
    expect(isPixelFontReady(fakeFonts(true))).toBe(true)
    expect(isPixelFontReady(fakeFonts(false))).toBe(false)
  })
})
