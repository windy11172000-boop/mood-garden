import { learningTasks } from '../data/tasks.ts'
import { isLocalDate, localDateKey } from '../features/localDate.ts'
import type { PlantId, TaskId } from '../types/materials.ts'
import type { GardenProgressV3 } from '../types/progress.ts'
import { decodeV3, emptyProgress, migrateV2, toGardenProgress, V3_PROGRESS_KEY } from './progressMigration.ts'

export { localDateKey }
export const GARDEN_PROGRESS_KEY = 'mood-garden.progress'
export type ProgressStorage = Pick<Storage, 'getItem' | 'setItem'>
export type ProgressStorageStatus = 'persistent' | 'unavailable' | 'unreadable'

export function browserStorage(): ProgressStorage | null {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

export function createGardenProgressService(storage: ProgressStorage | null = browserStorage()) {
  let status: ProgressStorageStatus = storage ? 'persistent' : 'unavailable'
  let snapshot = emptyProgress()
  let initialized = false

  function save(progress: GardenProgressV3) {
    snapshot = progress
    initialized = true
    if (!storage || status !== 'persistent') return
    try {
      const raw = JSON.stringify(progress)
      storage.setItem(V3_PROGRESS_KEY, raw)
      if (storage.getItem(V3_PROGRESS_KEY) !== raw) status = 'unavailable'
    } catch {
      status = 'unavailable'
    }
  }

  function read() {
    if (!storage || status !== 'persistent') return snapshot
    try {
      const raw = storage.getItem(V3_PROGRESS_KEY)
      if (raw !== null) {
        const progress = decodeV3(raw)
        if (progress) {
          snapshot = progress
          initialized = true
          status = 'persistent'
        } else {
          if (!initialized) {
            const legacy = storage.getItem(GARDEN_PROGRESS_KEY)
            if (legacy !== null) snapshot = migrateV2(legacy) ?? snapshot
          }
          initialized = true
          status = 'unreadable'
        }
        return snapshot
      }
      if (initialized) {
        // A removed key must not resurrect the V2 snapshot or overwrite another tab's data.
        status = 'unavailable'
        return snapshot
      }
      const legacy = storage.getItem(GARDEN_PROGRESS_KEY)
      const progress = legacy === null ? emptyProgress() : migrateV2(legacy)
      if (progress) {
        save(progress)
      } else {
        initialized = true
        status = 'unreadable'
      }
    } catch {
      status = 'unavailable'
    }
    return snapshot
  }

  const readProgress = () => toGardenProgress(read())
  function getUnplantedSeeds() {
    const { earnedSeedIds, plantedPlantIds } = readProgress()
    return earnedSeedIds.filter((id) => !plantedPlantIds.includes(id))
  }

  return {
    readProgress,
    readState(): GardenProgressV3 {
      return structuredClone(read())
    },
    getStorageStatus: () => status,
    isPersistent: () => status === 'persistent',
    subscribe(listener: () => void, events: EventTarget = window): () => void {
      function sync(event: Event) {
        const { key, storageArea } = event as StorageEvent
        if (storageArea && storageArea !== storage) return
        if (key === V3_PROGRESS_KEY || key === GARDEN_PROGRESS_KEY || key === null) listener()
      }
      events.addEventListener('storage', sync)
      return () => events.removeEventListener('storage', sync)
    },
    completeTask(taskId: TaskId): PlantId | null {
      const task = learningTasks.find(({ id }) => id === taskId)
      const progress = read()
      if (!task || progress.completedTaskIds.includes(task.id)) return null
      const existing = progress.plants[task.plantId]
      save({
        ...progress,
        completedTaskIds: [...progress.completedTaskIds, task.id],
        plants: existing ? progress.plants : { ...progress.plants, [task.plantId]: { stage: 'seed' } },
      })
      return existing ? null : task.plantId
    },
    plantSeed(plantId: PlantId): boolean {
      const progress = read()
      if (progress.plants[plantId]?.stage !== 'seed') return false
      save({
        ...progress,
        plants: { ...progress.plants, [plantId]: {
          stage: 'bloomed', plantedOn: localDateKey(), lastWateredOn: null, wateringCount: 0,
        } },
      })
      return true
    },
    getUnplantedSeeds,
    getPlantedPlants: () => readProgress().plantedPlantIds,
    getCollectionProgress() {
      const planted = readProgress().plantedPlantIds.length
      return { planted, total: learningTasks.length, isComplete: planted === learningTasks.length }
    },
    hasHandledCheckIn(date = new Date()): boolean {
      const today = localDateKey(date)
      return isLocalDate(today) && read().checkIn.handledOn === today
    },
    markCheckInHandled(date = new Date()): void {
      const handledOn = localDateKey(date)
      if (isLocalDate(handledOn)) save({ ...read(), checkIn: { handledOn } })
    },
    resetProgress(): void {
      read()
      save(emptyProgress())
    },
  }
}
