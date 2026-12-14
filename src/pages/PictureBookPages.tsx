import { useEffect, useRef, useState } from 'react'
import { PageTitle } from '../components/GardenUi'
import { StoryScene } from '../components/StoryScene'
import { StorySpeech } from '../components/StorySpeech'
import { TaskReward } from '../components/TaskReward'
import { castNames, pictureBooks, type PictureBook } from '../data/pictureBooks'
import { getCompletedStoryTask, type StoryResponses } from '../features/storyCompletion'
import type { CompleteTask } from '../types/gardenUi'
import type { PlantId } from '../types/materials'

export function StoryLibrary() {
  return <>
    <PageTitle title="故事探索屋" description="翻開一本校園故事，看看同一件事可以怎麼走下去。" />
    <ol className="book-library">
      {pictureBooks.map((book) => <li key={book.id}><a href={`#/stories/${book.id}`}>
        <StoryScene art={book.art} book /><h2>{book.title}</h2>
      </a></li>)}
    </ol>
  </>
}

export function StoryDetail({ story, completeTask }: { story: PictureBook; completeTask: CompleteTask }) {
  const [step, setStep] = useState(0)
  const [slow, setSlow] = useState(false)
  const [responses, setResponses] = useState<StoryResponses>({})
  const [reward, setReward] = useState<PlantId | null>()
  const heading = useRef<HTMLHeadingElement>(null)
  const prev = useRef(step)
  const stage = story.stages[step]
  const selected = stage?.options.find((option) => option?.id === responses[stage.id])
  const ending = !stage && responses.action ? story.endings[responses.action] : undefined
  const branchIndex = story.stages[2].options.findIndex((option) => option?.id === responses.action)
  const endingArt = ending ? (['support', 'pause', 'safety'] as const)[branchIndex] : undefined
  const reading = ending?.scene ?? story.readings[step] ?? ''

  useEffect(() => {
    if (prev.current !== step) heading.current?.focus()
    prev.current = step
  }, [step])

  function advance() {
    if (!stage || !selected) return
    if (step === 2) {
      const task = getCompletedStoryTask(story, responses)
      if (!task || !responses.action || !story.endings[responses.action]) return
      setReward(completeTask(task))
    }
    setStep(step + 1)
  }

  return <>
    <PageTitle title={story.title} back={{ to: 'stories', label: '回故事探索屋' }} />
    <article className="picture-book story-panel">
      <ol className="book-progress" aria-label="繪本進度">
        {['情緒覺察', '換位思考', '行動選擇', '結局'].map((name, index) =>
          <li key={name} aria-current={index === step ? 'step' : undefined}>{name}</li>)}
      </ol>
      <h2 tabIndex={-1} ref={heading}>{ending ? ending.title : `${step + 1}／3 · ${stage.title}`}</h2>
      <div className="book-spread" key={step}>
        <figure className="book-scene">
          <StoryScene art={story.art} step={step} ending={endingArt} book />
          {!ending && <figcaption className="book-quote">
            <strong>{story.art.characterNames?.[step === 1 ? 1 : 0] ?? castNames[story.art.cast[step === 1 ? 1 : 0]]}</strong>
            {`：「${story.art.dialogue[step]}」`}
          </figcaption>}
        </figure>
        <section className="book-page">
          <p className="story-reading">{reading}</p>
          <StorySpeech text={reading} slow={slow} setSlow={setSlow} key={step} />
          {stage ? <>
            <h3>{stage.prompt}</h3>
            <div className="choices" role="group" aria-label={stage.prompt}>
              {stage.options.map((option) => option && <button key={option.id} aria-pressed={selected?.id === option.id}
                onClick={() => setResponses({ ...responses, [stage.id]: option.id })}>{option.label}</button>)}
            </div>
            <div aria-live="polite">{selected && <p className="feedback">{selected.feedback.message}</p>}</div>
            <button className="primary" disabled={!selected} onClick={advance}>{step === 2 ? '翻到故事結局' : '翻到下一頁'}</button>
          </> : <>
            <h3>一起想一想</h3><p>{ending?.reflection}</p>
            {story.legacyReward ? <TaskReward reward={reward} /> : <p className="feedback">已完成這篇故事，探索手帳會記下你的閱讀。</p>}
            <button onClick={() => { setStep(0); setResponses({}); setReward(undefined) }}>重新閱讀</button>
          </>}
        </section>
      </div>
    </article>
  </>
}
