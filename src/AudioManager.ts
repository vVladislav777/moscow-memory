import { marchRecording, soundscapes } from './data/sound'
import type { SoundScene, SoundTrack } from './data/sound'

export type SoundSettings = { choice: 'sound' | 'silent' | null; volume: number; music: boolean; effects: boolean }
export type SoundStatus = 'off' | 'loading' | 'playing' | 'paused' | 'unavailable'
const settingsKey = 'moscow-memory-sound'
const defaultSettings: SoundSettings = { choice: null, volume: .65, music: true, effects: true }

export function readSoundSettings(): SoundSettings {
  try {
    const saved = JSON.parse(localStorage.getItem(settingsKey) ?? 'null')
    if (!saved) return defaultSettings
    return {
      choice: saved.choice === 'sound' || saved.choice === 'silent' ? saved.choice : null,
      volume: Number.isFinite(saved.volume) ? Math.min(1, Math.max(0, saved.volume)) : defaultSettings.volume,
      music: typeof saved.music === 'boolean' ? saved.music : true,
      effects: typeof saved.effects === 'boolean' ? saved.effects : true,
    }
  } catch {
    return defaultSettings
  }
}

export function saveSoundSettings(settings: SoundSettings) {
  try { localStorage.setItem(settingsKey, JSON.stringify(settings)) } catch { /* Playback is still available. */ }
}

const filmEvent = 'museum-film-playback'
export function setFilmPlayback(playing: boolean) {
  window.dispatchEvent(new CustomEvent<boolean>(filmEvent, { detail: playing }))
}

const crossfade = 2.5
type Lane = 'music' | 'effects'
type Voice = { source: AudioBufferSourceNode; gain: GainNode }
type Bank = { voices: Voice[]; start: number }

export class AudioManager {
  private context?: AudioContext
  private master?: GainNode
  private duck?: GainNode
  private lanes?: Record<Lane, GainNode>
  private buffers = new Map<SoundTrack, AudioBuffer>()
  private marchBuffer?: Promise<AudioBuffer | null>
  private active?: Bank
  private fading?: Bank
  private requested: SoundScene = 'intro'
  private current?: SoundScene
  private revision = 0
  private enabled = false
  private filmPlaying = false
  private settings: SoundSettings

  constructor(settings: SoundSettings, private report: (status: SoundStatus) => void, private reportFilm: (playing: boolean) => void) {
    this.settings = settings
    document.addEventListener('visibilitychange', this.visibility)
    window.addEventListener(filmEvent, this.film)
  }

  private init() {
    this.context = new AudioContext()
    this.master = this.context.createGain()
    this.duck = this.context.createGain()
    this.lanes = { music: this.context.createGain(), effects: this.context.createGain() }
    this.lanes.music.connect(this.duck)
    this.lanes.effects.connect(this.duck)
    this.duck.connect(this.master)
    this.master.connect(this.context.destination)
    this.duck.gain.value = this.filmPlaying ? .15 : 1
    this.update(this.settings)
  }

  async enable(scene: SoundScene) {
    this.requested = scene
    this.enabled = true
    this.report('loading')
    try {
      if (!this.context) this.init()
      const context = this.context
      if (!context) return
      await context.resume()
      if (!this.enabled || context !== this.context) return
      if (document.hidden) {
        this.visibility()
        return
      }
      await this.select(this.requested)
    } catch {
      if (!this.enabled) return
      this.enabled = false
      this.report('unavailable')
    }
  }

  disable() {
    this.enabled = false
    this.revision++
    this.clearBanks()
    void this.context?.suspend().catch(() => undefined)
    this.report('off')
  }

  update(settings: SoundSettings) {
    this.settings = settings
    if (!this.context || !this.master || !this.lanes) return
    const now = this.context.currentTime
    this.master.gain.setTargetAtTime(settings.volume * .75, now, .045)
    this.lanes.music.gain.setTargetAtTime(settings.music ? 1 : 0, now, .045)
    this.lanes.effects.gain.setTargetAtTime(settings.effects ? 1 : 0, now, .045)
  }

  async select(scene: SoundScene) {
    this.requested = scene
    const context = this.context
    const revision = ++this.revision
    if (!this.enabled || context?.state !== 'running' || document.hidden) return
    if (scene !== this.current) {
      const tracks = soundscapes[scene]
      if (tracks.effects || tracks.music) {
        try {
          const effect = tracks.effects
          if (effect && !this.buffers.has(effect)) {
            const { createTrack } = await import('./soundscapes')
            this.buffers.set(effect, createTrack(context, effect))
          }
          if (tracks.music && !this.buffers.has('march')) {
            const march = await this.loadMarch(context)
            if (march && context === this.context) this.buffers.set('march', march)
          }
          if (revision !== this.revision || !this.enabled || context.state !== 'running' || document.hidden) return
        } catch {
          if (revision === this.revision) {
            this.disable()
            this.report('unavailable')
          }
          return
        }
      }
      this.transition(scene, context)
    }
    this.report('playing')
  }

  private loadMarch(context: AudioContext) {
    this.marchBuffer ??= fetch(import.meta.env.BASE_URL + marchRecording.file)
      .then((response) => {
        if (!response.ok) throw new Error('March unavailable')
        return response.arrayBuffer()
      })
      .then((data) => context.decodeAudioData(data))
      .catch(() => {
        this.marchBuffer = undefined
        return null
      })
    return this.marchBuffer
  }

  private transition(scene: SoundScene, context: AudioContext) {
    const now = context.currentTime
    if (this.fading) this.stop(this.fading)
    this.fading = this.active
    if (this.fading) {
      const level = Math.min(1, (now - this.fading.start) / crossfade)
      for (const { source, gain } of this.fading.voices) {
        gain.gain.cancelScheduledValues(now)
        gain.gain.setValueAtTime(level, now)
        gain.gain.linearRampToValueAtTime(0, now + crossfade)
        source.stop(now + crossfade + .03)
      }
    }

    const tracks = soundscapes[scene]
    const voices: Voice[] = []
    for (const lane of ['effects', 'music'] as const) {
      const track = tracks[lane]
      const buffer = track ? this.buffers.get(track) : undefined
      if (!buffer || !this.lanes) continue
      const source = context.createBufferSource()
      const gain = context.createGain()
      source.buffer = buffer
      source.loop = true
      source.connect(gain)
      gain.connect(this.lanes[lane])
      source.onended = () => { source.disconnect(); gain.disconnect() }
      gain.gain.setValueAtTime(0, now)
      gain.gain.linearRampToValueAtTime(1, now + crossfade)
      source.start(now)
      voices.push({ source, gain })
    }
    this.active = voices.length ? { voices, start: now } : undefined
    this.current = scene
  }

  private stop(bank?: Bank) {
    for (const { source, gain } of bank?.voices ?? []) {
      source.stop()
      source.disconnect()
      gain.disconnect()
    }
  }

  private clearBanks() {
    this.stop(this.active)
    this.stop(this.fading)
    this.active = this.fading = undefined
    this.current = undefined
  }

  private visibility = () => {
    const context = this.context
    if (!this.enabled || !context) return
    if (document.hidden) {
      this.revision++
      void context.suspend().catch(() => undefined)
      this.report('paused')
    } else {
      this.report('loading')
      void context.resume().then(() => this.select(this.requested)).catch(() => {
        if (this.enabled && this.context === context) this.report('unavailable')
      })
    }
  }

  private film = (event: Event) => {
    this.filmPlaying = (event as CustomEvent<boolean>).detail
    this.reportFilm(this.filmPlaying)
    if (this.context && this.duck) {
      this.duck.gain.setTargetAtTime(this.filmPlaying ? .15 : 1, this.context.currentTime, .14)
    }
  }

  dispose() {
    this.enabled = false
    this.revision++
    document.removeEventListener('visibilitychange', this.visibility)
    window.removeEventListener(filmEvent, this.film)
    this.clearBanks()
    void this.context?.close().catch(() => undefined)
    this.context = undefined
    this.buffers.clear()
  }
}
