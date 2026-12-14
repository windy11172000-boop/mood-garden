import { activities } from '../data/activities.ts'

type BreathingStatus = 'ready' | 'running' | 'paused' | 'stopped' | 'completed'

export interface BreathingState {
  readonly status: BreathingStatus
  readonly elapsedMs: number
}

const [activity] = activities
const [inhale, exhale] = activity.phases
const inhaleMs = inhale.seconds * 1000
const cycleMs = (inhale.seconds + exhale.seconds) * 1000

export function resetBreathing(): BreathingState {
  return { status: 'ready', elapsedMs: 0 }
}

export function startBreathing(state: BreathingState): BreathingState {
  if (state.status === 'running' || state.status === 'paused') return state
  return { status: 'running', elapsedMs: 0 }
}

export function pauseBreathing(state: BreathingState): BreathingState {
  return state.status === 'running' ? { ...state, status: 'paused' } : state
}

export function resumeBreathing(state: BreathingState): BreathingState {
  return state.status === 'paused' ? { ...state, status: 'running' } : state
}

export function stopBreathing(state: BreathingState): BreathingState {
  if (state.status !== 'running' && state.status !== 'paused') return state
  return { ...state, status: 'stopped' }
}

export function advanceBreathing(state: BreathingState, elapsedMs: number, cycles: number = activity.cycles): BreathingState {
  if (state.status !== 'running' || !Number.isFinite(elapsedMs) || elapsedMs <= 0) return state
  const totalMs = cycleMs * cycles
  const nextElapsed = Math.min(totalMs, state.elapsedMs + elapsedMs)
  return { status: nextElapsed === totalMs ? 'completed' : 'running', elapsedMs: nextElapsed }
}

export function finishBreathing(state: BreathingState): BreathingState {
  return (state.status === 'running' || state.status === 'paused') && state.elapsedMs > 0
    ? { ...state, status: 'completed' } : state
}

export function getBreathingStep(state: BreathingState) {
  if (state.status !== 'running' && state.status !== 'paused') return null
  const offset = state.elapsedMs % cycleMs
  const isInhale = offset < inhaleMs
  return {
    cycle: Math.floor(state.elapsedMs / cycleMs) + 1,
    phase: isInhale ? inhale.id : exhale.id,
    remainingMs: (isInhale ? inhaleMs : cycleMs) - offset,
  }
}
