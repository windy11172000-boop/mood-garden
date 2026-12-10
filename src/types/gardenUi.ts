import type { PlantId, TaskId } from './materials.ts'

export type CompleteTask = (id: TaskId) => PlantId | null
