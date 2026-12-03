import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { events } from './data/campaign'
import type { SoundScene } from './data/sound'
import { Credit, Icon, LinkOut, Photo } from './ui'

const sequence = [
  { id: 'typhoon', season: 'autumn' },
  { id: 'november', season: 'winter' },
  { id: 'counter', season: 'winter' },
] as const

const stops = sequence.map(({ id, season }) => ({ event: events.find((event) => event.id === id)!, season }))

function Snow() {
  return <div className="snowfall" aria-hidden="true"><i /><i /></div>
}

export function Chronicle({ onScene, onEvent }: { onScene: (scene: SoundScene) => void; onEvent: (id: string) => void }) {
  const ref = useRef<HTMLElement>(null)
  const blocks = useRef<(HTMLElement | null)[]>([])
  const [active, setActive] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.14])
  const reduced = useReducedMotion()
  const shot = stops[active]

  useEffect(() => {
    function highlight() {
      const centre = Math.round(window.innerHeight * .56)
      const index = blocks.current.findIndex((element) => {
        if (!element) return false
        const rect = element.getBoundingClientRect()
        return rect.top <= centre && rect.bottom >= centre
      })
      if (index >= 0) setActive(index)
    }
    let observer: IntersectionObserver
    function observe() {
      observer?.disconnect()
      const upper = Math.round(window.innerHeight * .56)
      const lower = window.innerHeight - upper - 1
      observer = new IntersectionObserver(highlight, { rootMargin: '-' + upper + 'px 0px -' + lower + 'px 0px' })
      blocks.current.forEach((element) => { if (element) observer.observe(element) })
      highlight()
    }
    observe()
    window.addEventListener('resize', observe)
    return () => { observer.disconnect(); window.removeEventListener('resize', observe) }
  }, [])

  useEffect(() => { onScene(shot.event.phase === 'counter' ? 'counter' : 'defense') }, [shot, onScene])

  return <section className="chronicle dark" ref={ref} id="chronicle" tabIndex={-1} aria-label="От обороны к наступлению">
    <div className={'chronicle-picture ' + shot.season} aria-hidden="true">
      <AnimatePresence initial={false}>
        <motion.div key={shot.event.id} className="chronicle-frame" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .65 }} style={{ scale: reduced ? undefined : scale }}>
          <Photo item={shot.event.photo} />
        </motion.div>
      </AnimatePresence>
      <div className="chronicle-tone" /><div className="scene-grain" />
      {shot.season === 'winter' && <Snow />}
    </div>
    <div className="chronicle-events">
      {stops.map(({ event, season }, index) => <article className={'chronicle-stop ' + season} key={event.id} ref={(node) => { blocks.current[index] = node }}>
        <div className="chronicle-static"><Photo item={event.photo} />{season === 'winter' && <Snow />}</div>
        <div className="wrap chronicle-inner">
          <div className="chronicle-copy">
            <motion.p className="chronicle-date" initial={reduced ? false : { opacity: .4, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .55 }} transition={{ duration: .52 }}><time>{event.date}<small>{event.year}</small></time></motion.p>
            <h2>{event.title}</h2>
            <p>{event.text}</p>
            <div className="chronicle-sources">
              <LinkOut source={event.source}>Исторический источник</LinkOut>
              <a className="source-link" href="#map" onClick={() => onEvent(event.id)}>На карте <Icon name="down" size={15} /></a>
            </div>
          </div>
          <Credit item={event.photo} />
        </div>
      </article>)}
    </div>
  </section>
}
