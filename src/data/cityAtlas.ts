import type { Coordinates } from './atlas'
import type { MediaKey } from './media'
import type { Source, SourceKey } from './sources'

type MapSource = Source | SourceKey

export type CityCategory = 'factory' | 'shelter' | 'defense' | 'hospital' | 'landmark'

export const cityCategories: Record<CityCategory, string> = {
  factory: 'Предприятия',
  shelter: 'Укрытия',
  defense: 'Защита города',
  hospital: 'Госпитали',
  landmark: 'Места событий',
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
  {
    id: 'red-square', name: 'Красная площадь', mapName: 'Красная площадь', position: [37.6228,55.7541], category: 'landmark',
    period: '7 ноября 1941', location: 'Красная площадь, у Мавзолея',
    story: 'Парад начался утром, когда немецкие войска стояли на подступах к Москве. Для парада часть маскировочных декораций Кремля сняли. В кинохронике сохранились кадры колонн, проходивших по площади.',
    photos: ['parade-square','red-mausoleum'], sources: [{ title: 'Мосгорнаследие · Кремль и парад 7 ноября', url: 'https://www.mos.ru/upload/documents/files/6655/MN_1_2025_SCREEN.pdf#page=11' }, { title: 'РГАКФД · Кинохроника парада', url: 'https://www.prlib.ru/item/1428506' }],
  },
  {
    id: 'kirovskaya', name: 'Метро «Кировская»', mapName: 'Кировская', position: [37.6384,55.7651], category: 'defense',
    period: 'С 1941 года', location: 'Чистопрудный бульвар, ныне станция «Чистые пруды»',
    story: 'На станции разместилась часть Генерального штаба Красной армии. Для работы под землёй оборудовали отдельные помещения. Во время налётов отсюда продолжали поддерживать связь.',
    photos: ['metro-kirovskaya'], sources: [{ title: 'Мосгорнаследие · Охранное обязательство станции', url: 'https://www.mos.ru/upload/documents/files/8496/2924012023.pdf#page=1' }, { title: 'Московский транспорт · Метро в годы войны', url: 'https://i.transport.mos.ru/9may' }],
  },
  {
    id: 'dinamo', name: 'Метро «Динамо»', mapName: 'Динамо', position: [37.558,55.7898], category: 'shelter',
    period: '1941', location: 'Ленинградский проспект, у стадиона «Динамо»',
    story: 'Во время тревог станция принимала жителей окрестных кварталов. Когда на платформе не хватало места, укрывавшиеся спускались на дощатые настилы в тоннеле. Московский транспорт приводит воспоминания очевидца о ночах на «Динамо».',
    photos: ['metro-dinamo'], sources: [{ title: 'Московский транспорт · Воспоминания о метро во время налётов', url: 'https://i.transport.mos.ru/9may' }],
  },
  {
    id: 'sokolniki-hospital', name: 'Эвакогоспиталь № 5010', mapName: 'Госпиталь № 5010', position: [37.689,55.7969], category: 'hospital',
    period: '1941–1942', location: 'Улица Короленко, 2, Сокольники',
    story: 'В корпусах больницы № 14, на месте бывшего Коронационного убежища, развернули госпиталь для раненых. Он был одним из шести эвакогоспиталей, работавших в Сокольниках в 1941–1942 годах.',
    photos: ['sokolniki-hospital'], sources: [{ title: 'Мосгорнаследие · История больничного комплекса', url: 'https://www.mos.ru/upload/documents/files/9068/GIKESokolniki%29%281%29.pdf#page=9' }, 'hospitals'],
  },
  {
    id: 'electrozavod', name: 'Московский электроламповый завод', mapName: 'Электрозавод', position: [37.7056,55.7877], category: 'factory',
    period: 'Осень 1941', location: 'Электрозаводская улица, 21, Преображенское',
    story: 'Часть оборудования и работников электролампового завода отправили в эвакуацию. В сентябре 1941 года в Томск прибыли станки и 229 рабочих предприятия. Там они разворачивали производство на новом месте.',
    photos: ['electrozavod'], sources: [{ title: 'Томский государственный университет · Эвакуация электролампового завода', url: 'https://sun.tsu.ru/mminfo/000212595/000212595.pdf#page=89' }, { title: 'Мосгорнаследие · Электрозаводская улица', url: 'https://www.mos.ru/upload/documents/files/5226/IZBRANNIEVIDIMOSKVI.pdf#page=97' }],
  },
  {
    id: 'artillery-school', name: '2-я специальная артиллерийская школа', mapName: 'Артиллерийская школа', position: [37.5978,55.744], category: 'landmark',
    period: 'К началу войны', location: 'Пречистенка, 12/2, строение 8',
    story: 'В здании нынешней школы № 1231 размещалась 2-я Московская специальная артиллерийская школа. В Чертольском переулке перед зданием стоит памятник воспитанникам московских артиллерийских спецшкол, воевавшим на фронте.',
    photos: ['artillery-school-memorial'], sources: [{ title: 'Мосгорнаследие · Памятник воспитанникам артиллерийских школ', url: 'https://www.mos.ru/upload/documents/files/623/AKTGIKEPrechistenka-pamyatnikArtilleristam.pdf#page=89' }],
  },
  {
    id: 'belorussky', name: 'Белорусский вокзал', mapName: 'Белорусский вокзал', position: [37.5813,55.7775], category: 'landmark',
    period: 'С июня 1941 года', location: 'Площадь Тверская Застава',
    story: 'С Белорусского вокзала уходили эшелоны с бойцами на запад. 26 июня 1941 года перед отправлявшимися на фронт здесь прозвучала «Священная война» в исполнении ансамбля Красной армии.',
    photos: ['belorussky'], sources: [{ title: 'Одинцовский историко-краеведческий музей · Вокзал Победы', url: 'https://odinmuseum.ru/files/531.pdf#page=2' }],
  },
]

export const capitalReferences: { name: string; position: Coordinates }[] = [
  { name: 'Кремль', position: [37.6166,55.751] },
  { name: 'Киевский вокзал', position: [37.565,55.7425] },
  { name: 'Каланчёвская площадь', position: [37.6544,55.7751] },
  { name: 'Сокольники', position: [37.6705,55.8062] },
  { name: 'Лефортово', position: [37.6958,55.7622] },
  { name: 'Пресня', position: [37.554,55.7685] },
  { name: 'Замоскворечье', position: [37.6306,55.7336] },
  { name: 'Воробьёвы горы', position: [37.538,55.7115] },
  { name: 'Таганская площадь', position: [37.6547,55.7416] },
  { name: 'Даниловская слобода', position: [37.619,55.7092] },
]

export const moscowPlan = {
  source: { title: 'Архивный план Москвы 1941 года', url: 'https://commons.wikimedia.org/wiki/File:1941_German_military_map_-_Mil.-Geo.-Plan_von_Moskau_I_(Gesamtes_Stadtgebiet).jpg' },
  georeference: { title: 'Геопривязка Wikimaps Warper', url: 'https://warper.wmflabs.org/maps/4029' },
  preview: 'media/moscow-plan-1941-preview.webp',
  file: 'media/moscow-plan-1941.webp',
  // Geographic crop of the rectified sheet in the atlas projection.
  extent: { x: -30, y: -65, width: 816, height: 690 },
}

export const metroHistory = {
  title: 'История первых линий метро',
  url: 'https://news.metro.ru/letopis.html',
}

// Station locations form a schematic route. Intermediate bends in the tunnels are omitted.
export const cityMetro: { color: string; stations: readonly (readonly [string, Coordinates])[] }[] = [
  { color: '#a23f36', stations: [
    ['Сокольники', [37.6796,55.7893]], ['Красносельская', [37.6674,55.7801]],
    ['Комсомольская', [37.6557,55.7753]], ['Красные Ворота', [37.6487,55.7691]],
    ['Кировская', [37.6384,55.7651]], ['Дзержинская', [37.6277,55.7597]],
    ['Охотный Ряд', [37.6168,55.7574]], ['Библиотека имени Ленина', [37.6091,55.7522]],
    ['Дворец Советов', [37.6035,55.7449]], ['Парк культуры', [37.5935,55.7362]],
  ] },
  { color: '#365d89', stations: [
    ['Киевская', [37.5672,55.7436]], ['Смоленская', [37.5831,55.7490]],
    ['Арбатская', [37.6014,55.7521]], ['Улица Коминтерна', [37.6083,55.7526]],
    ['Площадь Революции', [37.6216,55.7566]], ['Курская', [37.6599,55.7585]],
  ] },
  { color: '#2b7056', stations: [
    ['Сокол', [37.5152,55.8052]], ['Аэропорт', [37.5328,55.8005]],
    ['Динамо', [37.5580,55.7898]], ['Белорусская', [37.5821,55.7772]],
    ['Маяковская', [37.5962,55.7698]], ['Площадь Свердлова', [37.6178,55.7588]],
  ] },
]
