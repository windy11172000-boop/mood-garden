import type { EmotionId } from '../types/materials.ts'

export const pairCounts = [3, 4, 6] as const
export type PairCount = typeof pairCounts[number]
export const memoryMoods: readonly EmotionId[] = ['happy', 'sad', 'angry', 'afraid', 'calm', 'nervous']

interface MemoryCard { readonly id: string; readonly mood: EmotionId; readonly face: boolean }
interface MemoryRound {
  readonly cards: readonly MemoryCard[]
  readonly open: readonly string[]
  readonly matched: readonly string[]
}

function shuffle<T>(values: readonly T[], rng: () => number): T[] {
  const deck = [...values]
  for (let index = deck.length - 1; index > 0; index--) {
    const other = Math.floor(rng() * (index + 1))
    const card = deck[index]
    deck[index] = deck[other]
    deck[other] = card
  }
  return deck
}

export function startMemoryRound(count: PairCount, rng = Math.random): MemoryRound {
  const cards = shuffle(memoryMoods, rng).slice(0, count).flatMap((mood) => [
    { id: `${mood}-face`, mood, face: true }, { id: `${mood}-word`, mood, face: false },
  ])
  return { cards: shuffle(cards, rng), open: [], matched: [] }
}

export function flipCard(round: MemoryRound, id: string): MemoryRound {
  const card = round.cards.find((item) => item.id === id)
  if (!card || round.open.length >= 2 || round.matched.includes(id) || round.open.includes(id)) return round
  const first = round.cards.find((item) => item.id === round.open[0])
  if (!first) return { ...round, open: [id] }
  return first.mood === card.mood
    ? { ...round, open: [], matched: [...round.matched, first.id, id] }
    : { ...round, open: [first.id, id] }
}

export const concealCards = (round: MemoryRound): MemoryRound => ({ ...round, open: [] })
export const isMemoryComplete = (round: MemoryRound) => round.matched.length === round.cards.length
