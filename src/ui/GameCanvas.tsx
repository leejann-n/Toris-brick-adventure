import { useEffect, useRef } from 'react'
import { LOGICAL_HEIGHT, LOGICAL_WIDTH } from '../config'
import { audio } from '../audio/audio'
import { clientToLogical } from '../game/coords'
import { createGame, updateGame } from '../game/game'
import { sameHud, snapshotHud, type HudData } from '../game/hud'
import { consumeLaunch, createInputState, keyDown, keyUp, mouseMove, releaseAllKeys, type InputState } from '../game/input'
import { startGameLoop } from '../game/loop'
import { createPixelBuffer } from '../render/pixelBuffer'
import { createGameRenderer } from '../render/gameRenderer'
import { createSpriteCache } from '../render/sprites'

interface Props {
  /** true이면 게임이 멈추고(공, 아이템, 타이머 등 모든 update 정지) 막대 이동·발사 입력을 무시한다 */
  paused: boolean
  /** Stage/Score/LIFE 값이 바뀔 때만 호출된다 (매 프레임 아님) */
  onHudChange: (hud: HudData) => void
  /** LIFE가 모두 소진되어 게임 오버가 되었을 때 한 번 호출된다 */
  onGameOver: (result: { score: number; stage: number }) => void
}

/**
 * 논리 해상도(1280x720) 게임 캔버스. 마운트될 때마다 새 게임과 새 입력 상태를 만들고,
 * 언마운트될 때 루프와 이벤트 리스너를 모두 정리한다. (화면 전환 시 입력·게임 상태 정리)
 */
export function GameCanvas({ paused, onHudChange, onGameOver }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const hudCb = useRef(onHudChange)
  const overCb = useRef(onGameOver)
  const pausedRef = useRef(paused)
  const inputRef = useRef<InputState | null>(null)
  hudCb.current = onHudChange
  overCb.current = onGameOver
  pausedRef.current = paused

  // pause에 들어갈 때 눌려 있던 키와 대기 중인 발사 입력을 지워서, 재개 후에 영향이 남지 않게 한다.
  useEffect(() => {
    if (paused && inputRef.current) {
      releaseAllKeys(inputRef.current)
      consumeLaunch(inputRef.current)
    }
  }, [paused])

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const buffer = createPixelBuffer() // 320x180 도트 버퍼 → 4배 정수 확대
    const sprites = createSpriteCache() // 스프라이트는 한 번만 구워 재사용
    const input = createInputState()
    inputRef.current = input
    let renderer: ReturnType<typeof createGameRenderer> | null = null
    const game = createGame({
      hooks: {
        onEvent: (e) => {
          audio.play(e)
          renderer?.onEvent(e)
        },
      },
    })
    renderer = createGameRenderer(game, buffer, sprites)
    let lastFrameMs = performance.now()
    let lastHud = snapshotHud(game)
    hudCb.current(lastHud)

    const onKeyDown = (e: KeyboardEvent) => {
      if (pausedRef.current) return // pause 중 입력은 무시 (Space의 기본 동작도 막지 않는다)
      // 키를 누르고 있어서 생기는 반복 입력으로 공이 자동 발사되지 않게 한다.
      if (e.key === ' ' && e.repeat) {
        e.preventDefault()
        return
      }
      if (keyDown(input, e.key)) e.preventDefault()
    }
    const onKeyUp = (e: KeyboardEvent) => {
      if (pausedRef.current) return
      if (keyUp(input, e.key)) e.preventDefault()
    }
    const onMouseMove = (e: MouseEvent) => {
      if (pausedRef.current) return
      mouseMove(input, clientToLogical(e.clientX, e.clientY, canvas.getBoundingClientRect()).x)
    }
    const onBlur = () => releaseAllKeys(input)

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('blur', onBlur)

    let stopLoop = () => {}
    let finished = false
    stopLoop = startGameLoop(
      (dt) => {
        if (finished) return
        if (renderer!.blocking()) return // 스테이지 연출·게임 오버 연출 중에는 게임을 멈춘다
        updateGame(game, input, dt)
        renderer!.afterUpdate()

        const hud = snapshotHud(game)
        if (!sameHud(hud, lastHud)) {
          lastHud = hud
          hudCb.current(hud)
        }
      },
      (alpha) => {
        const now = performance.now()
        const dtReal = (now - lastFrameMs) / 1000
        lastFrameMs = now
        renderer!.frame(dtReal, alpha, pausedRef.current)
        buffer.present(ctx)
        // 게임 오버: 토리가 주저앉고 화면이 어두워진 뒤에 GAME OVER 화면으로 넘어간다
        if (!finished && renderer!.gameOverReady()) {
          finished = true
          stopLoop()
          overCb.current({ score: game.score.value, stage: game.stage })
        }
      },
      () => pausedRef.current,
    )

    return () => {
      inputRef.current = null
      finished = true
      stopLoop()
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('blur', onBlur)
    }
  }, [])

  return <canvas ref={ref} width={LOGICAL_WIDTH} height={LOGICAL_HEIGHT} style={{ display: 'block', width: '100%', height: '100%' }} />
}
