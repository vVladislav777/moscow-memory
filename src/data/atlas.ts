import type { MediaKey } from './media'
import type { Source, SourceKey } from './sources'

export type Coordinates = readonly [longitude: number, latitude: number]
type MapSource = Source | SourceKey

export const defenseAtlas = { title: 'БСЭ · «Оборона советских войск», лист 3', url: 'https://kitaphane.tatarstan.ru/file/kitaphane/File/бсэ(1).pdf#page=3' }
export const counterAtlas = { title: 'БСЭ · «Контрнаступление и общее наступление», лист 4', url: 'https://kitaphane.tatarstan.ru/file/kitaphane/File/бсэ(1).pdf#page=4' }

// Control grid of the digitized BSE sheets for the central sector. The source
// drawings and the web map use different projections, so this is a schematic trace.
function fromSheet(points: readonly [number, number][]): Coordinates[] {
  return points.map(([x, y]) => [36 + (x - 689 - (y - 690) * .022) / 106, 56 - (y - 690) / 190])
}

interface Direction {
  id: string
  title: string
  description: string
  points: Coordinates[]
}

interface FrontScene {
  id: 'typhoon' | 'approach' | 'counter'
  eventId: string
  label: string
  date: string
  title: string
  description: string
  side: 'german' | 'soviet'
  line: Coordinates[]
  directions: Direction[]
  source: Source
  photo: MediaKey
}

export const frontScenes: FrontScene[] = [
  {
    id: 'typhoon', eventId: 'typhoon', label: 'Начало наступления', date: 'К 30 сентября 1941',
    title: 'Операция «Тайфун»',
    description: 'Пунктир показывает положение фронта к началу операции. Стрелками показаны направления последующих ударов: на Вязьму с севера и юга, на Орёл и Брянск с юго-запада.',
    side: 'german', source: defenseAtlas, photo: 'moscow-defense',
    line: fromSheet([[312,484],[306,533],[284,587],[282,646],[287,693],[296,742],[303,781],[310,838],[303,878],[313,911],[341,953],[365,957],[394,984],[422,1017],[428,1067],[441,1103],[427,1137],[418,1175],[418,1226],[395,1263],[377,1294],[373,1343]]),
    directions: [
      { id: 'typhoon-north', title: 'К Вязьме с севера', description: '2 октября войска группы армий «Центр» прорвали оборону севернее Вязьмы. Соединения 3-й танковой группы продвигались через район Холм-Жирковского и Сычёвки и вышли к Вязьме.', points: fromSheet([[310,763],[375,755],[446,758],[491,766],[509,810],[512,836]]) },
      { id: 'typhoon-center', title: 'К Вязьме с юга', description: '4-я танковая группа наступала с юга, в полосе Резервного фронта. Сходящиеся удары привели к окружению советских армий под Вязьмой в начале октября.', points: fromSheet([[393,1012],[429,974],[469,919],[504,867],[516,841]]) },
      { id: 'typhoon-south', title: 'Брянск и Орёл', description: 'На южном направлении наступление началось 30 сентября. Немецкие танковые соединения вышли к Орлу, а части Брянского фронта оказались под угрозой окружения.', points: fromSheet([[493,1406],[549,1372],[607,1327],[664,1294],[705,1264]]) },
    ],
  },
  {
    id: 'approach', eventId: 'november', label: 'На подступах к Москве', date: 'К 5 декабря 1941',
    title: 'Последний рывок к столице',
    description: 'Пунктир показывает линию фронта перед контрнаступлением. Стрелки обозначают направления немецкого наступления второй половины ноября. На северном и южном флангах войска пытались обойти Москву.',
    side: 'german', source: defenseAtlas, photo: 'map-november',
    line: fromSheet([[411,529],[453,543],[528,538],[595,529],[655,520],[688,527],[715,550],[748,566],[775,585],[813,601],[828,620],[824,645],[837,665],[841,690],[817,708],[789,719],[749,733],[716,753],[738,778],[747,795],[768,818],[786,853],[815,869],[828,893],[819,929],[810,970],[805,999],[828,1031],[862,1051],[887,1037],[887,1007],[913,976],[931,953],[952,973],[977,965],[1004,998],[1040,1025],[1076,1044],[1087,1082],[1080,1130]]),
    directions: [
      { id: 'north-flank', title: 'Северный обход', description: 'Войска противника взяли Клин и Солнечногорск. Часть сил вышла к каналу Москва — Волга у Яхромы. Бои за переправы и Перемиловскую высоту шли в конце ноября.', points: fromSheet([[692,616],[735,620],[780,604],[814,608],[834,622]]) },
      { id: 'istra-axis', title: 'Истра и Крюково', description: 'На северо-западных подступах немцы заняли Истру. К началу декабря бои шли у Крюкова. Через этот участок проходило одно из направлений последнего наступления на столицу.', points: fromSheet([[702,714],[742,719],[773,708],[803,689]]) },
      { id: 'south-flank', title: 'Тула и Кашира', description: 'Тулу противник пытался обойти с востока. К концу ноября немецкие части вышли на каширское направление, где советские войска нанесли контрудар.', points: fromSheet([[793,1125],[848,1078],[894,1045],[923,1021],[937,969],[939,916]]) },
    ],
  },
  {
    id: 'counter', eventId: 'counter', label: 'Контрнаступление', date: 'К 7–10 января 1942',
    title: 'Фронт отодвинулся от Москвы',
    description: 'Пунктир показывает положение к 7–10 января, после декабрьских боёв. Стрелки обозначают отдельные направления советских ударов. К этому времени освободили Клин, Истру, Наро-Фоминск и Калугу.',
    side: 'soviet', source: counterAtlas, photo: 'map-counter',
    line: fromSheet([[440,593],[464,617],[500,622],[551,627],[603,631],[637,632],[659,655],[668,688],[678,727],[687,766],[686,809],[665,845],[670,872],[696,886],[714,901],[717,928],[703,965],[702,998],[708,1033],[705,1070],[707,1110],[723,1151],[752,1181],[780,1215],[807,1254],[826,1288],[840,1322]]),
    directions: [
      { id: 'soviet-klin', title: 'Клин и Волоколамск', description: 'Войска правого крыла Западного фронта перешли в наступление северо-западнее Москвы. Клин освободили 15 декабря, Волоколамск — 20 декабря.', points: fromSheet([[823,650],[786,647],[748,650],[712,663],[670,668]]) },
      { id: 'soviet-istra', title: 'Истринское направление', description: 'Соединения 16-й армии наступали от Крюкова и Истры к западу. Истру освободили 11 декабря. К январю фронт отодвинулся к западу от города.', points: fromSheet([[819,708],[788,710],[754,716],[718,717],[681,709]]) },
      { id: 'soviet-tula', title: 'От Тулы к Калуге', description: 'На юге Красная армия сняла угрозу окружения Тулы. В ходе дальнейшего наступления 30 декабря советские части освободили Калугу.', points: fromSheet([[855,1010],[817,1032],[782,1041],[742,1024],[711,1001]]) },
    ],
  },
]

export type CityCategory = 'factory' | 'shelter' | 'defense'

export const cityCategories: Record<CityCategory, string> = {
  factory: 'Предприятия',
  shelter: 'Укрытия',
  defense: 'Защита города',
}

interface CitySite {
  id: string
  name: string
  mapName: string
  position: Coordinates
  category: CityCategory
  period: string
  location: string
  story: string
  photos: MediaKey[]
  sources: MapSource[]
  left?: boolean
}

export const citySites: CitySite[] = [
  {
    id: 'mayakovskaya', name: 'Метро «Маяковская»', mapName: 'Маяковская', position: [37.5962,55.7698], left: true, category: 'shelter',
    period: 'Лето — осень 1941', location: 'Триумфальная площадь',
    story: 'Во время налётов на станции размещались женщины и дети. На платформе ставили лежаки, детям раздавали молоко. Вечером 6 ноября здесь же прошло торжественное заседание Моссовета накануне парада. На первом снимке — заседание, на втором — зал станции в 1985 году.',
    photos: ['metro-meeting','metro-mayakovskaya'], sources: ['metro', { title: 'Аркадий Шайхет · Раздача молока в укрытии, 1941', url: 'https://russiainphoto.ru/photos/70273/' }],
  },
  {
    id: 'kurskaya', name: 'Метро «Курская»', mapName: 'Курская', position: [37.6599,55.7585], category: 'shelter',
    period: '1941', location: 'Площадь Курского вокзала',
    story: '«Курская» служила укрытием во время налётов. В подземном зале для укрывавшихся устроили библиотеку. На архивном снимке видно, как в метро выдавали книги. Второй снимок показывает станцию в 2008 году.',
    photos: ['metro-kurskaya','metro-kurskaya-hall'], sources: [{ title: 'Главархив Москвы · Укрытия и библиотека в метро', url: 'https://www.mos.ru/news/item/153515073/' }, 'metro'],
  },
  {
    id: 'zis', name: 'Автозавод имени Сталина', mapName: 'ЗИС', position: [37.641,55.704], category: 'factory',
    period: 'Октябрь — декабрь 1941', location: 'Район Автозаводской улицы',
    story: 'В середине октября работу автозавода остановили и начали отправлять оборудование и людей на восток. В декабре на территории московского завода уже действовал конвейер для нужд фронта. Работниц и рабочих за сборкой 26 декабря снял фотокорреспондент Александр Устинов.',
    photos: ['zis-workers'], sources: [{ title: 'Музей Победы · История ЗИС-5', url: 'https://victorymuseum.ru/about/museum-collection/armament/gruzovoy-avtomobil-zis-5v/' }, { title: 'Главархив Москвы · Заводские фотографии', url: 'https://prommoscow.info/interesting/moscow-factories-rare-photo' }],
  },
  {
    id: 'kalibr', name: 'Завод «Калибр»', mapName: 'Калибр', position: [37.6256,55.8068], category: 'factory',
    period: 'Лето — осень 1941', location: 'Улица Годовикова, 9',
    story: 'Летом 1941 года «Вечерняя Москва» описывала, как школьники 15–16 лет каждое утро группами шли в заводские цеха. Из рабочих «Калибра» формировали полк Ростокинской дивизии народного ополчения. Осенью часть оборудования эвакуировали. Снимок показывает территорию бывшего завода в 2015 году.',
    photos: ['kalibr'], sources: ['teens', { title: 'Энциклопедия «Москва» · Завод «Калибр»', url: 'https://www.mos80.ru/k/kabalevskiy_kashirskoe/kalibr.html' }],
  },
  {
    id: 'trekhgorka', name: 'Трёхгорная мануфактура', mapName: 'Трёхгорка', position: [37.5674,55.7554], left: true, category: 'factory',
    period: '1941–1942', location: 'Улица Рочдельская, 15',
    story: 'Текстильный комбинат на Пресне выпускал ткани для армейского обмундирования. В архиве ИРИ РАН сохранилась беседа с работницей Валентиной Колосовой о работе предприятия осенью 1942 года. На снимке — один из исторических корпусов в 2016 году.',
    photos: ['trekhgorka'], sources: [{ title: 'Архив ИРИ РАН · Запись беседы от 21 сентября 1942', url: 'https://docs.historyrussia.org/ru/nodes/177060' }, { title: '«Известия» · О работе комбината в 1942 году', url: 'https://electro.nekrasovka.ru/books/6149941/pages/2' }],
  },
  {
    id: 'pushkin', name: 'Тверской бульвар', mapName: 'Тверской бульвар', position: [37.6044,55.7651], category: 'defense',
    period: '10 декабря 1941', location: 'Улица Горького (ныне Тверская) и Тверской бульвар',
    story: 'Над городом поднимали аэростаты воздушного заграждения. Наум Грановский снял один из них над памятником Пушкину. В 1941 году памятник ещё стоял на Тверском бульваре, откуда его перенесли в 1950 году.',
    photos: ['pvo-pushkin'], sources: [{ title: 'Музей обороны Москвы · Документы авианалётов', url: 'https://moscow.gmom.ru/documents' }, { title: 'Мосгорнаследие · Памятник А. С. Пушкину', url: 'https://www.mos.ru/upload/documents/files/2599/MOS2017_web.pdf#page=98' }],
  },
  {
    id: 'theatre', name: 'Большой театр', mapName: 'Большой театр', position: [37.6187,55.7602], category: 'defense',
    period: 'Август — октябрь 1941', location: 'Площадь Свердлова (ныне Театральная)',
    story: 'На площади перед театром в августе выставили сбитый немецкий самолёт. Осенью сам театр замаскировали: декорации изменили вид фасада, чтобы здание было труднее опознать с воздуха.',
    photos: ['bolshoi-mask','pvo-roof'], sources: [{ title: 'Мосгорнаследие · Маскировка Москвы в 1941 году', url: 'https://um.mos.ru/upload/iblock/3b1/OBEKTOHRANIMOSKVA.pdf#page=155' }],
  },
  {
    id: 'army-theatre', name: 'Театр Красной Армии', mapName: 'Театр Армии', position: [37.6154,55.7821], category: 'defense',
    period: 'Лето — осень 1941', location: 'Площадь Коммуны, ныне Суворовская',
    story: 'Пятиконечный план делал театр заметным с воздуха. В 1941 году фасады и кровлю замаскировали. На архивном снимке перед театром стоит зенитная батарея.',
    photos: ['army-1941','army-now'], sources: [{ title: 'Мария Варденга · «Театр-невидимка»', url: 'https://www.mos.ru/upload/documents/files/6655/MN_1_2025_SCREEN.pdf#page=8' }],
  },
  {
    id: 'manege', name: 'Московский Манеж', mapName: 'Манеж', position: [37.6135,55.7526], left: true, category: 'defense',
    period: '1941', location: 'Манежная площадь',
    story: 'Пятна на крыше и стенах разбивали очертания Манежа. Маскировка затрудняла поиск здания с воздуха. Сравни военный снимок со снимком 2024 года.',
    photos: ['manege-1941','manege-now'], sources: [{ title: 'Главархив Москвы · Маскировка города', url: 'https://www.mos.ru/news/item/116955073/' }],
  },
  {
    id: 'kaluzhskaya', name: 'Большая Калужская улица', mapName: 'Б. Калужская', position: [37.5893,55.7143], left: true, category: 'defense',
    period: 'Ноябрь 1941', location: 'Ныне Ленинский проспект, район дома 26',
    story: 'На улицах сооружали баррикады и противотанковые заграждения. Снимок Александра Устинова показывает, как их устраивали на Большой Калужской. Параллельно жители работали на земляных укреплениях на подступах к городу.',
    photos: ['kaluzhskaya','trenches'], sources: ['memoir'],
  },
]

export const regionalReference: { name: string; position: Coordinates }[] = [
  { name: 'Смоленск', position: [32.046,54.783] },
  { name: 'Ржев', position: [34.329,56.263] },
  { name: 'Калинин', position: [35.918,56.858] },
  { name: 'Вязьма', position: [34.298,55.210] },
  { name: 'Калуга', position: [36.252,54.513] },
  { name: 'Брянск', position: [34.363,53.242] },
  { name: 'Орёл', position: [36.063,52.968] },
  { name: 'Кашира', position: [38.185,54.836] },
]

// Station coordinates outline the corridors. Intermediate bends are omitted.
export const regionalRailways: Coordinates[][] = [
  [[37.585,55.776],[37.303,55.678],[36.982,55.613],[36.720,55.575],[36.018,55.484],[35.824,55.500],[34.995,55.552],[34.302,55.198],[32.047,54.797]],
  [[37.655,55.777],[37.427,55.894],[37.174,55.980],[37.068,56.067],[36.725,56.342],[36.040,56.828]],
  [[37.632,55.792],[37.176,55.842],[36.845,55.915],[35.946,56.014],[35.511,56.039]],
  [[37.659,55.757],[37.580,55.448],[37.476,55.149],[37.460,54.937],[37.577,54.206]],
]

export const capitalReferences: { name: string; position: Coordinates; offset?: number }[] = [
  { name: 'Кремль', position: [37.6198,55.7498], offset: 19 },
  { name: 'Белорусский вокзал', position: [37.582,55.7775], offset: -9 },
  { name: 'Сокольники', position: [37.6803,55.7917], offset: -9 },
  { name: 'Лефортово', position: [37.6921,55.761], offset: 14 },
  { name: 'Даниловский район', position: [37.597,55.704], offset: -9 },
]

export function sceneForEvent(id: string): FrontScene['id'] {
  if (id === 'typhoon') return 'typhoon'
  if (id === 'counter' || id === 'mozhaysk' || id === 'end') return 'counter'
  return 'approach'
}
