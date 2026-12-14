export type EmotionId = 'happy' | 'sad' | 'angry' | 'afraid' | 'calm' | 'nervous'
export type LegacyStoryId = 'fallen-castle' | 'recess-alone' | 'imperfect-test' | 'first-presentation' | 'personal-space' | 'different-ideas'
export type StoryId = LegacyStoryId | 'unwanted-nickname' | 'wet-book' | 'mixed-up-note' | 'crowded-slide' | 'my-own-drawing' | 'rainy-field-trip'
export type ActivityId = 'flower-breathing' | 'five-stepping-stones' | 'kind-words' | 'five-senses' | 'mood-doodle'
export type PlantId = 'sunflower' | 'forget-me-not' | 'tulip' | 'lavender' | 'daisy' | 'calendula' |
  'cosmos' | 'pansy' | 'dandelion' | 'hyacinth' | 'lily-of-the-valley' | 'hydrangea' |
  'water-lily' | 'rosemary' | 'chamomile' |
  'iris' | 'lotus' | 'orchid' | 'camellia' | 'violet' | 'poppy' | 'jasmine' | 'oxalis' | 'echeveria'

export type TaskId = `emotion.${EmotionId}` | `story.${StoryId}` | `activity.${ActivityId}`
export type SELCompetency = '自我覺察' | '自我管理' | '社會覺察' | '人際技巧' | '負責任的決定'
export type AssetId = `character.${string}` | `scene.${string}` | `story.${string}` | `plant.${string}` | `ui.${string}`

export interface EmotionCharacter {
  readonly name: string
  readonly englishName: string
  readonly featuredPlantId: PlantId
  readonly illustrationId: AssetId
}

export interface StoryFeedback {
  readonly message: string
  readonly safety?: 'safe' | 'unsafe'
}

export interface StoryOption {
  readonly id: string
  readonly label: string
  readonly feedback: StoryFeedback
}

export interface StoryStage {
  readonly id: 'awareness' | 'perspective' | 'action'
  readonly title: '情緒覺察' | '換位思考' | '行動選擇'
  readonly prompt: string
  readonly options: readonly [StoryOption, StoryOption, StoryOption, StoryOption?]
}

export interface Emotion {
  readonly id: EmotionId
  readonly name: string
  readonly themeColor: { readonly name: string; readonly hex: `#${string}` }
  readonly character: EmotionCharacter
  readonly definition: string
  readonly situations: readonly [string, string, string]
  readonly bodySignals: readonly [string, string, string]
  readonly expression: readonly string[]
  readonly selfCare: readonly string[]
  readonly task: { readonly prompt: string; readonly options: readonly StoryOption[] }
  readonly plantId: PlantId
}

interface StoryContent {
  readonly title: string
  readonly grades: readonly [3, 4]
  readonly objectives: readonly { readonly competency: SELCompetency; readonly goal: string }[]
  readonly body: string
  readonly illustrations: { readonly event: AssetId; readonly constructiveAction: AssetId }
  readonly stages: readonly [
    StoryStage & { readonly id: 'awareness' },
    StoryStage & { readonly id: 'perspective' },
    StoryStage & { readonly id: 'action' },
  ]
  readonly summary: string
  readonly teacherGuide: readonly string[]
}

export interface Story extends StoryContent {
  readonly id: LegacyStoryId
  readonly plantId: PlantId
}

interface ActivityContent {
  readonly title: string
  readonly plantId: PlantId
  readonly objective: string
}

export type RegulationActivity = ActivityContent & (
  | { readonly id: 'flower-breathing'; readonly phases: readonly [
      { readonly id: 'inhale'; readonly seconds: number },
      { readonly id: 'exhale'; readonly seconds: number },
    ]; readonly cycles: number; readonly reminder: string }
  | { readonly id: 'five-stepping-stones'; readonly steps: readonly {
      readonly id: string; readonly title: string; readonly guidance: string
    }[] }
  | { readonly id: 'kind-words'; readonly cards: readonly { readonly id: string; readonly text: string }[] }
)

export interface Plant {
  readonly id: PlantId
  readonly name: string
  readonly englishId: PlantId
  readonly description: string
  readonly taskId: TaskId
  readonly illustrationId: AssetId
}

export type LearningTask = {
  readonly title: string
  readonly plantId: PlantId
} & (
  | { readonly kind: 'emotion'; readonly id: `emotion.${EmotionId}` }
  | { readonly kind: 'story'; readonly id: `story.${StoryId}` }
  | { readonly kind: 'activity'; readonly id: `activity.${ActivityId}` }
)

export interface CustomStory extends Omit<StoryContent, 'illustrations'> {
  readonly id: `custom.${string}`
  readonly illustrations?: StoryContent['illustrations']
}

export interface MaterialExport {
  readonly version: 1
  readonly customStories: readonly CustomStory[]
}
