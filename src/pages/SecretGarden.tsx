import { useState } from 'react'
import { GardenDialog } from '../components/GardenDialog'
import { PageTitle, Placeholder } from '../components/GardenUi'
import { plants } from '../data/plants'
import { learningTasks } from '../data/tasks'
import { collectionMessage } from '../features/navigation'
import type { PlantId } from '../types/materials'
import type { GardenProgress } from '../types/progress'

export function SecretGarden({ progress, plantSeed, reset }: {
  progress: GardenProgress; plantSeed: (id: PlantId) => boolean; reset: () => void
}) {
  const [confirmReset, setConfirmReset] = useState(false)
  const [notice, setNotice] = useState('')
  const count = progress.plantedPlantIds.length
  return <>
    <PageTitle title="我的秘密花園" description="將探索時獲得的種子種下，看花園慢慢長大。" />
    <section className="panel collection-progress" aria-labelledby="collection-heading">
      <h2 id="collection-heading">{collectionMessage(count)}</h2>
      <p>已種植 {count}／{plants.length} 株</p>
      <progress value={count} max={plants.length} aria-label="植物收藏進度" />
      <p className="muted small">收藏記錄的是種植和探索進度，與心理健康或情緒能力無關。</p>
    </section>
    <p className="garden-notice" role="status">{notice}</p>
    <div className="card-grid plant-grid">
      {plants.map((plant) => {
        const planted = progress.plantedPlantIds.includes(plant.id)
        const earned = progress.earnedSeedIds.includes(plant.id)
        const task = learningTasks.find(({ id }) => id === plant.taskId)
        return <article className={`tile plant-tile ${planted ? 'planted' : ''}`} key={plant.id}>
          <Placeholder icon={planted ? 'sprout' : 'seed'} tone={planted ? 'green' : earned ? 'yellow' : 'paper'} />
          <h2 tabIndex={-1}>{plant.name}</h2>
          <p className="plant-status">{planted ? '已種植' : earned ? '已取得種子' : '尚未取得'}</p>
          {planted ? <p>{plant.description}</p>
            : earned ? <button className="primary" onClick={(event) => {
              const tile = event.currentTarget.closest('article')
              if (plantSeed(plant.id)) {
                setNotice(`你種下了${plant.name}。`)
                tile?.querySelector<HTMLElement>('h2')?.focus()
              }
            }} aria-label={`種植${plant.name}`}>種植</button>
              : <p className="muted small">探索任務：{task?.title}</p>}
        </article>
      })}
    </div>
    <section className="panel reset-panel">
      <h2>本機進度</h2>
      <p>進度只儲存在這個瀏覽器，無法跨裝置同步。</p>
      <button onClick={() => setConfirmReset(true)}>重置學習進度</button>
    </section>
    {confirmReset && <GardenDialog title="確定要重置學習進度嗎？" close={() => setConfirmReset(false)}>
      <p>這會清除已完成的任務、種子、植物及今天的心情簽到標記。</p>
      <div className="actions">
        <button onClick={() => setConfirmReset(false)}>保留進度</button>
        <button className="primary" onClick={() => {
          reset()
          setNotice('學習進度已重置。')
          setConfirmReset(false)
        }}>確認重置</button>
      </div>
    </GardenDialog>}
  </>
}
