import { plantIds } from '../data/exploration.ts'
import { isLocalDate } from './localDate.ts'
import type { GardenProgressV3, PlantProgress } from '../types/progress.ts'
import type { PlantId } from '../types/materials.ts'

export type Planted = Exclude<PlantProgress, { stage: 'seed' }>
export const stageNames: Record<PlantProgress['stage'], string> = {
  seed: '種子', planted: '種子', sprout: '嫩芽', growing: '嫩芽', seedling: '幼苗', bloomed: '開花',
}

export function plotLayout(plants: GardenProgressV3['plants']) {
  const plots: Array<PlantId | undefined> = Array(plantIds.length).fill(undefined)
  const unplaced: PlantId[] = []
  for (const id of plantIds) {
    const plant = plants[id]
    if (!plant || plant.stage === 'seed') continue
    if (plant.plot !== undefined && validPlot(plant.plot) && !plots[plant.plot]) plots[plant.plot] = id
    else unplaced.push(id)
  }
  for (const id of unplaced) plots[plots.indexOf(undefined)] = id
  const last = plots.reduce((lastOccupied, id, index) => id ? index : lastOccupied, -1)
  const size = Math.min(plantIds.length, Math.max(12, Math.ceil((last + 2) / 4) * 4))
  return plots.slice(0, size)
}

export function validPlot(plot: number) {
  return Number.isInteger(plot) && plot >= 0 && plot < plantIds.length
}

export function nextStage(stage: Planted['stage']) {
  if (stage === 'planted') return 'sprout'
  if (stage === 'sprout' || stage === 'growing') return 'seedling'
  if (stage === 'seedling') return 'bloomed'
  return null
}

export function waterPlant(plant: Planted, resources: number, date: string): { plant: Planted; resources: number } | null {
  const stage = nextStage(plant.stage)
  const cost = plant.stage === 'planted' ? 0 : 1
  if (!stage || resources < cost || !isLocalDate(date)) return null
  return { plant: { ...plant, stage, lastWateredOn: date, wateringCount: plant.wateringCount + 1 }, resources: resources - cost }
}

export function activityCount(progress: GardenProgressV3, kind: string) {
  return progress.completedTaskIds.filter((id) => id.startsWith(`${kind}.`)).length
}
