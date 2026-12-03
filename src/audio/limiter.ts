/**
 * 효과음 재생 제한. 같은 소리가 너무 촘촘히 겹치거나 동시에 너무 많이 울리지 않게 한다.
 * 시간은 오디오 시계(초)를 쓴다.
 */
export function createVoiceLimiter(minIntervalSec: number, maxVoices: number) {
  const lastPlayed = new Map<string, number>()
  const endTimes: number[] = []
  return {
    /** 지금 재생해도 되면 true를 돌려주고 기록한다. */
    tryPlay(key: string, now: number, durSec: number): boolean {
      while (endTimes.length > 0 && endTimes[0] <= now) endTimes.shift()
      const last = lastPlayed.get(key)
      if (last !== undefined && now - last < minIntervalSec) return false
      if (endTimes.length >= maxVoices) return false
      lastPlayed.set(key, now)
      endTimes.push(now + durSec)
      endTimes.sort((a, b) => a - b)
      return true
    },
  }
}
