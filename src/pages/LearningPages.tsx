import { useState } from 'react'
import { PageTitle } from '../components/GardenUi'
import { MoodFace } from '../components/MoodStickers'
import { TaskReward } from '../components/TaskReward'
import { emotions } from '../data/emotions'
import type { CompleteTask } from '../types/gardenUi'
import type { Emotion, PlantId, StoryOption } from '../types/materials'

const emotionTones = ['yellow', 'blue', 'pink', 'purple', 'green', 'peach']

export function EmotionLibrary() {
  return <>
    <PageTitle title="情緒圖書館" description="選一位精靈，認識一種心情。" />
    <div className="card-grid emotion-album">
      {emotions.map((emotion, index) => <a className="tile" key={emotion.id} href={`#/emotions/${emotion.id}`}>
        <span className={`emotion-album-art tone-${emotionTones[index]}`}><MoodFace id={emotion.id} spirit /></span>
        <h2>{emotion.name}</h2>
        <p>{emotion.character.name} {emotion.character.englishName}</p>
      </a>)}
    </div>
  </>
}

export function EmotionDetail({ emotion, completeTask }: { emotion: Emotion; completeTask: CompleteTask }) {
  const [selected, setSelected] = useState<StoryOption>()
  const [reward, setReward] = useState<PlantId | null>()
  const lists = [
    ['生活情境', emotion.situations],
    ['可能的身體訊號', emotion.bodySignals],
    ['我可以怎麼表達', emotion.expression],
    ['我可以怎麼照顧自己', emotion.selfCare],
  ] as const
  return <>
    <PageTitle title={`${emotion.character.name} ${emotion.character.englishName}｜${emotion.name}`}
      description={emotion.definition} back={{ to: 'emotions', label: '回情緒圖書館' }} />
    <div className="detail-grid">{lists.map(([title, items]) => <section className="panel" key={title}>
      <h2>{title}</h2><ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
    </section>)}</div>
    <section className="panel interaction-panel">
      <h2>試著選一個做法</h2>
      <p>{emotion.task.prompt}</p>
      <div className="choices" role="group" aria-label="情緒練習選項">
        {emotion.task.options.map((option) => <button key={option.id} aria-pressed={selected?.id === option.id}
          onClick={() => {
            setSelected(option)
            if (reward === undefined) setReward(completeTask(`emotion.${emotion.id}`))
          }}>{option.label}</button>)}
      </div>
      <div aria-live="polite">{selected && <p className="feedback">{selected.feedback.message}</p>}</div>
      <TaskReward reward={reward} />
    </section>
  </>
}
