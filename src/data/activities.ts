import type { RegulationActivity } from '../types/materials.ts'

export const activities = [
  {
    id: 'flower-breathing', title: '花朵呼吸法', plantId: 'water-lily',
    objective: '練習留意呼吸，找出舒服的速度。',
    phases: [{ id: 'inhale', seconds: 4 }, { id: 'exhale', seconds: 6 }],
    cycles: 6,
    reminder: '可以照自己舒服的速度呼吸，吸完直接慢慢吐氣，不用閉氣。覺得不舒服時，可以立刻停止。',
  },
  {
    id: 'five-stepping-stones', title: '冷靜五步石', plantId: 'rosemary',
    objective: '留意感受和需要，再選一個安全的行動。',
    steps: [
      { id: 'pause', title: '停一下', guidance: '先把手上的物品放好，讓自己停一小下。' },
      { id: 'breathe', title: '慢慢呼吸', guidance: '照舒服的速度吸氣，再輕輕把氣吐出來。' },
      { id: 'notice', title: '認識現在的感受', guidance: '感覺一下身體。你可以說一個心情詞，也可以先說「我還不知道」。' },
      { id: 'needs', title: '想想自己需要什麼', guidance: '我需要一點空間、有人聽我說，還是需要大人幫忙？' },
      { id: 'choose', title: '選擇安全的行動', guidance: '選一個能保護自己、也不會傷害別人的做法，例如退一步或請老師協助。' },
    ],
  },
  {
    id: 'kind-words', title: '暖心語句卡', plantId: 'chamomile',
    objective: '練習用尊重自己感受的句子，陪自己走過一小段。',
    cards: [
      { id: 'my-pace', text: '我的腳步可以慢一點。' },
      { id: 'one-part', text: '我可以先試一小部分。' },
      { id: 'help', text: '卡住的時候，我可以找信任的人幫忙。' },
      { id: 'no', text: '我可以說「我不喜歡，請停下」。' },
      { id: 'space', text: '我可以請別人給我一點空間。' },
      { id: 'rest', text: '我可以休息一下，再想下一步。' },
      { id: 'tears', text: '眼淚來了，我可以讓它待一會兒。' },
      { id: 'wordless', text: '我可以先安靜一下，等想說的時候再說。' },
      { id: 'mixed', text: '心裡可以住著兩種感受。' },
      { id: 'name-it', text: '我可以花一點時間，找找心情的名字。' },
      { id: 'ask-company', text: '我可以問「你願意陪我坐一下嗎？」' },
      { id: 'safe-next', text: '就算還在生氣，我也能先把手上的東西放下。' },
    ],
  },
] as const satisfies readonly RegulationActivity[]
