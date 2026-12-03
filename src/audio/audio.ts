import { BGM_VOLUME, MASTER_VOLUME, SFX_MAX_VOICES, SFX_MIN_INTERVAL_SEC } from '../config'
import type { GameEvent } from '../game/game'
import { createVoiceLimiter } from './limiter'
import { createStepScheduler } from './sequencer'
import { TRACKS, type TrackName } from './tracks'
import { SOUNDS } from './sounds'

/** Web Audio 효과음 엔진. 음원 파일 없이 오실레이터로만 소리를 합성한다. */
export function createAudioEngine() {
  let ctx: AudioContext | null = null
  let master: GainNode | null = null
  let bgmGain: GainNode | null = null
  let volume = MASTER_VOLUME
  let muted = false
  /** 원하는 BGM과 일시정지 여부. unlock 전에도 기억해 두었다가 시작할 때 적용한다. */
  let wantedTrack: TrackName | null = null
  let bgmPaused = false
  let playingTrack: TrackName | null = null
  let timer: ReturnType<typeof setInterval> | null = null
  const listeners = new Set<() => void>()
  let snapshot = { volume, muted }
  let scheduler = createStepScheduler(TRACKS.title.stepSec, 0.25)
  let noiseBuffer: AudioBuffer | null = null
  const limiter = createVoiceLimiter(SFX_MIN_INTERVAL_SEC, SFX_MAX_VOICES)

  const emit = () => {
    snapshot = { volume, muted }
    listeners.forEach((l) => l())
  }
  const applyMaster = () => {
    if (master) master.gain.value = muted ? 0 : volume
  }

  /** 노이즈 채널용 흰 잡음 버퍼 (한 번만 만든다) */
  const getNoise = (): AudioBuffer => {
    if (!noiseBuffer) {
      noiseBuffer = ctx!.createBuffer(1, ctx!.sampleRate, ctx!.sampleRate)
      const d = noiseBuffer.getChannelData(0)
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    }
    return noiseBuffer
  }

  /** 노이즈 한 방 (하이햇/타격음). rate는 음높이 배율 */
  const playNoise = (time: number, dur: number, gain: number, dest: AudioNode, rate = 1, rateTo = rate) => {
    if (!ctx) return
    const src = ctx.createBufferSource()
    const env = ctx.createGain()
    src.buffer = getNoise()
    src.loop = true
    src.playbackRate.setValueAtTime(rate, time)
    src.playbackRate.exponentialRampToValueAtTime(Math.max(rateTo, 0.01), time + dur)
    env.gain.setValueAtTime(0.0001, time)
    env.gain.linearRampToValueAtTime(gain, time + 0.003)
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur)
    src.connect(env).connect(dest)
    src.start(time)
    src.stop(time + dur + 0.02)
  }

  const playNote = (freq: number, time: number, dur: number, type: OscillatorType, gain: number) => {
    if (!ctx || !bgmGain || freq <= 0) return
    const osc = ctx.createOscillator()
    const env = ctx.createGain()
    osc.type = type
    osc.frequency.value = freq
    env.gain.setValueAtTime(0.0001, time)
    env.gain.linearRampToValueAtTime(gain, time + 0.01)
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur)
    osc.connect(env).connect(bgmGain)
    osc.start(time)
    osc.stop(time + dur + 0.02)
  }

  /** wantedTrack/bgmPaused 상태에 맞춰 BGM 재생을 맞춘다. */
  const syncBgm = () => {
    if (!ctx || !bgmGain) return
    const track = wantedTrack
    if (!track || bgmPaused) {
      scheduler.stop()
      if (timer) clearInterval(timer)
      timer = null
      if (!track) playingTrack = null
      return
    }
    if (playingTrack !== track) {
      scheduler.stop()
      scheduler = createStepScheduler(TRACKS[track].stepSec, 0.25) // 곡마다 박자가 다르다
      playingTrack = track
    }
    scheduler.start(ctx.currentTime)
    if (!timer) {
      timer = setInterval(() => {
        const t = playingTrack && ctx ? TRACKS[playingTrack] : null
        if (!t || !ctx) return
        scheduler.tick(ctx.currentTime, t.lead.length, (i, time) => {
          playNote(t.lead[i], time, t.stepSec * 0.9, t.leadWave, t.leadGain)
          playNote(t.bass[i], time, t.stepSec * 1.8, 'triangle', 0.9)
          const hit = t.perc?.[i % t.perc.length] ?? 0
          if (hit > 0 && bgmGain) playNoise(time, 0.04, 0.12 * hit, bgmGain, 3)
        })
      }, 50)
    }
  }

  return {
    /** 첫 사용자 입력(space) 때 호출. 브라우저 자동 재생 정책 때문에 이때 처음 AudioContext를 만든다. */
    unlock(): void {
      if (!ctx) {
        const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        if (!Ctor) return
        ctx = new Ctor()
        master = ctx.createGain()
        master.connect(ctx.destination)
        bgmGain = ctx.createGain()
        bgmGain.gain.value = BGM_VOLUME
        bgmGain.connect(master)
        applyMaster()
      }
      if (ctx.state === 'suspended') void ctx.resume()
      syncBgm()
    },
    /** 마스터 볼륨(0~1). 모든 효과음에 함께 적용된다. */
    setMasterVolume(v: number): void {
      volume = Math.min(Math.max(v, 0), 1)
      applyMaster()
      emit()
    },
    /** 음소거. 효과음과 BGM이 모두 꺼지고, 볼륨 값은 그대로 유지된다. */
    setMuted(m: boolean): void {
      muted = m
      applyMaster()
      emit()
    },
    toggleMute(): void {
      this.setMuted(!muted)
    },
    /** 재생할 BGM을 정한다 (null이면 끔). unlock 전이면 기억해 두었다가 시작할 때 재생한다. */
    setBgm(track: TrackName | null): void {
      wantedTrack = track
      syncBgm()
    },
    /** pause 중에는 BGM을 멈추고, 재개하면 멈춘 자리에서 이어간다. */
    setBgmPaused(p: boolean): void {
      bgmPaused = p
      syncBgm()
    },
    /** React에서 볼륨/음소거 상태를 구독하기 위한 함수 (useSyncExternalStore용) */
    subscribe(l: () => void): () => void {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    getState(): { volume: number; muted: boolean } {
      return snapshot
    },
    get masterGain(): GainNode | null {
      return master
    },
    /** 효과음 재생. unlock 전에는 아무 일도 하지 않는다. */
    play(event: GameEvent): void {
      if (!ctx || !master || ctx.state !== 'running') return
      const tones = SOUNDS[event]
      const total = Math.max(...tones.map((t) => t.at + t.dur))
      const now = ctx.currentTime
      if (!limiter.tryPlay(event, now, total)) return
      for (const t of tones) {
        if (t.type === 'noise') {
          playNoise(now + t.at, t.dur, t.gain, master, t.from, t.to)
          continue
        }
        const osc = ctx.createOscillator()
        const env = ctx.createGain()
        const start = now + t.at
        const end = start + t.dur
        osc.type = t.type
        osc.frequency.setValueAtTime(t.from, start)
        osc.frequency.exponentialRampToValueAtTime(Math.max(t.to, 1), end)
        // 클릭 소음 없이 짧게 올라갔다 사라지는 엔벨로프
        env.gain.setValueAtTime(0.0001, start)
        env.gain.linearRampToValueAtTime(t.gain, start + Math.min(0.005, t.dur / 2))
        env.gain.exponentialRampToValueAtTime(0.0001, end)
        osc.connect(env).connect(master)
        osc.start(start)
        osc.stop(end + 0.02)
      }
    },
  }
}

export type AudioEngine = ReturnType<typeof createAudioEngine>

/** 앱 전체에서 하나만 쓴다 */
export const audio = createAudioEngine()
