import { useContext, useEffect, useState } from 'react'
import { setFilmPlayback } from './AudioManager'
import { SoundContext, SoundControl } from './MuseumSound'
import type { SoundScene } from './data/sound'
import { motion, useReducedMotion } from 'framer-motion'
import { categories, cityStories, comparisons, exhibits, people } from './data/exhibits'
import type { Category, Exhibit } from './data/exhibits'
import { media, paradeFilm } from './data/media'
import { Credit, Icon, LinkOut, Modal, Photo, SectionHeading, asset } from './ui'

export function City({ onScene }: { onScene: (scene: SoundScene) => void }) {
  const [index, setIndex] = useState(0)
  const reduced = useReducedMotion()
  const item = cityStories[index]
  return <section className="section city dark" id="city" tabIndex={-1}>
    <div className="wrap">
      <SectionHeading chapter="Жизнь в тылу" title="Город, который не остановился">Пока шли бои, Москва лечила раненых, кормила жителей и продолжала работать.</SectionHeading>
      <div className="city-layout">
        <div className="city-index" role="group" aria-label="Темы о жизни Москвы">
          {cityStories.map((story, i) => <button key={story.title} onClick={() => {
            setIndex(i)
            onScene(story.scene ?? 'silence')
          }} aria-pressed={i === index}><span>{story.title}</span><Icon name="chevron" size={16} /></button>)}
        </div>
        <div aria-live="polite" className="city-display">
          <motion.article key={item.title} initial={reduced ? false : { opacity: 0.6 }} animate={{ opacity: 1 }} transition={{ duration: 0.23 }}>
            <figure><Photo item={item.image} /><figcaption><Credit item={item.image} /></figcaption></figure>
            <h3>{item.title}</h3><p>{item.description}</p><LinkOut source={item.source}>Исторический источник</LinkOut>
          </motion.article>
        </div>
      </div>
    </div>
  </section>
}

export function Faces() {
  return <section className="section faces paper" id="faces" tabIndex={-1}>
    <div className="wrap">
      <SectionHeading chapter="Биографии" title="Лица истории">За сухими строками донесений — люди, которым пришлось принимать решения и действовать.</SectionHeading>
      <div className="face-grid">
        {people.map((person) => <article key={person.name} className="face">
          <figure><Photo item={person.image} /><figcaption><Credit item={person.image} /></figcaption></figure>
          <div><p className="overline">{person.years}</p><h3>{person.name}</h3><p className="role">{person.role}</p><p>{person.text}</p><LinkOut source={person.source}>Архивный документ</LinkOut></div>
        </article>)}
      </div>
    </div>
  </section>
}

type Filter = 'Все' | Category
const filters: Filter[] = ['Все', ...categories]

export function Archive() {
  const [filter, setFilter] = useState<Filter>('Все')
  const [open, setOpen] = useState<Exhibit | null>(null)
  const visible = exhibits.filter((item) => filter === 'Все' || item.category === filter)
  return <section className="section archive dark" id="archive" tabIndex={-1}>
    <div className="wrap">
      <SectionHeading chapter="Первичные источники" title="Цифровой архив">Открой экспонат, чтобы рассмотреть снимок или документ и узнать, где хранится оригинал.</SectionHeading>
      <div className="archive-filter">
        <div className="choices" role="group" aria-label="Категории архива">
          {filters.map((name) => <button key={name} aria-pressed={filter === name} onClick={() => setFilter(name)}>{name}</button>)}
        </div>
        <span aria-live="polite" className="archive-count">{visible.length} из {exhibits.length}</span>
      </div>
      <div className="archive-grid">
        {visible.map((item, index) => <button key={item.id} className={filter === 'Все' && index === 0 ? 'archive-card archive-feature' : 'archive-card'} onClick={() => setOpen(item)}>
          <div className={'archive-image' + (item.image && !item.sensitive ? '' : ' catalog-card') + (item.category === 'Письма' || item.category === 'Документы' ? ' archive-document' : '')}>
            {item.image && !item.sensitive ? <Photo item={item.image} /> : <><Icon name="file" size={38} /><span>{item.date}</span></>}
            <span className="archive-open"><Icon name={item.category === 'Кинохроника' ? 'play' : 'expand'} /></span>
          </div>
          <div className="archive-caption"><span className="archive-sequence" aria-hidden="true">{String(exhibits.indexOf(item) + 1).padStart(2, '0')}</span><span>{item.category} · {item.date}</span><h3>{item.title}</h3>{filter === 'Все' && index === 0 && <p>{item.description}</p>}</div>
        </button>)}
      </div>
    </div>
    {open && <ArchiveViewer item={open} onClose={() => setOpen(null)} />}
  </section>
}

export function ArchiveViewer({ item, onClose }: { item: Exhibit; onClose: () => void }) {
  const [zoom, setZoom] = useState(1)
  const [showImage, setShowImage] = useState(!item.sensitive)
  const [filmFailed, setFilmFailed] = useState(false)
  const isFilm = item.category === 'Кинохроника'
  const audio = useContext(SoundContext)
  useEffect(() => {
    if (isFilm) return () => setFilmPlayback(false)
  }, [isFilm])
  return <Modal title={item.title} onClose={onClose} wide actions={audio && <SoundControl audio={audio} />}>
    <div className="archive-viewer">
      <div className="archive-stage">
        {isFilm ? filmFailed
          ? <div className="archive-placeholder"><p>Проигрыватель не загрузился.</p><LinkOut source={paradeFilm.source}>Смотреть в Президентской библиотеке</LinkOut></div>
          : <video className="archive-video" src={paradeFilm.stream} controls preload="none" playsInline poster={asset('media/parade-square.webp')} aria-label="Немая кинохроника парада 7 ноября 1941" onPlay={() => setFilmPlayback(true)} onPause={() => setFilmPlayback(false)} onEnded={() => setFilmPlayback(false)}
            onError={() => { setFilmPlayback(false); setFilmFailed(true) }} />
        : item.image ? showImage ? <>
          <div className="zoom-tools" aria-label="Масштаб изображения">
            <button className="icon-button" disabled={zoom === 1} aria-label="Уменьшить" onClick={() => setZoom(Math.max(1, zoom - .5))}><Icon name="minus" /></button>
            <output aria-live="polite">{Math.round(zoom * 100)}%</output>
            <button className="icon-button" disabled={zoom === 3} aria-label="Увеличить" onClick={() => setZoom(Math.min(3, zoom + .5))}><Icon name="plus" /></button>
          </div>
          <div className="zoom-image" tabIndex={0} aria-label="Область просмотра изображения">
            <div style={{ width: (zoom * 100) + '%' }}><Photo item={item.image} /></div>
          </div>
        </> : <div className="archive-placeholder"><Icon name="file" size={36} /><p>В газетном выпуске есть посмертная фотография.</p><button className="button outline" onClick={() => setShowImage(true)}>Показать выпуск</button></div>
          : <div className="archive-placeholder"><Icon name="file" size={42} /><p>Оцифрованный оригинал доступен в каталоге архива.</p>{item.source && <LinkOut source={item.source}>Открыть архивную копию</LinkOut>}</div>}
      </div>
      <div className="viewer-copy">
        <p className="overline">{item.category}{item.date ? " / " + item.date : ""}</p>
        <p>{item.description}</p>
        {item.transcript && <details className="transcript"><summary>Читать расшифровку</summary><p>{item.transcript}</p></details>}
        {item.source && <LinkOut source={item.source} />}
        {item.image && <details className="exhibit-notes"><summary>Подпись и место хранения снимка</summary><p>{media[item.image].alt}</p><Credit item={item.image} /></details>}
        {isFilm && <LinkOut source="film">Кинохроника Московской битвы · Президентская библиотека</LinkOut>}
      </div>
    </div>
  </Modal>
}

export function Compare() {
  const [index, setIndex] = useState(0)
  const [position, setPosition] = useState(52)
  const [view, setView] = useState<'pair' | 'slider'>('pair')
  const item = comparisons[index]
  return <section className="section compare paper" id="compare" tabIndex={-1}>
    <div className="wrap">
      <SectionHeading chapter="Один город. Разные годы" title="Москва тогда и сейчас">Снимки Москвы 1941 года и наших дней. Сравни фотографии рядом или наложи одну на другую.</SectionHeading>
      <div className="choices compare-tabs" role="group" aria-label="Место для сравнения">
        {comparisons.map((pair, i) => <button key={pair.title} aria-pressed={index === i} onClick={() => { setIndex(i); setPosition(52) }}>{pair.title}</button>)}
      </div>
      <div className="choices compare-view" role="group" aria-label="Вид сравнения">
        <button aria-pressed={view === 'pair'} onClick={() => setView('pair')}>Два снимка рядом</button>
        <button aria-pressed={view === 'slider'} onClick={() => setView('slider')}>Ползунок</button>
      </div>
      <figure className={item.portrait ? 'comparison is-portrait' : 'comparison'}>
        {view === 'pair' ? <div className="compare-pair">
          {([item.then, item.now] as const).map((photo, i) => <div key={photo} className="compare-plate">
            <Photo item={photo} />
            <span className="compare-year old">{item.years[i]}</span>
          </div>)}
        </div> : <div className="compare-frame">
          <Photo item={item.now} />
          <div className="compare-historical" style={{ clipPath: 'inset(0 ' + (100 - position) + '% 0 0)' }}><Photo item={item.then} /></div>
          <span className="compare-year old">{item.years[0]}</span><span className="compare-year new">{item.years[1]}</span>
          <div className="compare-divider" aria-hidden="true" style={{ left: position + '%' }}><span><Icon name="compare" size={24} /></span></div>
          <input type="range" min={0} max={100} value={position} aria-label="Доля архивного снимка" aria-valuetext={position + '% архивного снимка'} onChange={(event) => setPosition(Number(event.target.value))} />
        </div>}
        <figcaption className="compare-caption"><div><p>{item.description}</p>{item.source && <LinkOut source={item.source} />}</div><div><Credit item={item.then} /><Credit item={item.now} /></div></figcaption>
      </figure>
    </div>
  </section>
}
