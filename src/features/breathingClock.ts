interface BreathingClock {
  now(): number
  schedule(tick: () => void): () => void
}

const browserClock: BreathingClock = {
  now: () => performance.now(),
  schedule(tick) {
    const timer = window.setInterval(tick, 100)
    return () => window.clearInterval(timer)
  },
}

export function startBreathingClock(advance: (elapsedMs: number) => void, clock = browserClock) {
  let active = true
  let last = clock.now()
  const unschedule = clock.schedule(() => {
    if (!active) return
    const now = clock.now()
    advance(now - last)
    last = now
  })
  return () => {
    active = false
    unschedule()
  }
}
