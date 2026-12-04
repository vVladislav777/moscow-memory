export const soundscapes = {
  intro: { title: 'Москва перед зимой', effects: null },
  defense: { title: 'Зимняя оборона', effects: 'winter' },
  counter: { title: 'Контрнаступление', effects: 'winter' },
  map: { title: 'Карта обороны', effects: 'radio' },
  youth: { title: 'Тебе 17 лет', effects: 'clock' },
  factory: { title: 'Заводской цех', effects: 'machines' },
  metro: { title: 'Под землёй', effects: 'underground' },
  archive: { title: 'В архиве', effects: 'pages' },
  silence: { title: 'Тишина', effects: null },
} as const

export type SoundScene = keyof typeof soundscapes
export type EffectTrack = Exclude<(typeof soundscapes)[SoundScene]['effects'], null>

export const themeSong = {
  title: '«Тёмная ночь»',
  artist: 'Марк Бернес',
  embed: 'https://rutube.ru/play/embed/fe515da8da68dd2e1312cd99b4478b7e/?autoplay=true&autostartmute=false&q=360',
  source: { title: 'Запись на RUTUBE · «Вести-Орёл»', url: 'https://rutube.ru/video/fe515da8da68dd2e1312cd99b4478b7e/' },
  catalogue: { title: '«Тёмная ночь» · Президентская библиотека', url: 'https://www.prlib.ru/item/456596' },
}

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
