import { useState } from 'react'
import { emotions } from '../data/emotions'
import { GardenDialog } from './GardenDialog'
import { MoodStickers } from './MoodStickers'
import type { EmotionId } from '../types/materials'

const responses = [
  { message: '可以花一點時間，留意今天讓你開心的事。', area: 'emotions', label: '情緒圖書館' },
  { message: '難過的時候，可以休息一下，也可以找信任的人陪你。', area: 'activities', label: '心情休憩池' },
  { message: '生氣可能提醒你有一件很在意的事。你可以慢一點，再想安全的做法。', area: 'activities', label: '心情休憩池' },
  { message: '害怕的時候，可以先找一個讓你安心的地方，或請信任的大人陪你。', area: 'stories', label: '故事探索屋' },
  { message: '你可以按現在的步調，做一件自己想做的事。', area: 'garden', label: '我的秘密花園' },
  { message: '緊張的時候，可以先試一小步，也可以開口找人幫忙。', area: 'activities', label: '心情休憩池' },
  { message: '有幾種心情同時出現很自然，你可以慢慢聽聽它們。', area: 'emotions', label: '情緒圖書館' },
  { message: '還不知道也可以，心情可以等你慢慢認識。', area: 'emotions', label: '情緒圖書館' },
]

export function CheckIn({ close, openJournal }: { close: () => void; openJournal: (moods: readonly EmotionId[]) => void }) {
  const [moods, setMoods] = useState<EmotionId[]>([])
  const [uncertain, setUncertain] = useState(false)
  const response = uncertain ? responses[7] : moods.length > 1 ? responses[6]
    : moods[0] ? responses[emotions.findIndex(({ id }) => id === moods[0])] : undefined

  return <GardenDialog title="你現在的心情怎麼樣？" close={close}>
    <p>想選就選，也可以跳過。只有在心情手帳按下儲存，才會留下心情紀錄。</p>
    <MoodStickers selected={moods} change={(values) => { setMoods(values); setUncertain(false) }} />
    <button type="button" aria-pressed={uncertain} onClick={() => { setUncertain(!uncertain); setMoods([]) }}>我還不確定</button>
    <div aria-live="polite">{response && <p className="feedback">{response.message}</p>}</div>
    <div className="actions dialog-actions">
      {response && <a className="button" href={`#/${response.area}`} onClick={close}>去{response.label}看看</a>}
      {moods.length > 0 && <button type="button" onClick={() => openJournal(moods)}>接著寫心情手帳</button>}
      <button className={response ? 'primary' : undefined} onClick={close}>{response ? '完成' : '先跳過'}</button>
    </div>
  </GardenDialog>
}
