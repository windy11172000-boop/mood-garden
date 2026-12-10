import type { Plant, PlantId, TaskId } from '../types/materials.ts'

function plant(id: PlantId, name: string, description: string, taskId: TaskId): Plant {
  return { id, name, englishId: id, description, taskId, illustrationId: `plant.${id}` }
}

export const plants = [
  plant('sunflower', '向日葵', '大大的黃色花盤，像一輪小太陽。', 'emotion.happy'),
  plant('forget-me-not', '勿忘草', '好幾朵小小的藍花會聚在一起。', 'emotion.sad'),
  plant('tulip', '鬱金香', '直立的花梗上頂著一朵杯子形的花。', 'emotion.angry'),
  plant('lavender', '薰衣草', '細細的花梗上排著一串紫色小花。', 'emotion.afraid'),
  plant('daisy', '小雛菊', '短短的白色花瓣圍著黃色花心。', 'emotion.calm'),
  plant('calendula', '金盞花', '層層花瓣像攤開的橘色小扇子。', 'emotion.nervous'),
  plant('cosmos', '波斯菊', '細細的枝葉托著花，微風一來就輕輕晃動。', 'story.fallen-castle'),
  plant('pansy', '三色堇', '有些花瓣帶著好幾種顏色，花心的花紋像一張小臉。', 'story.recess-alone'),
  plant('dandelion', '蒲公英', '黃色小花開過之後，可以看見圓圓的種子球。', 'story.imperfect-test'),
  plant('hyacinth', '風信子', '許多鐘形小花沿著一根花梗擠成一簇。', 'story.first-presentation'),
  plant('lily-of-the-valley', '鈴蘭', '白色小花垂在彎曲的花梗上，像一串小鈴鐺。', 'story.personal-space'),
  plant('hydrangea', '繡球花', '許多小花聚成一大團，遠看像蓬鬆的球。', 'story.different-ideas'),
  plant('water-lily', '睡蓮', '圓圓的葉子浮在水面，花從葉片旁露出來。', 'activity.flower-breathing'),
  plant('rosemary', '迷迭香', '枝條上長著細長的葉片，遠看像小小的針葉。', 'activity.five-stepping-stones'),
  plant('chamomile', '洋甘菊', '細小的白色花瓣圍著隆起的黃色花心。', 'activity.kind-words'),
] as const
