import { useCallback, useEffect, useReducer, useState } from 'react'
import { audio } from './audio/audio'
import { loadHighScore, saveHighScore } from './storage/highScore'
import { INITIAL_LIFE } from './config'
import type { HudData } from './game/hud'
import { nextPaused } from './game/pause'
import { INITIAL_SCREEN, reduceScreen } from './game/screens'
import { themeForStage } from './theme/themes'
import { GameCanvas } from './ui/GameCanvas'
import { GameOverScreen } from './ui/GameOverScreen'
import { Hud } from './ui/Hud'
import { MuteButton, PauseButton, PauseMenu } from './ui/PauseUi'
import { ScaledStage } from './ui/ScaledStage'
import { TitleScreen } from './ui/TitleScreen'

const EMPTY_HUD: HudData = { stage: 1, score: 0, life: INITIAL_LIFE, effects: { speed: 'normal', paddle: null, paddleSec: 0, scoreSec: 0 } }

/** 앱 수준 화면 상태: title / playing / gameOver, 그리고 playing 위의 pause */
export default function App() {
  const [screen, dispatch] = useReducer(reduceScreen, INITIAL_SCREEN)
  const [hud, setHud] = useState<HudData>(EMPTY_HUD)
  const [paused, dispatchPause] = useReducer(nextPaused, false)
  /** 바뀔 때마다 GameCanvas가 새로 만들어져 새 게임·새 입력 상태로 시작한다 (restart) */
  const [runId, setRunId] = useState(0)
  /** 저장된 최고 점수와, 방금 끝난 판이 신기록인지 */
  const [highScore, setHighScore] = useState(loadHighScore)
  const [newRecord, setNewRecord] = useState(false)
  /** 도중에 나가거나 다시 시작할 때 현재 점수가 더 높으면 저장한다 */
  const saveIfBetter = useCallback((score: number) => {
    if (saveHighScore(score)) setHighScore(score)
  }, [])

  const onStart = useCallback(() => {
    setHud(EMPTY_HUD) // 이전 판의 값이 잠깐 보이지 않게 한다
    dispatchPause('reset')
    dispatch({ type: 'start' })
  }, [])
  const onToTitle = useCallback(() => dispatch({ type: 'toTitle' }), [])
  const onGameOver = useCallback((r: { score: number; stage: number }) => {
    dispatchPause('reset')
    setNewRecord(saveHighScore(r.score)) // 이전 최고 점수보다 높을 때만 저장되고 NEW RECORD가 뜬다
    setHighScore(loadHighScore())
    dispatch({ type: 'gameOver', ...r })
  }, [])
  const onTogglePause = useCallback(() => dispatchPause('toggle'), [])
  const onRestart = useCallback(() => {
    saveIfBetter(hud.score)
    setHud(EMPTY_HUD)
    dispatchPause('reset')
    setRunId((n) => n + 1) // 1스테이지, 점수 0, LIFE 3, 모든 효과 초기화
  }, [hud.score, saveIfBetter])
  const onExit = useCallback(() => {
    saveIfBetter(hud.score)
    dispatchPause('reset')
    dispatch({ type: 'exit' })
  }, [hud.score, saveIfBetter])

  // 첫 사용자 입력(키/클릭)에서 오디오를 시작한다 (브라우저 자동 재생 정책). 그 전에는 무음.
  // M 키는 어느 화면에서나 음소거를 토글한다.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      audio.unlock()
      if ((e.key === 'm' || e.key === 'M') && !e.repeat) audio.toggleMute()
    }
    const onPointer = () => audio.unlock()
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onPointer)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onPointer)
    }
  }, [])

  // 화면에 맞는 BGM: title과 게임이 다른 곡, GAME OVER에서는 끈다. pause 중에는 멈췄다가 이어서 재생한다.
  useEffect(() => {
    audio.setBgm(screen.name === 'title' ? 'title' : screen.name === 'playing' ? themeForStage(hud.stage).id : null)
  }, [screen.name, hud.stage])
  useEffect(() => {
    audio.setBgmPaused(paused)
  }, [paused])

  // 플레이 중에만: ESC로 pause 토글, 탭이 비활성화되면 자동 pause
  const playing = screen.name === 'playing'
  useEffect(() => {
    if (!playing) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.repeat) return
      e.preventDefault()
      dispatchPause('toggle')
    }
    const onVisibility = () => dispatchPause(document.hidden ? 'hidden' : 'visible')
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [playing])

  return (
    <ScaledStage>
      {screen.name === 'title' && <TitleScreen onStart={onStart} highScore={highScore} />}
      {screen.name === 'playing' && (
        <div style={{ position: 'absolute', inset: 0 }}>
          <GameCanvas key={runId} paused={paused} onHudChange={setHud} onGameOver={onGameOver} />
          <Hud {...hud} />
          <MuteButton />
          <PauseButton paused={paused} onToggle={onTogglePause} />
          {paused && <PauseMenu onRestart={onRestart} onExit={onExit} />}
        </div>
      )}
      {screen.name === 'gameOver' && <GameOverScreen score={screen.score} stage={screen.stage} highScore={highScore} newRecord={newRecord} onExit={onToTitle} />}
    </ScaledStage>
  )
}
