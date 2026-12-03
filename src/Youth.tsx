import { useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { media } from './data/media'
import { youthStories } from './data/youth'
import { Credit, Icon, LinkOut, Photo, Reveal } from './ui'

export function Youth() {
  const opening = useRef<HTMLElement>(null)
  const [picked, setPicked] = useState(0)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: opening, offset: ['start end', 'end start'] })
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.045])
  const story = youthStories[picked]

  return <section className="youth-chapter paper" id="youth" tabIndex={-1} aria-labelledby="youth-heading">
    <header className="youth-opening dark" ref={opening}>
      <motion.div className="youth-background" style={{ scale: reduced ? undefined : scale }}><Photo item="trenches" /></motion.div>
      <div className="scene-grain" />
      <div className="wrap youth-opening-inner">
        <Reveal>
          <h2 id="youth-heading">Тебе 17 лет.</h2>
          <p>На дворе 1941 год.<br />Привычный мир изменился.</p>
          <a className="button outline" href="#youth-stories">Открыть истории <Icon name="down" /></a>
        </Reveal>
        <Credit item="trenches" />
      </div>
    </header>
    <div className="wrap youth-reading" id="youth-stories">
      <h3 className="youth-reading-title">Им было столько же, сколько нам</h3>
      <div className="youth-navigation" role="group" aria-label="Темы главы «Тебе 17 лет»">
        {youthStories.map((item, index) => <button key={item.topic} aria-pressed={index === picked} aria-controls="youth-reading-panel" onClick={() => setPicked(index)}>{item.topic}<Icon name="chevron" size={16} /></button>)}
      </div>
      <article id="youth-reading-panel" aria-live="polite">
        <motion.div className="youth-record" key={story.topic} initial={reduced ? false : { opacity: .7, y: 7 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .32 }}>
          <figure className={story.portrait ? 'record-photo portrait' : 'record-photo'}>
            <Photo item={story.photo} />
            <figcaption><span>{story.portrait ? media[story.photo].alt : 'Снимок по теме · ' + media[story.photo].alt}</span><Credit item={story.photo} /></figcaption>
          </figure>
          <div className="record-copy">
            <p className="overline">{story.setting}</p>
            <h3>{story.title}</h3>
            <p className="record-name">{story.name}</p>
            <p className="record-text">{story.text}</p>
            <div className="record-sources"><LinkOut source={story.source} />{story.document && <LinkOut source={story.document} />}</div>
          </div>
        </motion.div>
      </article>
    </div>
  </section>
}
