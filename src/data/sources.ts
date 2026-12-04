export interface Source {
  title: string
  url: string
}

export const sources = {
  battle: { title: 'Президентская библиотека · Битва под Москвой', url: 'https://www.prlib.ru/history/2002744' },
  battleStart: { title: 'Президентская библиотека · Начало Битвы за Москву', url: 'https://www.prlib.ru/history/619587' },
  bryanskOperation: { title: 'Военно-исторический журнал · Боевые действия Брянского фронта', url: 'https://history.milportal.ru/boevye-dejstviya3-j-armii/' },
  moscowOperations: { title: 'Военно-исторический журнал · Начало Битвы за Москву', url: 'https://history.milportal.ru/k-85-letiyu-nachala-bitvy-za-moskvu/' },
  maloyaroslavetsOperation: { title: 'Президентская библиотека · Освобождение Малоярославца', url: 'https://www.prlib.ru/history/1831749' },
  kalininOperation: { title: 'ЦАМО · Донесение об освобождении Калинина', url: 'https://www.prlib.ru/item/1864605' },
  kalugaOperation: { title: 'ЦАМО · Доклад об освобождении Калуги', url: 'https://docs.historyrussia.org/ru/nodes/189254' },
  end: { title: 'Артиллерийский музей · К 80-летию окончания битвы', url: 'https://museum-artillery.ru/ru/temporal/exhibitions-archive/k-80-letiyu-okonchaniya-bitvyi-za-moskvu.html' },
  siege: { title: 'РГАСПИ · Постановление ГКО № 813', url: 'https://www.prlib.ru/item/1339595' },
  parade: { title: 'Президентская библиотека · Парад 7 ноября', url: 'https://www.prlib.ru/history/619695' },
  maps: { title: 'Президентская библиотека · Карты Московской битвы', url: 'https://www.prlib.ru/node/400106' },
  march: { title: 'Музей Мосэнерго · Оборонительные рубежи', url: 'https://www.mosenergo-museum.ru/History_of_Mosenergo/Historical_Review/8815/' },
  klin: { title: 'ЦАМО · Оперативная сводка об освобождении Клина', url: 'https://www.prlib.ru/section/1340872?page=22' },
  city: { title: 'Главархив Москвы · Документы о жизни столицы', url: 'https://www.prlib.ru/news/1383244' },
  memoir: { title: 'Главархив Москвы · «Голоса войны»', url: 'https://www.mos.ru/upload/documents/files/6655/MN_1_2025_SCREEN.pdf#page=39' },
  teens: { title: 'Вестник ПСТГУ · Московские школьники в военное время', url: 'https://periodical.pstgu.ru/pdf/files/article/ru/article_2213_date_1626182875.pdf#page=3' },
  youthWork: { title: 'О. А. Коломиец · Подростки на московских предприятиях', url: 'https://xn----7sbxcach3agmieaceq1th.xn--p1ai/sites/default/files/journals/2019-5.pdf#page=50' },
  militia: { title: 'Главархив Москвы · «80 лет битве за Москву»', url: 'https://www.prlib.ru/events/1315026' },
  metro: { title: 'Московский транспорт · Эти стены помнят', url: 'https://i.transport.mos.ru/9may' },
  metroMeeting: { title: 'Московский транспорт · Собрание на «Маяковской»', url: 'https://t.mos.ru/mostrans/all_news/124226' },
  ration: { title: 'ГАРФ · Постановление СНК СССР № 1882', url: 'https://www.prlib.ru/item/1348975' },
  hospitals: { title: 'Музей медицинского колледжа № 2 · Эвакогоспитали Сокольников', url: 'https://www.mos.ru/upload/content/files/PLANpodpisannii%281%29.pdf#page=69' },
  evacuation: { title: 'Президентская библиотека · Документы об эвакуации', url: 'https://www.prlib.ru/section/1336922' },
  zoya: { title: 'Президентская библиотека · Документы о Зое Космодемьянской', url: 'https://www.prlib.ru/section/2127586' },
  film: { title: 'Президентская библиотека · Фрагменты кинохроники', url: 'https://www.prlib.ru/node/1181392' },
  places: { title: 'Президентская библиотека · Города воинской славы', url: 'https://www.prlib.ru/news/659644' },
  letters: { title: 'Президентская библиотека · Военные письма', url: 'https://www.prlib.ru/section/2117279?page=1' },
  people: { title: 'Память народа · Поиск по документам ЦАМО', url: 'https://pamyat-naroda.ru/' },
  press: { title: 'Президентская библиотека · Документы к параду 7 ноября', url: 'https://www.prlib.ru/news/1920843' },
} satisfies Record<string, Source>

export type SourceKey = keyof typeof sources
