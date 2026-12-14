import assert from 'node:assert/strict'
import { test } from 'node:test'
import { badges, dailyMissions, plantCatalog } from '../src/data/exploration.ts'
import { learningTasks } from '../src/data/tasks.ts'
import { plotLayout } from '../src/features/gardenGrowth.ts'
import { collectionOverview } from '../src/features/collectionOverview.ts'
import { getGardenRoute } from '../src/features/navigation.ts'
import { createGardenProgressService, GARDEN_PROGRESS_KEY } from '../src/services/gardenProgress.ts'
import { V3_PROGRESS_KEY } from '../src/services/progressMigration.ts'

const today = new Date(2026, 11, 14, 23, 55)
const tomorrow = new Date(2026, 11, 15, 0, 5)

test('共用收藏數區分已解鎖、待種、已種植和已開花', () => {
  const growth = { plantedOn: null, lastWateredOn: null, wateringCount: 0 }
  assert.deepEqual(collectionOverview({
    sunflower: { stage: 'bloomed', ...growth },
    tulip: { stage: 'sprout', ...growth },
    daisy: { stage: 'seed' },
  }), { unlocked: 3, total: 24, seeds: 1, blooms: 1, planted: 2 })
})

function fixture() {
  const data = new Map<string, string>()
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value) },
  }
  return { service: createGardenProgressService(storage), storage }
}

test('種子取得、選擇花圃並消耗，重新作答不會再發同一顆種子', () => {
  const { service } = fixture()
  assert.equal(service.plantSeed('sunflower', 0), false)
  assert.equal(service.completeTask('emotion.happy', today), 'sunflower')
  assert.deepEqual(service.getUnplantedSeeds(), ['sunflower'])
  assert.equal(service.plantSeed('sunflower', 6), true)
  assert.deepEqual(service.getUnplantedSeeds(), [])
  assert.equal(service.completeTask('emotion.happy', today), null)
  assert.equal(service.plantSeed('sunflower', 7), false)
})

test('花圃起始有十二格，排除越界和佔用位置，最多容納 24 株', () => {
  const { service } = fixture()
  assert.equal(plotLayout(service.readState().plants).length, 12)
  for (const { id } of learningTasks) service.completeTask(id, today)
  assert.equal(service.plantSeed('sunflower', 12), false)
  assert.equal(service.plantSeed('sunflower', 11), true)
  assert.equal(plotLayout(service.readState().plants).length, 16)
  assert.equal(service.plantSeed('tulip', 11), false)
  for (const { id } of dailyMissions) service.claimDaily(id, today)
  for (const { id } of badges) service.claimBadge(id)
  for (const { id } of plantCatalog) if (id !== 'sunflower') assert.equal(service.plantSeed(id), true, id)
  assert.equal(new Set(plotLayout(service.readState().plants)).size, 24)
})

test('澆水走完四個階段，舊階段請求與重複澆花不扣露水', () => {
  const { service } = fixture()
  service.completeTask('emotion.happy', today)
  service.completeTask('story.fallen-castle', today)
  service.plantSeed('sunflower', 2)
  assert.equal(service.readState().plants.sunflower?.stage, 'planted')
  assert.equal(service.water('sunflower', 'planted', today), 'sprout')
  assert.equal(service.water('sunflower', 'planted', today), null)
  assert.equal(service.readState().growthResources, 2)
  assert.equal(service.water('sunflower', 'sprout', today), 'seedling')
  assert.equal(service.water('sunflower', 'seedling', today), 'bloomed')
  assert.equal(service.water('sunflower', 'bloomed', today), null)
  assert.equal(service.readState().growthResources, 0)
})

test('露水不足時維持幼苗，完成新的活動後可在同日開花', () => {
  const { service } = fixture()
  service.completeTask('emotion.happy', today)
  service.plantSeed('sunflower')
  service.water('sunflower', 'planted', today)
  service.water('sunflower', 'sprout', today)
  assert.equal(service.water('sunflower', 'seedling', today), null)
  service.completeTask('emotion.happy', today)
  assert.equal(service.water('sunflower', 'seedling', today), null)
  service.completeTask('activity.kind-words', today)
  assert.equal(service.water('sunflower', 'seedling', today), 'bloomed')
})

test('每日獎勵要求實際完成活動，同日不能重複領取', () => {
  const { service } = fixture()
  assert.equal(service.claimDaily('emotion', today), false)
  service.completeTask('emotion.happy', today)
  assert.equal(service.claimDaily('story', today), false)
  assert.equal(service.claimDaily('emotion', today), true)
  assert.equal(service.claimDaily('emotion', today), false)
  assert.equal(service.readState().growthResources, 2)
})

test('植物圖鑑有 24 種不同 ID，取得種子後解鎖', () => {
  const { service } = fixture()
  assert.equal(getGardenRoute('#/garden/catalog'), 'garden/catalog')
  assert.equal(getGardenRoute('#/progress'), 'progress')
  assert.equal(plantCatalog.length, 24)
  assert.equal(new Set(plantCatalog.map(({ id }) => id)).size, 24)
  assert.equal(service.readState().plants.iris, undefined)
  service.completeTask('emotion.happy', today)
  service.claimDaily('emotion', today)
  assert.equal(service.readState().plants.iris?.stage, 'seed')
})

test('本地午夜後重新完成活動可領露水，首次種子不會再發', () => {
  const { service } = fixture()
  service.completeTask('emotion.happy', today)
  assert.equal(service.claimDaily('emotion', today), true)
  assert.equal(service.claimDaily('emotion', tomorrow), false)
  assert.equal(service.completeTask('emotion.happy', tomorrow), null)
  assert.equal(service.claimDaily('emotion', tomorrow), true)
  assert.deepEqual(service.getUnplantedSeeds(), ['sunflower', 'iris'])
  assert.equal(service.readState().growthResources, 3)
})

test('徽章依累積的不同活動達標，每枚只能領取一次', () => {
  const { service, storage } = fixture()
  for (const { id } of badges) assert.equal(service.claimBadge(id), false)
  for (const { id } of learningTasks) service.completeTask(id, today)
  for (const { id } of badges) assert.equal(service.claimBadge(id), true)
  const reopened = createGardenProgressService(storage)
  for (const { id } of badges) assert.equal(reopened.claimBadge(id), false)
  assert.equal(reopened.readState().achievementIds.length, 6)
  assert.equal(reopened.getUnplantedSeeds().length, 21)
})

test('V2 開花植物仍開花，種植位置可保存且不會被新種子佔用', () => {
  const { service, storage } = fixture()
  const raw = JSON.stringify({ version: 1, plantedPlantIds: ['sunflower'] })
  storage.setItem(GARDEN_PROGRESS_KEY, raw)
  assert.equal(service.water('sunflower', 'bloomed', today), null)
  service.completeTask('emotion.sad', today)
  assert.equal(service.plantSeed('forget-me-not', 0), false)
  assert.equal(service.readState().plants.sunflower?.stage, 'bloomed')
  assert.equal(JSON.parse(storage.getItem(V3_PROGRESS_KEY)!).plants.sunflower.plot, 0)
  assert.equal(storage.getItem(GARDEN_PROGRESS_KEY), raw)
})

test('重整保留花圃位置、成長階段及每日請領狀態', () => {
  const { service, storage } = fixture()
  service.completeTask('emotion.sad', today)
  service.claimDaily('emotion', today)
  service.plantSeed('forget-me-not', 9)
  service.water('forget-me-not', 'planted', today)
  const reopened = createGardenProgressService(storage)
  assert.equal(plotLayout(reopened.readState().plants)[9], 'forget-me-not')
  assert.equal(reopened.readState().plants['forget-me-not']?.stage, 'sprout')
  assert.equal(reopened.claimDaily('emotion', today), false)
})
