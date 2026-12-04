import type { SourceKey } from './sources'
import type { MediaKey } from './media'

export type Phase = 'defense' | 'counter' | 'rear'
export type PlaceId = 'moscow' | 'volokolamsk' | 'mozhaysk' | 'klin' | 'istra' | 'naro' | 'dmitrov' | 'serpukhov' | 'tula' | 'kryukovo'
  | 'vyazma' | 'bryansk' | 'kalinin' | 'kashira' | 'yakhroma' | 'kaluga' | 'maloyaroslavets'

export interface CampaignEvent {
  id: string
  shortDate: string
  date: string
  year: string
  title: string
  text: string
  detail: string
  places: PlaceId[]
  phase: Phase
  source: SourceKey
  photo: MediaKey
}

export const events: CampaignEvent[] = [
  {
    id: 'typhoon', shortDate: '30 сент.', date: '30 сентября', year: '1941', title: 'Начало битвы',
    text: 'Немецкие войска начали наступление на брянском направлении. 2 октября последовал удар на вяземском направлении. Так началась операция «Тайфун» и оборонительный период битвы за Москву.',
    detail: 'После окружений под Вязьмой и Брянском на подступах к столице пришлось спешно восстанавливать оборону.',
    places: ['mozhaysk', 'volokolamsk', 'naro'], phase: 'defense', source: 'battle', photo: 'barricades',
  },
  {
    id: 'siege', shortDate: '20 окт.', date: '20 октября', year: '1941', title: 'Город на осадном положении',
    text: 'Постановление ГКО от 19 октября вводило осадное положение в Москве и прилегающих районах с 20 октября. На городских улицах строили заграждения, предприятия и учреждения частично эвакуировали.',
    detail: 'Фронт приблизился к городу, и оборона стала частью повседневной жизни москвичей.',
    places: ['moscow', 'mozhaysk'], phase: 'rear', source: 'siege', photo: 'street',
  },
  {
    id: 'parade', shortDate: '7 нояб.', date: '7 ноября', year: '1941', title: 'Парад на Красной площади',
    text: 'Военный парад состоялся в столице, к которой приближался фронт. По Красной площади прошли воинские части и военная техника. В условиях осады парад стал публичным свидетельством того, что Москва продолжает сопротивление.',
    detail: 'Накануне торжественное собрание провели под землёй, на станции метро «Маяковская».',
    places: ['moscow'], phase: 'rear', source: 'parade', photo: 'parade',
  },
  {
    id: 'november', shortDate: '15 нояб.', date: '15 ноября', year: '1941', title: 'Последний рывок к столице',
    text: 'Немецкое командование возобновило наступление. На северо-западе противник занял Клин и Истру и вышел к каналу Москва — Волга в районе Яхромы. На юге продолжалась оборона Тулы.',
    detail: 'К концу ноября Красная армия начала наносить контрудары севернее и южнее Москвы.',
    places: ['klin', 'istra', 'dmitrov', 'tula', 'naro', 'serpukhov'], phase: 'defense', source: 'march', photo: 'medics',
  },
  {
    id: 'counter', shortDate: '5 дек.', date: '5 декабря', year: '1941', title: 'Начало контрнаступления',
    text: '5 декабря в наступление перешли войска Калининского фронта. 6 декабря к ним присоединились соединения Западного и правого крыла Юго-Западного фронтов. Немецкие войска начали отступать от столицы.',
    detail: 'Клин освободили 15 декабря. К концу месяца советские части также вернули Волоколамск и Наро-Фоминск.',
    places: ['klin', 'istra', 'volokolamsk', 'naro', 'tula'], phase: 'counter', source: 'battle', photo: 'march',
  },
  {
    id: 'mozhaysk', shortDate: '20 янв.', date: '20 января', year: '1942', title: 'Освобождение Можайска',
    text: 'После декабрьского контрнаступления Красная армия продолжила наступать к западу от Москвы. 20 января советские войска освободили Можайск, занятый противником в октябре.',
    detail: 'Линия фронта отодвинулась от Москвы, но бои на западном направлении продолжались.',
    places: ['mozhaysk'], phase: 'counter', source: 'end', photo: 'mozhaysk-photo',
  },
  {
    id: 'end', shortDate: '20 апр.', date: '20 апреля', year: '1942', title: 'Завершение Московской битвы',
    text: '20 апреля советские войска получили приказ перейти к обороне. Этой датой завершают Московскую битву, начавшуюся осенью 1941 года.',
    detail: 'Оборона столицы и последующее наступление сорвали планы германского командования захватить Москву.',
    places: [], phase: 'counter', source: 'end', photo: 'news2',
  },
]

interface Place {
  id: PlaceId
  name: string
  lat: number
  lon: number
  phases: Phase[]
  date: string
  text: string
  source: SourceKey
  image: MediaKey
  related: string
  labelLeft?: boolean
}

export const places: Place[] = [
  { id: 'moscow', name: 'Москва', lat: 55.7558, lon: 37.6176, phases: ['rear', 'defense'], date: '20 октября — 7 ноября 1941', text: 'Осенью в городе ввели осадное положение. На улицах возводили баррикады, а станции метро использовали как укрытия. 7 ноября на Красной площади прошёл военный парад.', source: 'parade', image: 'street', related: 'parade' },
  { id: 'volokolamsk', name: 'Волоколамск', lat: 56.037, lon: 35.958, phases: ['defense', 'counter'], date: 'Октябрь — декабрь 1941', text: 'Волоколамское направление прикрывали части 16-й армии. В октябре здесь шли бои на Можайской линии обороны. В декабре город вернули советские войска.', source: 'march', image: 'volokolamsk-photo', related: 'counter', labelLeft: true },
  { id: 'mozhaysk', name: 'Можайск', lat: 55.501, lon: 36.027, phases: ['defense', 'counter'], date: 'Осень 1941 — январь 1942', text: 'Можайское направление было одним из основных на западных подступах к столице. Бои шли в том числе на Бородинском поле. Можайск освободили 20 января 1942 года.', source: 'end', image: 'mozhaysk-photo', related: 'mozhaysk', labelLeft: true },
  { id: 'klin', name: 'Клин', lat: 56.332, lon: 36.728, phases: ['defense', 'counter'], date: '15 декабря 1941', text: 'Клин оказался под оккупацией в конце ноября. О его освобождении 15 декабря сообщила оперативная сводка штаба Западного фронта № 343.', source: 'klin', image: 'klin-photo', related: 'counter' },
  { id: 'istra', name: 'Истра', lat: 55.914, lon: 36.860, phases: ['defense', 'counter'], date: 'Конец ноября — декабрь 1941', text: 'В конце ноября немецкие войска заняли Истру. В декабре Красная армия вернула город в ходе наступления западнее Москвы.', source: 'maps', image: 'istra-monastery', related: 'counter' },
  { id: 'naro', name: 'Наро-Фоминск', lat: 55.386, lon: 36.735, phases: ['defense', 'counter'], date: 'Осень — декабрь 1941', text: 'Река Нара стала важным ориентиром обороны. Бои в районе Наро-Фоминска сдерживали продвижение по юго-западному направлению. В декабре город освободили.', source: 'places', image: 'naro-memorial', related: 'november' },
  { id: 'dmitrov', name: 'Дмитров', lat: 56.344, lon: 37.520, phases: ['defense'], date: 'Конец ноября 1941', text: 'Возле Дмитрова, в районе Яхромы, бои шли у канала Москва — Волга. Перемиловская высота на восточном берегу стала одним из мест обороны на северном направлении.', source: 'places', image: 'dmitrov-photo', related: 'november' },
  { id: 'kryukovo', name: 'Крюково', lat: 55.981, lon: 37.173, phases: ['defense', 'counter'], date: 'Конец ноября — начало декабря 1941', text: 'У станции Крюково шли бои на северо-западных подступах к Москве. В начале декабря советские войска заняли Крюково. Конный патруль на снимке появился здесь уже после боёв.', source: 'battle', image: 'kryukovo', related: 'november' },
  { id: 'serpukhov', name: 'Серпухов', lat: 54.915, lon: 37.413, phases: ['defense'], date: 'Осень 1941', text: 'Серпуховское направление прикрывало подступы к столице с юго-запада. Бои на этом участке связывали оборону Наро-Фоминского и Тульского направлений.', source: 'maps', image: 'serpukhov-view', related: 'november' },
  { id: 'tula', name: 'Тула', lat: 54.193, lon: 37.617, phases: ['defense', 'counter'], date: 'Октябрь — декабрь 1941', text: 'Оборона Тулы осложнила попытку обойти Москву с юга. С началом декабрьского контрнаступления советские части отбросили немецкие войска от города.', source: 'battle', image: 'tula-photo', related: 'counter' },
  { id: 'vyazma', name: 'Вязьма', lat: 55.2104, lon: 34.3000, phases: ['defense'], date: 'Октябрь 1941', text: 'У Вязьмы сомкнулись северная и южная группировки немецких войск. К 7 октября несколько советских армий оказались в окружении. Посмотри, как эти два удара сходятся на карте начала наступления.', source: 'battleStart', image: 'map-defense', related: 'typhoon' },
  { id: 'bryansk', name: 'Брянск', lat: 53.2422, lon: 34.3662, phases: ['defense'], date: '30 сентября — 6 октября 1941', text: 'Операция «Тайфун» началась на брянском направлении. Немецкие соединения продвинулись к Орлу и обошли Брянск с юго-востока. Город был занят 6 октября.', source: 'bryanskOperation', image: 'map-defense', related: 'typhoon' },
  { id: 'kalinin', name: 'Калинин', lat: 56.859, lon: 35.9203, phases: ['defense', 'counter'], date: 'Октябрь — декабрь 1941', text: 'Калинин, нынешняя Тверь, находился на северном фланге Московской битвы. В декабре войска Калининского фронта участвовали в контрнаступлении. Город освободили 16 декабря.', source: 'kalininOperation', image: 'map-counter', related: 'counter' },
  { id: 'yakhroma', name: 'Яхрома', lat: 56.2903, lon: 37.4838, phases: ['defense'], date: 'Конец ноября 1941', text: 'У Яхромы шли бои за переправу через канал Москва — Волга и Перемиловскую высоту, расположенную на восточном берегу.', source: 'moscowOperations', image: 'dmitrov-photo', related: 'november' },
  { id: 'kashira', name: 'Кашира', lat: 54.8378, lon: 38.1500, phases: ['defense'], date: 'Конец ноября 1941', text: 'Кашира стояла на южном направлении, по которому немецкие войска пытались обойти Тулу. В конце ноября Красная армия нанесла контрудар в районе Каширы.', source: 'moscowOperations', image: 'map-defense', related: 'november' },
  { id: 'kaluga', name: 'Калуга', lat: 54.5104, lon: 36.2595, phases: ['defense', 'counter'], date: '30 декабря 1941', text: 'Калуга была одним из узлов Можайской линии обороны. Во время контрнаступления к городу выдвигались части 50-й армии. Калугу освободили 30 декабря.', source: 'kalugaOperation', image: 'map-counter', related: 'counter' },
  { id: 'maloyaroslavets', name: 'Малоярославец', lat: 55.0125, lon: 36.4595, phases: ['defense', 'counter'], date: '2 января 1942', text: 'Малоярославец был одним из узлов обороны на юго-западном направлении. В ходе контрнаступления 43-я армия продвигалась к городу через район Балабанова.', source: 'maloyaroslavetsOperation', image: 'map-counter', related: 'counter', labelLeft: true },
]

