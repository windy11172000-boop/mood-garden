import { isLocalDate } from '../features/localDate.ts'
import { emotions } from '../data/emotions.ts'
import { bodySignals, brushWidths, drawingColors, drawingHeight, drawingPointLimit, drawingStrokeLimit,
  drawingWidth, noteLimit, selfTalkLimit, situations, type DrawingStroke, type JournalDraft, type JournalEntry,
} from '../types/journal.ts'
import { browserStorage, type ProgressStorage } from './gardenProgress.ts'
import { isRecord } from './progressMigration.ts'

export const JOURNAL_KEY = 'mood-garden.journal'
const maxBytes = 1_000_000

function validList(value: unknown, choices: readonly string[]): boolean {
  return Array.isArray(value) && new Set(value).size === value.length
    && value.every((id: unknown) => typeof id === 'string' && choices.includes(id))
}

function validDrawing(value: unknown): boolean {
  if (!Array.isArray(value) || value.length > drawingStrokeLimit) return false
  let count = 0
  return value.every((stroke: unknown) => {
    if (!isRecord(stroke) || ![...drawingColors, 'erase'].some((color) => color === stroke.color)
      || !brushWidths.some((width) => width === stroke.width)
      || !Array.isArray(stroke.points) || !stroke.points.length) return false
    count += stroke.points.length
    return count <= drawingPointLimit && stroke.points.every((point: unknown) =>
      Array.isArray(point) && point.length === 2 && point.every((coordinate: unknown, index) =>
        typeof coordinate === 'number' && Number.isInteger(coordinate) && coordinate >= 0
        && coordinate <= (index ? drawingHeight : drawingWidth)))
  })
}

function validEntry(entry: unknown): entry is JournalEntry {
  return isRecord(entry) && typeof entry.id === 'string' && /^[\w-]{1,80}$/.test(entry.id) && isLocalDate(entry.date)
    && Array.isArray(entry.emotions) && entry.emotions.length > 0 && validList(entry.emotions, emotions.map(({ id }) => id))
    && (entry.intensity === undefined || [1, 2, 3, 4, 5].some((level) => level === entry.intensity))
    && (entry.situations === undefined || validList(entry.situations, situations.map(([id]) => id)))
    && (entry.bodySignals === undefined || validList(entry.bodySignals, bodySignals.map(([id]) => id)))
    && (entry.note === undefined || (typeof entry.note === 'string' && entry.note.length <= noteLimit))
    && (entry.selfTalk === undefined || (typeof entry.selfTalk === 'string' && entry.selfTalk.length <= selfTalkLimit))
    && (entry.drawing === undefined || validDrawing(entry.drawing))
}

function canonical(entry: JournalEntry): JournalEntry {
  const { id, date, emotions, intensity, situations, bodySignals, selfTalk, note, drawing } = entry
  return { id, date, emotions, intensity, situations, bodySignals, selfTalk, note,
    drawing: drawing?.map(({ color, width, points }: DrawingStroke) => ({ color, width, points })) }
}

function decode(raw: string | null): JournalEntry[] | null {
  if (raw === null) return []
  try {
    const value: unknown = JSON.parse(raw)
    if (!isRecord(value)) return null
    const entries: unknown = value.schemaVersion === 1 && isRecord(value.entries)
      ? Object.entries(value.entries).map(([date, old]) => isRecord(old)
        ? { ...old, date, id: `legacy-${date}` } : old)
      : value.schemaVersion === 2 ? value.entries : null
    if (!Array.isArray(entries) || !entries.every(validEntry)
      || new Set(entries.map(({ id }) => id)).size !== entries.length) return null
    return entries.map(canonical)
  } catch {
    return null
  }
}

export type JournalResult = 'ok' | 'invalid' | 'conflict' | 'full' | 'unavailable'

export function createJournalStorage(storage: ProgressStorage | null = browserStorage()) {
  function change(update: (entries: JournalEntry[]) => JournalEntry[] | null, clear = false): JournalResult {
    if (!storage) return 'unavailable'
    try {
      const previous = storage.getItem(JOURNAL_KEY)
      const entries = clear ? [] : decode(previous)
      if (!entries) return 'unavailable'
      const next = update(entries)
      if (!next) return 'conflict'
      const raw = JSON.stringify({ schemaVersion: 2, entries: next.map(canonical) })
      if (new TextEncoder().encode(raw).length > maxBytes) return 'full'
      if (storage.getItem(JOURNAL_KEY) !== previous) return 'conflict'
      storage.setItem(JOURNAL_KEY, raw)
      return storage.getItem(JOURNAL_KEY) === raw ? 'ok' : 'conflict'
    } catch {
      return 'unavailable'
    }
  }

  return {
    read(): JournalEntry[] | null {
      try { return storage ? decode(storage.getItem(JOURNAL_KEY)) : null } catch { return null }
    },
    add(draft: JournalDraft, id: string = globalThis.crypto.randomUUID()): JournalResult {
      const entry = { ...draft, id }
      if (!validEntry(entry)) return 'invalid'
      return change((entries) => {
        const existing = entries.find((item) => item.id === id)
        if (existing) return JSON.stringify(existing) === JSON.stringify(canonical(entry)) ? entries : null
        return [...entries, entry]
      })
    },
    edit(original: JournalEntry, draft: JournalDraft): JournalResult {
      const entry = { ...draft, id: original.id }
      if (!validEntry(entry)) return 'invalid'
      return change((entries) => entries.some((item) => JSON.stringify(item) === JSON.stringify(original))
        ? entries.map((item) => item.id === original.id ? entry : item) : null)
    },
    remove(original: JournalEntry): JournalResult {
      return change((entries) => entries.some((item) => JSON.stringify(item) === JSON.stringify(original))
        ? entries.filter(({ id }) => id !== original.id) : null)
    },
    clear(): JournalResult { return change(() => [], true) },
  }
}
