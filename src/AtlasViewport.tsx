import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent, ReactNode } from 'react'
import { Icon } from './ui'
import { atlasGeography } from './atlasGeography'
import type { AtlasMode } from './atlasGeography'

export const atlasWidth = 860
export const atlasHeight = 570

type Point = { x: number; y: number }
type Camera = Point & { zoom: number }
type Frame = { width: number; height: number }
export type AtlasView = { scale: number; zoom: number; bounds: { left: number; top: number; right: number; bottom: number } }
const overview = { width: atlasWidth, height: atlasHeight }

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function frameFor(mode: AtlasMode, viewport: Frame): Frame {
  if (!viewport.width || !viewport.height) return overview
  const aspect = viewport.width / viewport.height
  const width = mode === 'city' ? clamp(560 * aspect, 450, 820) : clamp(744 * aspect, 610, 1100)
  return { width, height: width / aspect }
}

function constrain(camera: Camera, frame: Frame, mode: AtlasMode): Camera {
  const { extent } = atlasGeography[mode]
  const horizontal = Math.min(frame.width / (2 * camera.zoom), extent.width / 2)
  const vertical = Math.min(frame.height / (2 * camera.zoom), extent.height / 2)
  return { zoom: camera.zoom,
    x: clamp(camera.x, extent.x + horizontal, extent.x + extent.width - horizontal),
    y: clamp(camera.y, extent.y + vertical, extent.y + extent.height - vertical) }
}

function adjust(camera: Camera, oldPoint: Point, newPoint: Point, factor: number, frame: Frame, mode: AtlasMode) {
  const zoom = clamp(camera.zoom * factor, 1, atlasGeography[mode].maxZoom)
  return constrain({
    x: camera.x + oldPoint.x / camera.zoom - newPoint.x / zoom,
    y: camera.y + oldPoint.y / camera.zoom - newPoint.y / zoom,
    zoom,
  }, frame, mode)
}

function viewportPoint(rect: DOMRect, x: number, y: number, frame: Frame): Point {
  return { x: ((x - rect.left) / rect.width - .5) * frame.width, y: ((y - rect.top) / rect.height - .5) * frame.height }
}

function midpoint(a: Point, b: Point): Point {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
}

function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

export function AtlasViewport({ label, focus, mode, children }: {
  label: string; focus: { position: readonly [number, number]; zoom?: number } | null; mode: AtlasMode; children: (view: AtlasView) => ReactNode
}) {
  const config = atlasGeography[mode]
  const center = { ...config.center, zoom: 1 }
  const [position, setCamera] = useState(center)
  const [viewport, setViewport] = useState(overview)
  const [fullscreen, setFullscreen] = useState(false)
  const frame = frameFor(mode, viewport)
  const camera = constrain(position, frame, mode)
  const [dragging, setDragging] = useState(false)
  const svg = useRef<SVGSVGElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const points = useRef(new Map<number, Point>())
  const moved = useRef(false)
  const gestureRect = useRef<DOMRect | null>(null)

  useEffect(() => {
    const element = svg.current
    if (!element) return
    const resize = new ResizeObserver(([entry]) => setViewport({ width: entry.contentRect.width, height: entry.contentRect.height }))
    resize.observe(element)
    function syncFullscreen() {
      setFullscreen(document.fullscreenElement === stage.current?.closest('.atlas-layout'))
    }
    document.addEventListener('fullscreenchange', syncFullscreen)
    function wheel(event: WheelEvent) {
      if (!element || (!event.ctrlKey && !event.metaKey && document.activeElement !== element)) return
      event.preventDefault()
      const rect = element.getBoundingClientRect()
      const currentFrame = frameFor(mode, rect)
      const anchor = viewportPoint(rect, event.clientX, event.clientY, currentFrame)
      setCamera((previous) => adjust(constrain(previous, currentFrame, mode), anchor, anchor, Math.exp(clamp(-event.deltaY, -130, 130) * .0035), currentFrame, mode))
    }
    element.addEventListener('wheel', wheel, { passive: false })
    return () => {
      resize.disconnect()
      document.removeEventListener('fullscreenchange', syncFullscreen)
      element.removeEventListener('wheel', wheel)
    }
  }, [mode])

  useEffect(() => {
    if (!focus || !svg.current) return
    const currentFrame = frameFor(mode, svg.current.getBoundingClientRect())
    setCamera((previous) => constrain({
      x: focus.position[0],
      y: focus.position[1],
      zoom: focus.zoom ?? Math.max(previous.zoom, mode === 'city' ? 2 : 1.65),
    }, currentFrame, mode))
  }, [mode, focus])

  function press(event: PointerEvent<SVGSVGElement>) {
    if (event.button !== 0 || points.current.size >= 2) return
    const point = { x: event.clientX, y: event.clientY }
    if (points.current.size === 0) {
      moved.current = false
      gestureRect.current = event.currentTarget.getBoundingClientRect()
    } else {
      moved.current = true
      setDragging(true)
    }
    points.current.set(event.pointerId, point)
    if (points.current.size > 1 || !(event.target instanceof Element && event.target.closest('[data-map-hit]'))) {
      event.currentTarget.setPointerCapture(event.pointerId)
    }
  }

  function move(event: PointerEvent<SVGSVGElement>) {
    const previous = points.current.get(event.pointerId)
    if (!previous) return
    const point = { x: event.clientX, y: event.clientY }
    const other = [...points.current.entries()].find(([id]) => id !== event.pointerId)?.[1]
    if (!moved.current) {
      if (distance(previous, point) < 5) return
      moved.current = true
      setDragging(true)
    }
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.setPointerCapture(event.pointerId)
    const rect = gestureRect.current ?? event.currentTarget.getBoundingClientRect()
    const currentFrame = frameFor(mode, rect)
    const oldFocus = other ? midpoint(previous, other) : previous
    const newFocus = other ? midpoint(point, other) : point
    const from = viewportPoint(rect, oldFocus.x, oldFocus.y, currentFrame)
    const to = viewportPoint(rect, newFocus.x, newFocus.y, currentFrame)
    const factor = other ? distance(point, other) / Math.max(distance(previous, other), 1) : 1
    points.current.set(event.pointerId, point)
    setCamera((current) => adjust(constrain(current, currentFrame, mode), from, to, factor, currentFrame, mode))
  }

  function release(event: PointerEvent<SVGSVGElement>) {
    points.current.delete(event.pointerId)
    if (!points.current.size) {
      setDragging(false)
      gestureRect.current = null
    }
  }

  function zoomBy(factor: number) {
    setCamera((previous) => adjust(constrain(previous, frame, mode), { x: 0, y: 0 }, { x: 0, y: 0 }, factor, frame, mode))
  }

  function key(event: KeyboardEvent<SVGSVGElement>) {
    if (event.target !== event.currentTarget) return
    const offsets: Record<string, Point> = { ArrowLeft: { x: -65, y: 0 }, ArrowRight: { x: 65, y: 0 }, ArrowUp: { x: 0, y: -65 }, ArrowDown: { x: 0, y: 65 } }
    const offset = offsets[event.key]
    if (offset) setCamera((previous) => constrain({ ...previous, x: previous.x + offset.x / previous.zoom, y: previous.y + offset.y / previous.zoom }, frame, mode))
    else if (event.key === '+' || event.key === '=') zoomBy(1.35)
    else if (event.key === '-') zoomBy(1 / 1.35)
    else if (event.key === 'Home') setCamera(center)
    else return
    event.preventDefault()
  }

  function toggleFullscreen() {
    const operation = fullscreen ? document.exitFullscreen() : stage.current?.closest('.atlas-layout')?.requestFullscreen()
    void operation?.catch(() => undefined)
  }

  const width = frame.width / camera.zoom
  const height = frame.height / camera.zoom
  const bounds = { left: camera.x - width / 2, top: camera.y - height / 2, right: camera.x + width / 2, bottom: camera.y + height / 2 }
  const scale = width / (viewport.width || atlasWidth)
  const unitsPerKm = config.units / (111.32 * Math.cos(55.7 * Math.PI / 180))
  const scaleKm = [100, 50, 25, 10, 5, 2, 1, .5].find((km) => km * unitsPerKm / scale < 84) ?? .5
  return <div className="atlas-stage" ref={stage}>
    <svg ref={svg} className={'atlas-map atlas-map-' + mode + (dragging ? ' dragging' : '')}
      viewBox={[bounds.left, bounds.top, width, height].join(' ')}
      tabIndex={0} role="group" aria-label={label} aria-describedby="atlas-instructions"
      onPointerDown={press} onPointerMove={move} onPointerUp={release} onPointerCancel={release}
      onLostPointerCapture={(event) => {
        // Moving capture from a touched marker to the SVG bubbles a loss from the marker.
        if (event.target === event.currentTarget) release(event)
      }} onPointerLeave={(event) => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId) && event.pointerType !== 'touch') release(event)
      }}
      onClickCapture={(event) => {
        if (!moved.current || event.detail === 0) return
        moved.current = false
        event.stopPropagation()
      }}
      onKeyDown={key}
    >
      {children({ scale, zoom: camera.zoom, bounds })}
    </svg>
    <div className="atlas-zoom" role="group" aria-label="Масштаб карты">
      <button className="icon-button" aria-label="Приблизить карту" onClick={() => zoomBy(1.4)} disabled={camera.zoom >= config.maxZoom}><Icon name="plus" /></button>
      <button className="icon-button" aria-label="Отдалить карту" onClick={() => zoomBy(1 / 1.4)} disabled={camera.zoom <= 1}><Icon name="minus" /></button>
      <button className="icon-button" aria-label="Вернуть исходный вид карты" onClick={() => setCamera(center)}><Icon name="reset" /></button>
      {document.fullscreenEnabled && <button className="icon-button" aria-label={fullscreen ? 'Выйти из полноэкранного режима' : 'Карта на весь экран'}
        title={fullscreen ? 'Выйти из полноэкранного режима' : 'На весь экран'} onClick={toggleFullscreen}><Icon name={fullscreen ? 'close' : 'expand'} /></button>}
    </div>
    <div className="atlas-compass" aria-hidden="true"><Icon name="up" size={16} />С</div>
    <div className="atlas-scale" aria-label="Приблизительный масштаб по горизонтали">
      <span>{scaleKm.toLocaleString('ru')} км</span><i style={{ width: scaleKm * unitsPerKm / scale }} />
    </div>
  </div>
}
