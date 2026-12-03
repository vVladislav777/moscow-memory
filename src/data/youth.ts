import type { MediaKey } from './media'
import type { Source } from './sources'

type YouthStory = {
  topic: string
  name: string
  setting: string
  title: string
  text: string
  photo: MediaKey
  portrait?: boolean
  source: Source
  document?: Source
}

const irina: Source = {
  title: 'Воспоминания Ирины Дёминой · «Вечерняя Москва»',
  url: 'https://vm.ru/society/810410-skvoz-strah-i-slezy-kak-moskovskie-shkolniki-pomogali-rodine-borotsya-s-fashizmom',
}
const sokolov: Source = {
  title: 'Воспоминания Андрея Соколова · архив «Аргументов и фактов»',
  url: 'https://archive.aif.ru/archive/1719500',
}
const semichkovski: Source = {
  title: 'Интервью Юрия Семичковского · «Вечерняя Москва»',
  url: 'https://vm.ru/society/810410-skvoz-strah-i-slezy-kak-moskovskie-shkolniki-pomogali-rodine-borotsya-s-fashizmom',
}

export const youthStories: YouthStory[] = [
  {
    topic: 'Учёба', name: 'Зоя Космодемьянская', setting: '17 лет · Школа № 201',
    title: 'Девятый класс',
    text: 'В 1941 году Зоя окончила девятый класс московской школы № 201. Её одноклассник Владимир Белокунь в феврале 1942-го записал давнее школьное воспоминание. Когда он попал в больницу со скарлатиной, сестра принесла ему сложенную вчетверо записку от класса. Она была написана Зоиной рукой.',
    photo: 'pilot', portrait: true,
    source: { title: 'Запись воспоминаний В. И. Белокуня, 7 февраля 1942', url: 'https://1941-1942.ru/vospominaniya-uchenika-shkoly-201-g-moskvy-v-i-belokunya-ob-odnoklassnitse-zoe-kosmodemyanskoj-7-fevralya-1942-g/' },
    document: { title: 'Дневник Зои и воспоминания школьных друзей · РГАСПИ', url: 'https://www.docs.historyrussia.org/ru/nodes/296567-zoya-kosmodemyanskaya' },
  },
  {
    topic: 'Работа на заводах', name: 'Андрей и Юрий Соколовы', setting: '15 лет · Завод «Искра»',
    title: 'Смена у станка',
    text: '18 ноября 1941 года братья-близнецы устроились учениками сверловщика на Московский инструментальный завод «Искра». Андрей вспоминал длинную дорогу на трамвае и чередование дневных и ночных смен. В ночной перерыв ребята успевали вздремнуть прямо на верстаке.',
    photo: 'zis-workers',
    source: sokolov,
  },
  {
    topic: 'Помощь раненым', name: 'Ирина Дёмина', setting: '15 лет · Московский госпиталь',
    title: 'Читать письма вслух',
    text: 'Ирина окончила восьмой класс и собиралась провести лето у родственников. Когда началась война, она помогала в госпитале. Другие девушки переносили раненых, а Ирина читала бойцам письма из дома и разговаривала с ними, чтобы отвлечь их от боли.',
    photo: 'medics',
    source: irina,
  },
  {
    topic: 'Семья', name: 'Ирина Дёмина', setting: '15 лет · Эвакуация',
    title: 'Дорога к родным',
    text: 'Осенью 1941 года Ирину отправили из Москвы в Вологодскую область. Там она продолжала учиться и работала в колхозе. По ночам они с дедушкой возили зерно на станцию. Дедушка не умел писать, и бумаги за него заполняла Ирина.',
    photo: 'street',
    source: irina,
    document: { title: 'Постановление об эвакуации московских детей, 10 сентября 1941 · РГАСПИ', url: 'https://www.prlib.ru/item/1339253' },
  },
  {
    topic: 'Повседневная жизнь', name: 'Андрей Соколов', setting: '14 лет · Басманный район',
    title: 'Окна в полосках бумаги',
    text: 'В начале августа Андрей с братом вернулся в Москву из Тульской области. Один из налётов мальчики переждали дома. Андрей запомнил погашенный свет, бумажные полоски на стёклах и осколки, которые упали на балкон из-за работы соседней зенитной батареи.',
    photo: 'pvo-pushkin',
    source: sokolov,
  },
  {
    topic: 'Участие в обороне', name: 'Юрий Семичковский', setting: '14 лет · Подмосковье',
    title: 'Земляные работы под Волоколамском',
    text: 'Юрию было четырнадцать, когда он стал помощником слесаря на московском заводе № 828. Осенью 1941 года его и других ребят с предприятия отправили под Волоколамск рыть окопы. По его воспоминаниям, через два дня они вернулись в цех.',
    photo: 'trenches',
    source: semichkovski,
  },
]
