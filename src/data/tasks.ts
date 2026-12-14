import type { LearningTask } from '../types/materials.ts'
import { activities } from './activities.ts'
import { emotions } from './emotions.ts'
import { stories } from './stories.ts'
import { pictureBooks } from './pictureBooks.ts'
import { extraRestActivities } from './restActivities.ts'

export const learningTasks: readonly LearningTask[] = [
  ...emotions.map((emotion): LearningTask => ({
    id: `emotion.${emotion.id}`, kind: 'emotion', title: emotion.name, plantId: emotion.plantId,
  })),
  ...stories.map((story): LearningTask => ({
    id: `story.${story.id}`, kind: 'story', title: story.title, plantId: story.plantId,
  })),
  ...activities.map((activity): LearningTask => ({
    id: `activity.${activity.id}`, kind: 'activity', title: activity.title, plantId: activity.plantId,
  })),
]

export type AvailableTask = Omit<LearningTask, 'plantId'> & { readonly plantId?: LearningTask['plantId'] }

export const allLearningTasks: readonly AvailableTask[] = [
  ...learningTasks,
  ...pictureBooks.filter(({ id }) => !stories.some((story) => story.id === id))
    .map(({ id, title }): AvailableTask => ({ id: `story.${id}`, title, kind: 'story' })),
  ...extraRestActivities.map(({ id, title }): AvailableTask => ({ id: `activity.${id}`, title, kind: 'activity' })),
]
