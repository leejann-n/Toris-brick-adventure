import { useEffect, useRef, useState } from 'react'
import { INITIAL_LIFE, LOGICAL_WIDTH } from '../config'
import type { HudData } from '../game/hud'
import { HAT_PIXELS, TORI_PALETTE } from '../render/art/tori'
import { PixelIcon } from './PixelIcon'

const FONT = '"Press Start 2P", monospace'
const SHADOW = '3px 3px 0 #1a1a3a'

/** 게임 HUD: 좌상단 STAGE와 SCORE, 상단 중앙에 남은 LIFE를 안전모 아이콘으로 표시한다. 점수 아이템을 먹으면 SCORE가 금색으로 번쩍인다. */
export function Hud({ stage, score, life, effects }: HudData) {
  const prevScoreSec = useRef(effects.scoreSec)
  const [flash, setFlash] = useState(false)
  useEffect(() => {
    const picked = effects.scoreSec > prevScoreSec.current
    prevScoreSec.current = effects.scoreSec
    if (!picked) return
    setFlash(true)
    const id = setTimeout(() => setFlash(false), 600)
    return () => clearTimeout(id)
  }, [effects.scoreSec])

  const chips: { key: string; color: string; text: string }[] = []
  if (effects.speed !== 'normal') chips.push({ key: 'speed', color: effects.speed === 'fast' ? '#ff7a5a' : '#6cc8ff', text: effects.speed === 'fast' ? 'SPEED x2' : 'SPEED x0.5' })
  if (effects.paddle) chips.push({ key: 'paddle', color: effects.paddle === 'long' ? '#5dff9a' : '#ff7a5a', text: `PLANK ${effects.paddle === 'long' ? 'x1.5' : 'x0.6'} ${effects.paddleSec}s` })
  if (effects.scoreSec > 0) chips.push({ key: 'score', color: '#ffd34d', text: `SCORE x2 ${effects.scoreSec}s` })
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', fontFamily: FONT, color: '#fff' }}>
      <div style={{ position: 'absolute', left: 28, top: 20, fontSize: 20, lineHeight: 1.7, textShadow: SHADOW }}>
        <div data-testid="hud-stage">STAGE {stage}</div>
        <div data-testid="hud-score" data-flash={flash ? '1' : '0'} style={{ color: flash ? '#ffd34d' : '#fff', textShadow: flash ? '3px 3px 0 #7a4a00, 0 0 12px #ffd34d' : SHADOW }}>
          SCORE {score}
        </div>
      </div>
      <div data-testid="hud-effects" style={{ position: 'absolute', left: 28, top: 104, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {chips.map((c) => (
          <div key={c.key} data-testid={`effect-${c.key}`} style={{ fontSize: 12, color: c.color, border: `4px solid ${c.color}`, padding: '6px 10px', background: 'rgba(10,10,40,0.7)', alignSelf: 'flex-start' }}>
            {c.text}
          </div>
        ))}
      </div>
      <div data-testid="hud-life" style={{ position: 'absolute', left: 0, width: LOGICAL_WIDTH, top: 20, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16 }}>
        {Array.from({ length: INITIAL_LIFE }, (_, i) => (
          <PixelIcon key={i} pixels={HAT_PIXELS} palette={TORI_PALETTE} dim={i >= life} />
        ))}
      </div>
    </div>
  )
}
