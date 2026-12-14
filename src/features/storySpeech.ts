export type SpeechStatus = 'idle' | 'playing' | 'paused' | 'unavailable'

type StorySpeaker = Pick<SpeechSynthesis, 'cancel' | 'getVoices' | 'pause' | 'paused' | 'resume' | 'speak'>

export function createStorySpeech(
  speaker: StorySpeaker,
  createUtterance: (text: string) => SpeechSynthesisUtterance,
  setStatus: (status: SpeechStatus) => void,
) {
  let current: SpeechSynthesisUtterance | null = null
  let paused = false

  function cancel() {
    if (!current) return
    current.onend = null
    current.onerror = null
    current = null
    paused = false
    speaker.cancel()
  }

  return {
    play(text: string, rate: number) {
      cancel()
      const utterance = createUtterance(text)
      const voices = speaker.getVoices()
      const voice = voices.find(({ lang }) => lang.toLowerCase().replace('_', '-') === 'zh-tw')
        ?? voices.find(({ lang }) => /^(zh|cmn)([-_]|$)/i.test(lang))
      if (!voice) {
        setStatus('unavailable')
        return
      }
      utterance.lang = voice.lang
      utterance.voice = voice
      utterance.rate = rate
      utterance.onend = () => {
        if (current !== utterance) return
        current = null
        paused = false
        setStatus('idle')
      }
      utterance.onerror = () => {
        if (current !== utterance) return
        current = null
        paused = false
        setStatus('unavailable')
      }
      current = utterance
      if (speaker.paused) speaker.resume()
      speaker.speak(utterance)
      if (current === utterance) setStatus('playing')
    },
    pause() {
      if (!current || paused) return
      speaker.pause()
      paused = true
      setStatus('paused')
    },
    resume() {
      if (!current || !paused) return
      speaker.resume()
      paused = false
      setStatus('playing')
    },
    stop() {
      cancel()
      setStatus('idle')
    },
    dispose: cancel,
  }
}
