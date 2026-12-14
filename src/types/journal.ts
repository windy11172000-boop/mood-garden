import type { EmotionId } from './materials.ts'

export const situations = [
  ['school', '學校'], ['friends', '朋友'], ['family', '家人'], ['homework', '功課'], ['play', '遊戲'], ['other', '其他'],
] as const
export const bodySignals = [
  ['heartbeat', '心跳加快'], ['tears', '想哭'], ['shoulders', '肩膀緊緊的'],
  ['belly', '肚子緊緊的'], ['warm', '臉暖暖的'], ['relaxed', '身體鬆鬆的'],
] as const
export const drawingColors = ['#486b5a', '#81a88b', '#d396a4', '#b28fab', '#789fc5', '#d5a253', '#a6785f'] as const
export const brushWidths = [3, 7, 13] as const
export const drawingPointLimit = 1600
export const drawingStrokeLimit = 120
export const noteLimit = 600
export const selfTalkLimit = 180
export const drawingWidth = 480
export const drawingHeight = 240

export type DrawingPoint = readonly [number, number]
export interface DrawingStroke {
  readonly color: typeof drawingColors[number] | 'erase'
  readonly width: typeof brushWidths[number]
  readonly points: readonly DrawingPoint[]
}
export interface JournalEntry {
  readonly id: string
  readonly date: string
  readonly emotions: readonly EmotionId[]
  readonly intensity?: 1 | 2 | 3 | 4 | 5
  readonly situations?: readonly typeof situations[number][0][]
  readonly bodySignals?: readonly typeof bodySignals[number][0][]
  readonly selfTalk?: string
  readonly note?: string
  readonly drawing?: readonly DrawingStroke[]
}
export type JournalDraft = Omit<JournalEntry, 'id'>
