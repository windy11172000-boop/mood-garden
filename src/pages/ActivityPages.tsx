import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { PageTitle } from '../components/GardenUi'
import { TaskReward } from '../components/TaskReward'
import { encouragementCards } from '../data/restActivities'
import { PlantPortrait } from '../components/PlantPortrait'
import {
  advanceBreathing, getBreathingStep, pauseBreathing, resetBreathing, resumeBreathing,
  startBreathing, stopBreathing, finishBreathing, type BreathingState,
} from '../features/breathing'
import { startBreathingClock } from '../features/breathingClock'
import type { CompleteTask } from '../types/gardenUi'
import type { PlantId, RegulationActivity } from '../types/materials'

const back = { to: 'activities', label: '回心情休憩池' }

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
      const next = advanceBreathing(current.current, elapsed, 3)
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
  const openness = !step ? 0
    : step.phase === 'inhale' ? 1 - step.remainingMs / (inhale.seconds * 1000)
      : step.remainingMs / (exhale.seconds * 1000)
  const notice = state.status === 'paused' ? '已暫停'
    : state.status === 'stopped' ? '已停止，可以休息一下。'
      : state.status === 'completed' ? '你完成了這次練習。'
        : state.status === 'ready' ? '準備好時，按下開始。' : phase

  return <section className="panel activity-panel pond-breathing">
    <p>{activity.reminder}</p>
    <div className="breathing-stage">
      <span className="breathing-flower">
        <svg className="breathing-lotus" viewBox="0 0 140 130" aria-hidden="true">
          <ellipse cx="70" cy="100" rx="54" ry="15" fill="#a7be8d" />
          <path d="M45 101q19 7 52 0" fill="none" stroke="#789477" strokeWidth="2" />
          {[-2, -1, 2, 1, 0].map((petal) => <path className="breath-petal" key={petal}
            style={{ '--petal-angle': `${petal * (15 + openness * 16)}deg`, '--petal-rest': `${petal * 15}deg` } as CSSProperties}
            d="M70 98C51 84 48 54 70 30c23 26 22 52 0 68Z"
            fill={petal === 0 ? '#f3c8bc' : Math.abs(petal) === 1 ? '#e6aaa8' : '#ce969b'}
            stroke="#9d7075" strokeWidth="1.6" />)}
        </svg>
      </span>
      <p role="status" className="breathing-notice">{notice}</p>
      {step && <p>跟著花朵{phase}，也可以照自己的速度呼吸。</p>}
    </div>
    <div className="actions">
      {running ? <button className="primary" onClick={() => apply(pauseBreathing(current.current))}>暫停</button>
        : state.status === 'paused' ? <button className="primary" onClick={() => apply(resumeBreathing(current.current))}>繼續</button>
          : <button className="primary" onClick={() => {
            setReward(undefined)
            apply(startBreathing(current.current))
          }}>開始</button>}
      <button onClick={() => apply(stopBreathing(current.current))} disabled={!step}>停止</button>
      <button disabled={!step || state.elapsedMs <= 0} onClick={() => {
        const next = finishBreathing(current.current)
        if (next === current.current) return
        apply(next)
        setReward(completeTask('activity.flower-breathing'))
      }}>完成這次練習</button>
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

function KindWords({ completeTask }: {
  activity: Extract<RegulationActivity, { id: 'kind-words' }>; completeTask: CompleteTask
}) {
  const [index, setIndex] = useState(0)
  const [tone, setTone] = useState('pink')
  const [reward, setReward] = useState<PlantId | null>()
  const selected = encouragementCards[index]
  return <section className="panel activity-panel">
    <h2>挑一張現在想留給自己的話</h2>
    <div className={`encouragement-card tone-${tone}`} key={selected.id}>
      <PlantPortrait id={index % 2 ? 'chamomile' : 'cosmos'} stage="bloomed" />
      <blockquote>{selected.text}</blockquote>
    </div>
    <div className="actions">
      <button disabled={index === 0} onClick={() => setIndex(index - 1)}>上一張</button>
      <span aria-live="polite">{index + 1}／{encouragementCards.length}</span>
      <button disabled={index === encouragementCards.length - 1} onClick={() => setIndex(index + 1)}>下一張</button>
    </div>
    <div className="kind-controls">
      <label>卡片配色 <select value={tone} onChange={(event) => setTone(event.target.value)}>
        {cardColors.map(({ id, label }) => <option value={id} key={id}>{label}</option>)}
      </select></label>
      <button className="primary" onClick={() => setReward(completeTask('activity.kind-words'))}>留下這句，完成練習</button>
    </div>
    <TaskReward reward={reward} />
  </section>
}
