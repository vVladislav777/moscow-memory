import './atlas.css'
import { useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { AtlasViewport } from './AtlasViewport'
import { ArchiveViewer } from './Exhibits'
import { Credit, Icon, LinkOut, Photo } from './ui'
import { capitalReferences, cityCategories, citySites, frontScenes, regionalRailways, regionalReference } from './data/atlas'
import type { CityCategory, Coordinates } from './data/atlas'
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
type Detail = { kind: 'front' } | { kind: 'city' | 'place' | 'direction'; id: string }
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

function PointMark({ position, label, name, scale, kind, active, left, dy = 0, onSelect }: {
  position: Coordinates; label: string; name: string; scale: number; kind: string; active: boolean; left?: boolean; dy?: number; onSelect: (target: SVGElement) => void
}) {
  const shape = kind === 'factory' ? <rect x={-5.5} y={-5.5} width="11" height="11" /> :
    kind === 'defense' ? <path d="M0 -7L7 0 0 7 -7 0Z" /> : <circle r={kind === 'capital' ? 7 : 5.5} />
  return <g transform={'translate(' + position.join(' ') + ')'}>
    <g className={'atlas-pin ' + kind + (active ? ' is-selected' : '')} transform={'scale(' + scale + ')'} data-map-hit=""
      role="button" aria-label={name} aria-pressed={active} tabIndex={0} onClick={(event) => onSelect(event.currentTarget)}
      onKeyDown={(event) => activate(event, onSelect)}>
      <circle r="15" className="atlas-point-hit" />
      <circle r="10.5" className="atlas-pin-ring" />
      <g className="atlas-pin-symbol">{shape}</g>
      <text x={left ? -16 : 16} y={6 + dy} textAnchor={left ? 'end' : 'start'}>{label}</text>
    </g>
  </g>
}

export default function MoscowAtlas({ sceneId, onScene, onEvent }: { sceneId: SceneId; onScene: (id: SceneId) => void; onEvent: (id: string) => void }) {
  const [mode, setMode] = useState<Mode>('region')
  const [filter, setFilter] = useState<Filter>('all')
  const [detail, setDetail] = useState<Detail | null>(null)
  const [photo, setPhoto] = useState<Exhibit | null>(null)
  const [layers, setLayers] = useState({ front: true, directions: true, rail: true })
  const [mapFocus, setMapFocus] = useState<{ position: Coordinates } | null>(null)
  const trigger = useRef<Trigger | null>(null)
  const panel = useRef<HTMLElement>(null)
  const scene = frontScenes.find((item) => item.id === sceneId) ?? frontScenes[0]
  const city = mode === 'city' && detail?.kind === 'city' ? citySites.find((item) => item.id === detail.id) : undefined
  const place = mode === 'region' && detail?.kind === 'place' ? places.find((item) => item.id === detail.id) : undefined
  const direction = detail?.kind === 'direction' && layers.directions ? scene.directions.find((item) => item.id === detail.id) : undefined
  const frontSelected = detail?.kind === 'front' && layers.front
  const visibleCities = citySites.filter((item) => filter === 'all' || item.category === filter)

  function switchMode(next: Mode, focus = false) {
    if (mode === next) return
    setDetail(null)
    setMapFocus(null)
    setFilter('all')
    setMode(next)
    if (focus) requestAnimationFrame(() => document.getElementById('atlas-mode-' + next)?.focus())
  }

  function show(next: Detail, source: Trigger) {
    trigger.current = source
    setDetail(next)
    if (window.matchMedia('(max-width: 760px)').matches) {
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

  return <div className="atlas">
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

    <div className="atlas-layout">
      <div className="atlas-canvas">
        <AtlasViewport key={mode} city={mode === 'city'} focus={mapFocus} label={mode === 'city' ? 'Карта Москвы. Предприятия, укрытия и защитные сооружения' : 'Карта боёв на подступах к Москве'}>
          {(scale) => <>
            <defs>
              <pattern id="atlas-grid" width="72" height="72" patternUnits="userSpaceOnUse"><path d="M72 0H0V72" /></pattern>
              <marker id="atlas-tip-german" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 10 5 0 10Z" /></marker>
              <marker id="atlas-tip-soviet" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 10 5 0 10Z" /></marker>
            </defs>
            <rect x="-200" y="-180" width="1260" height="930" fill="url(#atlas-grid)" />
            <g aria-hidden="true" className="atlas-water">
              {mode === 'region' ? regionWater.map((path) => <path key={path} d={path} />)
                : cityWater.map(({ name, path }) => <path key={name + path} className={name} d={path} />)}
            </g>
            {mode === 'region' ? <>
              {layers.rail && <g aria-hidden="true" className="atlas-railways">{railways.map((path) => <path key={path} d={path} />)}</g>}
              {regionalReference.map(({ name, position }) => <g key={name} transform={'translate(' + regional(position).join(' ') + ')'} aria-hidden="true">
                <g transform={'scale(' + scale + ')'} className="atlas-reference"><circle r="2.6" /><text x="8" y={name === 'Кашира' ? 21 : -6}>{name}</text></g>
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
                scale={scale} kind={item.id === 'moscow' ? 'capital' : 'town'} active={item.id === place?.id}
                left={item.labelLeft || item.id === 'istra' || item.id === 'kryukovo'} dy={item.id === 'istra' ? 14 : item.id === 'naro' ? 12 : item.id === 'kryukovo' ? -15 : item.id === 'klin' ? -13 : 0}
                onSelect={(target) => show({ kind: 'place', id: item.id }, target)} />)}
            </> : <>
              {capitalReferences.map(({ name, position, offset }) => <g className="atlas-reference city-reference" key={name}
                transform={'translate(' + capital(position).join(' ') + ')'} aria-hidden="true"><circle r="2" /><text x="5" y={offset}>{name}</text></g>)}
              <g aria-hidden="true" className="atlas-river-label"><text x="450" y="431">Москва-река</text><text x="663" y="238" transform="rotate(-52 663 238)">Яуза</text></g>
              {visibleCities.map((item) => <PointMark key={item.id} name={item.name} label={item.mapName} position={capital(item.position)}
                scale={scale} kind={item.category} active={item.id === city?.id} left={item.left || item.id === 'theatre'}
                dy={item.id === 'pushkin' ? -15 : item.id === 'theatre' ? 20 : item.id === 'manege' ? 14 : 0}
                onSelect={(target) => show({ kind: 'city', id: item.id }, target)} />)}
            </>}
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
        {city || place || direction || frontSelected ? <div className="atlas-detail-header">
          <p className="overline">{city ? cityCategories[city.category] : place ? 'Место на карте' : direction ? 'Направление удара' : 'Линия фронта'}</p>
          <button className="icon-button" aria-label="Закрыть сведения на карте" onClick={closeDetail}><Icon name="close" /></button>
        </div> : <p className="overline">{mode === 'city' ? 'Москва · 1941–1942' : scene.date}</p>}
        {(city || place) && <button className="text-button atlas-center" onClick={() => {
          const position = city ? capital(city.position) : place && regional([place.lon, place.lat])
          if (position) setMapFocus({ position })
        }}><Icon name="pin" size={16} />В центр карты</button>}
        <div aria-live="polite">
          {city ? <>
            <h3>{city.name}</h3>
            <p className="atlas-location">{city.location} <span>·</span> {city.period}</p>
            {photoStack(city.photos)}
            <p>{city.story}</p>
            <div className="atlas-sources">{city.sources.map((source) => <LinkOut key={typeof source === 'string' ? source : source.url} source={source} />)}</div>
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
            {photoStack(['metro-kurskaya'])}
            <p>Во время налётов москвичи спускались в метро. Предприятия меняли производство, а часть оборудования и рабочих отправляли на восток. Выбери отметку, чтобы узнать историю места.</p>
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

    <div className="atlas-index" role="group" aria-label={mode === 'city' ? 'Места Москвы на карте' : 'Объекты на карте боёв'}>
      {mode === 'city' ? visibleCities.map((item) => <button key={item.id} aria-pressed={city?.id === item.id}
        onClick={(event) => show({ kind: 'city', id: item.id }, event.currentTarget)}>{item.name}</button>)
      : <>
        {places.map((item) => <button key={item.id} aria-pressed={place?.id === item.id}
          onClick={(event) => show({ kind: 'place', id: item.id }, event.currentTarget)}>{item.name}</button>)}
        {layers.directions && scene.directions.map((item) => <button key={item.id} className={'atlas-index-route ' + scene.side} aria-pressed={direction?.id === item.id}
          onClick={(event) => show({ kind: 'direction', id: item.id }, event.currentTarget)}>{item.title}</button>)}
      </>}
    </div>
    <p className="map-note">{mode === 'region' ? <>Фронт и направления ударов нанесены по историческим схемам. Серый пунктир показывает основные железнодорожные направления, сплошные линии — реки. Все линии обобщены. Гидрография <a href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">Natural Earth</a>.</>
      : <>План показывает места, связанные с событиями 1941–1942 годов. Современная гидрография <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© Участники OpenStreetMap</a>.</>}</p>
    {photo && <ArchiveViewer item={photo} onClose={() => setPhoto(null)} />}
  </div>
}

