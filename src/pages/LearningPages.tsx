import { useEffect, useRef, useState } from 'react'
import { PageTitle, Placeholder } from '../components/GardenUi'
import { StorySpeech } from '../components/StorySpeech'
import { TaskReward } from '../components/TaskReward'
import { emotions } from '../data/emotions'
import { stories } from '../data/stories'
import { getCompletedStoryTask, type StoryResponses } from '../features/storyCompletion'
import { splitStoryReading } from '../features/storyReading'
import type { CompleteTask } from '../types/gardenUi'
import type { Emotion, PlantId, Story, StoryOption } from '../types/materials'

const emotionTones = ['yellow', 'blue', 'pink', 'purple', 'green', 'peach']
const storyTones = ['pink', 'blue', 'yellow', 'purple', 'peach', 'green']

export function EmotionLibrary() {
  return <>
    <PageTitle title="情緒圖書館" description="選一位精靈，認識一種心情。" />
    <div className="card-grid">
      {emotions.map((emotion, index) => <a className="tile" key={emotion.id} href={`#/emotions/${emotion.id}`}>
        <Placeholder tone={emotionTones[index]} icon="flower" />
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

export function StoryLibrary() {
  return <>
    <PageTitle title="故事探索屋" description="讀一段、想一想，再用自己的步調繼續。" />
    <div className="card-grid">
      {stories.map((story, index) => <a className="tile" key={story.id} href={`#/stories/${story.id}`}>
        <Placeholder tone={storyTones[index]} icon="book" />
        <h2>{story.title}</h2>
      </a>)}
    </div>
  </>
}

export function StoryDetail({ story, completeTask }: { story: Story; completeTask: CompleteTask }) {
  const [step, setStep] = useState(0)
  const [slow, setSlow] = useState(false)
  const [responses, setResponses] = useState<StoryResponses>({})
  const [reward, setReward] = useState<PlantId | null>()
  const section = useRef<HTMLHeadingElement>(null)
  const previousStep = useRef(step)
  const stage = story.stages[step]
  const pages = splitStoryReading(story)
  const reading = pages[step]
  const selected = stage?.options.find((option) => option?.id === responses[stage.id])

  useEffect(() => {
    if (previousStep.current !== step) section.current?.focus()
    previousStep.current = step
  }, [step])

  function advance() {
    if (!stage || !selected) return
    if (step === story.stages.length - 1) {
      const task = getCompletedStoryTask(story, responses)
      if (!task) return
      setReward(completeTask(task))
    }
    setStep(step + 1)
  }

  return <>
    <PageTitle title={story.title} back={{ to: 'stories', label: '回故事探索屋' }} />
    <article className="panel story-panel">
      <h2 ref={section} tabIndex={-1}>{stage ? `${step + 1}／3 · ${stage.title}` : '故事的後來'}</h2>
      <p className="story-reading">{reading}</p>
      <StorySpeech text={reading} slow={slow} setSlow={setSlow} key={step} />
      {stage ? <>
        <h3>{stage.prompt}</h3>
        <div className="choices" role="group" aria-label={stage.prompt}>
          {stage.options.map((option) => option && <button key={option.id}
            aria-pressed={selected?.id === option.id}
            onClick={() => setResponses({ ...responses, [stage.id]: option.id })}>{option.label}</button>)}
        </div>
        <div aria-live="polite">{selected && <p className="feedback">{selected.feedback.message}</p>}</div>
        <button className="primary" disabled={!selected} onClick={advance}>{step === 2 ? '看故事結尾' : '下一步'}</button>
        <p className="muted small">離開後，下次會從故事開頭讀起。</p>
      </> : <>
        <h3>故事總結</h3><p>{story.summary}</p>
        <TaskReward reward={reward} />
        <button onClick={() => {
          setStep(0)
          setResponses({})
          setReward(undefined)
        }}>重新閱讀</button>
      </>}
    </article>
  </>
}
