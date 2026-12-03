import { useEffect, useState, type ReactNode } from 'react'
import { LOGICAL_HEIGHT, LOGICAL_WIDTH } from '../config'
import { computeScale } from '../game/coords'

interface Props {
  children?: ReactNode
}

/** 1280x720 논리 영역을 창 크기에 맞춰 16:9로 확대/축소해 가운데에 놓는다. 남는 영역은 여백. */
export function ScaledStage({ children }: Props) {
  const [scale, setScale] = useState(() => computeScale(window.innerWidth, window.innerHeight))

  useEffect(() => {
    const onResize = () => setScale(computeScale(window.innerWidth, window.innerHeight))
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#000',
        overflow: 'hidden',
      }}
    >
      <div
        data-testid="stage"
        style={{
          width: LOGICAL_WIDTH * scale,
          height: LOGICAL_HEIGHT * scale,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: LOGICAL_WIDTH,
            height: LOGICAL_HEIGHT,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
            position: 'absolute',
            top: 0,
            left: 0,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  )
}
