import assert from 'node:assert/strict'
import { test } from 'node:test'
import { learningTasks } from '../src/data/tasks.ts'
import { isLocalDate, localDateKey } from '../src/features/localDate.ts'
import { createGardenProgressService, GARDEN_PROGRESS_KEY } from '../src/services/gardenProgress.ts'
import { createJournalStorage, JOURNAL_KEY } from '../src/services/journal.ts'
import { emptyProgress, V3_PROGRESS_KEY } from '../src/services/progressMigration.ts'

function fixture() {
  const data = new Map<string, string>()
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value) },
  }
}

const legacy = JSON.stringify({
  version: 1, completedTaskIds: ['emotion.happy', 'emotion.sad'],
  earnedSeedIds: ['sunflower', 'forget-me-not'], plantedPlantIds: ['sunflower'],
  checkIn: { handledOn: '2026-12-14', emotion: 'happy' },
})

test('全新使用者初始化新版結構，保留舊鍵未建立狀態', () => {
  const storage = fixture()
  assert.deepEqual(createGardenProgressService(storage).readState(), emptyProgress())
  assert.deepEqual(JSON.parse(storage.getItem(V3_PROGRESS_KEY)!), emptyProgress())
  assert.equal(storage.getItem(GARDEN_PROGRESS_KEY), null)
})

test('遷移既有任務、種子、開花與簽到日期，舊資料逐字保留', () => {
  const storage = fixture()
  storage.setItem(GARDEN_PROGRESS_KEY, legacy)
  const state = createGardenProgressService(storage).readState()
  assert.deepEqual(state.completedTaskIds, ['emotion.happy', 'emotion.sad'])
  assert.deepEqual(state.plants, {
    sunflower: { stage: 'bloomed', plot: 0, plantedOn: null, lastWateredOn: null, wateringCount: 0 },
    'forget-me-not': { stage: 'seed' },
  })
  assert.deepEqual(state.checkIn, { handledOn: '2026-12-14' })
  assert.equal(storage.getItem(GARDEN_PROGRESS_KEY), legacy)
  assert.equal(storage.getItem(JOURNAL_KEY), null)
})

test('部分 V2 欄位缺失時，以可辨識的個別記錄還原', () => {
  const storage = fixture()
  storage.setItem(GARDEN_PROGRESS_KEY, JSON.stringify({
    version: 1, completedTaskIds: ['emotion.happy'], plantedPlantIds: ['tulip'],
  }))
  const service = createGardenProgressService(storage)
  assert.deepEqual(service.getUnplantedSeeds(), ['sunflower'])
  assert.deepEqual(service.getPlantedPlants(), ['tulip'])
  assert.equal(service.completeTask('emotion.angry'), null)
  assert.equal(service.readState().checkIn.handledOn, null)
})

test('損毀或較新版本保持原值，畫面可用舊資料暫存', () => {
  for (const invalid of ['{', '{"schemaVersion":3}', '{"schemaVersion":2,"plants":[]}']) {
    const storage = fixture()
    storage.setItem(V3_PROGRESS_KEY, invalid)
    storage.setItem(GARDEN_PROGRESS_KEY, legacy)
    const service = createGardenProgressService(storage)
    assert.deepEqual(service.getPlantedPlants(), ['sunflower'])
    assert.equal(service.getStorageStatus(), 'unreadable')
    service.resetProgress()
    assert.equal(storage.getItem(V3_PROGRESS_KEY), invalid)
    assert.equal(storage.getItem(GARDEN_PROGRESS_KEY), legacy)
  }
})

test('重複遷移和重新完成不增加舊植物或種子', () => {
  const storage = fixture()
  storage.setItem(GARDEN_PROGRESS_KEY, legacy)
  const first = createGardenProgressService(storage)
  const before = first.readState()
  assert.deepEqual(createGardenProgressService(storage).readState(), before)
  assert.equal(first.completeTask('emotion.happy'), null)
  assert.equal(first.plantSeed('sunflower'), false)
  assert.deepEqual(first.readState().plants, before.plants)
  assert.deepEqual(first.readState().completedTaskIds, before.completedTaskIds)
  assert.equal(first.readState().growthResources ?? 0, 0)
})

test('有效 V3 優先，重置後重新開啟也不復原舊紀錄', () => {
  const storage = fixture()
  storage.setItem(V3_PROGRESS_KEY, JSON.stringify(emptyProgress()))
  storage.setItem(GARDEN_PROGRESS_KEY, legacy)
  const service = createGardenProgressService(storage)
  assert.deepEqual(service.readState(), emptyProgress())
  service.completeTask('emotion.angry')
  assert.deepEqual(createGardenProgressService(storage).getUnplantedSeeds(), ['tulip'])
  service.resetProgress()
  assert.deepEqual(createGardenProgressService(storage).readState(), emptyProgress())
  assert.equal(storage.getItem(GARDEN_PROGRESS_KEY), legacy)
})

test('十五個舊任務遷移後，植物與未種種子總數不變', () => {
  const storage = fixture()
  storage.setItem(GARDEN_PROGRESS_KEY, JSON.stringify({
    version: 1, completedTaskIds: learningTasks.map(({ id }) => id),
    plantedPlantIds: learningTasks.slice(0, 10).map(({ plantId }) => plantId),
  }))
  const service = createGardenProgressService(storage)
  assert.equal(service.getPlantedPlants().length, 10)
  assert.equal(service.getUnplantedSeeds().length, 5)
  assert.equal(service.readState().completedTaskIds.length, 15)
})

test('裝置本地日期依午夜及年界線切換，無效日期不落盤', () => {
  const service = createGardenProgressService(fixture())
  const before = new Date(2026, 11, 31, 23, 59)
  const after = new Date(2027, 0, 1, 0, 1)
  service.markCheckInHandled(before)
  service.markCheckInHandled(new Date(NaN))
  assert.equal(service.hasHandledCheckIn(before), true)
  assert.equal(service.hasHandledCheckIn(after), false)
  assert.equal(localDateKey(after), '2027-01-01')
  assert.equal(isLocalDate('2027-02-29'), false)
})

test('遷移寫入失敗可暫存且保留原資料，下一次可重新遷移', () => {
  const storage = fixture()
  storage.setItem(GARDEN_PROGRESS_KEY, legacy)
  const service = createGardenProgressService({
    getItem: storage.getItem, setItem: () => { throw new Error('quota') },
  })
  assert.deepEqual(service.getPlantedPlants(), ['sunflower'])
  assert.equal(service.getStorageStatus(), 'unavailable')
  service.completeTask('emotion.angry')
  assert.deepEqual(service.getUnplantedSeeds(), ['forget-me-not', 'tulip'])
  assert.equal(storage.getItem(V3_PROGRESS_KEY), null)
  assert.equal(storage.getItem(GARDEN_PROGRESS_KEY), legacy)
  assert.deepEqual(createGardenProgressService(storage).getUnplantedSeeds(), ['forget-me-not'])
})

test('跨分頁事件同步新版進度，連續寫入先讀最新值並可取消訂閱', () => {
  const storage = fixture()
  const first = createGardenProgressService(storage)
  const second = createGardenProgressService(storage)
  const events = new EventTarget()
  const observed: number[] = []
  const unsubscribe = second.subscribe(() => observed.push(second.readState().completedTaskIds.length), events)
  first.completeTask('emotion.happy')
  events.dispatchEvent(Object.assign(new Event('storage'), { key: V3_PROGRESS_KEY }))
  second.completeTask('emotion.sad')
  first.completeTask('emotion.angry')
  assert.equal(second.readState().completedTaskIds.length, 3)
  events.dispatchEvent(Object.assign(new Event('storage'), { key: JOURNAL_KEY }))
  unsubscribe()
  events.dispatchEvent(Object.assign(new Event('storage'), { key: V3_PROGRESS_KEY }))
  assert.deepEqual(observed, [1])
})

test('日記與進度各自更新、重置及刪除，資料不跨鍵', () => {
  const storage = fixture()
  const progress = createGardenProgressService(storage)
  const journal = createJournalStorage(storage)
  assert.equal(journal.write({ schemaVersion: 1, entries: {
    '2026-12-14': { emotions: ['sad'], intensity: 2, note: '日記內容' },
  } }), true)
  progress.completeTask('emotion.happy')
  assert.doesNotMatch(storage.getItem(V3_PROGRESS_KEY)!, /日記內容|sad/)
  progress.resetProgress()
  assert.equal(journal.read()?.entries['2026-12-14'].note, '日記內容')
  progress.completeTask('emotion.happy')
  assert.equal(journal.write({ schemaVersion: 1, entries: {} }), true)
  assert.deepEqual(progress.getUnplantedSeeds(), ['sunflower'])
})
