import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { test } from 'node:test'
import { learningTasks } from '../src/data/tasks.ts'
import {
  advanceBreathing, getBreathingStep, pauseBreathing, resetBreathing,
  resumeBreathing, startBreathing, stopBreathing,
} from '../src/features/breathing.ts'
import { createGardenProgressService, GARDEN_PROGRESS_KEY } from '../src/services/gardenProgress.ts'
import { V3_PROGRESS_KEY } from '../src/services/progressMigration.ts'

function storageFixture() {
  const values = new Map<string, string>()
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value) },
  }
}

test('固定任務只發一次種子，已獲得的種子只種一次', () => {
  const storage = storageFixture()
  const service = createGardenProgressService(storage)
  assert.equal(service.plantSeed('sunflower'), false)
  assert.equal(service.completeTask('emotion.happy'), 'sunflower')
  assert.equal(service.completeTask('emotion.happy'), null)
  assert.deepEqual(service.getUnplantedSeeds(), ['sunflower'])
  assert.deepEqual(service.getCollectionProgress(), { planted: 0, total: 15, isComplete: false })
  assert.equal(service.plantSeed('sunflower'), true)
  assert.equal(service.plantSeed('sunflower'), false)
  assert.deepEqual(service.getUnplantedSeeds(), [])
  const reopened = createGardenProgressService(storage)
  assert.deepEqual(reopened.getPlantedPlants(), ['sunflower'])
  assert.deepEqual(reopened.getCollectionProgress(), { planted: 1, total: 15, isComplete: false })
})

test('收藏完成須種滿十五種植物，重置會清除進度和 Check-in', () => {
  const service = createGardenProgressService(storageFixture())
  for (const task of learningTasks) service.completeTask(task.id)
  assert.equal(service.getUnplantedSeeds().length, 15)
  assert.equal(service.getCollectionProgress().isComplete, false)
  for (const task of learningTasks) assert.equal(service.plantSeed(task.plantId), true)
  assert.deepEqual(service.getCollectionProgress(), { planted: 15, total: 15, isComplete: true })
  service.markCheckInHandled()
  service.resetProgress()
  assert.deepEqual(service.readProgress(), {
    version: 1, completedTaskIds: [], earnedSeedIds: [], plantedPlantIds: [], checkIn: { handledOn: null },
  })
})

test('毀損 JSON、錯誤欄位及重複 ID 可安全處理', () => {
  for (const raw of ['{', 'null', '[]', '{"version":0}', '{"version":1,"completedTaskIds":true}']) {
    const storage = storageFixture()
    storage.setItem(GARDEN_PROGRESS_KEY, raw)
    const service = createGardenProgressService(storage)
    assert.deepEqual(service.readProgress().completedTaskIds, [])
    assert.equal(service.isPersistent(), false)
  }
  const storage = storageFixture()
  storage.setItem(GARDEN_PROGRESS_KEY, JSON.stringify({
    version: 1, completedTaskIds: ['unknown', 'emotion.happy', 'emotion.happy', 'custom.story'],
    earnedSeedIds: ['unknown-plant'], plantedPlantIds: ['unknown-plant', 'sunflower', 'sunflower'],
    checkIn: { handledOn: '2026-02-31', emotion: 'sad' },
  }))
  const service = createGardenProgressService(storage)
  assert.deepEqual(service.readProgress(), {
    version: 1, completedTaskIds: ['emotion.happy'], earnedSeedIds: ['sunflower'],
    plantedPlantIds: ['sunflower'], checkIn: { handledOn: null },
  })
  assert.equal(service.completeTask('emotion.sad'), 'forget-me-not')
  assert.doesNotMatch(storage.getItem(V3_PROGRESS_KEY) ?? '', /custom\.story|unknown-plant|"emotion":/)
})

test('未支援的新版本保留原資料，改用暫存進度', () => {
  const storage = storageFixture()
  const future = '{"version":2,"future":true}'
  storage.setItem(GARDEN_PROGRESS_KEY, future)
  const service = createGardenProgressService(storage)
  assert.equal(service.completeTask('emotion.happy'), 'sunflower')
  assert.deepEqual(service.getUnplantedSeeds(), ['sunflower'])
  assert.equal(storage.getItem(GARDEN_PROGRESS_KEY), future)
})

test('LocalStorage 不可用、讀取失敗或寫入失敗時可繼續於記憶體使用', () => {
  const fail = () => { throw new Error('storage unavailable') }
  const fixture = storageFixture()
  for (const backend of [
    null,
    { getItem: fail, setItem: fail },
    { getItem: fixture.getItem, setItem: fail },
  ]) {
    const service = createGardenProgressService(backend)
    assert.equal(service.completeTask('emotion.happy'), 'sunflower')
    assert.equal(service.completeTask('emotion.happy'), null)
    assert.equal(service.plantSeed('sunflower'), true)
    assert.deepEqual(service.getPlantedPlants(), ['sunflower'])
  }
})

test('Check-in 只保留單一處理日期，跨日後可重新處理', () => {
  const storage = storageFixture()
  const service = createGardenProgressService(storage)
  const first = new Date(2026, 11, 10, 23, 59)
  const second = new Date(2026, 11, 11, 0, 1)
  service.markCheckInHandled(first)
  assert.deepEqual(service.readProgress().checkIn, { handledOn: '2026-12-10' })
  assert.equal(service.hasHandledCheckIn(first), true)
  assert.equal(service.hasHandledCheckIn(second), false)
  service.markCheckInHandled(second)
  const raw = storage.getItem(V3_PROGRESS_KEY) ?? ''
  assert.deepEqual(JSON.parse(raw), {
    schemaVersion: 2, completedTaskIds: [], plants: {},
    checkIn: { handledOn: '2026-12-11' }, games: {}, achievementIds: [], dailyExploration: {},
  })
})

test('Check-in 日期取裝置時區，臺北午夜與 UTC 日期不同時仍正確', () => {
  const service = new URL('../src/services/gardenProgress.ts', import.meta.url).href
  const result = execFileSync(process.execPath, ['--input-type=module', '-e', `
    import { localDateKey } from ${JSON.stringify(service)}
    console.log(localDateKey(new Date('2026-12-10T16:01:00Z')))
  `], { env: { ...process.env, TZ: 'Asia/Taipei' }, encoding: 'utf8' })
  assert.equal(result.trim(), '2026-12-11')
})

test('呼吸以四秒吸氣、六秒吐氣循環六次，支援所有控制', () => {
  const ready = resetBreathing()
  assert.equal(getBreathingStep(ready), null)
  const started = startBreathing(ready)
  assert.deepEqual(getBreathingStep(started), { cycle: 1, phase: 'inhale', remainingMs: 4000 })
  const exhale = advanceBreathing(started, 4000)
  assert.deepEqual(getBreathingStep(exhale), { cycle: 1, phase: 'exhale', remainingMs: 6000 })
  const paused = pauseBreathing(exhale)
  assert.equal(advanceBreathing(paused, 6000), paused)
  const second = advanceBreathing(resumeBreathing(paused), 6000)
  assert.deepEqual(getBreathingStep(second), { cycle: 2, phase: 'inhale', remainingMs: 4000 })
  assert.equal(advanceBreathing(second, NaN), second)
  const stopped = stopBreathing(second)
  assert.equal(stopped.status, 'stopped')
  assert.equal(advanceBreathing(stopped, 50000), stopped)
  assert.deepEqual(startBreathing(stopped), started)
  const final = advanceBreathing(second, 49999)
  assert.deepEqual(getBreathingStep(final), { cycle: 6, phase: 'exhale', remainingMs: 1 })
  assert.deepEqual(advanceBreathing(final, 100), { status: 'completed', elapsedMs: 60000 })
  assert.deepEqual(resetBreathing(), { status: 'ready', elapsedMs: 0 })
})
