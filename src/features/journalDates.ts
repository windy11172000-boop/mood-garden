import { localDateKey } from './localDate.ts'
import type { JournalEntry } from '../types/journal.ts'

function atNoon(year: number, monthIndex: number, day: number): Date {
  const date = new Date(0)
  date.setHours(12, 0, 0, 0)
  date.setFullYear(year, monthIndex, day)
  return date
}

function splitDate(key: string) {
  const [year, month, day] = key.split('-').map(Number)
  return { year, month, day }
}

export function shiftMonth(key: string, offset: number): string {
  const { year, month } = splitDate(key)
  return localDateKey(atNoon(year, month - 1 + offset, 1))
}

export function calendarDates(monthKey: string): readonly (string | null)[] {
  const { year, month } = splitDate(monthKey)
  const first = atNoon(year, month - 1, 1)
  const days = atNoon(year, month, 0).getDate()
  const offset = (first.getDay() + 6) % 7
  const total = Math.ceil((offset + days) / 7) * 7
  return Array.from({ length: total }, (_, index) => {
    const day = index - offset + 1
    return day < 1 || day > days ? null : localDateKey(atNoon(year, month - 1, day))
  })
}

export function weekDates(key: string, weekOffset = 0): readonly string[] {
  const { year, month, day } = splitDate(key)
  const offset = (atNoon(year, month - 1, day).getDay() + 6) % 7
  return Array.from({ length: 7 }, (_, index) => localDateKey(atNoon(year, month - 1, day - offset + weekOffset * 7 + index)))
}

export function weeklyReview(entries: readonly JournalEntry[], dates: readonly string[]) {
  const week = entries.filter(({ date }) => dates.includes(date))
  const feelings = Object.fromEntries(
    [...new Set(week.flatMap(({ emotions }) => emotions))].map((id) =>
      [id, week.filter(({ emotions }) => emotions.includes(id)).length]),
  )
  const situations = Object.entries(Object.fromEntries(
    [...new Set(week.flatMap((entry) => entry.situations ?? []))].map((id) =>
      [id, week.filter((entry) => entry.situations?.includes(id)).length]),
  )).sort((a, b) => b[1] - a[1])
  return { days: new Set(week.map(({ date }) => date)).size, total: week.length, feelings, situations }
}
