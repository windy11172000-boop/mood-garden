import type { PlantId } from '../types/materials.ts'
import { plants } from './plants.ts'

export const extraPlants = [
  ['iris', '鳶尾花', '向外翻的花瓣像舒展的翅膀。', '我可以慢慢說出自己的感受。'],
  ['lotus', '蓮花', '花苞在挺直的花梗上，一瓣一瓣打開。', '我可以先停一下再決定。'],
  ['orchid', '蘭花', '弧形花梗掛著像蝴蝶一樣的花。', '我願意聽聽不同的想法。'],
  ['camellia', '山茶花', '圓圓的花瓣一層一層疊起來。', '我可以給自己一點時間。'],
  ['violet', '紫羅蘭', '幾朵小花沿著高高的花梗排開。', '需要幫忙時，我可以開口。'],
  ['poppy', '虞美人', '薄薄的花瓣托著一顆深色的花心。', '我可以選擇安全的做法。'],
  ['jasmine', '茉莉花', '小小的白花像枝頭的星星。', '我願意先問問對方需要什麼。'],
  ['oxalis', '酢漿草', '三片心形小葉像一起撐開的傘。', '我可以照自己的步調練習。'],
  ['echeveria', '石蓮花', '厚厚的葉片向外張開，像一朵蓮花。', '每一種心情都值得被照顧。'],
] as const

const encouragements = [
  '我可以分享今天開心的事。', '難過的時候，我可以找人陪我。', '生氣時，我可以先放下手上的東西。',
  '害怕時，我可以找一位信任的大人。', '我可以留一點時間安靜坐著。', '我可以從一小步開始。',
  '我能說出需要，也能聽別人說。', '陪伴之前，我可以先問一問。', '一次考試之後，還有下一次練習。',
  '緊張時，我可以看看手上的提示卡。', '我可以說「請停一下」。', '不同的想法也能一起討論。',
  '我可以照舒服的速度呼吸。', '我可以想一想自己需要什麼。', '我可以用一句溫柔的話陪自己。',
]

export const dailyMissions = [
  { id: 'emotion', name: '認識一種情緒', area: 'emotions', seed: 'iris' },
  { id: 'story', name: '完成一篇故事', area: 'stories', seed: 'lotus' },
  { id: 'activity', name: '做一次休憩活動', area: 'activities', seed: 'orchid' },
] as const

export const badges = [
  { id: 'body-signals', name: '心情觀察員', hint: '完成 3 個情緒圖鑑任務', kind: 'emotion', count: 3, seed: 'camellia' },
  { id: 'emotion-words', name: '感受記錄員', hint: '完成 6 個情緒圖鑑任務', kind: 'emotion', count: 6, seed: 'violet' },
  { id: 'perspectives', name: '換位小讀者', hint: '完成 3 篇校園故事', kind: 'story', count: 3, seed: 'poppy' },
  { id: 'safe-choices', name: '安全行動研究員', hint: '完成 6 篇校園故事', kind: 'story', count: 6, seed: 'jasmine' },
  { id: 'rest-practice', name: '自我照顧練習生', hint: '完成 2 種休憩活動', kind: 'activity', count: 2, seed: 'oxalis' },
  { id: 'rest-toolkit', name: '休憩工具收藏家', hint: '完成 3 種休憩活動', kind: 'activity', count: 3, seed: 'echeveria' },
] as const

export type DailyMissionId = typeof dailyMissions[number]['id']
export type BadgeId = typeof badges[number]['id']

export const plantCatalog = [
  ...plants.map((plant, index) => ({ ...plant, encouragement: encouragements[index], hint: '' })),
  ...extraPlants.map(([id, name, description, encouragement]) => {
    const mission = dailyMissions.find(({ seed }) => seed === id)
    const badge = badges.find(({ seed }) => seed === id)
    return { id, name, description, encouragement, taskId: undefined,
      hint: mission ? `首次領取「${mission.name}」每日任務獎勵` : `領取「${badge?.name}」徽章` }
  }),
]

export const plantIds: readonly PlantId[] = plantCatalog.map(({ id }) => id)
