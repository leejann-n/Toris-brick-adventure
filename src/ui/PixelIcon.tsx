import type { ReactElement } from 'react'
import { TRANSPARENT, type PixelGrid } from '../render/sprites'

interface Props {
  pixels: PixelGrid
  palette: string[]
  /** 도트 한 칸의 화면 크기(px). 기본 4 (게임 전체 도트 크기와 같음) */
  dot?: number
  dim?: boolean
}

/** 스프라이트 도안을 SVG 사각형으로 그린 작은 아이콘 (HUD의 LIFE 안전모 등) */
export function PixelIcon({ pixels, palette, dot = 4, dim = false }: Props) {
  const h = pixels.length
  const w = pixels[0].length
  const rects: ReactElement[] = []
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (pixels[y][x] !== TRANSPARENT) rects.push(<rect key={`${x},${y}`} x={x} y={y} width={1} height={1} fill={palette[pixels[y][x]]} />)
  return (
    <svg width={w * dot} height={h * dot} viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" style={{ filter: dim ? 'grayscale(1) brightness(0.45)' : undefined, opacity: dim ? 0.5 : 1 }}>
      {rects}
    </svg>
  )
}
