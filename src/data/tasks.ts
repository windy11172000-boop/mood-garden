import type { LearningTask } from '../types/materials.ts'
import { activities } from './activities.ts'
import { emotions } from './emotions.ts'
import { stories } from './stories.ts'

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
