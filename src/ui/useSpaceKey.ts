import { useEffect, useRef } from 'react'

/**
 * Space를 새로 눌렀을 때(키 반복 제외) handler를 부른다.
 * lockMs 동안은 입력을 무시한다. 화면 전환 직후 눌려 있던 Space가 바로 다음 동작을 일으키지 않게 하기 위함.
 */
export function useSpaceKey(handler: () => void, lockMs = 0): void {
  const ref = useRef(handler)
  ref.current = handler

  useEffect(() => {
    const mountedAt = performance.now()
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== ' ') return
      e.preventDefault()
      if (e.repeat) return
      if (performance.now() - mountedAt < lockMs) return
      ref.current()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lockMs])
}
