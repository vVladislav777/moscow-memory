import { soundscapes, themeSong } from './data/sound'
import type { EffectTrack, SoundScene } from './data/sound'

export type SoundSettings = { volume: number; music: boolean; effects: boolean }
export type SoundStatus = 'off' | 'loading' | 'playing' | 'paused' | 'unavailable'
const settingsKey = 'moscow-memory-sound'
const defaultSettings: SoundSettings = { volume: .65, music: true, effects: true }

export function readSoundSettings(): SoundSettings {
  try {
    const saved = JSON.parse(localStorage.getItem(settingsKey) ?? 'null')
    if (!saved) return defaultSettings
    return {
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
type Voice = { source: AudioBufferSourceNode; gain: GainNode; start: number }

export class AudioManager {
  private context?: AudioContext
  private master?: GainNode
  private duck?: GainNode
  private effects?: GainNode
  private music?: HTMLAudioElement
  private buffers = new Map<EffectTrack, AudioBuffer>()
  private active?: Voice
  private fading?: Voice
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
    this.effects = this.context.createGain()
    this.effects.connect(this.duck)
    const music = new Audio()
    music.preload = 'none'
    music.loop = true
    music.src = import.meta.env.BASE_URL + themeSong.file
    const musicGain = this.context.createGain()
    musicGain.gain.value = .8
    this.context.createMediaElementSource(music).connect(musicGain)
    musicGain.connect(this.duck)
    this.music = music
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
      const resume = context.resume()
      this.syncMusic()
      await resume
      if (!this.enabled || context !== this.context) return
      if (document.hidden) {
        this.visibility()
        return
      }
      await this.select(this.requested)
    } catch {
      if (!this.enabled) return
      this.enabled = false
      this.syncMusic()
      this.report('unavailable')
    }
  }

  disable() {
    this.enabled = false
    this.revision++
    this.syncMusic()
    this.clearBanks()
    void this.context?.suspend().catch(() => undefined)
    this.report('off')
  }

  update(settings: SoundSettings) {
    const musicChanged = this.settings.music !== settings.music
    this.settings = settings
    if (musicChanged) this.syncMusic()
    if (!this.context || !this.master || !this.effects) return
    const now = this.context.currentTime
    this.master.gain.setTargetAtTime(settings.volume * .75, now, .045)
    this.effects.gain.setTargetAtTime(settings.effects ? 1 : 0, now, .045)
  }

  async select(scene: SoundScene) {
    this.requested = scene
    const context = this.context
    const revision = ++this.revision
    if (!this.enabled || context?.state !== 'running' || document.hidden) return
    if (scene !== this.current) {
      const effect = soundscapes[scene].effects
      if (effect && !this.buffers.has(effect)) {
        try {
          const { createTrack } = await import('./soundscapes')
          if (revision !== this.revision || !this.enabled || context.state !== 'running' || document.hidden) return
          this.buffers.set(effect, createTrack(context, effect))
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

  private transition(scene: SoundScene, context: AudioContext) {
    const now = context.currentTime
    this.stop(this.fading)
    this.fading = this.active
    if (this.fading) {
      const { source, gain, start } = this.fading
      const level = Math.min(1, (now - start) / crossfade)
      gain.gain.cancelScheduledValues(now)
      gain.gain.setValueAtTime(level, now)
      gain.gain.linearRampToValueAtTime(0, now + crossfade)
      source.stop(now + crossfade + .03)
    }

    this.active = undefined
    this.current = scene
    const effect = soundscapes[scene].effects
    const buffer = effect ? this.buffers.get(effect) : undefined
    if (!buffer || !this.effects) return

    const source = context.createBufferSource()
    const gain = context.createGain()
    source.buffer = buffer
    source.loop = true
    source.connect(gain)
    gain.connect(this.effects)
    source.onended = () => { source.disconnect(); gain.disconnect() }
    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(1, now + crossfade)
    source.start(now)
    this.active = { source, gain, start: now }
  }

  private stop(voice?: Voice) {
    if (!voice) return
    const { source, gain } = voice
    source.stop()
    source.disconnect()
    gain.disconnect()
  }

  private clearBanks() {
    this.stop(this.active)
    this.stop(this.fading)
    this.active = this.fading = undefined
    this.current = undefined
  }

  private syncMusic() {
    const music = this.music
    if (!music) return
    if (this.enabled && this.settings.music && !document.hidden) {
      void music.play().catch(() => undefined)
    } else {
      music.pause()
    }
  }

  private visibility = () => {
    const context = this.context
    if (!this.enabled || !context) return
    this.syncMusic()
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
    this.syncMusic()
    this.music?.removeAttribute('src')
    this.music?.load()
    this.music = undefined
    document.removeEventListener('visibilitychange', this.visibility)
    window.removeEventListener(filmEvent, this.film)
    this.clearBanks()
    void this.context?.close().catch(() => undefined)
    this.context = undefined
    this.buffers.clear()
  }
}
