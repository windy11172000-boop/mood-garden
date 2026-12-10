import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { GardenIcon, PageTitle, Placeholder, type IconName } from '../components/GardenUi'
import { TaskReward } from '../components/TaskReward'
import { activities } from '../data/activities'
import {
  advanceBreathing, getBreathingStep, pauseBreathing, resetBreathing, resumeBreathing,
  startBreathing, stopBreathing, type BreathingState,
} from '../features/breathing'
import { startBreathingClock } from '../features/breathingClock'
import type { CompleteTask } from '../types/gardenUi'
import type { PlantId, RegulationActivity } from '../types/materials'

const visuals: readonly { icon: IconName; tone: string }[] = [
  { icon: 'flower', tone: 'blue' }, { icon: 'water', tone: 'green' }, { icon: 'heart', tone: 'pink' },
]
const back = { to: 'activities', label: '回心情休憩池' }

export function ActivityLibrary() {
  return <>
    <PageTitle title="心情休憩池" description="選一個想試的活動，慢慢來就好。" />
    <div className="card-grid">{activities.map((activity, index) => <a className="tile" key={activity.id}
      href={`#/activities/${activity.id}`}>
      <Placeholder {...visuals[index]} /><h2>{activity.title}</h2><p>{activity.objective}</p>
    </a>)}</div>
  </>
}

export function ActivityDetail({ activity, completeTask }: { activity: RegulationActivity; completeTask: CompleteTask }) {
  return <>
    <PageTitle title={activity.title} description={activity.objective} back={back} />
    {activity.id === 'flower-breathing' ? <Breathing activity={activity} completeTask={completeTask} />
      : activity.id === 'five-stepping-stones' ? <SteppingStones activity={activity} completeTask={completeTask} />
        : <KindWords activity={activity} completeTask={completeTask} />}
  </>
}

function Breathing({ activity, completeTask }: {
  activity: Extract<RegulationActivity, { id: 'flower-breathing' }>; completeTask: CompleteTask
}) {
  const [state, setState] = useState(resetBreathing)
  const current = useRef(state)
  const [reward, setReward] = useState<PlantId | null>()
  const step = getBreathingStep(state)
  const running = state.status === 'running'

  function apply(next: BreathingState) {
    current.current = next
    setState(next)
  }

  useEffect(() => {
    if (!running) return
    const clear = startBreathingClock((elapsed) => {
      if (current.current.status !== 'running') return
      const next = advanceBreathing(current.current, elapsed)
      apply(next)
      if (next.status === 'completed') {
        setReward(completeTask('activity.flower-breathing'))
      }
    })
    function pauseOnHide() {
      if (document.hidden && current.current.status === 'running') apply(pauseBreathing(current.current))
    }
    document.addEventListener('visibilitychange', pauseOnHide)
    return () => {
      clear()
      document.removeEventListener('visibilitychange', pauseOnHide)
    }
  }, [running, completeTask])

  const phase = step?.phase === 'inhale' ? '吸氣' : '吐氣'
  const [inhale, exhale] = activity.phases
  const scale = !step ? 1
    : step.phase === 'inhale' ? 1 + .22 * (1 - step.remainingMs / (inhale.seconds * 1000))
      : 1 + .22 * (step.remainingMs / (exhale.seconds * 1000))
  const notice = state.status === 'paused' ? '已暫停'
    : state.status === 'stopped' ? '已停止，可以休息一下。'
      : state.status === 'completed' ? '你完成了六輪呼吸。'
        : state.status === 'ready' ? '準備好時，按下開始。' : phase

  return <section className="panel activity-panel">
    <p>{activity.reminder}</p>
    <div className="breathing-stage">
      <span className="breathing-flower" style={{ '--breath-scale': scale } as CSSProperties}>
        <GardenIcon name="flower" />
      </span>
      <p role="status" className="breathing-notice">{notice}</p>
      {step && <p>第 {step.cycle}／{activity.cycles} 輪 · {phase}剩餘 {Math.ceil(step.remainingMs / 1000)} 秒</p>}
    </div>
    <div className="actions">
      {running ? <button className="primary" onClick={() => apply(pauseBreathing(current.current))}>暫停</button>
        : state.status === 'paused' ? <button className="primary" onClick={() => apply(resumeBreathing(current.current))}>繼續</button>
          : <button className="primary" onClick={() => {
            setReward(undefined)
            apply(startBreathing(current.current))
          }}>開始</button>}
      <button onClick={() => apply(stopBreathing(current.current))} disabled={!step}>停止</button>
      <button onClick={() => {
        setReward(undefined)
        apply(resetBreathing())
      }} disabled={state.status === 'ready'}>重置</button>
    </div>
    <TaskReward reward={reward} />
  </section>
}

function SteppingStones({ activity, completeTask }: {
  activity: Extract<RegulationActivity, { id: 'five-stepping-stones' }>; completeTask: CompleteTask
}) {
  const [index, setIndex] = useState(0)
  const [reward, setReward] = useState<PlantId | null>()
  const heading = useRef<HTMLHeadingElement>(null)
  const previousIndex = useRef(index)
  const step = activity.steps[index]
  const last = index === activity.steps.length - 1
  useEffect(() => {
    if (previousIndex.current !== index) heading.current?.focus()
    previousIndex.current = index
  }, [index])
  return <section className="panel activity-panel">
    <progress value={index + 1} max={activity.steps.length} aria-label="步石步驟" />
    <h2 tabIndex={-1} ref={heading}>第 {index + 1}／{activity.steps.length} 步 · {step.title}</h2>
    <p>{step.guidance}</p>
    <div className="actions">
      <button disabled={index === 0} onClick={() => {
        setIndex(index - 1)
      }}>上一步</button>
      {last ? <button className="primary" onClick={() => setReward(completeTask('activity.five-stepping-stones'))}
        disabled={reward !== undefined}>完成五步石</button>
        : <button className="primary" onClick={() => {
          setIndex(index + 1)
        }}>下一步</button>}
    </div>
    <TaskReward reward={reward} />
  </section>
}

const cardColors = [
  { id: 'pink', label: '蜜桃粉' }, { id: 'blue', label: '淡藍色' }, { id: 'purple', label: '淡紫色' },
  { id: 'green', label: '鼠尾草綠' }, { id: 'yellow', label: '暖黃色' },
]

function KindWords({ activity, completeTask }: {
  activity: Extract<RegulationActivity, { id: 'kind-words' }>; completeTask: CompleteTask
}) {
  const [card, setCard] = useState<string>()
  const [tone, setTone] = useState('pink')
  const [reward, setReward] = useState<PlantId | null>()
  const selected = activity.cards.find(({ id }) => id === card)
  return <section className="panel activity-panel">
    <h2>挑一張現在想留給自己的話</h2>
    <div className="kind-grid" role="group" aria-label="暖心語句">
      {activity.cards.map(({ id, text }) => <button key={id} onClick={() => setCard(id)}
        aria-pressed={card === id}>{text}</button>)}
    </div>
    <div className="kind-controls">
      <label>卡片配色 <select value={tone} onChange={(event) => setTone(event.target.value)}>
        {cardColors.map(({ id, label }) => <option value={id} key={id}>{label}</option>)}
      </select></label>
      {selected && <blockquote className={`kind-preview tone-${tone}`}>{selected.text}</blockquote>}
      <button className="primary" disabled={!selected} onClick={() => setReward(completeTask('activity.kind-words'))}>確認並完成</button>
    </div>
    <TaskReward reward={reward} />
  </section>
}
