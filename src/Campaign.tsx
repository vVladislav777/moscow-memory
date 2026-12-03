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
  const [sceneId, setSceneId] = useState<ReturnType<typeof sceneForEvent>>('approach')
  const strip = useRef<HTMLDivElement>(null)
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
    const tab = tabs.current[next]
    const row = strip.current
    if (tab && row) {
      row.scrollTo({ left: Math.max(0, tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2), behavior: reduced ? 'instant' : 'smooth' })
      if (focus) tab.focus({ preventScroll: true })
    }
  }

  function showEvent(id: string) {
    const next = events.findIndex((item) => item.id === id)
    if (next !== -1) changeEvent(next)
  }

  return <>
    <Chronicle onScene={onChronicleScene} onEvent={showEvent} />
    <section className="section paper" id="timeline" tabIndex={-1}>
      <div className="wrap">
        <SectionHeading chapter="Ход битвы" title="Хронология">Семь дат от первого наступления на Москву до завершения битвы. Выбор даты открывает соответствующий этап на карте.</SectionHeading>
        <div className="timeline-strip" ref={strip} role="group" aria-label="Даты Московской битвы">
          {events.map((item, i) => <button key={item.id} ref={(node) => { tabs.current[i] = node }}
            className={'timepoint' + (i === index ? ' active' : '')}
            aria-pressed={i === index}
            aria-controls="timeline-event"
            onClick={() => changeEvent(i)}
            onKeyDown={(e) => {
              const moves: Record<string, number> = { ArrowLeft: Math.max(0, i - 1), ArrowRight: Math.min(events.length - 1, i + 1), Home: 0, End: events.length - 1 }
              if (!(e.key in moves)) return
              e.preventDefault()
              changeEvent(moves[e.key], true)
            }}
          ><span>{item.shortDate}</span><small>{item.year}</small><i /></button>)}
        </div>
        <div id="timeline-event" aria-live="polite">
          <motion.article key={event.id} className="timeline-story" initial={reduced ? false : { opacity: 0.6, y: 7 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.24 }}>
            <figure className="timeline-photo">
              <Photo item={event.photo} />
              <figcaption><Credit item={event.photo} /></figcaption>
            </figure>
            <div className="timeline-copy">
              <p className="overline">{event.date} {event.year}</p>
              <h3>{event.title}</h3>
              <p>{event.text}</p>
              <p className="timeline-detail">{event.detail}</p>
              <div className="story-links">
                <LinkOut source={event.source}>Исторический источник</LinkOut>
                <a className="source-link" href="#map" onClick={() => setSceneId(sceneForEvent(event.id))}>Показать на карте <Icon name="down" size={15} /></a>
              </div>
            </div>
          </motion.article>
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
