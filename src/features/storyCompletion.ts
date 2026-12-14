import type { StoryId, StoryStage, TaskId } from '../types/materials.ts'

export type StoryResponses = Readonly<Partial<Record<StoryStage['id'], string>>>

export function getCompletedStoryTask(story: { id: StoryId; stages: readonly StoryStage[] }, responses: StoryResponses): TaskId | null {
  const allStagesAnswered = story.stages.every((stage) =>
    stage.options.some((option) => option !== undefined && option.id === responses[stage.id]),
  )
  return allStagesAnswered ? `story.${story.id}` : null
}
