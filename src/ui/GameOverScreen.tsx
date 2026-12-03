import { useEffect, useState } from 'react'
import { PixelBackdrop } from './PixelBackdrop'
import { useSpaceKey } from './useSpaceKey'

interface Props {
  score: number
  stage: number
  highScore: number
  /** 이번 점수가 새 최고 점수인지 */
  newRecord: boolean
  onExit: () => void
}

const FONT = '"Press Start 2P", monospace'
/** 게임 오버 직후 이 시간 동안은 Space를 받지 않는다 (플레이 중 누르던 Space로 바로 넘어가는 것 방지) */
const INPUT_LOCK_MS = 700

/** GAME OVER 화면: 최종 점수, 도달 스테이지, 최고 점수를 보여주고, Space로 title로 돌아간다. */
export function GameOverScreen({ score, stage, highScore, newRecord, onExit }: Props) {
  const [ready, setReady] = useState(false)
  useSpaceKey(onExit, INPUT_LOCK_MS)

  useEffect(() => {
    const id = setTimeout(() => setReady(true), INPUT_LOCK_MS)
    return () => clearTimeout(id)
  }, [])

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', fontFamily: FONT, color: '#fff', textAlign: 'center' }}>
      <style>{`@keyframes bb-blink2 { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }`}</style>
      <PixelBackdrop mode="gameOver" />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 90, fontSize: 64, color: '#ff5d5d', textShadow: '6px 6px 0 #4a0a0a' }}>
        GAME OVER
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 200, fontSize: 22 }}>
        FINAL SCORE
        <div style={{ fontSize: 44, marginTop: 14, color: '#ffd34d', textShadow: '4px 4px 0 #5a3a00' }}>{score}</div>
        {newRecord && (
          <div data-testid="new-record" style={{ fontSize: 18, marginTop: 16, color: '#7dffb0', textShadow: '3px 3px 0 #0a4a2a' }}>
            NEW RECORD!
          </div>
        )}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 410, fontSize: 16 }}>STAGE {stage}</div>
      <div data-testid="gameover-high-score" style={{ position: 'absolute', left: 0, right: 0, top: 444, fontSize: 16, color: '#ffd34d' }}>
        HIGH SCORE {highScore}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 520,
          fontSize: 20,
          visibility: ready ? 'visible' : 'hidden',
          animation: 'bb-blink2 1s steps(1) infinite',
        }}
      >
        PRESS SPACE TO TITLE
      </div>
    </div>
  )
}
