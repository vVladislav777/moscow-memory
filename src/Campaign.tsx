import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { events } from './data/campaign'
import { frontScenes, sceneForEvent } from './data/atlas'
import { Credit, Icon, LinkOut, Photo, Reveal, SectionHeading } from './ui'
import { Chronicle } from './Chronicle'
import type { SoundScene } from './data/sound'

const MoscowAtlas = lazy(() => import('./MoscowAtlas'))

function RestoreAtlasAnchor({ initialHash }: { initialHash: string }) {
  useEffect(() => {
    const target = document.getElementById(initialHash.slice(1))
    const map = document.getElementById('map')
    if (!target || !map || !(map.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING)) return
    const frame = requestAnimationFrame(() => {
      if (location.hash === initialHash) target.scrollIntoView({ behavior: 'instant' })
    })
    return () => cancelAnimationFrame(frame)
  }, [initialHash])
  return null
}

export function Campaign({ onChronicleScene, onTimelineScene }: {
  onChronicleScene: (scene: SoundScene) => void
  onTimelineScene: (scene: SoundScene) => void
}) {
  const [index, setIndex] = useState(0)
  const [sceneId, setSceneId] = useState(() => sceneForEvent(events[0].id))
  const mapSection = useRef<HTMLElement>(null)
  const initialHash = useRef(location.hash)
  const [loadAtlas, setLoadAtlas] = useState(false)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const reduced = useReducedMotion()
  const event = events[index]

  useEffect(() => {
    const section = mapSection.current
    if (!section) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setLoadAtlas(true)
      observer.disconnect()
    }, { rootMargin: '680px 0px' })
    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  function changeEvent(next: number, focus = false) {
    setIndex(next)
    setSceneId(sceneForEvent(events[next].id))
    onTimelineScene(events[next].phase === 'counter' ? 'counter' : 'defense')
    if (focus) tabs.current[next]?.focus()
  }

  function showEvent(id: string) {
    const next = events.findIndex((item) => item.id === id)
    if (next !== -1) changeEvent(next)
  }

  return <>
    <Chronicle onScene={onChronicleScene} onEvent={showEvent} />
    <section className="section paper" id="timeline" tabIndex={-1}>
      <div className="wrap">
        <SectionHeading chapter="Ход битвы" title="Хронология">От первых боёв на подступах к столице до весны 1942 года. Выбери событие, чтобы открыть фотографии и документы.</SectionHeading>
        <div className="timeline-layout">
          <ol className="timeline-index" aria-label="Даты Московской битвы">
          {events.map((item, i) => <li key={item.id}><button ref={(node) => { tabs.current[i] = node }}
            className={'timepoint' + (i === index ? ' active' : '')}
            aria-pressed={i === index}
            aria-controls="timeline-event"
            onClick={() => {
              changeEvent(i)
              if (window.matchMedia('(max-width: 760px)').matches) {
                document.getElementById('timeline-event')?.scrollIntoView({ block: 'start', behavior: reduced ? 'instant' : 'smooth' })
              }
            }}
            onKeyDown={(e) => {
              const moves: Record<string, number> = { ArrowUp: Math.max(0, i - 1), ArrowDown: Math.min(events.length - 1, i + 1), Home: 0, End: events.length - 1 }
              if (!(e.key in moves)) return
              e.preventDefault()
              changeEvent(moves[e.key], true)
            }}
          ><span className="timeline-index-date">{item.shortDate}<small>{item.year}</small></span><span>{item.title}</span><Icon name="chevron" size={16} /></button></li>)}
          </ol>
          <div className="timeline-display" id="timeline-event" aria-live="polite">
          <motion.article key={event.id} className="timeline-story" initial={reduced ? false : { opacity: 0.6, y: 7 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.24 }}>
            <header className="timeline-story-heading">
              <p className="overline">{event.date} {event.year}</p>
              <h3>{event.title}</h3>
            </header>
            <figure className="timeline-photo">
              <Photo item={event.photo} />
              <figcaption><Credit item={event.photo} /></figcaption>
            </figure>
            <div className="timeline-copy">
              <p>{event.text}</p>
              <p className="timeline-detail">{event.detail}</p>
              <div className="story-links">
                <LinkOut source={event.source}>Исторический источник</LinkOut>
                {event.id === 'parade' && <a className="source-link" href="#newsreel">Смотреть кинохронику <Icon name="play" size={15} /></a>}
                <a className="source-link" href="#map" onClick={() => setSceneId(sceneForEvent(event.id))}>Показать на карте <Icon name="down" size={15} /></a>
              </div>
            </div>
          </motion.article>
          <div className="timeline-pagination" aria-label="Листать события">
            <button type="button" className="text-button" disabled={index === 0} onClick={() => changeEvent(index - 1)}><Icon name="left" size={16} />Предыдущее</button>
            <button type="button" className="text-button" disabled={index === events.length - 1} onClick={() => changeEvent(index + 1)}>Следующее<Icon name="chevron" size={16} /></button>
          </div>
          </div>
        </div>
      </div>
    </section>
    <section className="section map-section dark" id="map" tabIndex={-1} ref={mapSection}>
      <div className="wrap">
        <SectionHeading chapter="География битвы" title="Карта обороны">Проследи, как менялся фронт. Затем приблизь Москву и открой истории заводов, укрытий и улиц военного города.</SectionHeading>
        <Reveal>{loadAtlas ? <Suspense fallback={<p className="atlas-loading" role="status">Загружается карта…</p>}>
          <MoscowAtlas sceneId={sceneId} onScene={(id) => {
            const scene = frontScenes.find((item) => item.id === id)
            if (scene) showEvent(scene.eventId)
          }} onEvent={showEvent} />
          <RestoreAtlasAnchor initialHash={initialHash.current} />
        </Suspense> : <div className="atlas-loading" aria-hidden="true" />}</Reveal>
      </div>
    </section>
  </>
}
