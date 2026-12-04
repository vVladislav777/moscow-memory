import type { Source } from './sources'

export interface Media {
  alt: string
  credit: string
  url: string
  license: string
  licenseUrl?: string
  adaptation: string
  small?: boolean
}

export const commons = (title: string) => 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(title.replaceAll(' ', '_'))
const bysa = 'https://creativecommons.org/licenses/by-sa/3.0/'
const by = 'https://creativecommons.org/licenses/by/4.0/'
const bysa4 = 'https://creativecommons.org/licenses/by-sa/4.0/'

function photo(file: string, alt: string, credit: string, license: string, licenseUrl?: string): Media {
  return { alt, credit, url: commons(file), license, licenseUrl, adaptation: 'WebP, кадрирование в экспозиции' }
}
function rian(file: string, alt: string, author: string): Media {
  return photo('RIAN archive ' + file + '.jpg', alt, author + ' / РИА Новости · ' + alt, 'CC BY-SA 3.0', bysa)
}

export const media = {
  street: { ...rian('669616 Wartime city life - Moscow in October - December 1941', 'Москвич читает газету у Кремля, 10 ноября 1941', 'А. Гаранин'), small: true },
  barricades: rian('604273 Barricades on city streets', 'Баррикады на московской улице, октябрь 1941', 'А. Шайхет'),
  parade: rian('669659 Soviet troops head to front lines after 1941 Red Square parade', 'После парада 7 ноября 1941 года', 'А. Гаранин'),
  'parade-square': photo('Military parade of 24th anniversary of October Revolution 12.jpg', 'Парад на Красной площади, 7 ноября 1941', 'А. Устинов / Главархив Москвы', 'CC BY 4.0', by),
  march: rian('60531 Soldiers on March', 'Пехотное подразделение на марше, 26 декабря 1941', 'А. Устинов'),
  medics: rian('133590 Sanitary detachment in the Moscow street, 1941', 'Санитарный отряд на Мясницкой улице, 20 ноября 1941', 'Л. Доренский'),
  factory: rian('611691 Manufacturing airbombs at Moscow plant', 'Цех московского завода, 1 декабря 1941', 'А. Устинов'),
  training: rian('669575 Battle of Moscow - Universal Military Training for residents', 'Военное обучение москвичей, 10 ноября 1941', 'А. Гаранин'),
  trenches: rian('3500 Muscovites building fortifications', 'Москвичи строят оборонительные сооружения, октябрь 1941', 'Б. Вдовенко'),
  news2: rian('67349 Red Army soldiers firing at the enemy', 'Артиллеристы Западного фронта, февраль — март 1942', 'О. Кнорринг'),
  zhukov: rian('2410 Marshal Zhukov speaking', 'Георгий Жуков выступает с трибуны, 1941', 'П. Бернштейн'),
  pilot: photo('Portrait of Zoya Kosmodemyanskaya.jpg', 'Зоя Космодемьянская, не позднее 1941', 'Главархив Москвы · Портрет Зои Космодемьянской', 'CC BY 4.0', by),
  talalikhin: photo('Viktor Talalikhin (mos.ru) 01.jpg', 'Лётчик Виктор Талалихин, 1941', 'С. Г. Коршунов / Главархив Москвы · Виктор Талалихин', 'CC BY 4.0', by),
  'bolshoi-mask': photo('Masking of Bolshoi Theatre 01.jpg', 'Маскировка Большого театра, октябрь 1941', 'Главархив Москвы · Маскировка Большого театра', 'CC BY 4.0', by),
  'bolshoi-side': photo('Moscow - 2025 - Bolshoi Theatre, side view.jpg', 'Большой театр, 17 августа 2025', 'Юрий Д.К. · Большой театр', 'CC BY 4.0', by),
  'red-mausoleum': photo('Moscow - 2026 - Lenin Mausoleum, Senate Tower.jpg', 'Сенатская башня и мавзолей на Красной площади, 17 июля 2026', 'Юрий Д.К. · Красная площадь', 'CC BY 4.0', by),
  news: photo('Очерк Таня - Лидов и Струнников.jpg', 'Газета «Правда» с очерком «Таня», 27 января 1942', 'П. Лидов, С. Струнников · «Правда» № 27', 'Общественное достояние'),
  'map-defense': photo('German Advance on Moscow, 1941.jpg', 'Карта немецкого наступления на Москву, август — декабрь 1941', 'Кафедра истории Военной академии США · Карта наступления на Москву', 'Общественное достояние'),
  'map-counter': photo('Map Soviet 1941 Winter counteroffensive.jpg', 'Карта советского зимнего контрнаступления 1941–1942', 'Кафедра истории Военной академии США · Карта зимнего контрнаступления', 'Общественное достояние'),
  letter: { alt: 'Письмо Г. К. Жукова А. А. Жданову, 2 ноября 1941', credit: 'РГАСПИ · Ф. 77. Оп. 4. Д. 48. Л. 51 · Президентская библиотека', url: 'https://www.prlib.ru/node/1733994', license: 'Служебное письмо', adaptation: 'Архивная копия, WebP' },
  'siege-doc': { alt: 'Первый лист постановления ГКО СССР № 813', credit: 'РГАСПИ · Постановление ГКО № 813 · Президентская библиотека', url: 'https://www.prlib.ru/item/1339595', license: 'Официальный документ', adaptation: 'Первый лист, WebP' },
  'mozhaysk-photo': photo('People of Mozhaisk 1942.jpg', 'Жители Можайска разбирают завалы после освобождения, 1942', 'М. Бачурин / Главархив Москвы · Можайск', 'CC BY 4.0', by),
  'tula-photo': photo('Defense of Tula in 1941 01.jpg', 'Оборона Тулы, осень — зима 1941', 'Государственный архив Тульской области · Оборона Тулы', 'Общественное достояние'),
  'volokolamsk-photo': photo('Volokolamsk (Moscow Oblast) 10.jpg', 'Волоколамск, 2010', 'Lodo27 · Волоколамск, 2010', 'CC BY-SA 3.0', bysa),
  'klin-photo': photo('Sovetskaya Square (Klin City, Moscow Oblast, Russia).jpg', 'Советская площадь Клина, 2007', 'Stoljaroff · Советская площадь Клина, 2007', 'Общественное достояние'),
  'istra-monastery': photo('Новоиерусалимский монастырь в Истре.jpg', 'Новоиерусалимский монастырь в Истре, 2023', 'Sofavstheworld · Истра, 2023', 'CC BY-SA 4.0', bysa4),
  'naro-memorial': photo('T-34-85 in Naro-Fominsk 2024-09 1726310215.jpg', 'Памятный знак защитникам Наро-Фоминска, 2024', 'Артём Светлов · Наро-Фоминск, 2024', 'CC BY 4.0', by),
  'dmitrov-photo': photo('Dmitrov Church of the Dormition 2023-09-23 8718.jpg', 'Успенский собор в Дмитрове, 2023', 'Mike1979 Russia · Дмитров, 2023', 'CC BY-SA 4.0', bysa4),
  'serpukhov-view': photo('Серпухов. Вид со смотровой площадки Соборной горы.jpg', 'Вид на Серпухов с Соборной горы, 2021', 'Sergey Sebelev · Серпухов, 2021', 'CC BY-SA 4.0', bysa4),
  'metro-meeting': { ...photo('Party leaders on Mayakovskaya.jpg', 'Заседание на станции «Маяковская», 6 ноября 1941', 'Главархив Москвы / Mos.ru · Заседание на «Маяковской»', 'CC BY 4.0', by) },
  'metro-mayakovskaya': photo('Mayakovskaya Metro Moscow.jpg', 'Станция «Маяковская», 19 сентября 1985', 'Дон Монтгомери / ВМС США · «Маяковская», 1985', 'Общественное достояние'),
  'metro-kurskaya': { ...photo('Library on Kurskaya metro station.jpg', 'Библиотека на станции «Курская», 1941', 'Главархив Москвы / Mos.ru · Библиотека на «Курской»', 'CC BY 4.0', by), url: 'https://www.mos.ru/news/item/153515073/' },
  'metro-kurskaya-hall': photo('Kurskaya APL Moscow Metro.jpg', 'Зал станции «Курская», 2008', 'Denghu · «Курская», 2008', 'CC BY 3.0', 'https://creativecommons.org/licenses/by/3.0/'),
  'zis-workers': { ...photo('ZIS workers on Great Patriotic War.jpg', 'Рабочие у конвейера ЗИС, 26 декабря 1941', 'А. Устинов / Главархив Москвы / Mos.ru · Рабочие ЗИС', 'CC BY 4.0', by), url: 'https://www.mos.ru/news/item/89653073/' },
  trekhgorka: photo('Moscow Rochdelskaya15s16 4942.jpg', 'Исторический корпус Трёхгорной мануфактуры, 2016', 'Ludvig14 · Трёхгорная мануфактура, 2016', 'CC BY-SA 4.0', bysa4),
  kalibr: photo('Moscow, Godovikova 9, redevelopment of former Kalibr plant area (22159956222).jpg', 'Территория бывшего завода «Калибр», 2015', 'Gennady Grachev · Бывшая территория «Калибра», 2015', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/'),
  'pvo-pushkin': rian('43140 Barrage balloon above the Pushkin monument', 'Аэростат у памятника Пушкину, 10 декабря 1941', 'Н. Грановский'),
  'pvo-roof': photo('PVO in 1941 in Moscow 01.jpg', 'Сбитый самолёт на площади Свердлова, август 1941', 'А. Устинов / Главархив Москвы / Mos.ru · Выставка на площади Свердлова', 'CC BY 4.0', by),
  kaluzhskaya: photo('Fortification on Bolshaya Kaluzhskaya Street.jpg', 'Устройство заграждений на Большой Калужской, ноябрь 1941', 'А. Устинов / Главархив Москвы / Mos.ru · Большая Калужская улица', 'CC BY 4.0', by),
  'city-blitz': photo('1941-air-raid-alarm-interrupts-performance-Orfenov.jpg', 'Солист Анатолий Орфенов во время воздушной тревоги, 1941–1942', 'Е. Явно / Архив Музыкального театра им. Станиславского и Немировича-Данченко / Mos.ru', 'CC BY 4.0', by),
  kryukovo: rian('61382 Horse patrol in a street of Kryukovo village in the Moscow suburbs', 'Конный патруль в Крюкове, 20 декабря 1941', 'В. Кинеловский'),
  'moscow-defense': photo('Оборона Москвы. 30 сентября - 5 декабря.jpg', 'Историческая схема обороны Москвы, сентябрь — декабрь 1941', 'Минобороны России · Схема обороны Москвы', 'CC BY 4.0', by),
  'army-1941': photo('Air defense with Red Army Theatre.jpg', 'Зенитная батарея у замаскированного Театра Красной Армии, 1941', 'Главархив Москвы · Площадь Коммуны', 'CC BY 4.0', by),
  'army-now': photo('20220613 Building of Russian Army Theatre 01.jpg', 'Театр Российской Армии на Суворовской площади, 2022', 'Sergey A. · Театр Российской Армии', 'CC BY 4.0', by),
  'manege-1941': photo('Masking of Moscow Manege.jpg', 'Замаскированное здание московского Манежа, 1941', 'Главархив Москвы · Маскировка Манежа', 'CC BY 4.0', by),
  'manege-now': photo('Moscow Manege - 2024.jpg', 'Московский Манеж, 2024', 'Юрий Д.К. · Московский Манеж', 'CC BY 4.0', by),
  'planetarium-1941': photo('Moscow Planetarium on air defense.jpg', 'Зенитное орудие у Московского планетария, 1941', 'Н. Грановский / Главархив Москвы · Московский планетарий', 'CC BY 4.0', by),
  'planetarium-now': photo('20260401 Moscow planetarium.jpg', 'Московский планетарий, 1 апреля 2026', 'Sergey A. · Московский планетарий', 'CC BY 4.0', by),
  'maly-1941': photo('Defence meeting on Maly Theatre.jpg', 'Занятие оборонного кружка в Малом театре, 29 сентября 1941', 'Б. Вдовенко / Главархив Москвы · Малый театр', 'CC BY 4.0', by),
  'maly-now': photo('Moscow - 2025 - Maly Theatre.jpg', 'Здание Малого театра, 30 августа 2025', 'Юрий Д.К. · Малый театр', 'CC BY 4.0', by),
  'spasskaya-1941': rian('585208 Red Square, Moscow', 'Красная площадь и Спасская башня, 10 сентября 1941', 'А. Гаранин'),
  'spasskaya-now': photo('Moscow - 2025 - Spasskaya Tower.jpg', 'Спасская башня с Красной площади, 30 августа 2025', 'Юрий Д.К. · Спасская башня', 'CC BY 4.0', by),
  'metro-mayakovskaya-now': photo('Mayakovskaya metro station 04.03.2025 - 01.jpg', 'Центральный зал станции «Маяковская», 4 марта 2025', 'Sergey A. · «Маяковская»', 'CC BY 4.0', by),
  'metro-dinamo': photo('Dinamo metro station in Moscow.jpg', 'Зал метро «Динамо», 2008', 'Aborisov · Станция «Динамо»', 'Общественное достояние'),
  'metro-kirovskaya': { ...photo('Vestibule of Kirovskaya on end 1930s.jpg', 'Вестибюль станции «Кировская», 1938', 'Главархив Москвы / Mos.ru · Вестибюль «Кировской»', 'CC BY 4.0', by), url: 'https://www.mos.ru/news/item/134151073/' },
  'sokolniki-hospital': photo('Municipal Album 1.089b Coronation hospice.jpg', 'Коронационное убежище, будущая площадка госпиталя, 1913', 'Альбом зданий Московского городского управления, 1913 · РГБ', 'Общественное достояние'),
  electrozavod: photo('Moscow Elektrozavodskaya Street 21 2025-02 608.jpg', 'Исторический корпус Электрозавода, 2025', 'Артём Светлов · Электрозаводская улица, 21', 'CC BY 4.0', by),
  'artillery-school-memorial': photo('Monument to the pupils of Moscow special artillery schools who showed courage and heroism in the Great Patriotic War of 1941-1945..jpg', 'Памятник воспитанникам артиллерийских школ на Пречистенке, 2020', 'Maria Thunderrr · Памятник воспитанникам артиллерийских школ', 'CC BY-SA 4.0', bysa4),
  belorussky: photo('Belorussky Rail Terminal 2023-06-11 4580.jpg', 'Белорусский вокзал, 2023', 'Mike1979 Russia · Белорусский вокзал', 'CC BY-SA 3.0', bysa),
  'map-november': photo('Клинско-Солнечногорская оборонительная операция. 15 ноября - 5 декабря 1941 г.jpg', 'Схема Клинско-Солнечногорской оборонительной операции', 'Минобороны России · Клинско-Солнечногорская операция', 'CC BY 4.0', by),
} satisfies Record<string, Media>

export type MediaKey = keyof typeof media

export interface NewsreelClip {
  id: string
  title: string
  date: string
  duration: string
  description: string
  file: string
  poster: string
  source: Source
  timecode?: string
  coverCredit?: MediaKey
}

export const moscowDefenceFilm: Source = {
  title: '«Разгром немецких войск под Москвой» · И. Копалин, Л. Варламов, 1942',
  url: commons('Разгром немецких войск под Москвой (1942) документальный фильм.webm'),
}

export const newsreelClips: readonly [NewsreelClip, ...NewsreelClip[]] = [
  {
    id: 'parade',
    title: 'Парад на Красной площади',
    date: '7 ноября 1941',
    duration: '0:18',
    description: 'Колонны Красной армии проходят по Красной площади. Съёмка Центральной студии кинохроники.',
    file: 'media/parade-1941.mp4',
    poster: 'media/parade-square.webp',
    coverCredit: 'parade-square',
    source: { title: 'Центральная студия кинохроники · П. Касаткин, Т. Бунимович', url: commons('Red Square military parade November 7, 1941.ogv') },
  },
  {
    id: 'barricades',
    title: 'Москва строит укрепления',
    date: 'Осень 1941',
    duration: '0:33',
    description: 'Москвичи наполняют мешки песком, складывают из них баррикады и копают рвы.',
    file: 'media/newsreel-barricades.mp4',
    poster: 'media/newsreel-barricades.webp',
    source: moscowDefenceFilm,
    timecode: '02:37–03:10',
  },
  {
    id: 'workers',
    title: 'В заводском цехе',
    date: 'Осень 1941',
    duration: '0:17',
    description: 'В заводских цехах готовят боеприпасы. В кадре работницы у станков и ряды обработанных деталей.',
    file: 'media/newsreel-workers.mp4',
    poster: 'media/newsreel-workers.webp',
    source: moscowDefenceFilm,
    timecode: '05:33–05:50',
  },
  {
    id: 'counteroffensive',
    title: 'Зимнее контрнаступление',
    date: 'Декабрь 1941',
    duration: '0:28',
    description: 'Советские танки идут через заснеженное поле. Этот эпизод следует за титрами о начале контрнаступления войск Западного фронта.',
    file: 'media/newsreel-counteroffensive.mp4',
    poster: 'media/newsreel-counteroffensive.webp',
    source: moscowDefenceFilm,
    timecode: '24:25–24:53',
  },
]

export const paradeFilm = {
  stream: 'https://streammtk.prlib.ru/6818.mp4',
  source: { title: 'РГАКФД · «XXIV-й Октябрь» · Президентская библиотека', url: 'https://www.prlib.ru/item/1428506' },
}
