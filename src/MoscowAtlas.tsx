import './atlas.css'
import { useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { AtlasViewport } from './AtlasViewport'
import type { AtlasView } from './AtlasViewport'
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
import rivers from './data/rivers.json'
import moscowRivers from './data/moscow-rivers.json'

type SceneId = typeof frontScenes[number]['id']
type Mode = 'region' | 'city'
type Filter = CityCategory | 'all'
type Detail = { kind: 'front' } | { kind: 'city' | 'place' | 'direction' | 'metro'; id: string }
type Trigger = HTMLElement | SVGElement

const regional = ([lon, lat]: Coordinates) => [45 + (lon - 30.5) * 77, 28 + (57.34 - lat) * 114] as const
const capital = ([lon, lat]: Coordinates) => [(lon - 37.459) * 2440, (55.835 - lat) * 4100] as const
function trace(points: readonly number[][] | Coordinates[], project: (p: Coordinates) => Coordinates) {
  return points.map(([lon, lat], index) => {
    const [x, y] = project([lon, lat])
    return (index ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)
  }).join(' ')
}
const railways = regionalRailways.map((line) => trace(line, regional))
const regionWater = rivers.map((line) => trace(line, regional))
const cityWater = Object.entries(moscowRivers).flatMap(([name, paths]) => paths.map((line) => ({ name, path: trace(line, capital) })))
const regions = {
  typhoon: 'battle',
  approach: 'march',
  counter: 'battle',
} as const
const cityFilters = [['all', 'Все места'], ...Object.entries(cityCategories)] as [Filter, string][]

function activate(event: KeyboardEvent<SVGGElement>, action: (target: SVGElement) => void) {
  if (event.key !== 'Enter' && event.key !== ' ') return
  event.preventDefault()
  action(event.currentTarget)
}

type PinLabel = { x: number; y: number; anchor: 'start' | 'middle' | 'end' }
type LabelEntry = { id: string; caption: string; position: Coordinates; left?: boolean }
type Rectangle = AtlasView['bounds']

function intersects(a: Rectangle, b: Rectangle) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
}

function within([x, y]: Coordinates, bounds: Rectangle) {
  return x > bounds.left && x < bounds.right && y > bounds.top && y < bounds.bottom
}

function cityLabels(entries: LabelEntry[], secondary: LabelEntry[], view: AtlasView) {
  const { bounds, scale } = view
  const occupied = entries.map(({ position: [x, y] }) => ({
    left: x - 11 * scale, right: x + 11 * scale, top: y - 11 * scale, bottom: y + 11 * scale,
  }))
  const output = new Map<string, PinLabel>()
  for (const { id, caption, position: [x, y], left } of entries.concat(secondary)) {
    const width = (caption.length * 7.6 + 8) * scale
    const right: PinLabel = { x: 16, y: 5, anchor: 'start' }
    const west: PinLabel = { x: -16, y: 5, anchor: 'end' }
    const alternatives: PinLabel[] = left ? [west, right] : [right, west]
    alternatives.push({ x: 0, y: -16, anchor: 'middle' }, { x: 0, y: 27, anchor: 'middle' })
    if (id === 'red-square') alternatives.push({ ...right, y: 17 }, { ...west, y: -9 })
    for (const option of alternatives) {
      const start = x + option.x * scale - (option.anchor === 'end' ? width : option.anchor === 'middle' ? width / 2 : 0)
      const bottom = y + (option.y + 4) * scale
      const box = { left: start, top: bottom - 19 * scale, right: start + width, bottom }
      if (!within([box.left, box.top], bounds) || !within([box.right, box.bottom], bounds) || occupied.some((rect) => intersects(rect, box))) continue
      output.set(id, option)
      occupied.push(box)
      break
    }
  }
  return output
}

function PointMark({ position, label, name, scale, kind, active, left, dy = 0, placement, onSelect }: {
  position: Coordinates; label?: string; name: string; scale: number; kind: string; active: boolean; left?: boolean; dy?: number;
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
      {label && <text x={placement?.x ?? (left ? -16 : 16)} y={placement?.y ?? (6 + dy)}
        textAnchor={placement?.anchor ?? (left ? 'end' : 'start')}>{label}</text>}
    </g>
  </g>
}

const metroStops = cityMetro.flatMap(({ color, stations }) => stations.map(([name, location]) => ({
  id: 'metro-' + name, caption: name, position: capital(location), color,
})))
const cityGuides = capitalReferences.map(({ name, position }) => ({ id: 'guide-' + name, caption: name, position: capital(position) }))

function CityMapLayer({ view, sites, selected, station, sheet, detailed, metro, onSelect }: {
  view: AtlasView; sites: typeof citySites; selected?: string; station?: string; sheet: boolean; detailed: boolean; metro: boolean;
  onSelect: (detail: Detail, trigger: SVGElement) => void;
}) {
  const { bounds, scale, zoom } = view
  const priority = (id: string) => id === selected ? 2 : id === 'red-square' ? 1 : 0
  const entries = sites.map((site) => ({ id: site.id, position: capital(site.position), caption: site.mapName, left: site.left, site }))
    .filter(({ position }) => within(position, bounds))
    .sort((a, b) => priority(b.id) - priority(a.id))
  const stops = metro ? metroStops.filter(({ position }) => within(position, bounds)) : []
  const guides = cityGuides.filter(({ position }) => within(position, bounds))
  const labels = cityLabels(entries, metro ? (zoom >= 1.45 ? stops : []) : guides, view)
  return <>
    {sheet && <>
      <image className="atlas-city-sheet" href={asset(moscowPlan.preview)} {...moscowPlan.extent} preserveAspectRatio="none" aria-hidden="true" />
      {detailed && <image className="atlas-city-sheet" href={asset(moscowPlan.file)} {...moscowPlan.extent} preserveAspectRatio="none" aria-hidden="true" />}
    </>}
    {!sheet && <g aria-hidden="true" className="atlas-water">
      {cityWater.map(({ name, path }) => <path key={name + path} className={name} d={path} />)}
    </g>}
    <g aria-hidden="true" className="atlas-river-label atlas-city-river">
      <text x="294" y="423" transform="rotate(-36 294 423)">Москва-река</text>
      <text x="667" y="238" transform="rotate(-52 667 238)">Яуза</text>
    </g>
    {metro && <g className="atlas-metro-lines" aria-hidden="true">
      {cityMetro.map(({ color, stations }) => <path key={color} d={trace(stations.map(([, position]) => position), capital)} stroke={color} />)}
    </g>}
    {!metro && guides.map(({ id, caption, position }) => {
      const label = labels.get(id)
      return label && <g className="atlas-city-guide" key={id} transform={'translate(' + position.join(' ') + ') scale(' + scale + ')'} aria-hidden="true">
        <circle r="2" /><text x={label.x} y={label.y} textAnchor={label.anchor}>{caption}</text>
      </g>
    })}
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

function normalizePlace(value: string) {
  return value.toLocaleLowerCase('ru').replaceAll('ё', 'е').trim()
}

export default function MoscowAtlas({ sceneId, onScene, onEvent }: { sceneId: SceneId; onScene: (id: SceneId) => void; onEvent: (id: string) => void }) {
  const [mode, setMode] = useState<Mode>(() => new URLSearchParams(location.search).get('map') === 'moscow' ? 'city' : 'region')
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const [sheet, setSheet] = useState(true)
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
    if (window.matchMedia('(max-width: 850px)').matches || source.closest('.atlas-index, .atlas-city-index')) {
      requestAnimationFrame(() => panel.current?.scrollIntoView({
        block: 'nearest',
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      }))
    }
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

  return <div className={mode === 'city' ? 'atlas atlas-city' : 'atlas'}>
    <div className="atlas-modes" role="group" aria-label="Вид исторической карты">
      <button id="atlas-mode-region" aria-pressed={mode === 'region'} onClick={() => switchMode('region')}>Подступы к Москве</button>
      <button id="atlas-mode-city" aria-pressed={mode === 'city'} onClick={() => switchMode('city')}>Москва крупным планом</button>
    </div>
    <div className="atlas-toolbar">
      <div className="choices" role="group" aria-label={mode === 'region' ? 'Периоды битвы на карте' : 'Категории мест в Москве'}>
        {mode === 'region' ? frontScenes.map((item) => <button key={item.id} aria-pressed={scene.id === item.id} onClick={() => { onScene(item.id); setDetail(null) }}>
          <span>{item.label}</span><small>{item.date}</small>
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
        <label><input type="checkbox" checked={sheet} onChange={(event) => setSheet(event.target.checked)} /><span>План 1941</span></label>
        <label><input type="checkbox" checked={metro} onChange={(event) => {
          setMetro(event.target.checked)
          if (detail?.kind === 'metro') setDetail(null)
        }} />Метро 1941</label>
        <button className="text-button" type="button" aria-label="Приблизить центр" onClick={() => {
          setMapFocus({ position: capital([37.624,55.757]), zoom: 2.45 })
        }}><Icon name="plus" size={15} />Центр</button>
      </div>
    </div>}

    <div className="atlas-layout">
      <div className="atlas-canvas">
        <AtlasViewport key={mode} city={mode === 'city'} focus={mapFocus} label={mode === 'city' ? 'Карта Москвы. Предприятия, укрытия и защитные сооружения' : 'Карта боёв на подступах к Москве'}>
          {(view) => <>
            <defs>
              <pattern id="atlas-grid" width="72" height="72" patternUnits="userSpaceOnUse"><path d="M72 0H0V72" /></pattern>
              <marker id="atlas-tip-german" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 10 5 0 10Z" /></marker>
              <marker id="atlas-tip-soviet" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 10 5 0 10Z" /></marker>
            </defs>
            <rect x="-200" y="-180" width="1260" height="930" fill="url(#atlas-grid)" />
            {mode === 'region' ? <>
              <g aria-hidden="true" className="atlas-water">{regionWater.map((path) => <path key={path} d={path} />)}</g>
              {layers.rail && <g aria-hidden="true" className="atlas-railways">{railways.map((path) => <path key={path} d={path} />)}</g>}
              {regionalReference.map(({ name, position }) => <g key={name} transform={'translate(' + regional(position).join(' ') + ')'} aria-hidden="true">
                <g transform={'scale(' + view.scale + ')'} className="atlas-reference"><circle r="2.6" /><text x="8" y={name === 'Кашира' ? 21 : -6}>{name}</text></g>
              </g>)}
              {layers.front && <g className={'atlas-front' + (frontSelected ? ' is-selected' : '')} data-map-hit="" tabIndex={0} role="button"
                aria-label={'Линия фронта. ' + scene.date} aria-pressed={frontSelected} onClick={(event) => show({ kind: 'front' }, event.currentTarget)}
                onKeyDown={(event) => activate(event, (target) => show({ kind: 'front' }, target))}>
                <path className="atlas-route-hit" d={trace(scene.line, regional)} />
                <path className="atlas-front-line" d={trace(scene.line, regional)} />
              </g>}
              {layers.directions && scene.directions.map((item) => <g className={'atlas-direction ' + scene.side + (direction?.id === item.id ? ' is-selected' : '')}
                data-map-hit="" role="button" tabIndex={0} key={item.id} aria-label={'Направление: ' + item.title} aria-pressed={direction?.id === item.id}
                onClick={(event) => show({ kind: 'direction', id: item.id }, event.currentTarget)}
                onKeyDown={(event) => activate(event, (target) => show({ kind: 'direction', id: item.id }, target))}>
                <path className="atlas-route-hit" d={trace(item.points, regional)} />
                <path className="atlas-arrow" d={trace(item.points, regional)} markerEnd={'url(#atlas-tip-' + scene.side + ')'} />
              </g>)}
              {places.map((item) => <PointMark key={item.id} name={item.name} label={item.name} position={regional([item.lon, item.lat])}
                scale={view.scale} kind={item.id === 'moscow' ? 'capital' : 'town'} active={item.id === place?.id}
                left={item.labelLeft || item.id === 'istra' || item.id === 'kryukovo'} dy={item.id === 'istra' ? 14 : item.id === 'naro' ? 12 : item.id === 'kryukovo' ? -15 : item.id === 'klin' ? -13 : 0}
                onSelect={(target) => show({ kind: 'place', id: item.id }, target)} />)}
            </> : <CityMapLayer view={view} sites={visibleCities} selected={city?.id} station={station}
              sheet={sheet} detailed={view.zoom >= 1.55} metro={metro} onSelect={show} />}
          </>}
        </AtlasViewport>
        <div className="atlas-controls">
          {mode === 'region' ? <>
            <label><input type="checkbox" checked={layers.front} onChange={(event) => setLayers({ ...layers, front: event.target.checked })} /><span className="legend-line" />Линия фронта</label>
            <label><input type="checkbox" checked={layers.directions} onChange={(event) => setLayers({ ...layers, directions: event.target.checked })} /><span className={'legend-arrow ' + scene.side} />{scene.side === 'german' ? 'Удары немецких войск' : 'Удары советских войск'}</label>
            <label><input type="checkbox" checked={layers.rail} onChange={(event) => setLayers({ ...layers, rail: event.target.checked })} /><span className="legend-rail" />Железные дороги</label>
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
            <p>Выбери место на плане или в списке. В карточках есть фотографии, адреса и источники.</p>
            <LinkOut source={moscowPlan.source} />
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
        {places.map((item) => <button key={item.id} aria-pressed={place?.id === item.id}
          onClick={(event) => show({ kind: 'place', id: item.id }, event.currentTarget)}>{item.name}</button>)}
        {layers.directions && scene.directions.map((item) => <button key={item.id} className={'atlas-index-route ' + scene.side} aria-pressed={direction?.id === item.id}
          onClick={(event) => show({ kind: 'direction', id: item.id }, event.currentTarget)}>{item.title}</button>)}
    </div>}
    <p className="map-note">{mode === 'region' ? <>Фронт и направления ударов нанесены по историческим схемам. Серый пунктир показывает основные железнодорожные направления, сплошные линии — реки. Все линии обобщены. Гидрография <a href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">Natural Earth</a>.</>
      : <>В основе — <LinkOut source={moscowPlan.source}>немецкий план Москвы 1941 года</LinkOut> с <LinkOut source={moscowPlan.georeference}>географической привязкой</LinkOut>. Схема метро соединяет станции, а водные линии современной схемы взяты из <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>.</>}</p>
    {photo && <ArchiveViewer item={photo} onClose={() => setPhoto(null)} />}
  </div>
}

