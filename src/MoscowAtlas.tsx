import './atlas.css'
import { useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { AtlasViewport } from './AtlasViewport'
import type { AtlasView } from './AtlasViewport'
import { atlasGeography, capital, regional } from './atlasGeography'
import type { AtlasMode } from './atlasGeography'
import { ArchiveViewer } from './Exhibits'
import { asset, Credit, Icon, LinkOut, Photo } from './ui'
import { frontScenes, regionalRailways, regionalReference } from './data/atlas'
import type { Coordinates } from './data/atlas'
import { capitalReferences, cityCategories, cityMetro, citySites, metroHistory, moscowPlan } from './data/cityAtlas'
import type { CityCategory } from './data/cityAtlas'
import { places } from './data/campaign'
import type { PlaceId } from './data/campaign'
import type { Exhibit } from './data/exhibits'
import { media } from './data/media'
import type { MediaKey } from './data/media'

type SceneId = typeof frontScenes[number]['id']
type Mode = AtlasMode
type Filter = CityCategory | 'all'
type Detail = { kind: 'front' } | { kind: 'city' | 'place' | 'direction' | 'metro'; id: string }
type Trigger = HTMLElement | SVGElement

function trace(points: readonly number[][] | Coordinates[], project: (p: Coordinates) => Coordinates) {
  return points.map(([lon, lat], index) => {
    const [x, y] = project([lon, lat])
    return (index ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)
  }).join(' ')
}
const railways = regionalRailways.map((line) => trace(line, regional))
const campaignLines = Object.fromEntries(frontScenes.map((scene) => [scene.id, {
  front: trace(scene.line, regional),
  directions: Object.fromEntries(scene.directions.map((direction) => [direction.id, trace(direction.points, regional)])),
}]))
const regions = {
  typhoon: 'battle',
  approach: 'march',
  counter: 'battle',
} as const
const cityFilters = [['all', 'Все места'], ...Object.entries(cityCategories)] as [Filter, string][]
const shortPhaseNames = { typhoon: 'Тайфун', approach: 'Подступы', counter: 'Контрудар' }

function activate(event: KeyboardEvent<SVGGElement>, action: (target: SVGElement) => void) {
  if (event.key !== 'Enter' && event.key !== ' ') return
  event.preventDefault()
  action(event.currentTarget)
}

type PinLabel = { x: number; y: number; anchor: 'start' | 'middle' | 'end' }
type LabelEntry = { id: string; caption: string; position: Coordinates; left?: boolean; water?: boolean }
type Rectangle = AtlasView['bounds']

function intersects(a: Rectangle, b: Rectangle) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
}

function within([x, y]: Coordinates, bounds: Rectangle) {
  return x > bounds.left && x < bounds.right && y > bounds.top && y < bounds.bottom
}

function mapLabels(entries: LabelEntry[], secondary: LabelEntry[], view: AtlasView) {
  const { bounds, scale } = view
  const occupied = entries.map(({ position: [x, y] }) => ({
    left: x - 11 * scale, right: x + 11 * scale, top: y - 11 * scale, bottom: y + 11 * scale,
  }))
  occupied.push(
    { left: bounds.right - 64 * scale, right: bounds.right, top: bounds.top, bottom: bounds.top + 64 * scale },
    { left: bounds.right - 60 * scale, right: bounds.right, top: bounds.bottom - 208 * scale, bottom: bounds.bottom },
    { left: bounds.left, right: bounds.left + 97 * scale, top: bounds.bottom - 31 * scale, bottom: bounds.bottom },
  )
  const output = new Map<string, PinLabel>()
  for (const { id, caption, position: [x, y], left } of entries.concat(secondary)) {
    const width = (caption.length * (id === 'moscow' ? 11 : 7.8) + 10) * scale
    const right: PinLabel = { x: 16, y: 5, anchor: 'start' }
    const west: PinLabel = { x: -16, y: 5, anchor: 'end' }
    const alternatives: PinLabel[] = left ? [west, right] : [right, west]
    alternatives.push({ x: 0, y: -16, anchor: 'middle' }, { x: 0, y: 27, anchor: 'middle' })
    if (id === 'red-square' || id === 'moscow') alternatives.push({ ...right, y: 17 }, { ...west, y: -9 })
    if (id === 'moscow') alternatives.push({ x: 24, y: 28, anchor: 'middle' }, { x: -26, y: 29, anchor: 'middle' })
    if (id === 'red-square') alternatives.push({ x: 36, y: 25, anchor: 'middle' })
    for (const option of alternatives) {
      const start = x + option.x * scale - (option.anchor === 'end' ? width : option.anchor === 'middle' ? width / 2 : 0)
      const bottom = y + (option.y + 4) * scale
      const box = { left: start, top: bottom - 19 * scale, right: start + width, bottom }
      if (!within([box.left - 4 * scale, box.top], bounds) || !within([box.right + 4 * scale, box.bottom], bounds) || occupied.some((rect) => intersects(rect, box))) continue
      output.set(id, option)
      occupied.push(box)
      break
    }
  }
  return output
}

function PointMark({ position, label, name, scale, kind, active, placement, onSelect }: {
  position: Coordinates; label?: string; name: string; scale: number; kind: string; active: boolean;
  placement?: PinLabel; onSelect: (target: SVGElement) => void
}) {
  const shape = kind === 'factory' ? <rect x={-5.5} y={-5.5} width="11" height="11" />
    : kind === 'defense' ? <path d="M0 -7L7 0 0 7 -7 0Z" />
    : kind === 'hospital' ? <path d="M-2.4 -6.5h4.8v4.1h4.1v4.8H2.4v4.1h-4.8V2.4h-4.1v-4.8h4.1Z" />
    : kind === 'landmark' ? <path d="M0 -7 6.5 -2 4.2 6 -4.2 6 -6.5 -2Z" />
    : <circle r={kind === 'capital' ? 7 : 5.5} />
  return <g transform={'translate(' + position.join(' ') + ')'}>
    <g className={'atlas-pin ' + kind + (active ? ' is-selected' : '')} transform={'scale(' + scale + ')'} data-map-hit=""
      role="button" aria-label={name} aria-pressed={active} tabIndex={0} onClick={(event) => onSelect(event.currentTarget)}
      onKeyDown={(event) => activate(event, onSelect)}>
      <circle r="15" className="atlas-point-hit" />
      <circle r="10.5" className="atlas-pin-ring" />
      <g className="atlas-pin-symbol">{shape}</g>
      {label && placement && <text x={placement.x} y={placement.y} textAnchor={placement.anchor}>{label}</text>}
    </g>
  </g>
}

const metroStops = cityMetro.flatMap(({ color, stations }) => stations.map(([name, location]) => ({
  id: 'metro-' + name, caption: name, position: capital(location), color,
})))
const cityGuides = capitalReferences.map(({ name, position, water }) => ({ id: 'guide-' + name, caption: name, position: capital(position), water }))
const regionalGuides = regionalReference.map(({ name, position, minZoom, water }) => ({ id: 'guide-' + name, caption: name, position: regional(position), minZoom, water }))
const campaignPins = places.map((place) => ({ id: place.id, caption: place.name, left: place.labelLeft, position: regional([place.lon, place.lat]) }))
const closeApproachPins = new Set(['istra', 'kryukovo', 'serpukhov'])

function GeographicBase({ mode, zoom }: { mode: Mode; zoom: number }) {
  const { extent } = atlasGeography[mode]
  return <g className="atlas-geography" aria-hidden="true">
    <image href={asset('media/atlas-' + mode + '-overview.webp')} {...extent} preserveAspectRatio="none" />
    {zoom >= 1.6 && <image href={asset('media/atlas-' + mode + '-detail.webp')} {...extent} preserveAspectRatio="none" />}
  </g>
}

function MapReferences({ view, guides, labels }: { view: AtlasView; guides: LabelEntry[]; labels: Map<string, PinLabel> }) {
  return <g aria-hidden="true" className="atlas-references">{guides.map(({ id, caption, position, water }) => {
    const label = labels.get(id)
    return label && <g className={water ? 'atlas-reference is-water' : 'atlas-reference'} key={id} transform={'translate(' + position.join(' ') + ') scale(' + view.scale + ')'}>
      {!water && <circle r="2" />}<text x={label.x} y={label.y} textAnchor={label.anchor}>{caption}</text>
    </g>
  })}</g>
}

function CityMapLayer({ view, sites, selected, station, metro, onSelect }: {
  view: AtlasView; sites: typeof citySites; selected?: string; station?: string; metro: boolean;
  onSelect: (detail: Detail, trigger: SVGElement) => void;
}) {
  const { bounds, scale, zoom } = view
  const priority = (id: string) => id === selected ? 2 : id === 'red-square' ? 1 : 0
  const entries = sites.map((site) => ({ id: site.id, position: capital(site.position), caption: site.mapName, left: site.left, site }))
    .filter(({ position }) => within(position, bounds))
    .sort((a, b) => priority(b.id) - priority(a.id))
  const stops = metro ? metroStops.filter(({ position }) => within(position, bounds)) : []
  const guides = cityGuides.filter(({ position }) => within(position, bounds))
  const labels = mapLabels(entries, metro ? (zoom >= 1.45 ? stops : []) : guides, view)
  return <>
    {metro && <g className="atlas-metro-lines" aria-hidden="true">
      {cityMetro.map(({ color, stations }) => <path key={color} d={trace(stations.map(([, position]) => position), capital)} stroke={color} />)}
    </g>}
    {!metro && <MapReferences view={view} guides={guides} labels={labels} />}
    {stops.map(({ id, caption, position, color }) => {
      const label = labels.get(id)
      return <g key={id} className="atlas-metro-stop" transform={'translate(' + position.join(' ') + ') scale(' + scale + ')'}
        role="button" aria-label={'Станция метро «' + caption + '»'} aria-pressed={station === caption} tabIndex={0} data-map-hit=""
        onClick={(event) => onSelect({ kind: 'metro', id: caption }, event.currentTarget)}
        onKeyDown={(event) => activate(event, (target) => onSelect({ kind: 'metro', id: caption }, target))}>
        <circle className="atlas-point-hit" r="13" />
        <circle className="atlas-stop-dot" r="4.3" stroke={color} />
        {label && <text x={label.x} y={label.y} textAnchor={label.anchor}>{caption}</text>}
      </g>
    })}
    {[...entries].reverse().map(({ site, id, caption, position }) => <PointMark key={id} name={site.name}
      label={labels.has(id) ? caption : undefined} placement={labels.get(id)} position={position} scale={scale}
      kind={site.category} active={id === selected} onSelect={(target) => onSelect({ kind: 'city', id }, target)} />)}
  </>
}

function RegionMapPlaces({ view, selected, onSelect }: {
  view: AtlasView; selected?: string; onSelect: (detail: Detail, trigger: SVGElement) => void;
}) {
  const priority = (id: string) => id === selected ? 2 : id === 'moscow' ? 1 : 0
  const crowded = view.scale > 1.32 && view.zoom < 1.5
  const pins = campaignPins.filter(({ id, position }) => within(position, view.bounds) && (!crowded || id === selected || !closeApproachPins.has(id)))
    .sort((a, b) => priority(b.id) - priority(a.id))
  const guides = regionalGuides.filter(({ position, minZoom }) => view.zoom >= minZoom && within(position, view.bounds))
  const labels = mapLabels(pins, guides, view)
  return <>
    <MapReferences view={view} guides={guides} labels={labels} />
    {[...pins].reverse().map(({ id, caption, position }) => <PointMark key={id} name={caption} label={caption}
      position={position} scale={view.scale} placement={labels.get(id)} kind={id === 'moscow' ? 'capital' : 'town'}
      active={id === selected} onSelect={(target) => onSelect({ kind: 'place', id }, target)} />)}
  </>
}

function normalizePlace(value: string) {
  return value.toLocaleLowerCase('ru').replaceAll('ё', 'е').trim()
}

export default function MoscowAtlas({ sceneId, onScene, onEvent }: { sceneId: SceneId; onScene: (id: SceneId) => void; onEvent: (id: string) => void }) {
  const [mode, setMode] = useState<Mode>(() => new URLSearchParams(location.search).get('map') === 'moscow' ? 'city' : 'region')
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const [metro, setMetro] = useState(false)
  const [detail, setDetail] = useState<Detail | null>(null)
  const [photo, setPhoto] = useState<Exhibit | null>(null)
  const [layers, setLayers] = useState({ front: true, directions: true, rail: true })
  const [mapFocus, setMapFocus] = useState<{ position: Coordinates; zoom?: number } | null>(null)
  const trigger = useRef<Trigger | null>(null)
  const panel = useRef<HTMLElement>(null)
  const scene = frontScenes.find((item) => item.id === sceneId) ?? frontScenes[0]
  const city = mode === 'city' && detail?.kind === 'city' ? citySites.find((item) => item.id === detail.id) : undefined
  const place = mode === 'region' && detail?.kind === 'place' ? places.find((item) => item.id === detail.id) : undefined
  const direction = detail?.kind === 'direction' && layers.directions ? scene.directions.find((item) => item.id === detail.id) : undefined
  const frontSelected = detail?.kind === 'front' && layers.front
  const station = mode === 'city' && metro && detail?.kind === 'metro' ? detail.id : undefined
  const detailTitle = city?.name ?? place?.name ?? direction?.title ?? station ?? (frontSelected ? 'Линия фронта' : '')
  const queryParts = normalizePlace(query).split(/\s+/)
  const visibleCities = citySites.filter((item) => (filter === 'all' || item.category === filter) &&
    queryParts.every((part) => normalizePlace(item.name + ' ' + item.mapName + ' ' + item.location).includes(part)))

  function switchMode(next: Mode, focus = false) {
    if (mode === next) return
    setDetail(null)
    setMapFocus(null)
    setFilter('all')
    setQuery('')
    setMode(next)
    if (focus) requestAnimationFrame(() => document.getElementById('atlas-mode-' + next)?.focus())
  }

  function show(next: Detail, source: Trigger) {
    trigger.current = source
    setDetail(next)
    if (source.closest('.atlas-index, .atlas-city-index')) requestAnimationFrame(scrollToDetail)
  }

  function scrollToDetail() {
    panel.current?.scrollIntoView({ block: 'nearest' })
  }

  function closeDetail() {
    setDetail(null)
    trigger.current?.focus({ preventScroll: true })
  }

  function openPhoto(key: MediaKey, category: Exhibit['category'] = 'Фотографии') {
    const item = media[key]
    setPhoto({ id: key, title: item.alt, image: key, date: '', category, description: item.credit })
  }

  function photoStack(keys: MediaKey[]) {
    return <div className="atlas-photos">{keys.map((key) => <figure key={key}>
      <button className="atlas-photo" onClick={() => openPhoto(key)} aria-label={'Увеличить фото: ' + media[key].alt}><Photo item={key} /><span><Icon name="expand" size={18} /></span></button>
      <figcaption>{media[key].alt}<br /><Credit item={key} /></figcaption>
    </figure>)}</div>
  }

  return <div className={'atlas atlas-' + mode}>
    <div className="atlas-modes" role="group" aria-label="Вид исторической карты">
      <button id="atlas-mode-region" aria-pressed={mode === 'region'} onClick={() => switchMode('region')}>Подступы к Москве</button>
      <button id="atlas-mode-city" aria-pressed={mode === 'city'} onClick={() => switchMode('city')}>Москва крупным планом</button>
    </div>
    <div className="atlas-toolbar">
      <div className="choices" role="group" aria-label={mode === 'region' ? 'Периоды битвы на карте' : 'Категории мест в Москве'}>
        {mode === 'region' ? frontScenes.map((item) => <button key={item.id} aria-pressed={scene.id === item.id} aria-label={item.label + ' ' + item.date}
          onClick={() => { onScene(item.id); setDetail(null) }}>
          <span className="atlas-phase-full">{item.label}</span><span className="atlas-phase-short">{shortPhaseNames[item.id]}</span><small>{item.date}</small>
        </button>) : cityFilters.map(([id, name]) => <button key={id} aria-pressed={filter === id} onClick={() => { setFilter(id); setDetail(null) }}>{name}</button>)}
      </div>
    </div>

    {mode === 'city' && <div className="atlas-city-tools">
      <div className="atlas-mobile-filter">
        <label htmlFor="atlas-city-category">Категория</label>
        <select id="atlas-city-category" value={filter} onChange={(event) => { setFilter(event.target.value as Filter); setDetail(null) }}>
          {cityFilters.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
      </div>
      <label className="atlas-search">
        <span>Найти место</span>
        <input type="search" value={query} onChange={(event) => { setQuery(event.target.value); setDetail(null) }}
          placeholder="Название, адрес" aria-controls="atlas-city-index" />
      </label>
      <div className="atlas-city-layers" role="group" aria-label="Слои плана Москвы">
        <label><input type="checkbox" checked={metro} onChange={(event) => {
          setMetro(event.target.checked)
          if (detail?.kind === 'metro') setDetail(null)
        }} />Метро 1941</label>
        <button className="text-button" type="button" aria-label="Приблизить центр" onClick={() => {
          setMapFocus({ position: capital([37.624,55.757]), zoom: 2.45 })
        }}><Icon name="plus" size={15} />Центр</button>
        <LinkOut source={moscowPlan.source}>План 1941</LinkOut>
      </div>
    </div>}

    <div className="atlas-layout">
      <div className="atlas-canvas">
        <AtlasViewport key={mode} mode={mode} focus={mapFocus} label={mode === 'city' ? 'Карта Москвы. Предприятия, укрытия и защитные сооружения' : 'Карта боёв на подступах к Москве'}>
          {(view) => <>
            <defs>
              {mode === 'region' && <marker id={'atlas-tip-' + scene.side} viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse"
                markerWidth={16 * view.scale} markerHeight={16 * view.scale} orient="auto"><path d="M0 0 10 5 0 10 2.5 5Z" /></marker>}
            </defs>
            <GeographicBase mode={mode} zoom={view.zoom} />
            {mode === 'region' ? <>
              {layers.rail && <g aria-hidden="true" className="atlas-railways">{railways.map((path) => <path key={path} d={path} />)}</g>}
              {layers.front && <g className={'atlas-front' + (frontSelected ? ' is-selected' : '')} data-map-hit="" tabIndex={0} role="button"
                aria-label={'Линия фронта. ' + scene.date} aria-pressed={frontSelected} onClick={(event) => show({ kind: 'front' }, event.currentTarget)}
                onKeyDown={(event) => activate(event, (target) => show({ kind: 'front' }, target))}>
                <path className="atlas-route-hit" d={campaignLines[scene.id].front} />
                <path className="atlas-front-line" d={campaignLines[scene.id].front} />
              </g>}
              {layers.directions && scene.directions.map((item) => <g className={'atlas-direction ' + scene.side + (direction?.id === item.id ? ' is-selected' : '')}
                data-map-hit="" role="button" tabIndex={0} key={item.id} aria-label={'Направление: ' + item.title} aria-pressed={direction?.id === item.id}
                onClick={(event) => show({ kind: 'direction', id: item.id }, event.currentTarget)}
                onKeyDown={(event) => activate(event, (target) => show({ kind: 'direction', id: item.id }, target))}>
                <path className="atlas-route-hit" d={campaignLines[scene.id].directions[item.id]} />
                <path className="atlas-arrow-casing" d={campaignLines[scene.id].directions[item.id]} />
                <path className="atlas-arrow" d={campaignLines[scene.id].directions[item.id]} markerEnd={'url(#atlas-tip-' + scene.side + ')'} />
              </g>)}
              <RegionMapPlaces view={view} selected={place?.id} onSelect={show} />
            </> : <CityMapLayer view={view} sites={visibleCities} selected={city?.id} station={station} metro={metro} onSelect={show} />}
          </>}
        </AtlasViewport>
        {detailTitle && <button className="atlas-detail-jump" onClick={scrollToDetail}><span>{detailTitle}</span>Читать <Icon name="chevron" size={15} /></button>}
        <div className="atlas-controls">
          {mode === 'region' ? <>
            <label><input type="checkbox" checked={layers.front} onChange={(event) => setLayers({ ...layers, front: event.target.checked })} /><span className="legend-line" />Линия фронта</label>
            <label><input type="checkbox" checked={layers.directions} onChange={(event) => setLayers({ ...layers, directions: event.target.checked })} /><span className={'legend-arrow ' + scene.side} />{scene.side === 'german' ? 'Удары немецких войск' : 'Удары советских войск'}</label>
            <label><input type="checkbox" checked={layers.rail} onChange={(event) => setLayers({ ...layers, rail: event.target.checked })} /><span className="legend-rail" />Железные дороги</label>
            <button type="button" className="text-button" onClick={() => setMapFocus({ position: regional([36.7,55.8]), zoom: 2.45 })}>
              <Icon name="plus" size={15} />Ближние подступы
            </button>
          </> : Object.entries(cityCategories).map(([id, name]) => <span key={id} className="atlas-legend"><i className={'legend-symbol ' + id} />{name}</span>)}
        </div>
        <p id="atlas-instructions" className="atlas-instructions">Перетаскивай карту. Используй кнопки + и −, жест двумя пальцами или Ctrl + колесо. С клавиатуры карту двигают стрелки.</p>
      </div>

      <aside className="atlas-detail" ref={panel} aria-label="История выбранного места или рубежа">
        {city || place || direction || frontSelected || station ? <div className="atlas-detail-header">
          <p className="overline">{city ? cityCategories[city.category] : place ? 'Место на карте' : direction ? 'Направление удара' : station ? 'Метро · схема 1941 года' : 'Линия фронта'}</p>
          <button className="icon-button" aria-label="Закрыть сведения на карте" onClick={closeDetail}><Icon name="close" /></button>
        </div> : <p className="overline">{mode === 'city' ? 'Москва · 1941–1942' : scene.date}</p>}
        {(city || place || station) && <button className="text-button atlas-center" onClick={() => {
          const position = city ? capital(city.position) : place ? regional([place.lon, place.lat]) : metroStops.find(({ caption }) => caption === station)?.position
          if (position) setMapFocus({ position })
        }}><Icon name="pin" size={16} />В центр карты</button>}
        <div aria-live="polite">
          {city ? <>
            <h3>{city.name}</h3>
            <p className="atlas-location">{city.location} <span>·</span> {city.period}</p>
            {photoStack(city.photos)}
            <p>{city.story}</p>
            <div className="atlas-sources">{city.sources.map((source) => <LinkOut key={typeof source === 'string' ? source : source.url} source={source} />)}</div>
            {city.id === 'red-square' && <a className="source-link atlas-action" href="#newsreel">Смотреть кинохронику парада <Icon name="play" size={15} /></a>}
          </> : station ? <>
            <h3>Станция «{station}»</h3>
            <p>Станция действовала к началу войны. Название на карте дано по состоянию на 1941 год.</p>
            <LinkOut source={metroHistory} />
          </> : place ? <>
            <h3>{place.name}</h3>
            <p className="atlas-location">{place.date}</p>
            {photoStack([place.image])}
            <p>{place.text}</p>
            <LinkOut source={place.source}>Исторический источник</LinkOut>
            {place.id === 'moscow' ? <button className="button outline atlas-action" onClick={() => switchMode('city', true)}>Открыть план Москвы</button>
              : <a className="source-link atlas-action" href="#timeline" onClick={() => onEvent(place.related)}>Показать дату в хронологии <Icon name="up" size={14} /></a>}
          </> : mode === 'city' ? <>
            <h3>Москва в тылу</h3>
            <p>Нажми на метку, чтобы открыть фотографию и историю места. Включи слой метро, чтобы увидеть станции, действовавшие в 1941 году.</p>
          </> : <>
            <h3>{direction?.title ?? (frontSelected ? 'Линия фронта' : scene.title)}</h3>
            {frontSelected && <p className="atlas-location">{scene.date}</p>}
            <p>{direction?.description ?? scene.description}</p>
            <div className="atlas-sources"><LinkOut source={scene.source}>Схема, по которой нанесён рубеж</LinkOut><LinkOut source={regions[scene.id]}>История операции</LinkOut></div>
            <button className="button outline atlas-action" onClick={() => openPhoto(scene.photo, 'Документы')}><Icon name="expand" />Увеличить архивную схему</button>
          </>}
        </div>
      </aside>
    </div>

    {mode === 'city' ? <div className="atlas-city-index" id="atlas-city-index">
      <p className="overline" role="status">{visibleCities.length ? 'Места на карте · ' + visibleCities.length : 'Места не найдены'}</p>
      {visibleCities.length > 0 && <ul aria-label="Места Москвы на карте">{visibleCities.map((item) => <li key={item.id}>
        <button type="button" aria-pressed={city?.id === item.id} onClick={(event) => {
          setMapFocus({ position: capital(item.position) })
          show({ kind: 'city', id: item.id }, event.currentTarget)
        }}><i className={'legend-symbol ' + item.category} aria-hidden="true" /><span>{item.name}</span><Icon name="chevron" size={14} /></button>
      </li>)}</ul>}
    </div> : <div className="atlas-index" role="group" aria-label="Объекты на карте боёв">
        {places.map((item) => <button key={item.id} aria-pressed={place?.id === item.id} onClick={(event) => {
          setMapFocus({ position: regional([item.lon, item.lat]) })
          show({ kind: 'place', id: item.id }, event.currentTarget)
        }}>{item.name}</button>)}
        {layers.directions && scene.directions.map((item) => <button key={item.id} className={'atlas-index-route ' + scene.side} aria-pressed={direction?.id === item.id}
          onClick={(event) => show({ kind: 'direction', id: item.id }, event.currentTarget)}>{item.title}</button>)}
    </div>}
    <p className="map-note">{mode === 'region' ? 'Линии фронта, направления ударов и железнодорожные коридоры показаны схематически. ' : 'Исторические места и схема метро 1941 года нанесены на современную основу. '}
      Географическая основа © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>, данные <a href="https://docs.protomaps.com/basemaps/downloads" target="_blank" rel="noreferrer">Protomaps</a>.</p>
    {photo && <ArchiveViewer item={photo} onClose={() => setPhoto(null)} />}
  </div>
}

