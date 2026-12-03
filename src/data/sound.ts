export const soundscapes = {
  intro: { title: 'Москва перед зимой', effects: 'street', music: 'intro' },
  defense: { title: 'Зимняя оборона', effects: 'winter', music: null },
  counter: { title: 'Контрнаступление', effects: 'winter', music: 'counter' },
  map: { title: 'Карта обороны', effects: 'radio', music: null },
  youth: { title: 'Тебе 17 лет', effects: 'clock', music: 'piano' },
  factory: { title: 'Заводской цех', effects: 'machines', music: null },
  metro: { title: 'Под землёй', effects: 'underground', music: null },
  archive: { title: 'В архиве', effects: 'pages', music: null },
  silence: { title: 'Тишина', effects: null, music: null },
} as const

export type SoundScene = keyof typeof soundscapes
export type SoundTrack = Exclude<(typeof soundscapes)[SoundScene]['effects' | 'music'], null>

export const soundCredit = 'Музыка и эффекты созданы для выставки. Это современная звуковая реконструкция. Кинохроника парада представлена без звуковой дорожки.'

export const chapters = [
  { id: 'top', name: 'Вступление', scene: 'intro' },
  { id: 'chronicle', name: 'От обороны к наступлению', scene: 'defense' },
  { id: 'timeline', name: 'Хронология', scene: 'defense' },
  { id: 'map', name: 'Карта обороны', scene: 'map' },
  { id: 'youth', name: 'Тебе 17 лет', scene: 'youth' },
  { id: 'city', name: 'Город в тылу', scene: 'factory' },
  { id: 'faces', name: 'Лица истории', scene: 'silence' },
  { id: 'archive', name: 'Цифровой архив', scene: 'archive' },
  { id: 'compare', name: 'Тогда и сейчас', scene: 'silence' },
  { id: 'quiz', name: 'Проверка знаний', scene: 'silence' },
  { id: 'memory', name: 'Память', scene: 'silence' },
  { id: 'sources', name: 'Источники', scene: 'silence' },
] as const satisfies readonly { id: string; name: string; scene: SoundScene }[]

export type Chapter = (typeof chapters)[number]
