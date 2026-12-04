import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { Campaign } from './Campaign'
import { Archive, Compare, Faces, City } from './Exhibits'
import { Youth } from './Youth'
import { ChapterRail, SoundContext, SoundControl, useCurrentChapter, useMuseumSound } from './MuseumSound'
import { chapters, marchRecording, soundCredit } from './data/sound'
import { Newsreel } from './Newsreel'
import type { SoundScene } from './data/sound'
import { Quiz } from './Participation'
import { Credit, Icon, LinkOut, Photo, asset } from './ui'
import { media, moscowDefenceFilm, newsreelClips } from './data/media'
import type { Media } from './data/media'
import { sources } from './data/sources'

const navigation = [
  ['timeline', 'Хронология'], ['map', 'Карта'], ['youth', 'Тебе 17 лет'], ['newsreel', 'Кинохроника'], ['archive', 'Архив'],
]

function Hero({ audio }: { audio: ReturnType<typeof useMuseumSound> }) {
  const ref = useRef<HTMLElement>(null)
  const start = useRef<HTMLAnchorElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const photoY = useTransform(scrollYProgress, [0, 1], ['0%', '10%'])
  return <section className="hero" id="top" ref={ref} aria-labelledby="hero-title">
    <motion.div className="hero-image" style={{ y: reduced ? undefined : photoY }}>
      <Photo item="street" priority />
    </motion.div>
    <div className="hero-wash" />
    <div className="scene-grain" />
    <div className="wrap hero-inner">
      <motion.div className="hero-content" data-enter
        initial={reduced ? false : { opacity: 0, y: 13 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
      >
        <p className="eyebrow hero-label"><span className="red-line" />Цифровая выставка <span className="hero-slash">/</span> 1941–1942</p>
        <h1 id="hero-title">Москва<span className="hero-period">.</span>{' '}<span className="hero-title-line">Рубеж памяти</span></h1>
        <p className="hero-lede">Битва за Москву и жизнь военной столицы.<br />К 85-летию контрнаступления.</p>
        <div className="hero-actions">
          {audio.settings.choice === null ? <>
            <a className="button primary" href="#chronicle" onClick={audio.disable}>Начать путешествие <Icon name="down" /></a>
            <button type="button" className="hero-sound" onClick={() => {
              audio.enable()
              requestAnimationFrame(() => start.current?.focus({ preventScroll: true }))
            }}><Icon name="sound" /> Включить звук</button>
          </> : <a className="button primary" href="#chronicle" ref={start} onClick={
            audio.settings.choice === 'sound' && audio.status === 'off' ? audio.enable : undefined
          }>Начать путешествие <Icon name="down" /></a>}
        </div>
      </motion.div>
      <div className="hero-foot">
        <a className="hero-scroll" href="#chronicle" aria-label="Перейти к хронике"><Icon name="down" size={17} /> <span>К хронике</span></a>
        <div className="hero-catalog">
          <span className="hero-catalog-date"><span className="red-line" />Москва, 10 ноября 1941</span>
          <Credit item="street" />
        </div>
      </div>
    </div>
  </section>
}

export function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const reducedMotion = useReducedMotion()
  const menuButton = useRef<HTMLButtonElement>(null)
  const chapter = useCurrentChapter()
  const [chronicleScene, setChronicleScene] = useState<SoundScene>('defense')
  const [timelineScene, setTimelineScene] = useState<SoundScene>('defense')
  const [cityScene, setCityScene] = useState<SoundScene>('factory')
  const chapterScenes: Partial<Record<typeof chapter.id, SoundScene>> = { chronicle: chronicleScene, timeline: timelineScene, city: cityScene }
  const scene = chapterScenes[chapter.id] ?? chapter.scene
  const audio = useMuseumSound(scene)

  useEffect(() => {
    const target = document.getElementById(location.hash.slice(1))
    if (!target) return
    const frame = requestAnimationFrame(() => target.scrollIntoView({ behavior: 'instant' }))
    return () => cancelAnimationFrame(frame)
  }, [])

  return <SoundContext.Provider value={audio}>
    <a className="skip" href="#main">К содержанию</a>
    <header className="site-header" onKeyDown={(event) => {
      if (event.key === 'Escape' && menuOpen) { setMenuOpen(false); menuButton.current?.focus() }
    }}>
      <div className="wrap header-inner">
        <a className="brand" href="#top" onClick={() => setMenuOpen(false)}><img src={asset('mark.svg')} alt="" width="34" height="34" /><span>Москва<span className="brand-sub">Рубеж памяти</span></span></a>
        <nav className="desktop-nav" aria-label="Основные разделы">
          {navigation.map(([id, label]) => <a href={'#' + id} key={id} aria-current={chapter.id === id ? 'location' : undefined}>{label}</a>)}
        </nav>
        <div className="header-actions">
          <SoundControl audio={audio} />
          <button ref={menuButton} className="header-menu" aria-expanded={menuOpen} aria-controls="chapter-menu" aria-label="Разделы выставки" onClick={() => setMenuOpen(!menuOpen)}><span>{menuOpen ? 'Закрыть' : 'Разделы'}</span><Icon name={menuOpen ? 'close' : 'menu'} /></button>
        </div>
      </div>
      <nav className="chapter-menu" id="chapter-menu" aria-label="Все разделы" hidden={!menuOpen}>
        <div className="wrap">{chapters.map(({ id, name }) => <a href={'#' + id} key={id} onClick={() => {
          setMenuOpen(false)
          requestAnimationFrame(() => document.getElementById(id)?.focus({ preventScroll: true }))
        }}>{name}<Icon name="chevron" size={15} /></a>)}</div>
      </nav>
    </header>
    <ChapterRail current={chapter} />
    <main id="main">
      <Hero audio={audio} />
      <Campaign onChronicleScene={setChronicleScene} onTimelineScene={setTimelineScene} />
      <Youth />
      <City onScene={setCityScene} />
      <Faces />
      <Newsreel />
      <Archive />
      <Compare />
      <Quiz />
      <section className="memorial dark" id="memory" tabIndex={-1}>
        <Photo item="march" />
        <div className="memorial-shade" />
        <div className="scene-grain" />
        <motion.div className="wrap memorial-inner" initial={reducedMotion ? false : { opacity: .85 }} whileInView={{ opacity: 1 }} viewport={{ once: true, amount: .55 }} transition={{ duration: .65 }}>
          <span className="red-line" />
          <h2>Память начинается с знания</h2>
          <blockquote className="memorial-quote">«Как тебе известно сейчас действуем на западе — на подступах к Москве».</blockquote>
          <LinkOut className="credit memorial-reference" source={{ title: 'Г. К. Жуков. Письмо А. А. Жданову, 2 ноября 1941', url: media.letter.url }} />
          <a className="button outline" href="#sources">Источники выставки <Icon name="down" /></a>
          <Credit item="march" />
        </motion.div>
      </section>
    </main>
    <footer className="footer dark" id="sources" tabIndex={-1}>
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <p className="eyebrow"><span className="red-line" />О проекте</p>
            <h2>Москва. Рубеж памяти</h2>
            <p>Конкурсная работа «Страницы народного подвига. Битва за Москву». Колледж информатики и программирования Финансового университета.</p>
            <dl className="project-authors">
              <div><dt>Автор</dt><dd>Пришедько Владислав</dd></div>
              <div><dt>Руководитель</dt><dd>Манцев Герман Эдуардович</dd></div>
            </dl>
          </div>
          <div className="footer-links">
            <h3>Исторические источники</h3>
            {(['battle', 'maps', 'memoir', 'militia', 'city', 'people'] as const).map((id) => <LinkOut key={id} source={id} />)}
            <LinkOut source={{ title: 'Государственный музей обороны Москвы', url: 'https://gmom.ru/' }} />
            <LinkOut source={{ title: 'Музей Москвы · «Москва прифронтовая»', url: 'https://mosmuseum.ru/exhibitions/p/moskva-prifrontovaya/' }} />
            <LinkOut source={{ title: 'История России в фотографиях · «Война. Начало»', url: 'https://russiainphoto.ru/exhibitions/176/' }} />
          </div>
        </div>
        <details className="credits-list">
          <summary>Материалы выставки и права</summary>
          <ul>{Object.values(media).map((photo: Media) => <li key={photo.url}><LinkOut source={{ title: photo.credit, url: photo.url }} /> · {photo.licenseUrl ? <a href={photo.licenseUrl} target="_blank" rel="noreferrer">{photo.license}</a> : photo.license} · {photo.adaptation}</li>)}</ul>
          <p>Архивные описания сопровождаются ссылками на каталоги. Подписи к материалам и историческим сюжетам составлены для выставки.</p>
          <LinkOut source={sources.film} />
          <p>{soundCredit}</p>
          <p><LinkOut source={marchRecording.source} /> · Громкость снижена. <LinkOut source={{ title: 'История гимна · Президентская библиотека', url: 'https://www.prlib.ru/history/618910' }} /></p>
          <p><LinkOut source={newsreelClips[0].source} /> · Фрагмент парада, без звука.</p>
          <p><LinkOut source={moscowDefenceFilm} /> · Три фрагмента без звука, обложки из кадров фильма. <LinkOut source={{ title: 'Карточка фильма · Музей ЦСДФ', url: 'https://csdfmuseum.ru/films/9' }} /></p>
        </details>
        <div className="footer-bottom"><span>Цифровая выставка · 2026</span><a href="#top">Наверх <Icon name="up" size={16} /></a></div>
      </div>
    </footer>
  </SoundContext.Provider>
}
