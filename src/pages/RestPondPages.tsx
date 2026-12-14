import { useState } from 'react'
import { GardenIcon, PageTitle } from '../components/GardenUi'
import { GardenLandscape } from '../components/GardenLandscape'
import { MoodDrawing } from '../components/MoodDrawing'
import { MoodStickers } from '../components/MoodStickers'
import { restActivities, recommendations, sensorySteps } from '../data/restActivities'
import type { CompleteTask } from '../types/gardenUi'
import type { DrawingStroke } from '../types/journal'
import type { EmotionId } from '../types/materials'

export function ActivityLibrary() {
  const [moods, setMoods] = useState<EmotionId[]>([])
  const picks = [...new Set(moods.flatMap((id) => recommendations[id]))].slice(0, 2)
  const icons = ['flower', 'water', 'heart', 'sun', 'seed'] as const
  return <>
    <div className="pond-cover">
      <GardenLandscape />
      <svg className="pond-water" viewBox="0 0 420 160" aria-hidden="true">
        <path d="M20 109Q36 73 108 78q43 2 70-22 53-31 107 2 38 22 93 23 37 5 27 29-16 38-127 45-91 3-151-8Q43 151 20 109Z" fill="#a9c7c4" stroke="#8eaca6" strokeWidth="2" />
        <path d="M63 112q22 4 50-3m80 29q40 1 68-4m34-50q18 9 43 13m-25 28 25-5" stroke="#e1eee2" strokeWidth="3" fill="none" strokeLinecap="round" />
        <g fill="#789e76"><path d="M218 103q-28-14-12-26 19-12 42 2l-20 12 23 3q-11 15-33 9Z"/><path d="M139 123q-22-10-10-20 19-10 37 1l-15 8 21 3q-14 14-33 8Z"/></g>
        <path d="M231 80q-13-10-13-20l11 6 6-13 7 14 12-7q-4 15-18 20Z" fill="#e7adae" stroke="#a87780" />
        <path d="M378 116q-9-30-4-54m4 50q10-30 21-41m-19 46q18-13 23-14" stroke="#6f916d" strokeWidth="3" fill="none" strokeLinecap="round" />
      </svg>
      <PageTitle title="心情休憩池" description="停在池畔歇一下，從你想嘗試的地方開始。" />
    </div>
    <div className="pond-spread">
      <section className="pond-paper">
        <h2>池畔活動</h2>
        <ul className="pond-path">
          {restActivities.map((activity, index) => <li key={activity.id}><a href={`#/activities/${activity.id}`}>
            <span className="pond-marker"><GardenIcon name={icons[index]} /></span>
            <span><strong>{activity.title}</strong><small>{activity.objective}</small></span>
          </a></li>)}
        </ul>
      </section>
      <section className="pond-paper pond-recommend">
        <h2>現在想怎麼休息？</h2>
        <p>想選的話，貼上此刻的心情。你可以試試下面的活動，也可以自己挑。</p>
        <MoodStickers selected={moods} change={setMoods} />
        <div aria-live="polite" className="actions">{picks.map((id) => <a className="button" key={id} href={`#/activities/${id}`}>
          {restActivities.find((item) => item.id === id)?.title}
        </a>)}</div>
        <p className="muted">遇到不容易處理的事，可以找信任的大人陪你想辦法。</p>
      </section>
    </div>
  </>
}

const back = { to: 'activities', label: '回心情休憩池' }

const senseLines = {
  see: 'M9 32q23-29 46 0-23 29-46 0Z M24 32a8 8 0 1 0 16 0 8 8 0 1 0-16 0Z',
  touch: 'M22 53 12 37q-3-6 2-8 4-1 8 6V13q0-5 5-5t5 5v13-17q0-5 5-5t5 5v19-12q0-5 5-5t5 5v17-8q0-4 4-4t4 4v14q0 10-8 14Z',
  listen: 'M21 29q-3-16 11-20 18-5 24 10 4 11-5 20-6 6-6 12-4 7-12 5-7-2-7-11M32 23q3-7 10-4 9 4 2 12-6 5-6 10M12 25 6 21m7 14-8 2',
  smell: 'M29 9q4 12 8 22 6 14-4 16-7 2-9-3-5 1-7-4-2-5 3-10m20 16 6-1M43 15q7-8 14-4m-9 12q7-6 13-2',
  taste: 'M14 23h32l-4 26H19Z M46 27h7q9 0 4 9-3 5-13 4M16 33q10-6 29 0M18 54h28m-15-40q-5-5 1-10',
}

export function SensoryPractice({ completeTask }: { completeTask: CompleteTask }) {
  const [step, setStep] = useState(0)
  const [tried, setTried] = useState(0)
  const sense = sensorySteps[step]
  function advance(practiced: boolean) {
    const count = tried + Number(practiced)
    setTried(count)
    setStep(step + 1)
    if (step === sensorySteps.length - 1 && count) completeTask('activity.five-senses')
  }
  return <>
    <PageTitle title="五感安定練習" description="看看現在的周圍。不方便的步驟可以略過。" back={back} />
    <section className="pond-paper sensory-practice">
      {sense ? <div className="sensory-sheet" key={sense.id}>
        <div className="sensory-art"><svg viewBox="0 0 64 64" aria-hidden="true">
          <path d={senseLines[sense.id]} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg><span /><span /></div>
        <div><p className="muted">第 {step + 1}／{sensorySteps.length} 步</p><h2>{sense.title}</h2><p>{sense.guidance}</p>
          <div className="actions"><button className="primary" onClick={() => advance(true)}>我試過了</button>
            <button onClick={() => advance(false)}>略過這一步</button></div>
        </div>
      </div> : <div role="status">
        <h2>慢慢回到現在</h2>
        <p>{tried ? '你已完成這次練習，探索手帳會留下紀錄。' : '你可以先休息，有想嘗試的步驟時再回來。'}</p>
        <button onClick={() => { setStep(0); setTried(0) }}>再練習一次</button>
      </div>}
    </section>
  </>
}

export function PondDoodle({ completeTask, openJournal }: {
  completeTask: CompleteTask; openJournal: (drawing: readonly DrawingStroke[]) => void
}) {
  const [drawing, setDrawing] = useState<readonly DrawingStroke[]>([])
  const [finished, setFinished] = useState(false)
  const hasInk = drawing.some(({ color }) => color !== 'erase')
  function finish() {
    if (hasInk && !finished) {
      completeTask('activity.mood-doodle')
      setFinished(true)
    }
  }
  return <>
    <PageTitle title="心情塗鴉" description="你可以畫幾筆就停下。離開這裡後，紙上的畫不會自動保存。" back={back} />
    <section className="pond-paper pond-doodle">
      <MoodDrawing strokes={drawing} change={setDrawing} close={finish} />
      <p role="status">{finished ? '已完成一次塗鴉練習。你還可以繼續畫。' : ''}</p>
      <button type="button" disabled={!hasInk} onClick={() => {
        finish()
        openJournal(drawing)
      }}>帶到我的心情手帳</button>
      <p className="muted small">帶過去後，還要在心情手帳按下儲存，才會留下圖畫。</p>
    </section>
  </>
}
