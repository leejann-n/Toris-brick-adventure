import type { CSSProperties } from 'react'
import { useSyncExternalStore } from 'react'
import { audio } from '../audio/audio'
import { LOGICAL_WIDTH } from '../config'

const FONT = '"Press Start 2P", monospace'

// 버튼을 눌러도 포커스가 옮겨가지 않게 한다. (포커스된 버튼에서 Space가 다시 눌림으로 처리되는 것 방지)
const keepFocus = (e: { preventDefault: () => void }) => e.preventDefault()

interface ButtonProps {
  paused: boolean
  onToggle: () => void
}

/** 우측 상단 pause 버튼. 일시정지 중에는 재개(▶) 아이콘으로 바뀐다. */
export function PauseButton({ paused, onToggle }: ButtonProps) {
  return (
    <button
      type="button"
      data-testid="pause-button"
      aria-label={paused ? 'Resume' : 'Pause'}
      tabIndex={-1}
      onMouseDown={keepFocus}
      onClick={onToggle}
      style={{
        position: 'absolute',
        top: 18,
        left: LOGICAL_WIDTH - 18 - 48,
        width: 48,
        height: 48,
        borderRadius: 0,
        border: '4px solid #4a2e12',
        background: '#b07a3a',
        boxShadow: 'inset 0 4px 0 #d9a45e, 4px 4px 0 rgba(0,0,0,0.4)',
        color: '#fff',
        textShadow: '2px 2px 0 #4a2e12',
        fontFamily: FONT,
        fontSize: 16,
        cursor: 'pointer',
        zIndex: 30,
      }}
    >
      {paused ? '▶' : 'II'}
    </button>
  )
}

/** 음소거 토글 버튼 (pause 버튼 왼쪽). M 키와 같은 동작. */
export function MuteButton() {
  const { muted } = useSyncExternalStore(audio.subscribe, audio.getState)
  return (
    <button
      type="button"
      data-testid="mute-button"
      aria-label={muted ? 'Unmute' : 'Mute'}
      aria-pressed={muted}
      tabIndex={-1}
      onMouseDown={keepFocus}
      onClick={() => audio.toggleMute()}
      style={{
        position: 'absolute',
        top: 18,
        left: LOGICAL_WIDTH - 18 - 48 - 10 - 48,
        width: 48,
        height: 48,
        borderRadius: 0,
        border: '4px solid #4a2e12',
        background: '#b07a3a',
        boxShadow: 'inset 0 4px 0 #d9a45e, 4px 4px 0 rgba(0,0,0,0.4)',
        color: muted ? '#ff9a8a' : '#fff',
        textShadow: '2px 2px 0 #4a2e12',
        fontFamily: FONT,
        fontSize: 10,
        cursor: 'pointer',
        zIndex: 30,
      }}
    >
      {muted ? 'OFF' : 'SND'}
    </button>
  )
}

/** pause 메뉴의 마스터 볼륨 슬라이더 */
function VolumeSlider() {
  const { volume } = useSyncExternalStore(audio.subscribe, audio.getState)
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 16, color: '#fff3d6' }}>
      VOLUME
      <input
        data-testid="volume-slider"
        type="range"
        min={0}
        max={100}
        value={Math.round(volume * 100)}
        onChange={(e) => audio.setMasterVolume(Number(e.target.value) / 100)}
        style={{ width: 220 }}
      />
      <span data-testid="volume-value" style={{ width: 60 }}>{Math.round(volume * 100)}</span>
    </label>
  )
}

const menuButton: CSSProperties = {
  width: 320,
  padding: '18px 0',
  fontFamily: FONT,
  fontSize: 22,
  color: '#fff',
  textShadow: '3px 3px 0 #4a2e12',
  background: '#b07a3a',
  border: '4px solid #4a2e12',
  boxShadow: 'inset 0 4px 0 #d9a45e, 4px 4px 0 rgba(0,0,0,0.4)',
  borderRadius: 0,
  cursor: 'pointer',
}

interface MenuProps {
  onRestart: () => void
  onExit: () => void
}

/** pause 메뉴: RESTART(1스테이지부터), EXIT(title로). 마스터 볼륨 슬라이더 포함. */
export function PauseMenu({ onRestart, onExit }: MenuProps) {
  return (
    <div
      data-testid="pause-menu"
      style={{
        position: 'absolute',
        inset: 0,
        background: 'rgba(0,0,10,0.65)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: FONT,
        color: '#fff',
        zIndex: 20,
      }}
    >
      {/* 나무 팻말 */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, padding: '36px 56px 44px', background: '#8a5a26', border: '8px solid #4a2e12', boxShadow: 'inset 0 8px 0 #b07a3a, 8px 8px 0 rgba(0,0,0,0.5)' }}>
        <div style={{ fontSize: 44, color: '#ffe9b0', textShadow: '5px 5px 0 #4a2e12', marginBottom: 6 }}>PAUSED</div>
        <VolumeSlider />
      <button type="button" data-testid="restart-button" tabIndex={-1} onMouseDown={keepFocus} onClick={onRestart} style={menuButton}>
        RESTART
      </button>
      <button type="button" data-testid="exit-button" tabIndex={-1} onMouseDown={keepFocus} onClick={onExit} style={menuButton}>
        EXIT
      </button>
      </div>
    </div>
  )
}
