import { useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { paradeExcerpt } from './data/media'
import { asset, Credit, Icon, LinkOut } from './ui'

export function Newsreel() {
  const player = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)
  const [unavailable, setUnavailable] = useState(false)

  async function play(event: MouseEvent<HTMLButtonElement>) {
    const clip = player.current
    if (!clip) return
    const button = event.currentTarget
    try {
      await clip.play()
      const moveFocus = document.activeElement === button
      setStarted(true)
      if (moveFocus) requestAnimationFrame(() => clip.focus({ preventScroll: true }))
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setUnavailable(true)
    }
  }

  return <section className="section newsreel dark" id="newsreel" tabIndex={-1} aria-labelledby="newsreel-title">
    <div className="wrap newsreel-layout">
      <header className="newsreel-copy">
        <p className="eyebrow"><span className="red-line" />Кинохроника · 7 ноября 1941</p>
        <h2 id="newsreel-title">Парад на Красной площади</h2>
        <p>Колонны Красной армии проходят по Красной площади. Съёмка Центральной студии кинохроники.</p>
      </header>
      <figure className="newsreel-film">
        <div className="newsreel-frame">
          <video ref={player} className="newsreel-video" controls={started} playsInline preload="none"
            src={asset(paradeExcerpt.file)}
            poster={asset('media/parade-square.webp')}
            aria-label={paradeExcerpt.title}
            aria-describedby="newsreel-caption"
            tabIndex={started ? 0 : -1}
            onError={() => setUnavailable(true)} />
          {!started && !unavailable && <button className="button newsreel-play" type="button" onClick={play}>
            <Icon name="play" /> Смотреть фрагмент
          </button>}
        </div>
        {unavailable && <p className="newsreel-error" role="status">Видео не загрузилось. <LinkOut source={paradeExcerpt.source}>Смотреть запись в архиве</LinkOut></p>}
        <figcaption className="newsreel-caption" id="newsreel-caption">
          <span>Фрагмент без звука · <LinkOut className="credit" source={paradeExcerpt.source} /></span>
          <span>Фото на обложке · <Credit item="parade-square" /></span>
        </figcaption>
      </figure>
    </div>
  </section>
}
