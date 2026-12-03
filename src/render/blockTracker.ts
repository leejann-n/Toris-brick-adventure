import type { Block } from '../game/blocks'

export const BOUNCE_SEC = 0.14
export const BOUNCE_DOTS = 2
export const FLASH_SEC = 0.08

/**
 * 프레임 사이에 블록이 어떻게 바뀌었는지 렌더링 쪽에서 알아낸다. (게임 로직은 수정하지 않고 상태만 읽는다)
 * - 깨짐: 이전에 있던 블록이 목록에서 사라졌고 alive가 false
 * - 타격: hp가 줄었는데 아직 남아 있음 (강화 블록 첫 타격)
 * 메탈 블록은 hp가 변하지 않으므로 flash()로 따로 표시한다.
 */
export function createBlockTracker() {
  let tracked = new Map<Block, number>()
  let lastStage = -1
  const bounce = new Map<Block, number>()
  const flashes = new Map<Block, number>()

  return {
    sync(blocks: Block[], stage: number): { destroyed: Block[]; hit: Block[] } {
      const current = new Set(blocks)
      const destroyed: Block[] = []
      const hit: Block[] = []
      for (const b of tracked.keys()) if (!current.has(b) && !b.alive) destroyed.push(b)
      if (stage === lastStage) {
        for (const b of blocks) {
          const prev = tracked.get(b)
          if (prev !== undefined && b.hp < prev && b.alive) hit.push(b)
        }
      } else {
        bounce.clear()
        flashes.clear()
      }
      for (const b of hit) bounce.set(b, 0)
      tracked = new Map(blocks.map((b) => [b, b.hp]))
      lastStage = stage
      return { destroyed, hit }
    },
    /** 메탈/강화 블록이 맞았을 때 번쩍임과 바운스를 시작한다 */
    flash(b: Block): void {
      flashes.set(b, 0)
      bounce.set(b, 0)
    },
    update(dt: number): void {
      for (const [b, t] of bounce) {
        if (t + dt >= BOUNCE_SEC) bounce.delete(b)
        else bounce.set(b, t + dt)
      }
      for (const [b, t] of flashes) {
        if (t + dt >= FLASH_SEC) flashes.delete(b)
        else flashes.set(b, t + dt)
      }
    },
    /** 위로 튀어 오른 도트 수 (0~2) */
    bounceDots(b: Block): number {
      const t = bounce.get(b)
      return t === undefined ? 0 : Math.round(BOUNCE_DOTS * Math.sin((Math.PI * t) / BOUNCE_SEC))
    },
    isFlashing(b: Block): boolean {
      return flashes.has(b)
    },
  }
}

/** 공이 블록에 닿아 있는지 (원과 사각형, 여유 margin) */
export function ballTouchesBlock(ball: { x: number; y: number; radius: number }, b: Block, margin = 4): boolean {
  const dx = Math.max(b.x - ball.x, 0, ball.x - (b.x + b.width))
  const dy = Math.max(b.y - ball.y, 0, ball.y - (b.y + b.height))
  return Math.hypot(dx, dy) <= ball.radius + margin
}
