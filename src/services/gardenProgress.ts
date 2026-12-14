import { learningTasks } from '../data/tasks.ts'
import { isLocalDate, localDateKey } from '../features/localDate.ts'
import { allLearningTasks } from '../data/tasks.ts'
import { games, type GameId } from '../data/playground.ts'
import { badges, dailyMissions, type BadgeId, type DailyMissionId } from '../data/exploration.ts'
import { activityCount, plotLayout, waterPlant, type Planted } from '../features/gardenGrowth.ts'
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
    const plants = { ...progress.plants }
    plotLayout(plants).forEach((id, plot) => {
      const plant = id && plants[id]
      if (id && plant && plant.stage !== 'seed' && plant.plot !== plot) plants[id] = { ...plant, plot }
    })
    snapshot = { ...progress, plants }
    initialized = true
    if (!storage || status !== 'persistent') return
    try {
      const raw = JSON.stringify(snapshot)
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
    completeTask(taskId: TaskId, date = new Date()): PlantId | null {
      const task = allLearningTasks.find(({ id }) => id === taskId)
      const progress = read()
      const today = localDateKey(date)
      if (!task || !isLocalDate(today)) return null
      const firstCompletion = !progress.completedTaskIds.includes(task.id)
      const todayTasks = progress.dailyExploration[today] ?? []
      if (!firstCompletion && todayTasks.includes(task.id)) return null
      const plantId = task.plantId
      const existing = plantId && progress.plants[plantId]
      save({
        ...progress,
        completedTaskIds: firstCompletion ? [...progress.completedTaskIds, task.id] : progress.completedTaskIds,
        plants: !firstCompletion || !plantId || existing ? progress.plants : { ...progress.plants, [plantId]: { stage: 'seed' } },
        growthResources: (progress.growthResources ?? 0) + Number(firstCompletion),
        dailyExploration: { ...progress.dailyExploration, [today]: [...new Set([...todayTasks, task.id])] },
      })
      return firstCompletion && !existing ? plantId ?? null : null
    },
    plantSeed(plantId: PlantId, plot?: number): boolean {
      const progress = read()
      if (progress.plants[plantId]?.stage !== 'seed') return false
      const plots = plotLayout(progress.plants)
      const position = plot ?? plots.indexOf(undefined)
      if (!Number.isInteger(position) || position < 0 || position >= plots.length || plots[position]) return false
      save({
        ...progress,
        plants: { ...progress.plants, [plantId]: {
          stage: 'planted', plot: position, plantedOn: localDateKey(), lastWateredOn: null, wateringCount: 0,
        } },
      })
      return true
    },
    water(plantId: PlantId, expectedStage: Planted['stage'], date = new Date()): Planted['stage'] | null {
      const progress = read()
      const plant = progress.plants[plantId]
      if (!plant || plant.stage !== expectedStage) return null
      const result = waterPlant(plant, progress.growthResources ?? 0, localDateKey(date))
      if (!result) return null
      save({ ...progress, growthResources: result.resources, plants: { ...progress.plants, [plantId]: result.plant } })
      return result.plant.stage
    },
    claimDaily(id: DailyMissionId, date = new Date()): boolean {
      const progress = read()
      const today = localDateKey(date)
      const mission = dailyMissions.find((task) => task.id === id)
      const claimed = progress.claimedDaily?.[today] ?? []
      if (!mission || !isLocalDate(today) || claimed.includes(id)
        || !progress.dailyExploration[today]?.some((task) => task.startsWith(`${id}.`))) return false
      save({
        ...progress, growthResources: (progress.growthResources ?? 0) + 1,
        plants: progress.plants[mission.seed] ? progress.plants : { ...progress.plants, [mission.seed]: { stage: 'seed' } },
        claimedDaily: { ...progress.claimedDaily, [today]: [...claimed, id] },
      })
      return true
    },
    claimBadge(id: BadgeId): boolean {
      const progress = read()
      const badge = badges.find((item) => item.id === id)
      if (!badge || progress.achievementIds.includes(id) || activityCount(progress, badge.kind) < badge.count) return false
      save({
        ...progress, achievementIds: [...progress.achievementIds, id],
        plants: progress.plants[badge.seed] ? progress.plants : { ...progress.plants, [badge.seed]: { stage: 'seed' } },
      })
      return true
    },
    completeGame(id: GameId): 'seed' | 'reserve' | 'recorded' {
      const progress = read()
      const game = games.find((item) => item.id === id)
      if (!game || progress.games[id]) return 'recorded'
      const owned = Boolean(progress.plants[game.seed])
      const badgeId = `game.${id}`
      save({
        ...progress,
        games: { ...progress.games, [id]: 1 },
        achievementIds: [...new Set([...progress.achievementIds, badgeId])],
        plants: owned ? progress.plants : { ...progress.plants, [game.seed]: { stage: 'seed' } },
        gameSeedReserve: (progress.gameSeedReserve ?? 0) + Number(owned),
      })
      return owned ? 'reserve' : 'seed'
    },
    exchangeGameSeed(): boolean {
      const progress = read()
      const count = progress.gameSeedReserve ?? 0
      if (count < 1) return false
      save({ ...progress, gameSeedReserve: count - 1, growthResources: (progress.growthResources ?? 0) + 1 })
      return true
    },
    getUnplantedSeeds,
    getPlantedPlants: () => readProgress().plantedPlantIds,
    getCollectionProgress() {
      const planted = readProgress().plantedPlantIds.filter((plant) => learningTasks.some(({ plantId }) => plant === plantId)).length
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
