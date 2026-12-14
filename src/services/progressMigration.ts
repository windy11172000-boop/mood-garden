import { allLearningTasks, learningTasks } from '../data/tasks.ts'
import { plantIds } from '../data/exploration.ts'
import { validPlot } from '../features/gardenGrowth.ts'
import { isLocalDate } from '../features/localDate.ts'
import type { GardenProgress, GardenProgressV3, PlantProgress } from '../types/progress.ts'

export const V3_PROGRESS_KEY = 'mood-garden.progress.v2'

export function emptyProgress(): GardenProgressV3 {
  return {
    schemaVersion: 2, completedTaskIds: [], plants: {}, checkIn: { handledOn: null },
    games: {}, achievementIds: [], dailyExploration: {},
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function parse(raw: string): unknown {
  try { return JSON.parse(raw) } catch { return null }
}

function list(value: unknown): readonly unknown[] {
  return Array.isArray(value) ? value : []
}

export function migrateV2(raw: string): GardenProgressV3 | null {
  const legacy = parse(raw)
  if (!isRecord(legacy) || legacy.version !== 1) return null
  const fields = ['completedTaskIds', 'earnedSeedIds', 'plantedPlantIds'] as const
  const tasks = list(legacy.completedTaskIds)
  const seeds = list(legacy.earnedSeedIds)
  const planted = list(legacy.plantedPlantIds)
  const handledOn = isRecord(legacy.checkIn) ? legacy.checkIn.handledOn : null
  const progress = emptyProgress()
  const plants: Partial<Record<string, PlantProgress>> = {}
  const completedTaskIds = learningTasks.filter(({ id }) => tasks.includes(id)).map(({ id }) => id)
  for (const { id, plantId } of learningTasks) {
    if (planted.includes(plantId)) {
      plants[plantId] = { stage: 'bloomed', plantedOn: null, lastWateredOn: null, wateringCount: 0 }
    } else if (tasks.includes(id) || seeds.includes(plantId)) {
      plants[plantId] = { stage: 'seed' }
    }
  }
  if (fields.some((key) => legacy[key] !== undefined && !Array.isArray(legacy[key]))
    && !completedTaskIds.length && !Object.keys(plants).length && !isLocalDate(handledOn)) return null
  return { ...progress, plants, completedTaskIds, checkIn: { handledOn: isLocalDate(handledOn) ? handledOn : null } }
}

function stringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string' && item.length > 0)
    && new Set(value).size === value.length
}

function optionalDate(value: unknown): boolean {
  return value === null || isLocalDate(value)
}

function count(value: unknown): boolean {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

export function decodeV3(raw: string): GardenProgressV3 | null {
  const value = parse(raw)
  if (!isRecord(value) || value.schemaVersion !== 2
    || !stringList(value.completedTaskIds) || !value.completedTaskIds.every((id) => allLearningTasks.some((task) => task.id === id))
    || !isRecord(value.plants) || !isRecord(value.checkIn) || !optionalDate(value.checkIn.handledOn)
    || !isRecord(value.games) || !stringList(value.achievementIds) || !isRecord(value.dailyExploration)) return null
  if (!Object.entries(value.plants).every(([id, plant]) => plantIds.some((plantId) => plantId === id)
    && isRecord(plant) && (plant.stage === 'seed' || (
      ['planted', 'sprout', 'seedling', 'growing', 'bloomed'].some((stage) => stage === plant.stage)
      && (plant.plot === undefined || (typeof plant.plot === 'number' && validPlot(plant.plot))) && optionalDate(plant.plantedOn)
      && optionalDate(plant.lastWateredOn) && count(plant.wateringCount))))) return null
  if (!Object.entries(value.games).every(([id, plays]) =>
    ['expression-match', 'emotion-detective', 'mood-toolbox'].includes(id) && count(plays))) return null
  if (!Object.entries(value.dailyExploration).every(([date, ids]) => isLocalDate(date) && stringList(ids))) return null
  if (value.growthResources !== undefined && !count(value.growthResources)) return null
  if (value.gameSeedReserve !== undefined && !count(value.gameSeedReserve)) return null
  if (value.claimedDaily !== undefined && (!isRecord(value.claimedDaily)
    || !Object.entries(value.claimedDaily).every(([date, ids]) => isLocalDate(date) && stringList(ids)))) return null
  return value as unknown as GardenProgressV3
}

export function toGardenProgress(progress: GardenProgressV3): GardenProgress {
  const ids = plantIds
  return {
    version: 1,
    completedTaskIds: progress.completedTaskIds,
    earnedSeedIds: ids.filter((id) => progress.plants[id] !== undefined),
    plantedPlantIds: ids.filter((id) => progress.plants[id] && progress.plants[id]?.stage !== 'seed'),
    checkIn: { handledOn: progress.checkIn.handledOn },
  }
}
