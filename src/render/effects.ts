import type { Block } from '../game/blocks'

export const MAX_PARTICLES = 240
const GRAVITY = 900 // px/s² (논리 좌표)

export type ParticleKind = 'fragment' | 'star' | 'text'

export interface Particle {
  kind: ParticleKind
  x: number
  y: number
  vx: number
  vy: number
  gravity: number
  age: number
  life: number
  color: string
  /** fragment: 조각 크기(도트) */
  w: number
  h: number
  text?: string
}

/** 블록 파괴 이펙트: 벽돌 4조각, 별조각, "+점수" 텍스트. 좌표는 논리 px, 그리기는 scene에서 도트로 바꾼다. */
export function createEffects(rng: () => number = Math.random) {
  let particles: Particle[] = []

  const add = (p: Particle) => {
    particles.push(p)
    if (particles.length > MAX_PARTICLES) particles.splice(0, particles.length - MAX_PARTICLES)
  }

  return {
    get particles(): readonly Particle[] {
      return particles
    },
    spawnBlockBreak(block: Block, color: string, points: number): void {
      // 벽돌이 4조각으로 깨져 포물선으로 떨어진다
      for (let i = 0; i < 4; i++) {
        const left = i % 2 === 0
        const top = i < 2
        add({
          kind: 'fragment',
          x: block.x + (left ? 0 : block.width / 2),
          y: block.y + (top ? 0 : block.height / 2),
          vx: (left ? -1 : 1) * (60 + rng() * 90),
          vy: -(top ? 220 : 120) - rng() * 80,
          gravity: GRAVITY,
          age: 0,
          life: 1.2,
          color,
          w: 12,
          h: 4,
        })
      }
      // 블록 자리에서 별조각이 튀어 올랐다 사라진다
      for (let i = 0; i < 4; i++) {
        add({
          kind: 'star',
          x: block.x + block.width / 2,
          y: block.y + block.height / 2,
          vx: (rng() - 0.5) * 220,
          vy: -(260 + rng() * 140),
          gravity: 700,
          age: 0,
          life: 0.7,
          color: i % 2 === 0 ? '#fff3b0' : '#ffd34d',
          w: 3,
          h: 3,
        })
      }
      add({ kind: 'text', x: block.x + block.width / 2, y: block.y, vx: 0, vy: -70, gravity: 0, age: 0, life: 0.9, color: '#ffe14d', w: 0, h: 0, text: `+${points}` })
    },
    update(dt: number): void {
      if (dt <= 0) return
      for (const p of particles) {
        p.age += dt
        p.vy += p.gravity * dt
        p.x += p.vx * dt
        p.y += p.vy * dt
      }
      particles = particles.filter((p) => p.age < p.life)
    },
    clear(): void {
      particles = []
    },
  }
}

/** 수명 끝 0.3초 동안 사라지는 정도 (1 = 불투명) */
export function particleAlpha(p: Particle): number {
  const fadeStart = p.life - 0.3
  return p.age <= fadeStart ? 1 : Math.max(0, (p.life - p.age) / 0.3)
}
