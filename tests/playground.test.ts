import assert from 'node:assert/strict'
import { test } from 'node:test'
import { detectiveCases, games, toolCases, toolboxFeedback, tools } from '../src/data/playground.ts'
import { plantCatalog } from '../src/data/exploration.ts'
import { concealCards, flipCard, isMemoryComplete, startMemoryRound } from '../src/features/memoryGame.ts'
import { getGardenRoute } from '../src/features/navigation.ts'
import { createGardenProgressService, GARDEN_PROGRESS_KEY } from '../src/services/gardenProgress.ts'
import { V3_PROGRESS_KEY } from '../src/services/progressMigration.ts'

function fixture() {
  const data = new Map<string, string>()
  return { getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => { data.set(key, value) } }
}

test('洗牌保留每個心情的表情牌與文字牌，重新開始可改變順序', () => {
  const first = startMemoryRound(6, () => 0)
  const other = startMemoryRound(6, () => .999)
  assert.notDeepEqual(first.cards, other.cards)
  for (const mood of new Set(first.cards.map(({ mood }) => mood))) {
    assert.deepEqual(first.cards.filter((card) => card.mood === mood).map(({ face }) => face).sort(), [false, true])
  }
})

test('快速連點不翻同一張、不翻第三張，不重配已完成的牌', () => {
  const round = startMemoryRound(3, () => 0)
  const [first, , third] = round.cards
  const different = round.cards.find(({ mood }) => mood !== first.mood)!
  const partner = round.cards.find(({ mood, id }) => mood === first.mood && id !== first.id)!
  const one = flipCard(round, first.id)
  assert.equal(flipCard(one, first.id), one)
  const two = flipCard(one, different.id)
  assert.equal(flipCard(two, third.id), two)
  const paired = flipCard(flipCard(concealCards(two), first.id), partner.id)
  assert.equal(paired.matched.length, 2)
  assert.equal(flipCard(paired, first.id), paired)
})

test('三種難度有不同組數，重開後回到空白輪次', () => {
  for (const pairs of [3, 4, 6] as const) {
    let round = startMemoryRound(pairs)
    assert.equal(round.cards.length, pairs * 2)
    for (const card of round.cards.filter(({ face }) => face)) {
      round = flipCard(flipCard(round, card.id), round.cards.find(({ mood, face }) => mood === card.mood && !face)!.id)
    }
    assert.equal(isMemoryComplete(round), true)
    const restart = startMemoryRound(pairs)
    assert.equal(isMemoryComplete(restart), false)
    assert.deepEqual(restart.open, [])
    assert.deepEqual(restart.matched, [])
  }
})

test('偵探關卡具獨立情境與至少三個可讀線索', () => {
  assert.equal(detectiveCases.length, 8)
  assert.equal(new Set(detectiveCases.map(({ title }) => title)).size, 8)
  for (const item of detectiveCases) {
    assert.ok(item.scene && item.ask && item.art.setting)
    assert.equal(item.clues.length, 3)
    assert.equal(new Set(item.clues).size, 3)
  }
})

test('每個情境有多種合理解釋，不以一個表情決定唯一心情', () => {
  assert.ok(detectiveCases.every(({ plausible }) => new Set(plausible).size >= 2))
  assert.ok(detectiveCases.some(({ plausible }) => plausible.includes('happy') && plausible.includes('nervous')))
})

test('工具箱有十種工具與八個困境，每個困境提供兩種以上策略', () => {
  assert.equal(toolCases.length, 8)
  assert.equal(new Set(tools.map(({ id }) => id)).size, 10)
  for (const scenario of toolCases) {
    const options = tools.map(({ id }) => toolboxFeedback(scenario, id))
    assert.ok(options.filter(({ suitable }) => suitable).length >= 2)
    assert.ok(options.every(({ text }) => text.trim()))
  }
})

test('有人受傷或被攔住時，引導找大人或安全離開', () => {
  for (const crisis of toolCases.slice(1, 3)) {
    assert.equal(toolboxFeedback(crisis, 'adult').suitable, true)
    assert.match(toolboxFeedback(crisis, 'leave').text, /老師|大人/)
    assert.equal(toolboxFeedback(crisis, 'breathe').suitable, false)
    assert.match(toolboxFeedback(crisis, 'breathe').text, /老師|大人/)
  }
})

test('三款遊戲可路由並獨立記錄真實完成狀態', () => {
  const service = createGardenProgressService(fixture())
  assert.equal(getGardenRoute('#/play'), 'play')
  assert.deepEqual(service.readState().games, {})
  for (const { id } of games) {
    assert.equal(getGardenRoute(`#/play/${id}`), `play/${id}`)
    assert.equal(service.completeGame(id), 'seed')
  }
  assert.deepEqual(Object.values(service.readState().games), [1, 1, 1])
  assert.equal(plantCatalog.length, 24)
})

test('遊戲種子和獨立徽章只發一次，已收藏的種子可換一次露水', () => {
  const storage = fixture()
  const service = createGardenProgressService(storage)
  for (const id of ['emotion.happy', 'emotion.sad', 'emotion.nervous', 'emotion.calm', 'emotion.angry', 'emotion.afraid'] as const) service.completeTask(id)
  assert.equal(service.claimBadge('emotion-words'), true)
  assert.equal(service.completeGame('expression-match'), 'reserve')
  assert.equal(service.completeGame('expression-match'), 'recorded')
  const reopened = createGardenProgressService(storage)
  assert.equal(reopened.readState().gameSeedReserve, 1)
  assert.equal(reopened.exchangeGameSeed(), true)
  assert.equal(reopened.exchangeGameSeed(), false)
  assert.equal(reopened.readState().growthResources, 7)
  assert.ok(reopened.readState().achievementIds.includes('emotion-words'))
  assert.equal(reopened.readState().achievementIds.filter((id) => id === 'game.expression-match').length, 1)
})

test('相容舊資料與重整，遊戲不改寫舊鍵或已開花位置', () => {
  const storage = fixture()
  const raw = JSON.stringify({ version: 1, completedTaskIds: ['emotion.happy'], plantedPlantIds: ['sunflower'] })
  storage.setItem(GARDEN_PROGRESS_KEY, raw)
  const service = createGardenProgressService(storage)
  assert.equal(service.completeGame('emotion-detective'), 'seed')
  assert.equal(storage.getItem(GARDEN_PROGRESS_KEY), raw)
  const reopened = createGardenProgressService(storage)
  assert.equal(reopened.readState().plants.sunflower?.stage, 'bloomed')
  assert.equal(reopened.readState().plants.jasmine?.stage, 'seed')
  assert.equal(reopened.completeGame('emotion-detective'), 'recorded')
  assert.equal(reopened.getStorageStatus(), 'persistent')
  assert.match(storage.getItem(V3_PROGRESS_KEY)!, /game\.emotion-detective/)
})
