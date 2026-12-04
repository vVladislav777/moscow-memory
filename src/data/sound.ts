export const soundscapes = {
  intro: { title: 'Москва перед зимой', effects: null, music: 'march' },
  defense: { title: 'Зимняя оборона', effects: 'winter', music: null },
  counter: { title: 'Контрнаступление', effects: 'winter', music: 'march' },
  map: { title: 'Карта обороны', effects: 'radio', music: null },
  youth: { title: 'Тебе 17 лет', effects: 'clock', music: null },
  factory: { title: 'Заводской цех', effects: 'machines', music: null },
  metro: { title: 'Под землёй', effects: 'underground', music: null },
  archive: { title: 'В архиве', effects: 'pages', music: null },
  silence: { title: 'Тишина', effects: null, music: null },
} as const

export type SoundScene = keyof typeof soundscapes
export type SoundTrack = Exclude<(typeof soundscapes)[SoundScene]['effects' | 'music'], null>

export type EffectTrack = Exclude<SoundTrack, 'march'>

export const marchRecording = {
  file: 'media/internationale-1977.mp3',
  source: {
    title: '«Интернационал» Пьера Дегейтера · Оркестр Министерства обороны СССР под управлением Н. М. Назарова, 1977',
    url: 'https://commons.wikimedia.org/wiki/File:The_Internationale_(1977_instrumental).ogg',
  },
}

export const soundCredit = 'Звучит «Интернационал», государственный гимн СССР в 1941 году. Оркестровая запись 1977 года. Шумовые эффекты созданы для выставки.'

export const chapters = [
  { id: 'top', name: 'Вступление', scene: 'intro' },
  { id: 'chronicle', name: 'От обороны к наступлению', scene: 'defense' },
  { id: 'timeline', name: 'Хронология', scene: 'defense' },
  { id: 'map', name: 'Карта обороны', scene: 'map' },
  { id: 'youth', name: 'Тебе 17 лет', scene: 'youth' },
  { id: 'city', name: 'Город в тылу', scene: 'factory' },
  { id: 'faces', name: 'Лица истории', scene: 'silence' },
  { id: 'newsreel', name: 'Кинохроника', scene: 'silence' },
  { id: 'archive', name: 'Цифровой архив', scene: 'archive' },
  { id: 'compare', name: 'Тогда и сейчас', scene: 'silence' },
  { id: 'quiz', name: 'Проверка знаний', scene: 'silence' },
  { id: 'memory', name: 'Память', scene: 'silence' },
  { id: 'sources', name: 'Источники', scene: 'silence' },
] as const satisfies readonly { id: string; name: string; scene: SoundScene }[]

export type Chapter = (typeof chapters)[number]
