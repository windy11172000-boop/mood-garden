import { isLocalDate } from '../features/localDate.ts'
import type { EmotionId } from '../types/materials.ts'
import { browserStorage, type ProgressStorage } from './gardenProgress.ts'
import { isRecord } from './progressMigration.ts'

export const JOURNAL_KEY = 'mood-garden.journal'

interface JournalEntry {
  readonly emotions: readonly EmotionId[]
  readonly intensity?: 1 | 2 | 3
  readonly note?: string
}

interface JournalData {
  readonly schemaVersion: 1
  readonly entries: Readonly<Record<string, JournalEntry>>
}

function decode(raw: string): JournalData | null {
  try {
    const value: unknown = JSON.parse(raw)
    if (!isRecord(value) || value.schemaVersion !== 1 || !isRecord(value.entries)) return null
    if (!Object.entries(value.entries).every(([date, entry]) => isLocalDate(date) && isRecord(entry)
      && Array.isArray(entry.emotions) && entry.emotions.every((emotion: unknown) =>
        typeof emotion === 'string' && ['happy', 'sad', 'angry', 'afraid', 'calm', 'nervous'].includes(emotion))
      && (entry.intensity === undefined || [1, 2, 3].some((level) => level === entry.intensity))
      && (entry.note === undefined || typeof entry.note === 'string'))) return null
    return value as unknown as JournalData
  } catch {
    return null
  }
}

export function createJournalStorage(storage: ProgressStorage | null = browserStorage()) {
  return {
    read(): JournalData | null {
      try {
        if (!storage) return null
        const raw = storage.getItem(JOURNAL_KEY)
        return raw === null ? { schemaVersion: 1, entries: {} } : decode(raw)
      } catch {
        return null
      }
    },
    write(data: JournalData): boolean {
      try {
        if (!storage) return false
        const previous = storage.getItem(JOURNAL_KEY)
        if (previous !== null && !decode(previous)) return false
        const raw = JSON.stringify(data)
        if (!decode(raw)) return false
        storage.setItem(JOURNAL_KEY, raw)
        return storage.getItem(JOURNAL_KEY) === raw
      } catch {
        return false
      }
    },
  }
}
