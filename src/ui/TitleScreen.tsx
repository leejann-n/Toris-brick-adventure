import { PixelBackdrop } from './PixelBackdrop'
import { useSpaceKey } from './useSpaceKey'

interface Props {
  onStart: () => void
  highScore: number
}

const FONT = '"Press Start 2P", monospace'

/** 초원 배경의 8비트 모험풍 title 화면. 로고 아래에서 토리가 뛰고, "PRESS SPACE TO START"가 깜빡이며 Space로 시작한다. */
export function TitleScreen({ onStart, highScore }: Props) {
  useSpaceKey(onStart)

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', fontFamily: FONT, color: '#fff', textAlign: 'center' }}>
      <style>{`@keyframes bb-blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }`}</style>
      <PixelBackdrop mode="title" />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 70, lineHeight: 1.3, color: '#ffd34d', textShadow: '6px 6px 0 #7a3a00, -3px -3px 0 #7a3a00, 3px -3px 0 #7a3a00, -3px 3px 0 #7a3a00' }}>
        <div style={{ fontSize: 76 }}>TORI'S</div>
        <div style={{ fontSize: 44, color: '#fff', textShadow: '4px 4px 0 #2a4a9a, -2px -2px 0 #2a4a9a, 2px -2px 0 #2a4a9a, -2px 2px 0 #2a4a9a' }}>BRICK ADVENTURE</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 410, fontSize: 24, textShadow: '4px 4px 0 #1a2a5a', animation: 'bb-blink 1s steps(1) infinite' }}>PRESS SPACE TO START</div>
      <div data-testid="title-high-score" style={{ position: 'absolute', left: 0, right: 0, top: 460, fontSize: 18, color: '#ffe14d', textShadow: '3px 3px 0 #5a3a00' }}>
        HIGH SCORE {highScore}
      </div>
    </div>
  )
}
