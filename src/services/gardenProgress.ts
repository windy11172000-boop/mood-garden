import { learningTasks } from '../data/tasks.ts'
import type { PlantId, TaskId } from '../types/materials.ts'
import type { GardenProgress } from '../types/progress.ts'

export const GARDEN_PROGRESS_KEY = 'mood-garden.progress'
type ProgressStorage = Pick<Storage, 'getItem' | 'setItem'>

function emptyProgress(): GardenProgress {
  return {
    version: 1,
    completedTaskIds: [],
    earnedSeedIds: [],
    plantedPlantIds: [],
    checkIn: { handledOn: null },
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function arrayValues(value: unknown): readonly unknown[] {
  return Array.isArray(value) ? value : []
}

export function localDateKey(date = new Date()): string {
  const year = String(date.getFullYear()).padStart(4, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function validDateMarker(value: unknown): string | null {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(0)
  date.setFullYear(year, month - 1, day)
  return localDateKey(date) === value ? value : null
}

function normalizeProgress(value: Record<string, unknown>): GardenProgress {
  const completed = new Set(arrayValues(value.completedTaskIds))
  const planted = new Set(arrayValues(value.plantedPlantIds))
  const finishedTasks = learningTasks.filter(({ id }) => completed.has(id))
  const earnedSeedIds = finishedTasks.map(({ plantId }) => plantId)
  return {
    version: 1,
    completedTaskIds: finishedTasks.map(({ id }) => id),
    earnedSeedIds,
    plantedPlantIds: earnedSeedIds.filter((id) => planted.has(id)),
    checkIn: {
      handledOn: isRecord(value.checkIn) ? validDateMarker(value.checkIn.handledOn) : null,
    },
  }
}

function browserStorage(): ProgressStorage | null {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

export function createGardenProgressService(storage: ProgressStorage | null = browserStorage()) {
  let persistentStorage = storage
  let snapshot = JSON.stringify(emptyProgress())

  function readProgress(): GardenProgress {
    if (persistentStorage) {
      try {
        const raw = persistentStorage.getItem(GARDEN_PROGRESS_KEY)
        snapshot = raw ?? JSON.stringify(emptyProgress())
      } catch {
        persistentStorage = null
      }
    }

    let value: unknown
    try {
      value = JSON.parse(snapshot)
    } catch {
      return emptyProgress()
    }

    if (!isRecord(value)) return emptyProgress()
    if (typeof value.version === 'number' && value.version > 1) {
      // 保留較新版本的資料，這次執行改用記憶體。
      persistentStorage = null
      snapshot = JSON.stringify(emptyProgress())
      return emptyProgress()
    }
    return value.version === 1 ? normalizeProgress(value) : emptyProgress()
  }

  function save(progress: GardenProgress) {
    snapshot = JSON.stringify(progress)
    try {
      persistentStorage?.setItem(GARDEN_PROGRESS_KEY, snapshot)
    } catch {
      persistentStorage = null
    }
  }

  function availableSeeds(progress: GardenProgress): PlantId[] {
    return progress.earnedSeedIds.filter((id) => !progress.plantedPlantIds.includes(id))
  }

  return {
    readProgress,
    isPersistent(): boolean {
      return persistentStorage !== null
    },
    completeTask(taskId: TaskId): PlantId | null {
      const task = learningTasks.find(({ id }) => id === taskId)
      const progress = readProgress()
      if (!task || progress.completedTaskIds.includes(task.id)) return null
      save({
        ...progress,
        completedTaskIds: [...progress.completedTaskIds, task.id],
        earnedSeedIds: [...progress.earnedSeedIds, task.plantId],
      })
      return task.plantId
    },
    plantSeed(plantId: PlantId): boolean {
      const progress = readProgress()
      if (!availableSeeds(progress).includes(plantId)) return false
      save({ ...progress, plantedPlantIds: [...progress.plantedPlantIds, plantId] })
      return true
    },
    getUnplantedSeeds(): readonly PlantId[] {
      return availableSeeds(readProgress())
    },
    getPlantedPlants(): readonly PlantId[] {
      return readProgress().plantedPlantIds
    },
    getCollectionProgress() {
      const { plantedPlantIds } = readProgress()
      const planted = plantedPlantIds.length
      const total = learningTasks.length
      return { planted, total, isComplete: planted === total }
    },
    hasHandledCheckIn(date = new Date()): boolean {
      const today = validDateMarker(localDateKey(date))
      return today !== null && readProgress().checkIn.handledOn === today
    },
    markCheckInHandled(date = new Date()): void {
      const handledOn = validDateMarker(localDateKey(date))
      if (handledOn === null) return
      const progress = readProgress()
      save({ ...progress, checkIn: { handledOn } })
    },
    resetProgress(): void {
      readProgress()
      save(emptyProgress())
    },
  }
}
