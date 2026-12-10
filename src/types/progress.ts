import type { PlantId, TaskId } from './materials.ts'

export interface CheckInState {
  readonly handledOn: string | null
}

export interface GardenProgress {
  readonly version: 1
  readonly completedTaskIds: readonly TaskId[]
  readonly earnedSeedIds: readonly PlantId[]
  readonly plantedPlantIds: readonly PlantId[]
  readonly checkIn: CheckInState
}
