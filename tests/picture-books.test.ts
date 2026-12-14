import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pictureBooks } from '../src/data/pictureBooks.ts'
import { restActivities, sensorySteps, encouragementCards, recommendations } from '../src/data/restActivities.ts'
import { stories } from '../src/data/stories.ts'
import { allLearningTasks, learningTasks } from '../src/data/tasks.ts'
import { advanceBreathing, finishBreathing, pauseBreathing, resetBreathing, resumeBreathing, startBreathing, stopBreathing } from '../src/features/breathing.ts'
import { getGardenRoute } from '../src/features/navigation.ts'
import { getCompletedStoryTask } from '../src/features/storyCompletion.ts'
import { createStorySpeech } from '../src/features/storySpeech.ts'
import { createGardenProgressService, GARDEN_PROGRESS_KEY } from '../src/services/gardenProgress.ts'
import { createJournalStorage, JOURNAL_KEY } from '../src/services/journal.ts'

function fixture() {
  const data = new Map<string, string>()
  return { getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => { data.set(key, value) } }
}

test('十二篇繪本有獨立情境、三階段、插畫物件及有效路由', () => {
  assert.equal(pictureBooks.length, 12)
  assert.equal(new Set(pictureBooks.map(({ id }) => id)).size, 12)
  assert.equal(new Set(pictureBooks.map(({ art }) => art.prop)).size, 12)
  for (const { id, art, stages, readings } of pictureBooks) {
    assert.equal(getGardenRoute(`#/stories/${id}`), `stories/${id}`)
    assert.deepEqual(stages.map(({ id }) => id), ['awareness', 'perspective', 'action'])
    assert.ok(readings.every((text) => text.trim().length > 10))
    assert.ok(art.dialogue.every((text) => text.trim().length > 0))
    for (const stage of stages) assert.ok(stage.options.every((option) => option?.label && option.feedback.message))
  }
})

test('每篇故事三種行動都有彼此不同的後續情境和反思', () => {
  for (const book of pictureBooks) {
    const endings = book.stages[2].options.flatMap((option) => option ? [book.endings[option.id]] : [])
    assert.equal(endings.length, 3)
    assert.equal(new Set(endings.map((ending) => ending.scene)).size, 3)
    assert.equal(new Set(endings.map((ending) => ending.reflection)).size, 3)
    assert.ok(endings.every(({ scene, reflection }) => scene.length > 20 && reflection.length > 8))
    assert.equal(getCompletedStoryTask(book, {}), null)
    for (const action of book.stages[2].options) {
      if (!action) continue
      assert.equal(getCompletedStoryTask(book, {
        awareness: book.stages[0].options[0].id, perspective: book.stages[1].options[0].id, action: action.id,
      }), `story.${book.id}`)
    }
  }
})

test('舊六篇的 ID、種子及既有完成紀錄保持相容', () => {
  const storage = fixture()
  storage.setItem(GARDEN_PROGRESS_KEY, JSON.stringify({
    version: 1, completedTaskIds: ['story.fallen-castle'], plantedPlantIds: ['cosmos'],
  }))
  const progress = createGardenProgressService(storage)
  assert.deepEqual(pictureBooks.slice(0, 6).map(({ id }) => id), stories.map(({ id }) => id))
  assert.equal(progress.readState().plants.cosmos?.stage, 'bloomed')
  assert.equal(progress.completeTask('story.fallen-castle'), null)
  assert.equal(progress.completeTask('story.recess-alone'), 'pansy')
})

test('新故事完成紀錄可重整，首次露水只發一次且可完成每日故事任務', () => {
  const storage = fixture()
  const progress = createGardenProgressService(storage)
  assert.equal(progress.claimDaily('story'), false)
  progress.completeTask('story.unwanted-nickname')
  assert.equal(progress.readState().growthResources, 1)
  assert.equal(progress.claimDaily('story'), true)
  progress.completeTask('story.unwanted-nickname')
  const reopened = createGardenProgressService(storage)
  assert.equal(reopened.readState().growthResources, 2)
  assert.deepEqual(reopened.readState().completedTaskIds, ['story.unwanted-nickname'])
  assert.deepEqual(reopened.getUnplantedSeeds(), ['lotus'])
})

test('休憩活動目錄、五感與二十四句小卡齊全，完成記入每日探索', () => {
  assert.equal(restActivities.length, 5)
  assert.equal(sensorySteps.length, 5)
  assert.equal(new Set(encouragementCards.map(({ text }) => text)).size, 24)
  assert.ok(Object.values(recommendations).every((ids) => ids.length <= 2 && ids.every((id) => restActivities.some((item) => item.id === id))))
  const storage = fixture()
  const progress = createGardenProgressService(storage)
  progress.completeTask('activity.five-senses')
  progress.completeTask('activity.mood-doodle')
  assert.equal(progress.claimDaily('activity'), true)
  assert.equal(progress.claimDaily('activity'), false)
  assert.deepEqual(createGardenProgressService(storage).readState().completedTaskIds, ['activity.five-senses', 'activity.mood-doodle'])
})

test('語音切換會取消上一段，沒有中文語音時保留文字模式', () => {
  const played: SpeechSynthesisUtterance[] = []
  let cancelled = 0
  let lang = 'zh-TW'
  let status = ''
  const playback = createStorySpeech({
    cancel: () => { cancelled++ }, getVoices: () => [{ lang } as SpeechSynthesisVoice],
    pause() {}, paused: false, resume() {}, speak: (utterance) => { played.push(utterance) },
  }, () => ({} as SpeechSynthesisUtterance), (value) => { status = value })
  playback.play('上一頁', 1)
  playback.play('下一頁', .75)
  assert.equal(cancelled, 1)
  assert.equal(played[0].onend, null)
  assert.equal(played[1].rate, .75)
  playback.dispose()
  assert.equal(cancelled, 2)
  lang = 'en-US'
  playback.play('仍可閱讀', 1)
  assert.equal(status, 'unavailable')
  assert.equal(played.length, 2)
})

test('呼吸可以暫停、繼續、停止，也能短練完成而不必等固定輪數', () => {
  const ready = resetBreathing()
  assert.equal(finishBreathing(ready), ready)
  const running = advanceBreathing(startBreathing(ready), 900, 3)
  const paused = pauseBreathing(running)
  assert.equal(advanceBreathing(paused, 5000, 3), paused)
  assert.equal(finishBreathing(paused).status, 'completed')
  assert.equal(stopBreathing(resumeBreathing(paused)).status, 'stopped')
  assert.equal(advanceBreathing(running, 30_000, 3).status, 'completed')
})

test('塗鴉可以練習，只有主動儲存的作品才進入獨立日記鍵', () => {
  const storage = fixture()
  const progress = createGardenProgressService(storage)
  const drawing = [{ color: '#486b5a', width: 7, points: [[2, 3], [30, 46]] }] as const
  progress.completeTask('activity.mood-doodle')
  assert.equal(storage.getItem(JOURNAL_KEY), null)
  const journal = createJournalStorage(storage)
  assert.equal(journal.add({ date: '2026-12-14', emotions: ['calm'], drawing }, 'doodle'), 'ok')
  assert.deepEqual(journal.read()?.[0].drawing, drawing)
})

test('學習總數跟隨教材資料且不改變原固定種子映射', () => {
  assert.deepEqual(['emotion', 'story', 'activity'].map((kind) => allLearningTasks.filter((task) => task.kind === kind).length),
    [6, pictureBooks.length, restActivities.length])
  assert.equal(learningTasks.length, 15)
  assert.equal(allLearningTasks.filter(({ plantId }) => plantId).length, 15)
})

test('新增教材與重整不會撤銷已取得徽章或原有種子', () => {
  const storage = fixture()
  const progress = createGardenProgressService(storage)
  for (const { id } of learningTasks.filter(({ kind }) => kind === 'story')) progress.completeTask(id)
  assert.equal(progress.claimBadge('safe-choices'), true)
  progress.completeTask('story.wet-book')
  const reopened = createGardenProgressService(storage)
  assert.ok(reopened.readState().achievementIds.includes('safe-choices'))
  assert.equal(reopened.readState().plants.jasmine?.stage, 'seed')
  assert.equal(reopened.claimBadge('safe-choices'), false)
})
