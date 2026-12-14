import { restActivities } from '../data/restActivities.ts'
import { emotions } from '../data/emotions.ts'
import { pictureBooks } from '../data/pictureBooks.ts'
import { games } from '../data/playground.ts'

export const areas = [
  { id: 'emotions', icon: 'book', title: '情緒圖書館', description: '認識六種心情，聽聽身體的小提醒。' },
  { id: 'stories', icon: 'house', title: '故事探索屋', description: '走進校園故事，想想感受和下一步。' },
  { id: 'activities', icon: 'water', title: '心情休憩池', description: '慢慢呼吸，找一個舒服的休息方式。' },
  { id: 'garden', icon: 'sprout', title: '我的秘密花園', description: '種下學習旅途中收集到的種子。' },
] as const

const routes = new Set<string>([
  'progress', 'garden/catalog', 'journal', 'play',
  ...games.map(({ id }) => `play/${id}`),
  ...areas.map(({ id }) => id),
  ...emotions.map(({ id }) => `emotions/${id}`),
  ...pictureBooks.map(({ id }) => `stories/${id}`),
  ...restActivities.map(({ id }) => `activities/${id}`),
])

export function getGardenRoute(hash: string) {
  const path = hash.replace(/^#\/?/, '')
  return routes.has(path) ? path : ''
}

export function collectionMessage(count: number) {
  if (count >= 15) return '完成小小情緒研究所植物收藏'
  if (count >= 11) return '花園越來越熱鬧'
  if (count >= 6) return '花園逐漸豐富'
  if (count >= 1) return '花園開始有了新生命'
  return '花園等待探索'
}
