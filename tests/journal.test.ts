import assert from 'node:assert/strict'
import { test } from 'node:test'
import { calendarDates, shiftMonth, weekDates, weeklyReview } from '../src/features/journalDates.ts'
import { getGardenRoute } from '../src/features/navigation.ts'
import { createGardenProgressService, GARDEN_PROGRESS_KEY } from '../src/services/gardenProgress.ts'
import { createJournalStorage, JOURNAL_KEY } from '../src/services/journal.ts'
import { V3_PROGRESS_KEY } from '../src/services/progressMigration.ts'
import { drawingPointLimit, type JournalDraft } from '../src/types/journal.ts'

function fixture() {
  const values = new Map<string, string>()
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value) },
  }
}
const draft: JournalDraft = { date: '2026-12-14', emotions: ['happy', 'sad'], intensity: 5, note: '練習資料' }

test('日記可新增、編輯與刪除同一天的多筆獨立記錄', () => {
  const storage = fixture()
  const journal = createJournalStorage(storage)
  assert.deepEqual(journal.read(), [])
  assert.equal(journal.add(draft, 'one'), 'ok')
  assert.equal(journal.add({ ...draft, note: undefined }, 'two'), 'ok')
  const [first, second] = journal.read()!
  assert.equal(first.date, second.date)
  assert.equal(journal.edit(first, { ...draft, note: '修改' }), 'ok')
  assert.equal(journal.remove(second), 'ok')
  const saved = createJournalStorage(storage).read()!
  assert.equal(saved.length, 1)
  assert.equal(saved[0].id, 'one')
  assert.equal(saved[0].note, '修改')
  assert.deepEqual(saved[0].emotions, ['happy', 'sad'])
})

test('同一筆新增請求重送不重複，舊分頁無法用過期內容覆蓋或刪除', () => {
  const journal = createJournalStorage(fixture())
  assert.equal(journal.add(draft, 'same'), 'ok')
  assert.equal(journal.add(draft, 'same'), 'ok')
  assert.equal(journal.read()?.length, 1)
  const [stale] = journal.read()!
  assert.equal(journal.edit(stale, { ...draft, note: '另一分頁' }), 'ok')
  assert.equal(journal.edit(stale, draft), 'conflict')
  assert.equal(journal.remove(stale), 'conflict')
})

test('月曆處理閏年、跨年、星期一排序與空白占位', () => {
  const leap = calendarDates('2028-02-01')
  assert.equal(leap[0], null)
  assert.equal(leap[1], '2028-02-01')
  assert.equal(leap.filter(Boolean).length, 29)
  assert.equal(calendarDates('2027-02-01').filter(Boolean).length, 28)
  assert.equal(shiftMonth('2026-12-14', 1), '2027-01-01')
  assert.equal(shiftMonth('2026-01-31', -1), '2025-12-01')
  assert.equal(getGardenRoute('#/journal'), 'journal')
})

test('週回顧只計週一至週日的實際資料，跨月且同日多筆各計一次', () => {
  const journal = createJournalStorage(fixture())
  const dates = weekDates('2026-12-31')
  assert.equal(dates[0], '2026-12-28')
  assert.equal(dates[6], '2027-01-03')
  journal.add({ ...draft, date: dates[0], situations: ['school', 'friends'] }, 'a')
  journal.add({ ...draft, date: dates[0], emotions: ['sad'], situations: ['friends'] }, 'b')
  journal.add({ ...draft, date: dates[6], emotions: ['calm'] }, 'c')
  journal.add({ ...draft, date: '2027-01-04', emotions: ['afraid'] }, 'out')
  assert.deepEqual(weeklyReview(journal.read()!, dates), {
    total: 3, days: 2, feelings: { happy: 1, sad: 2, calm: 1 }, situations: [['friends', 2], ['school', 1]],
  })
  assert.deepEqual(weeklyReview([], dates), { total: 0, days: 0, feelings: {}, situations: [] })
})

test('日記儲存不會改動進度，清除後日記不復現', () => {
  const storage = fixture()
  const progress = createGardenProgressService(storage)
  const journal = createJournalStorage(storage)
  progress.completeTask('emotion.happy')
  progress.plantSeed('sunflower', 0)
  const before = storage.getItem(V3_PROGRESS_KEY)
  assert.equal(journal.add(draft, 'private'), 'ok')
  assert.equal(journal.clear(), 'ok')
  assert.deepEqual(createJournalStorage(storage).read(), [])
  assert.equal(storage.getItem(V3_PROGRESS_KEY), before)
  assert.equal(progress.readState().plants.sunflower?.stage, 'planted')
})

test('寫入失敗或容量超過上限不覆蓋既有筆記，可用同一份草稿重試', () => {
  const storage = fixture()
  const journal = createJournalStorage(storage)
  journal.add(draft, 'first')
  const before = storage.getItem(JOURNAL_KEY)
  const blocked = createJournalStorage({ getItem: storage.getItem, setItem: () => { throw new Error('quota') } })
  assert.equal(blocked.add(draft, 'second'), 'unavailable')
  assert.equal(storage.getItem(JOURNAL_KEY), before)
  assert.equal(journal.add(draft, 'second'), 'ok')
  const large = { ...draft, note: '心'.repeat(600) }
  storage.setItem(JOURNAL_KEY, JSON.stringify({ schemaVersion: 2,
    entries: Array.from({ length: 560 }, (_, i) => ({ ...large, id: `large-${i}` })),
  }))
  const overBudget = storage.getItem(JOURNAL_KEY)
  assert.equal(journal.add(large, 'extra'), 'full')
  assert.equal(storage.getItem(JOURNAL_KEY), overBudget)
})

test('塗鴉儲存包含橡皮擦圖層，拒絕超量資料和無有效心情的日記', () => {
  const journal = createJournalStorage(fixture())
  const drawing = [{ color: '#486b5a', width: 7, points: [[2, 3], [9, 8]] }, { color: 'erase', width: 3, points: [[8, 7]] }] as const
  assert.equal(journal.add({ ...draft, drawing }, 'drawing'), 'ok')
  assert.deepEqual(journal.read()?.[0].drawing, drawing)
  assert.equal(journal.add({ ...draft, emotions: [] }, 'empty'), 'invalid')
  assert.equal(journal.add({ ...draft, drawing: [
    { ...drawing[0], points: Array.from({ length: drawingPointLimit + 1 }, () => [1, 1] as const) },
  ] }, 'oversize'), 'invalid')
})

test('舊的單日日記可以讀取並在寫入時轉換，損毀資料保持原樣', () => {
  const storage = fixture()
  const journal = createJournalStorage(storage)
  const old = '{"schemaVersion":1,"entries":{"2026-12-14":{"emotions":["sad"],"note":"舊內容"}}}'
  storage.setItem(JOURNAL_KEY, old)
  assert.equal(journal.read()?.[0].id, 'legacy-2026-12-14')
  assert.equal(storage.getItem(JOURNAL_KEY), old)
  assert.equal(journal.add(draft, 'second'), 'ok')
  assert.equal(journal.read()?.length, 2)
  storage.setItem(JOURNAL_KEY, '{')
  assert.equal(journal.read(), null)
  assert.equal(journal.add(draft, 'rejected'), 'unavailable')
  assert.equal(storage.getItem(JOURNAL_KEY), '{')
})

test('舊簽到日期不生成心情紀錄，新簽到和多次寫日記均不發獎勵', () => {
  const storage = fixture()
  storage.setItem(GARDEN_PROGRESS_KEY, JSON.stringify({ version: 1, checkIn: { handledOn: '2026-12-13' } }))
  const progress = createGardenProgressService(storage)
  const journal = createJournalStorage(storage)
  assert.equal(progress.readState().checkIn.handledOn, '2026-12-13')
  assert.deepEqual(journal.read(), [])
  progress.markCheckInHandled(new Date(2026, 11, 14))
  progress.markCheckInHandled(new Date(2026, 11, 14))
  journal.add(draft, 'a')
  journal.add(draft, 'b')
  assert.deepEqual(progress.readState().plants, {})
  assert.deepEqual(progress.readState().completedTaskIds, [])
  assert.equal(progress.readState().growthResources, undefined)
  assert.deepEqual(progress.readState().dailyExploration, {})
})
