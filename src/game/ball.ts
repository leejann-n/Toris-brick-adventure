import {
  BALL_MAX_STEP,
  BALL_RADIUS,
  BALL_SPEED,
  LAUNCH_ANGLE_DEG,
  LOGICAL_HEIGHT,
  LOGICAL_WIDTH,
  MIN_BOUNCE_ANGLE_DEG,
  PADDLE_MAX_BOUNCE_ANGLE_DEG,
} from '../config'
import { resolveBlockCollisions } from './blockCollision'
import type { Block, BlockHit } from './blocks'
import type { Paddle } from './paddle'

export type BallState = 'ready' | 'moving' | 'lost'

export interface Ball {
  x: number
  y: number
  /** 이전 update의 위치 (렌더링 보간용) */
  prevX: number
  prevY: number
  vx: number
  vy: number
  radius: number
  /** 기본 속력(px/s). 속도 벡터의 크기는 항상 이 값을 유지한다. */
  speed: number
  state: BallState
}

const DEG = Math.PI / 180

/** 막대 위에 놓인 대기 상태의 공을 만든다. */
export function createBall(paddle: Paddle, speed: number = BALL_SPEED): Ball {
  const y = paddle.y - BALL_RADIUS
  return { x: paddle.x, y, prevX: paddle.x, prevY: y, vx: 0, vy: 0, radius: BALL_RADIUS, speed, state: 'ready' }
}

/** 대기 상태로 되돌려 막대 위에 놓는다. */
export function resetBall(ball: Ball, paddle: Paddle): void {
  ball.state = 'ready'
  ball.vx = 0
  ball.vy = 0
  ball.x = paddle.x
  ball.y = paddle.y - ball.radius
  ball.prevX = ball.x
  ball.prevY = ball.y
}

/**
 * 속도 벡터가 수평 기준 minDeg 미만이면 minDeg로 보정한다. 속력과 좌우/상하 방향은 유지한다.
 * 벽·블록·막대 반사에서 공통으로 쓴다.
 */
export function enforceMinAngle(vx: number, vy: number, minDeg: number = MIN_BOUNCE_ANGLE_DEG): { vx: number; vy: number } {
  const speed = Math.hypot(vx, vy)
  if (speed === 0) return { vx, vy }
  const angle = Math.atan2(Math.abs(vy), Math.abs(vx)) // 0 ~ 90도, 수평 기준
  if (angle >= minDeg * DEG) return { vx, vy }
  const signX = vx < 0 ? -1 : 1
  const signY = vy > 0 ? 1 : -1 // vy가 0이면 위쪽으로
  return {
    vx: signX * speed * Math.cos(minDeg * DEG),
    vy: signY * speed * Math.sin(minDeg * DEG),
  }
}

/** 발사: 왼쪽 또는 오른쪽(랜덤) 위로 LAUNCH_ANGLE_DEG 각도. rng는 [0,1) 난수 (테스트용 주입). */
export function launchBall(ball: Ball, rng: () => number = Math.random): void {
  if (ball.state !== 'ready') return
  const dir = rng() < 0.5 ? -1 : 1
  ball.vx = dir * ball.speed * Math.cos(LAUNCH_ANGLE_DEG * DEG)
  ball.vy = -ball.speed * Math.sin(LAUNCH_ANGLE_DEG * DEG)
  ball.state = 'moving'
}

/**
 * 막대 반사: 맞은 위치에 따라 각도가 달라진다.
 * 가운데는 수직, 가장자리는 수직 기준 PADDLE_MAX_BOUNCE_ANGLE_DEG. 속력은 유지한다.
 */
export function paddleBounce(ball: Ball, paddle: Paddle): void {
  const offset = Math.min(Math.max((ball.x - paddle.x) / (paddle.width / 2), -1), 1)
  const angle = offset * PADDLE_MAX_BOUNCE_ANGLE_DEG * DEG // 수직 기준
  const v = enforceMinAngle(ball.speed * Math.sin(angle), -ball.speed * Math.cos(angle))
  ball.vx = v.vx
  ball.vy = v.vy
}

/** 한 번의 짧은 이동 후 좌/우/상 벽 반사. 반사했으면 true */
function reflectWalls(ball: Ball): boolean {
  const r = ball.radius
  let hit = false
  if (ball.x < r) {
    ball.x = 2 * r - ball.x
    ball.vx = Math.abs(ball.vx)
    hit = true
  } else if (ball.x > LOGICAL_WIDTH - r) {
    ball.x = 2 * (LOGICAL_WIDTH - r) - ball.x
    ball.vx = -Math.abs(ball.vx)
    hit = true
  }
  if (ball.y < r) {
    ball.y = 2 * r - ball.y
    ball.vy = Math.abs(ball.vy)
    hit = true
  }
  if (hit) {
    const v = enforceMinAngle(ball.vx, ball.vy)
    ball.vx = v.vx
    ball.vy = v.vy
  }
  return hit
}

/** 공이 내려오다 막대 윗면을 가로질렀는지 검사하고, 맞았으면 반사한다. prevBottom은 이동 전 공 아랫면 y. */
function collidePaddle(ball: Ball, paddle: Paddle, prevBottom: number): boolean {
  if (ball.vy <= 0) return false
  const bottom = ball.y + ball.radius
  if (prevBottom > paddle.y || bottom < paddle.y) return false // 윗면을 가로지르지 않음
  const half = paddle.width / 2
  if (ball.x < paddle.x - half - ball.radius || ball.x > paddle.x + half + ball.radius) return false
  ball.y = paddle.y - ball.radius
  paddleBounce(ball, paddle)
  return true
}

/**
 * 공 갱신. 대기 중이면 막대를 따라가고, 이동 중이면 짧게 나눠 이동하며 충돌을 검사한다.
 * 블록과 닿으면 반사하고, 닿은 블록의 타격 결과(BlockHit)를 모아 돌려준다. 점수 계산은 호출하는 쪽에서 한다.
 * 바닥으로 나가면 state를 'lost'로 바꾼다 (제거·LIFE 처리는 별도 task).
 */
export function updateBall(
  ball: Ball,
  paddle: Paddle,
  dtSec: number,
  blocks: Block[] = [],
  /** 벽·막대에 반사될 때마다 호출 (효과음 등) */
  onBounce?: (kind: 'wall' | 'paddle') => void,
): BlockHit[] {
  const hits: BlockHit[] = []
  ball.prevX = ball.x
  ball.prevY = ball.y

  if (ball.state === 'ready') {
    ball.x = paddle.x
    ball.y = paddle.y - ball.radius
    return hits
  }
  if (ball.state !== 'moving') return hits

  // 터널링 방지: 한 번에 BALL_MAX_STEP 이하로만 이동
  const distance = Math.hypot(ball.vx, ball.vy) * dtSec
  const steps = Math.max(1, Math.ceil(distance / BALL_MAX_STEP))
  const stepDt = dtSec / steps
  for (let i = 0; i < steps; i++) {
    const prevBottom = ball.y + ball.radius
    ball.x += ball.vx * stepDt
    ball.y += ball.vy * stepDt
    if (reflectWalls(ball)) onBounce?.('wall')
    if (collidePaddle(ball, paddle, prevBottom)) onBounce?.('paddle')
    const stepHits = resolveBlockCollisions(ball, blocks)
    if (stepHits.length > 0) {
      hits.push(...stepHits)
      const v = enforceMinAngle(ball.vx, ball.vy)
      ball.vx = v.vx
      ball.vy = v.vy
    }
    if (ball.y - ball.radius > LOGICAL_HEIGHT) {
      ball.state = 'lost'
      return hits
    }
  }
  return hits
}

/** 공의 기본 속력을 바꾼다. 이동 중이면 방향은 유지하고 속도 벡터 크기만 맞춘다. */
export function setBallSpeed(ball: Ball, speed: number): void {
  const cur = Math.hypot(ball.vx, ball.vy)
  ball.speed = speed
  if (cur > 0) {
    ball.vx = (ball.vx / cur) * speed
    ball.vy = (ball.vy / cur) * speed
  }
}

/** 이동 중인 공을 원래 방향에서 angleDeg만큼 돌린 새 공으로 복제한다. (최소 각도 보정 포함) */
export function splitBall(ball: Ball, angleDeg: number): Ball {
  const a = angleDeg * DEG
  const vx = ball.vx * Math.cos(a) - ball.vy * Math.sin(a)
  const vy = ball.vx * Math.sin(a) + ball.vy * Math.cos(a)
  const v = enforceMinAngle(vx, vy)
  return { ...ball, vx: v.vx, vy: v.vy }
}
