import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent, ReactNode } from 'react'
import { Icon } from './ui'

export const atlasWidth = 860
export const atlasHeight = 570

type Point = { x: number; y: number }
type Camera = Point & { zoom: number }
const center = { x: atlasWidth / 2, y: atlasHeight / 2, zoom: 1 }

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function constrain(camera: Camera): Camera {
  return {
    zoom: camera.zoom,
    x: clamp(camera.x, atlasWidth / (2 * camera.zoom) - 125, atlasWidth - atlasWidth / (2 * camera.zoom) + 125),
    y: clamp(camera.y, atlasHeight / (2 * camera.zoom) - 105, atlasHeight - atlasHeight / (2 * camera.zoom) + 105),
  }
}

function adjust(camera: Camera, oldPoint: Point, newPoint: Point, factor: number) {
  const zoom = clamp(camera.zoom * factor, 1, 4)
  return constrain({
    x: camera.x + oldPoint.x / camera.zoom - newPoint.x / zoom,
    y: camera.y + oldPoint.y / camera.zoom - newPoint.y / zoom,
    zoom,
  })
}

function viewportPoint(rect: DOMRect, x: number, y: number): Point {
  return { x: ((x - rect.left) / rect.width - .5) * atlasWidth, y: ((y - rect.top) / rect.height - .5) * atlasHeight }
}

function midpoint(a: Point, b: Point): Point {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
}

function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

export function AtlasViewport({ label, focus, city, children }: {
  label: string; focus: { position: readonly [number, number] } | null; city: boolean; children: (markerScale: number) => ReactNode
}) {
  const [camera, setCamera] = useState(center)
  const [narrow, setNarrow] = useState(false)
  const [dragging, setDragging] = useState(false)
  const svg = useRef<SVGSVGElement>(null)
  const points = useRef(new Map<number, Point>())
  const moved = useRef(false)
  const start = useRef<Point | null>(null)

  useEffect(() => {
    const element = svg.current
    if (!element) return
    const resize = new ResizeObserver(([entry]) => setNarrow(entry.contentRect.width < 630))
    resize.observe(element)
    function wheel(event: WheelEvent) {
      if (!element || (!event.ctrlKey && !event.metaKey && document.activeElement !== element)) return
      event.preventDefault()
      const anchor = viewportPoint(element.getBoundingClientRect(), event.clientX, event.clientY)
      setCamera((previous) => adjust(previous, anchor, anchor, Math.exp(clamp(-event.deltaY, -130, 130) * .0035)))
    }
    element.addEventListener('wheel', wheel, { passive: false })
    return () => {
      resize.disconnect()
      element.removeEventListener('wheel', wheel)
    }
  }, [])

  useEffect(() => {
    if (focus) setCamera((previous) => constrain({ x: focus.position[0], y: focus.position[1], zoom: Math.max(previous.zoom, 1.65) }))
  }, [focus])

  function press(event: PointerEvent<SVGSVGElement>) {
    if (event.button !== 0 || points.current.size >= 2) return
    const point = { x: event.clientX, y: event.clientY }
    if (points.current.size === 0) {
      moved.current = false
      start.current = point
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
      if (!start.current || distance(start.current, point) < 5) return
      moved.current = true
      setDragging(true)
      if (!event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.setPointerCapture(event.pointerId)
    }
    const rect = event.currentTarget.getBoundingClientRect()
    const oldFocus = other ? midpoint(previous, other) : previous
    const newFocus = other ? midpoint(point, other) : point
    const from = viewportPoint(rect, oldFocus.x, oldFocus.y)
    const to = viewportPoint(rect, newFocus.x, newFocus.y)
    const factor = other ? distance(point, other) / Math.max(distance(previous, other), 1) : 1
    points.current.set(event.pointerId, point)
    setCamera((current) => adjust(current, from, to, factor))
  }

  function release(event: PointerEvent<SVGSVGElement>) {
    points.current.delete(event.pointerId)
    if (!points.current.size) {
      setDragging(false)
      start.current = null
    }
  }

  function zoomBy(factor: number) {
    setCamera((previous) => adjust(previous, { x: 0, y: 0 }, { x: 0, y: 0 }, factor))
  }

  function key(event: KeyboardEvent<SVGSVGElement>) {
    if (event.target !== event.currentTarget) return
    const offsets: Record<string, Point> = { ArrowLeft: { x: -65, y: 0 }, ArrowRight: { x: 65, y: 0 }, ArrowUp: { x: 0, y: -65 }, ArrowDown: { x: 0, y: 65 } }
    const offset = offsets[event.key]
    if (offset) setCamera((previous) => constrain({ ...previous, x: previous.x + offset.x / previous.zoom, y: previous.y + offset.y / previous.zoom }))
    else if (event.key === '+' || event.key === '=') zoomBy(1.35)
    else if (event.key === '-') zoomBy(1 / 1.35)
    else if (event.key === 'Home') setCamera(center)
    else return
    event.preventDefault()
  }

  const width = atlasWidth / camera.zoom
  const height = atlasHeight / camera.zoom
  return <div className="atlas-stage">
    <svg ref={svg} className={'atlas-map' + (dragging ? ' dragging' : '')}
      viewBox={[camera.x - width / 2, camera.y - height / 2, width, height].join(' ')}
      tabIndex={0} role="group" aria-label={label} aria-describedby="atlas-instructions"
      onPointerDown={press} onPointerMove={move} onPointerUp={release} onPointerCancel={release}
      onLostPointerCapture={release} onPointerLeave={(event) => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId) && event.pointerType !== 'touch') release(event)
      }}
      onClickCapture={(event) => {
        if (!moved.current || event.detail === 0) return
        moved.current = false
        event.stopPropagation()
      }}
      onKeyDown={key}
    >
      {children((narrow ? 1.46 : 1) / camera.zoom)}
    </svg>
    <div className="atlas-zoom" role="group" aria-label="Масштаб карты">
      <button className="icon-button" aria-label="Приблизить карту" onClick={() => zoomBy(1.35)} disabled={camera.zoom >= 4}><Icon name="plus" /></button>
      <button className="icon-button" aria-label="Отдалить карту" onClick={() => zoomBy(1 / 1.35)} disabled={camera.zoom <= 1}><Icon name="minus" /></button>
      <button className="icon-button" aria-label="Вернуть исходный вид карты" onClick={() => setCamera(center)}><Icon name="reset" /></button>
    </div>
    <div className="atlas-compass" aria-hidden="true"><Icon name="up" size={16} />С</div>
    <div className="atlas-scale" aria-label="Приблизительный масштаб по горизонтали">
      <span>{city ? '1 км' : '25 км'}</span><i style={{ width: (city ? 4.5 : 3.57) * camera.zoom + '%' }} />
    </div>
  </div>
}
