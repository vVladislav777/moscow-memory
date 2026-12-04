import { useEffect, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { newsreelClips } from './data/media'
import type { NewsreelClip } from './data/media'
import { asset, Credit, Icon, LinkOut } from './ui'

function NewsreelPlayer({ clip }: { clip: NewsreelClip }) {
  const player = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)
  const [unavailable, setUnavailable] = useState(false)

  useEffect(() => {
    const video = player.current
    return () => video?.pause()
  }, [])

  async function play(event: MouseEvent<HTMLButtonElement>) {
    const video = player.current
    if (!video) return
    const button = event.currentTarget
    try {
      await video.play()
      const moveFocus = document.activeElement === button
      setStarted(true)
      if (moveFocus) requestAnimationFrame(() => video.focus({ preventScroll: true }))
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setUnavailable(true)
    }
  }

  return <figure className="newsreel-film">
    <div className="newsreel-frame">
      <video ref={player} className="newsreel-video" controls={started} playsInline preload="none"
        src={asset(clip.file)}
        poster={asset(clip.poster)}
        aria-label={clip.title}
        aria-describedby="newsreel-caption"
        tabIndex={started ? 0 : -1}
        onError={() => setUnavailable(true)} />
      {!started && !unavailable && <button className="button newsreel-play" type="button" onClick={play}>
        <Icon name="play" /> Смотреть фрагмент
      </button>}
    </div>
    {unavailable && <p className="newsreel-error" role="status">Видео не загрузилось. <LinkOut source={clip.source}>Смотреть полную запись</LinkOut></p>}
    <figcaption className="newsreel-caption" id="newsreel-caption">
      <p className="newsreel-description">{clip.description}</p>
      <span>Фрагмент без звука{clip.timecode && ' · ' + clip.timecode + ' в полном фильме'}</span>
      <LinkOut className="credit" source={clip.source} />
      {clip.coverCredit && <span>Фото на обложке · <Credit item={clip.coverCredit} /></span>}
    </figcaption>
  </figure>
}

export function Newsreel() {
  const [selected, setSelected] = useState(newsreelClips[0].id)
  const clip = newsreelClips.find(({ id }) => id === selected) ?? newsreelClips[0]

  return <section className="section newsreel dark" id="newsreel" tabIndex={-1} aria-labelledby="newsreel-title">
    <div className="wrap">
      <header className="newsreel-heading">
        <h2 id="newsreel-title">Кинохроника</h2>
      </header>
      <div className="newsreel-layout">
        <ul className="newsreel-index" aria-label="Фрагменты кинохроники">
          {newsreelClips.map((entry) => <li key={entry.id}>
            <button type="button" aria-pressed={entry.id === clip.id} aria-controls="newsreel-selected" onClick={() => setSelected(entry.id)}>
              <img src={asset(entry.poster)} alt="" loading="lazy" decoding="async" />
              <span>{entry.title}</span>
              <small aria-hidden="true">{entry.duration}</small>
            </button>
          </li>)}
        </ul>
        <div className="newsreel-selected" id="newsreel-selected">
          <header className="newsreel-copy" aria-live="polite">
            <p className="eyebrow"><span className="red-line" />{clip.date}</p>
            <h3>{clip.title}</h3>
          </header>
          <NewsreelPlayer key={clip.id} clip={clip} />
        </div>
      </div>
    </div>
  </section>
}
