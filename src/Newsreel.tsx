import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { paradeExcerpt } from './data/media'
import { asset, Icon, LinkOut } from './ui'

export function Newsreel() {
  const section = useRef<HTMLElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const reduced = useReducedMotion()
  const [visible, setVisible] = useState(false)
  const [seen, setSeen] = useState(false)
  const [choice, setChoice] = useState<boolean | null>(null)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const element = section.current
    if (!element) return
    const observer = new IntersectionObserver(([entry]) => {
      const inFrame = entry.intersectionRatio >= .22
      setVisible(inFrame)
      if (inFrame) setSeen(true)
    }, { threshold: .22 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const shouldPlay = visible && (choice ?? !reduced)
  useEffect(() => {
    const clip = video.current
    if (!clip || failed) return
    if (shouldPlay) void clip.play().catch(() => undefined)
    else clip.pause()
  }, [failed, shouldPlay])

  return <section className="newsreel dark" id="newsreel" tabIndex={-1} ref={section} aria-labelledby="newsreel-title">
    <div className="newsreel-stage">
      <video ref={video} className="newsreel-video" muted playsInline loop preload="none"
        src={seen && (!reduced || choice !== null) ? asset(paradeExcerpt.file) : undefined}
        poster={asset('media/parade-poster.webp')}
        aria-label="Колонны войск проходят по Красной площади, архивный фрагмент без звука"
        onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onError={() => { setFailed(true); setPlaying(false) }} />
    </div>
    <div className="wrap newsreel-copy">
      <div>
        <p className="eyebrow"><span className="red-line" />Архивная съёмка · 7 ноября 1941</p>
        <h2 id="newsreel-title">На Красной площади</h2>
        <p>По площади проходят колонны Красной армии. Парад сняли операторы Центральной студии кинохроники.</p>
        {!failed && <button className="button outline" type="button" onClick={() => {
          setChoice(!playing)
          const clip = video.current
          if (!clip) return
          if (playing) clip.pause()
          else if (clip.getAttribute('src')) void clip.play().catch(() => undefined)
        }}><Icon name={playing ? 'pause' : 'play'} />{playing ? 'Пауза' : 'Смотреть фрагмент'}</button>}
        <a className="source-link newsreel-archive" href="#archive">В цифровой архив <Icon name="down" size={15} /></a>
      </div>
      <LinkOut className="credit" source={paradeExcerpt.source} />
    </div>
  </section>
}

