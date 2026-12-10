import type { Story, TaskId } from '../types/materials.ts'

export type StoryResponses = Readonly<Partial<Record<Story['stages'][number]['id'], string>>>

export function getCompletedStoryTask(story: Story, responses: StoryResponses): TaskId | null {
  const allStagesAnswered = story.stages.every((stage) =>
    stage.options.some((option) => option !== undefined && option.id === responses[stage.id]),
  )
  return allStagesAnswered ? `story.${story.id}` : null
}
