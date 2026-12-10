import assert from 'node:assert/strict'
import { existsSync, statSync } from 'node:fs'
import { test } from 'node:test'
import { activities } from '../src/data/activities.ts'
import { assetManifest } from '../src/data/assetManifest.ts'
import { emotionCharacterNote, emotions } from '../src/data/emotions.ts'
import { plants } from '../src/data/plants.ts'
import { stories } from '../src/data/stories.ts'
import { learningTasks } from '../src/data/tasks.ts'
import { getCompletedStoryTask } from '../src/features/storyCompletion.ts'

function unique(values: readonly string[]) {
  assert.equal(new Set(values).size, values.length)
  assert.ok(values.every((value) => value.trim()))
}

test('六種情緒與角色、情境、身體訊號及學習任務完整', () => {
  assert.deepEqual(emotions.map(({ name, character, themeColor }) =>
    [name, character.name, character.englishName, themeColor.name]), [
    ['開心', '暖暖', 'Nuan', '暖黃色'], ['難過', '滴滴', 'Didi', '淡藍色'],
    ['生氣', '噗噗', 'Pupu', '珊瑚紅'], ['害怕', '縮縮', 'Shushu', '淡紫色'],
    ['平靜', '悠悠', 'Yoyo', '鼠尾草綠'], ['緊張', '糾糾', 'Jiujiu', '蜜桃橘'],
  ])
  assert.ok(emotions.every(({ name }) => emotionCharacterNote.includes(name)))
  unique(emotions.map(({ id }) => id))
  unique(emotions.flatMap(({ task }) => task.options.map(({ id }) => id)))
  for (const emotion of emotions) {
    assert.ok(emotion.definition.trim() && emotion.task.prompt.trim())
    assert.match(emotion.themeColor.hex, /^#[\dA-F]{6}$/i)
    assert.equal(emotion.plantId, emotion.character.featuredPlantId)
    assert.equal(emotion.situations.length, 3)
    assert.equal(emotion.bodySignals.length, 3)
    for (const items of [emotion.expression, emotion.selfCare]) {
      assert.ok(items.length >= 2 && items.length <= 3)
      unique(items)
    }
    assert.ok(emotion.task.options.length >= 2)
    unique(emotion.task.options.map(({ feedback }) => feedback.message))
  }
})

test('六篇故事均有三階段、獨立回饋及安全行動分類', () => {
  assert.equal(stories.length, 6)
  unique(stories.map(({ id }) => id))
  const ids: string[] = []
  const messages: string[] = []
  for (const story of stories) {
    assert.deepEqual(story.grades, [3, 4])
    assert.deepEqual(story.stages.map(({ id, title }) => [id, title]), [
      ['awareness', '情緒覺察'], ['perspective', '換位思考'], ['action', '行動選擇'],
    ])
    const length = [...story.body.replace(/[\p{P}\s]/gu, '')].length
    assert.ok(length >= 100 && length <= 180, `${story.title} 有 ${length} 字`)
    assert.ok(story.summary.trim() && story.teacherGuide.length > 0 && story.objectives.length > 0)
    for (const stage of story.stages) {
      assert.ok(stage.prompt.trim())
      assert.ok(stage.options.length >= 3 && stage.options.length <= 4)
      for (const option of stage.options) {
        assert.ok(option.label.trim())
        ids.push(option.id)
        messages.push(option.feedback.message)
      }
      const safety = stage.options.map((option) => 'safety' in option.feedback ? option.feedback.safety : undefined)
      if (stage.id === 'action') {
        assert.ok(safety.includes('safe') && safety.includes('unsafe'))
        assert.ok(safety.every(Boolean))
      } else {
        assert.ok(safety.every((value) => value === undefined))
      }
    }
  }
  unique(ids)
  unique(messages)
})

test('故事需回答三階段，接受各階段的所有有效選項', () => {
  for (const story of stories) {
    const [awareness, perspective, action] = story.stages
    assert.equal(getCompletedStoryTask(story, {}), null)
    assert.equal(getCompletedStoryTask(story, { awareness: awareness.options[0].id, perspective: perspective.options[0].id, action: 'unknown' }), null)
    for (const first of awareness.options) {
      for (const second of perspective.options) {
        for (const third of action.options) {
          assert.equal(getCompletedStoryTask(story, {
            awareness: first.id, perspective: second.id, action: third.id,
          }), `story.${story.id}`)
        }
      }
    }
  }
})

test('三種調節活動依序包含呼吸設定、五步石及十二句暖心卡', () => {
  const [breathing, stones, cards] = activities
  assert.equal(activities.length, 3)
  assert.deepEqual(breathing.phases, [{ id: 'inhale', seconds: 4 }, { id: 'exhale', seconds: 6 }])
  assert.equal(breathing.cycles, 6)
  assert.match(breathing.reminder, /舒服.*不用閉氣.*停止/)
  assert.deepEqual(stones.steps.map(({ title }) => title), ['停一下', '慢慢呼吸', '認識現在的感受', '想想自己需要什麼', '選擇安全的行動'])
  unique(stones.steps.map(({ id }) => id))
  unique(stones.steps.map(({ guidance }) => guidance))
  assert.equal(cards.cards.length, 12)
  unique(cards.cards.map(({ id }) => id))
  unique(cards.cards.map(({ text }) => text))
})

test('十五種植物順序固定，與十五個固定任務一對一對應', () => {
  assert.deepEqual(plants.map(({ name }) => name), [
    '向日葵', '勿忘草', '鬱金香', '薰衣草', '小雛菊', '金盞花',
    '波斯菊', '三色堇', '蒲公英', '風信子', '鈴蘭', '繡球花', '睡蓮', '迷迭香', '洋甘菊',
  ])
  unique(plants.map(({ id }) => id))
  unique(plants.map(({ taskId }) => taskId))
  unique(learningTasks.map(({ id }) => id))
  assert.deepEqual(plants.map(({ taskId, id }) => [taskId, id]), learningTasks.map(({ id, plantId }) => [id, plantId]))
})

test('素材 ID 唯一且涵蓋教材引用，ready 必須有實際圖片', () => {
  const expectedCounts = { characters: 6, scenes: 2, stories: 12, plants: 15, ui: 5 }
  for (const [category, count] of Object.entries(expectedCounts)) {
    assert.equal(assetManifest.filter((asset) => asset.category === category).length, count)
  }
  const ids = assetManifest.map(({ id }) => id)
  unique(ids)
  for (const id of [
    ...emotions.map(({ character }) => character.illustrationId),
    ...stories.flatMap(({ illustrations }) => [illustrations.event, illustrations.constructiveAction]),
    ...plants.map(({ illustrationId }) => illustrationId),
  ]) assert.ok(ids.includes(id), id)
  for (const asset of assetManifest) {
    if (asset.status === 'pending') {
      assert.equal(asset.path, undefined)
      continue
    }
    assert.match(asset.path, /^\/assets\/[a-z-]+\/[\w.-]+\.(avif|gif|jpe?g|png|svg|webp)$/i)
    assert.ok(asset.path.startsWith(`/assets/${asset.category}/`))
    const file = new URL(`../public${asset.path}`, import.meta.url)
    assert.ok(existsSync(file) && statSync(file).isFile(), asset.id)
  }
})
