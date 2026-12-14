import { activities } from './activities.ts'
import type { EmotionId } from '../types/materials.ts'

export const extraRestActivities = [
  { id: 'five-senses', title: '五感安定練習', objective: '從看到、聽到與摸到的事物，找回此刻的線索。' },
  { id: 'mood-doodle', title: '心情塗鴉', objective: '用幾筆顏色畫下此刻，畫完可以自己決定怎麼處理。' },
] as const

export const restActivities = [...activities, ...extraRestActivities]

export const sensorySteps = [
  { id: 'see', icon: 'sun', title: '眼睛找顏色', guidance: '望向周圍，找一個你看得到的顏色。可以在心裡叫出它的名字。' },
  { id: 'touch', icon: 'seed', title: '手腳感覺觸碰', guidance: '感覺腳碰到地面，或摸摸自己的衣袖。留意它是軟軟的、滑滑的，還是有別的感覺。' },
  { id: 'listen', icon: 'water', title: '耳朵聽一聽', guidance: '聽一聽離你最近的聲音。很安靜時，也可以留意安靜的感覺。' },
  { id: 'smell', icon: 'flower', title: '留意附近的氣味', guidance: '照平常的速度呼吸，看看有沒有聞到什麼。沒有味道也可以，請不要把陌生物品湊到鼻子前。' },
  { id: 'taste', icon: 'heart', title: '嘴巴留意味道', guidance: '感覺嘴巴裡原本的味道。有自己的飲水也可以喝一小口，不用另外找東西吃。' },
] as const

export const encouragementCards = [
  ...activities[2].cards,
  ...[
    '我可以先讓肩膀休息一下。', '我有權說自己需要停一下。', '我可以慢慢說出發生了什麼。',
    '和別人的想法不同，也值得被聽見。', '我可以用自己的方式記住一個好點子。',
    '感覺很滿的時候，我可以找一個安靜的位置。', '我可以只分享自己願意說的部分。',
    '現在不知道答案，也可以先問一個問題。', '我可以把大事情拆成小小的一步。',
    '今天做得到的部分，已經是一段練習。', '我可以同時在意自己和別人的感受。',
    '我可以找信任的大人，一起想安全的下一步。',
  ].map((text, index) => ({ id: `pond-${index + 1}`, text })),
]

export const recommendations: Record<EmotionId, readonly (typeof restActivities[number]['id'])[]> = {
  happy: ['mood-doodle', 'kind-words'], sad: ['kind-words', 'mood-doodle'],
  angry: ['five-stepping-stones', 'flower-breathing'], afraid: ['five-senses', 'five-stepping-stones'],
  calm: ['mood-doodle', 'five-senses'], nervous: ['flower-breathing', 'five-senses'],
}
