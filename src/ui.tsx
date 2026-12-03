import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { sources } from './data/sources'
import type { Source, SourceKey } from './data/sources'
import { media } from './data/media'
import type { MediaKey } from './data/media'

export const asset = (file: string) => import.meta.env.BASE_URL + file

const icons = {
  down: 'M12 4v15m-6-6 6 6 6-6',
  up: 'M12 20V5m-6 6 6-6 6 6',
  external: 'M6 18 18 6M8 6h10v10',
  chevron: 'm9 6 6 6-6 6',
  left: 'm15 6-6 6 6 6',
  close: 'm6 6 12 12M18 6 6 18',
  menu: 'M3 8h18M3 16h18',
  reset: 'M3 11a9 9 0 1 1 2.2 6.8M3 4v7h7',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  expand: 'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6',
  check: 'm5 12 4 4L19 6',
  pause: 'M9 5v14m6-14v14',
  play: 'm8 4 13 8-13 8Z',
  file: 'M6 3h8l4 4v14H6zm8 0v5h5M9 12h6m-6 4h6',
  pin: 'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Zm-5.1 0a1.9 1.9 0 1 0-3.8 0 1.9 1.9 0 0 0 3.8 0Z',
  compare: 'M12 3v18m-4-5-4-4 4-4m8 0 4 4-4 4',
  sound: 'M3 9h4l5-4v14l-5-4H3zm12.5-.5a5 5 0 0 1 0 7m2.8-9.5a8.6 8.6 0 0 1 0 12',
  muted: 'M3 9h4l5-4v14l-5-4H3zm13 1 5 5m0-5-5 5',
  settings: 'M3 6h18M3 12h18M3 18h18M8 3.5v5m8 1v5m-6 1v5',
}
export function Icon({ name, size = 18 }: { name: keyof typeof icons; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[name]} /></svg>
}

export function LinkOut({ source, children, className }: { source: SourceKey | Source; children?: ReactNode; className?: string }) {
  const item = typeof source === 'string' ? sources[source] : source
  return <a className={className ?? 'source-link'} href={item.url} target="_blank" rel="noreferrer">{children ?? item.title}<Icon name="external" size={14} /></a>
}

export function Photo({ item, className, priority = false }: { item: MediaKey; className?: string; priority?: boolean }) {
  const photo = media[item]
  return <img
    className={className}
    data-media={item}
    src={asset('media/' + item + '.webp')}
    srcSet={'small' in photo && priority ? asset('media/' + item + '-small.webp') + ' 850w, ' + asset('media/' + item + '.webp') + ' 1500w' : undefined}
    sizes={priority ? '100vw' : undefined}
    alt={photo.alt}
    fetchPriority={priority ? 'high' : undefined}
    loading={priority ? 'eager' : 'lazy'}
    decoding={priority ? 'sync' : 'async'}
  />
}

export function Credit({ item }: { item: MediaKey }) {
  const photo = media[item]
  return <LinkOut source={{ title: photo.credit, url: photo.url }} className="credit" />
}

export function SectionHeading({ chapter, title, children }: { chapter: string; title: string; children?: ReactNode }) {
  return <header className="section-heading">
    <p className="eyebrow"><span className="red-line" />{chapter}</p>
    <div className="heading-row"><h2>{title}</h2>{children && <p>{children}</p>}</div>
  </header>
}

export function Reveal({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion()
  return <motion.div
    initial={false}
    whileInView={reduced ? undefined : { opacity: [0.72, 1], y: [16, 0] }}
    viewport={{ once: true, amount: 0.13 }}
    transition={{ duration: 0.54 }}
  >{children}</motion.div>
}

export function Modal({ title, children, onClose, wide = false, actions }: { title: string; children: ReactNode; onClose: () => void; wide?: boolean; actions?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [expanded, setExpanded] = useState(false)
  useEffect(() => {
    const dialog = ref.current
    const focused = document.activeElement instanceof HTMLElement ? document.activeElement : null
    dialog?.showModal()
    return () => {
      dialog?.close()
      focused?.focus({ preventScroll: true })
    }
  }, [])

  return <dialog ref={ref} className={['modal', wide && 'modal-wide', expanded && 'modal-expanded'].filter(Boolean).join(' ')} aria-labelledby="modal-heading"
    onCancel={(event) => { event.preventDefault(); onClose() }}
    onClick={(event) => {
      if (event.target !== event.currentTarget) return
      const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect()
      if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) onClose()
    }}
  >
    <div className="modal-header">
      <h2 id="modal-heading">{title}</h2>
      <div className="modal-actions">
        {actions}
        {wide && <button className="icon-button" aria-label={expanded ? 'Свернуть просмотр' : 'На весь экран'} aria-pressed={expanded} onClick={() => setExpanded(!expanded)}><Icon name="expand" /></button>}
        <button className="icon-button" aria-label="Закрыть" onClick={onClose} autoFocus><Icon name="close" /></button>
      </div>
    </div>
    {children}
  </dialog>
}
