import { useState } from 'react'
import { PageTitle } from '../components/GardenUi'
import { GardenDialog } from '../components/GardenDialog'
import { PlantPortrait } from '../components/PlantPortrait'
import { plantCatalog } from '../data/exploration'
import { learningTasks } from '../data/tasks'
import { games } from '../data/playground'
import type { GardenProgressV3 } from '../types/progress'

export function PlantCatalog({ state }: { state: GardenProgressV3 }) {
  const [selected, setSelected] = useState<typeof plantCatalog[number]>()
  const unlocked = plantCatalog.filter(({ id }) => state.plants[id]).length
  const task = selected && learningTasks.find(({ id }) => id === selected.taskId)
  return <>
    <PageTitle title="植物圖鑑" description={`已解鎖 ${unlocked}／${plantCatalog.length} 種植物`}
      back={{ to: 'garden', label: '回秘密花園' }} />
    <ol className="botanical-index">
      {plantCatalog.map((plant) => <li key={plant.id}>
        <button className={state.plants[plant.id] ? 'catalog-plant' : 'catalog-plant locked'} onClick={() => setSelected(plant)}>
          <PlantPortrait id={plant.id} stage="bloomed" />
          <strong>{plant.name}</strong><small>{state.plants[plant.id] ? '已解鎖' : '尚未解鎖'}</small>
        </button>
      </li>)}
    </ol>
    {selected && <GardenDialog title={selected.name} close={() => setSelected(undefined)}>
      <div className={`catalog-detail ${state.plants[selected.id] ? '' : 'locked'}`}>
        <PlantPortrait id={selected.id} stage="bloomed" />
      </div>
      {state.plants[selected.id] ? <><p>{selected.description}</p><blockquote>{selected.encouragement}</blockquote></>
        : <><p>{task ? `完成「${task.title}」的學習任務，即可取得種子。` : selected.hint}</p>
          {games.filter(({ seed }) => seed === selected.id).map(({ id, name }) =>
            <p key={id}>首次完成<a href={`#/play/${id}`}>「{name}」</a>也能取得種子。</p>)}
        </>}
      <button onClick={() => setSelected(undefined)}>返回圖鑑</button>
    </GardenDialog>}
  </>
}
