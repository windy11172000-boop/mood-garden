import { plantCatalog } from '../data/exploration.ts'
import type { GardenProgressV3 } from '../types/progress.ts'

export function collectionOverview(plants: GardenProgressV3['plants']) {
  const entries = plantCatalog.flatMap(({ id }) => plants[id] ? [plants[id]] : [])
  return {
    unlocked: entries.length,
    total: plantCatalog.length,
    seeds: entries.filter(({ stage }) => stage === 'seed').length,
    blooms: entries.filter(({ stage }) => stage === 'bloomed').length,
    planted: entries.filter(({ stage }) => stage !== 'seed').length,
  }
}
