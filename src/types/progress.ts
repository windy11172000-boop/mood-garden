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

export type PlantProgress =
  | { readonly stage: 'seed' }
  | {
    readonly stage: 'planted' | 'sprout' | 'seedling' | 'growing' | 'bloomed'
    readonly plot?: number
    readonly plantedOn: string | null
    readonly lastWateredOn: string | null
    readonly wateringCount: number
  }

export interface GardenProgressV3 {
  readonly schemaVersion: 2
  readonly completedTaskIds: readonly TaskId[]
  readonly plants: Readonly<Partial<Record<PlantId, PlantProgress>>>
  readonly checkIn: CheckInState
  readonly games: Readonly<Partial<Record<'expression-match' | 'emotion-detective' | 'mood-toolbox', number>>>
  readonly gameSeedReserve?: number
  readonly achievementIds: readonly string[]
  readonly dailyExploration: Readonly<Partial<Record<string, readonly string[]>>>
  readonly growthResources?: number
  readonly claimedDaily?: Readonly<Partial<Record<string, readonly string[]>>>
}
