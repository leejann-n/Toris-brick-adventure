import { useEffect, useRef } from 'react'
import { LOGICAL_HEIGHT, LOGICAL_WIDTH, PIXEL_BUFFER_HEIGHT, PIXEL_BUFFER_WIDTH } from '../config'
import { HAT_PIXELS, TORI_FRAMES, TORI_HEIGHT, TORI_PALETTE, TORI_WIDTH } from '../render/art/tori'
import { drawMeadowBackdrop } from '../render/backdrop'
import { createPixelBuffer } from '../render/pixelBuffer'
import { createSpriteCache } from '../render/sprites'
import { GAME_OVER_FADE_SEC, gameOverDarkness } from '../render/transitions'
import { hatOffset } from '../render/toriAnimator'
import { MEADOW } from '../theme/palettes'

interface Props {
  /** title: 초원에서 토리가 뛰어오른다. gameOver: 어두운 초원에 토리가 주저앉아 있다. */
  mode: 'title' | 'gameOver'
}

const GROUND_Y = 164

/** title / GAME OVER 화면 배경. 320x180 도트 버퍼에 그려 4배로 확대한다. */
export function PixelBackdrop({ mode }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const ctx = ref.current?.getContext('2d')
    if (!ctx) return
    const buffer = createPixelBuffer()
    const sprites = createSpriteCache()
    const b = buffer.ctx
    const start = performance.now()
    let raf = 0
    const draw = () => {
      const t = (performance.now() - start) / 1000
      drawMeadowBackdrop(b, MEADOW, PIXEL_BUFFER_WIDTH, PIXEL_BUFFER_HEIGHT)
      if (mode === 'title') {
        // 토리가 로고 아래에서 통통 뛴다 (포물선 점프 후 잠깐 쉼)
        const phase = (t % 1.2) / 1.2
        const jump = phase < 0.6 ? Math.round(Math.sin((phase / 0.6) * Math.PI) * 14) : 0
        const frame = jump > 0 ? TORI_FRAMES.victory[0] : TORI_FRAMES.idle[Math.floor(t * 2) % 2]
        const key = jump > 0 ? 'tori:victory' : `tori:idle:${Math.floor(t * 2) % 2}`
        b.drawImage(sprites.get(key, frame, TORI_PALETTE), (PIXEL_BUFFER_WIDTH - TORI_WIDTH) / 2, GROUND_Y - TORI_HEIGHT - jump)
      } else {
        const dark = gameOverDarkness(GAME_OVER_FADE_SEC)
        b.globalAlpha = Math.max(0.78, dark * 0.85)
        b.fillStyle = '#05060f'
        b.fillRect(0, 0, PIXEL_BUFFER_WIDTH, PIXEL_BUFFER_HEIGHT)
        b.globalAlpha = 1
        const x = (PIXEL_BUFFER_WIDTH - TORI_WIDTH) / 2
        b.drawImage(sprites.get('tori:slump', TORI_FRAMES.slump[0], TORI_PALETTE), x, GROUND_Y - TORI_HEIGHT)
        const h = hatOffset(1, 1)
        b.drawImage(sprites.get('hat', HAT_PIXELS, TORI_PALETTE), x + 2 + h.dx, GROUND_Y - TORI_HEIGHT + h.dy)
      }
      buffer.present(ctx)
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [mode])
  return <canvas ref={ref} width={LOGICAL_WIDTH} height={LOGICAL_HEIGHT} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
}
