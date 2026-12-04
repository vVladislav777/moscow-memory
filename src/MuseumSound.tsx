import { createContext, useEffect, useId, useRef, useState } from 'react'
import { AudioManager, readSoundSettings, saveSoundSettings } from './AudioManager'
import type { SoundSettings, SoundStatus } from './AudioManager'
import { chapters, soundscapes, themeSong } from './data/sound'
import type { Chapter, SoundScene } from './data/sound'
import { Icon, LinkOut } from './ui'

export function useCurrentChapter() {
  const [chapter, setChapter] = useState<Chapter>(chapters[0])
  useEffect(() => {
    const items = chapters.flatMap((item) => {
      const element = document.getElementById(item.id)
      return element ? [{ element, item }] : []
    })
    function update() {
      const middle = Math.round(window.innerHeight * .45)
      const next = items.find(({ element }) => {
        const { top, bottom } = element.getBoundingClientRect()
        return top <= middle && bottom > middle
      })
      if (next) setChapter(next.item)
    }
    let observer: IntersectionObserver
    function observe() {
      observer?.disconnect()
      const upper = Math.round(window.innerHeight * .45)
      const lower = window.innerHeight - upper - 1
      observer = new IntersectionObserver(update, { rootMargin: '-' + upper + 'px 0px -' + lower + 'px 0px' })
      items.forEach(({ element }) => observer.observe(element))
      update()
    }
    observe()
    window.addEventListener('resize', observe)
    return () => { observer.disconnect(); window.removeEventListener('resize', observe) }
  }, [])
  return chapter
}

export function useMuseumSound(scene: SoundScene) {
  const [settings, setSettings] = useState(readSoundSettings)
  const [enabled, setEnabled] = useState(false)
  const [status, setStatus] = useState<SoundStatus>('off')
  const [ducked, setDucked] = useState(false)
  const manager = useRef<AudioManager | null>(null)

  useEffect(() => {
    const audio = new AudioManager(readSoundSettings(), setStatus, setDucked)
    manager.current = audio
    return () => {
      audio.dispose()
      manager.current = null
    }
  }, [])

  useEffect(() => { void manager.current?.select(scene) }, [scene])

  function update(patch: Partial<SoundSettings>) {
    const next = { ...settings, ...patch }
    setSettings(next)
    saveSoundSettings(next)
    manager.current?.update(next)
  }

  function enable() {
    setEnabled(true)
    void manager.current?.enable(scene)
  }

  function disable() {
    setEnabled(false)
    manager.current?.disable()
  }

  return { enabled, settings, status, scene, ducked, update, enable, disable }
}

type MuseumSound = ReturnType<typeof useMuseumSound>

export const SoundContext = createContext<MuseumSound | null>(null)

export function SoundControl({ audio }: { audio: MuseumSound }) {
  const panelId = useId()
  const [open, setOpen] = useState(false)
  const group = useRef<HTMLDivElement>(null)
  const options = useRef<HTMLButtonElement>(null)
  const engaged = audio.enabled
  const stateText: Record<SoundStatus, string> = {
    off: 'Звук выключен',
    loading: 'Звук загружается…',
    playing: audio.ducked ? 'Фон приглушён для кинохроники' : soundscapes[audio.scene].title,
    paused: 'Звук приостановлен',
    unavailable: 'Звуковые эффекты недоступны',
  }

  useEffect(() => {
    if (!open) return
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !group.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [open])

  return <div className="sound-control" ref={group} onKeyDown={(event) => {
    if (event.key === 'Escape' && open) { event.stopPropagation(); setOpen(false); options.current?.focus() }
  }}>
    <button className="sound-toggle" aria-label="Звук выставки" title={engaged ? 'Выключить звук' : 'Включить звук'} aria-pressed={engaged}
      onClick={engaged ? audio.disable : audio.enable}><Icon name={engaged ? 'sound' : 'muted'} size={21} /><span>Звук</span></button>
    <button ref={options} className="sound-options" aria-label="Настройки звука" title="Настройки звука" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(!open)}><Icon name="settings" size={16} /></button>
    <div className="sound-panel" id={panelId} hidden={!open}>
      <strong>Звук выставки</strong>
      <p className="sound-state" role="status">{stateText[audio.status]}</p>
      <label className="sound-volume">Общая громкость <output>{Math.round(audio.settings.volume * 100)}%</output>
        <input type="range" aria-label="Общая громкость" min="0" max="1" step=".01" value={audio.settings.volume} onChange={(event) => audio.update({ volume: event.target.valueAsNumber })} />
      </label>
      <label className="sound-check"><input type="checkbox" checked={audio.settings.music} onChange={(event) => audio.update({ music: event.target.checked })} />Музыка</label>
      <label className="sound-check"><input type="checkbox" checked={audio.settings.effects} onChange={(event) => audio.update({ effects: event.target.checked })} />Звуковые эффекты</label>
      <small>{themeSong.title} · {themeSong.artist}</small>
    </div>
  </div>
}

const playbackOrigin = new URL(themeSong.embed).origin

export function SongPlayer({ audio }: { audio: MuseumSound }) {
  const iframe = useRef<HTMLIFrameElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    function receive(event: MessageEvent) {
      if (event.origin !== playbackOrigin || event.source !== iframe.current?.contentWindow || typeof event.data !== 'string') return
      try {
        if (JSON.parse(event.data)?.type === 'player:ready') setReady(true)
      } catch {
        // Ignore messages that do not use the player's JSON protocol.
      }
    }
    window.addEventListener('message', receive)
    return () => window.removeEventListener('message', receive)
  }, [])

  useEffect(() => {
    if (!ready) return
    const volume = audio.settings.volume * .6 * (audio.ducked ? .15 : 1)
    iframe.current?.contentWindow?.postMessage(JSON.stringify({ type: 'player:setVolume', data: { volume } }), playbackOrigin)
  }, [ready, audio.settings.volume, audio.ducked])

  function close() {
    audio.disable()
    document.querySelector<HTMLButtonElement>('.site-header .sound-toggle')?.focus({ preventScroll: true })
  }

  return <aside className="song-player dark" aria-label="Музыка выставки" onKeyDown={(event) => {
    if (event.key === 'Escape') close()
  }}>
    <div className="song-player-heading">
      <div><strong>{themeSong.title}</strong><span>{themeSong.artist}</span></div>
      <button className="icon-button" type="button" aria-label="Выключить музыку и звуки" onClick={close}><Icon name="close" /></button>
    </div>
    <iframe ref={iframe} src={themeSong.embed} title={themeSong.title + ' · ' + themeSong.artist} allow="autoplay; fullscreen" allowFullScreen />
    <LinkOut className="credit song-player-source" source={themeSong.source} />
  </aside>
}

export function ChapterRail({ current }: { current: Chapter }) {
  return <nav className="chapter-rail" aria-label="Ход выставки">{chapters.map((chapter) =>
    <a key={chapter.id} href={'#' + chapter.id} aria-current={current.id === chapter.id ? 'location' : undefined} aria-label={chapter.name}>
      <span className="rail-name" aria-hidden="true">{chapter.name}</span><span className="rail-dot" aria-hidden="true" />
    </a>)}</nav>
}
