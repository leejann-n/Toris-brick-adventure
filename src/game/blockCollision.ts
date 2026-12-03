import { applyHit, type Block, type BlockHit } from './blocks'

/** 충돌 처리에 필요한 공의 최소 형태 */
export interface CollidableBall {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
}

/** 원(공)과 사각형(블록)이 겹치는지 */
export function circleOverlapsBlock(ball: CollidableBall, b: Block): boolean {
  const cx = Math.min(Math.max(ball.x, b.x), b.x + b.width)
  const cy = Math.min(Math.max(ball.y, b.y), b.y + b.height)
  const dx = ball.x - cx
  const dy = ball.y - cy
  return dx * dx + dy * dy < ball.radius * ball.radius
}

/** 겹침이 더 적은 축으로 반사할지 판정한다. 'x'면 좌우 면, 'y'면 위아래 면에 부딪힌 것. */
export function collisionAxis(ball: CollidableBall, b: Block): 'x' | 'y' {
  const r = ball.radius
  const overlapX = Math.min(ball.x + r - b.x, b.x + b.width - (ball.x - r))
  const overlapY = Math.min(ball.y + r - b.y, b.y + b.height - (ball.y - r))
  return overlapX < overlapY ? 'x' : 'y'
}

/**
 * 공이 닿은 모든 블록을 처리한다: 겹침이 적은 축으로 밀어내고 속도를 반사하며, 닿은 블록마다 한 번씩 타격한다.
 * 한 번에 여러 블록과 닿아도 공이 끼지 않도록 겹침이 없어질 때까지 반복한다.
 * 속력은 유지되고 부호만 바뀐다. 각도 보정은 호출하는 쪽에서 한다.
 */
export function resolveBlockCollisions(ball: CollidableBall, blocks: Block[]): BlockHit[] {
  const hits: BlockHit[] = []
  const hitBlocks = new Set<Block>()

  for (let iter = 0; iter < 4; iter++) {
    // 이번 반복에서 닿아 있는 블록을 먼저 모두 모은 뒤 처리한다. (배열 순서에 따라 결과가 달라지지 않게)
    const touching = blocks.filter((b) => b.alive && circleOverlapsBlock(ball, b))
    if (touching.length === 0) break

    // 축과 방향은 모두 처리 전 공 위치 기준으로 정한다.
    const plans = touching.map((b) => ({
      b,
      axis: collisionAxis(ball, b),
      before: ball.x < b.x + b.width / 2, // x축: 블록 왼쪽에 있는지
      above: ball.y < b.y + b.height / 2, // y축: 블록 위쪽에 있는지
    }))

    for (const { b, axis, before, above } of plans) {
      if (axis === 'x') {
        if (before) {
          ball.x = b.x - ball.radius
          ball.vx = -Math.abs(ball.vx)
        } else {
          ball.x = b.x + b.width + ball.radius
          ball.vx = Math.abs(ball.vx)
        }
      } else if (above) {
        ball.y = b.y - ball.radius
        ball.vy = -Math.abs(ball.vy)
      } else {
        ball.y = b.y + b.height + ball.radius
        ball.vy = Math.abs(ball.vy)
      }

      if (!hitBlocks.has(b)) {
        hitBlocks.add(b)
        hits.push(applyHit(b))
      }
    }
  }
  return hits
}
