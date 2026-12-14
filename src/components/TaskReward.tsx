import { plantCatalog } from '../data/exploration'
import type { PlantId } from '../types/materials'
import { GardenIcon } from './GardenUi'

export function TaskReward({ reward }: { reward: PlantId | null | undefined }) {
  const plant = plantCatalog.find(({ id }) => id === reward)
  return <div aria-live="polite">
    {reward !== undefined && <p className={plant ? 'reward new-seed-reward' : 'reward'}><GardenIcon name="seed" />
      {plant ? `你收到了${plant.name}種子！` : '你已領過這個任務的種子。'}
      {' '}<a href="#/garden">去我的秘密花園</a>
    </p>}
  </div>
}
