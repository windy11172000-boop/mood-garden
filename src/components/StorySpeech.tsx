import { useEffect, useState } from 'react'
import { createStorySpeech, type SpeechStatus } from '../features/storySpeech'

export function StorySpeech({ text, slow, setSlow }: { text: string; slow: boolean; setSlow: (slow: boolean) => void }) {
  const [status, setStatus] = useState<SpeechStatus>('idle')
  const [controller] = useState(() =>
    typeof window.speechSynthesis?.speak === 'function' && typeof window.SpeechSynthesisUtterance === 'function'
      ? createStorySpeech(window.speechSynthesis, (value) => new SpeechSynthesisUtterance(value), setStatus)
      : null,
  )

  useEffect(() => {
    if (!controller) return
    window.addEventListener('pagehide', controller.dispose)
    return () => {
      window.removeEventListener('pagehide', controller.dispose)
      controller.dispose()
    }
  }, [controller])

  if (!controller) return <p className="muted">這個瀏覽器目前不支援朗讀，你可以繼續閱讀文字。</p>

  const play = () => controller.play(text, slow ? 0.75 : 1)
  return <div className="speech-tools" role="group" aria-label="本段故事朗讀">
    <label>朗讀速度 <select value={slow ? 'slow' : 'normal'} onChange={(event) => {
      controller.stop()
      setSlow(event.target.value === 'slow')
    }}>
      <option value="normal">正常</option><option value="slow">慢速</option>
    </select></label>
    <div className="actions">
      {status === 'playing'
        ? <button type="button" onClick={controller.pause}>暫停朗讀</button>
        : status === 'paused'
          ? <button type="button" onClick={controller.resume}>繼續朗讀</button>
          : <button type="button" onClick={play}>播放朗讀</button>}
      <button type="button" onClick={controller.stop} disabled={status === 'idle' || status === 'unavailable'}>停止朗讀</button>
      <button type="button" onClick={play}>重新播放</button>
    </div>
    <p role="status" className="speech-status">{status === 'unavailable' ? '目前無法使用中文語音，你可以繼續閱讀文字。' : status === 'playing' ? '正在朗讀' : status === 'paused' ? '朗讀已暫停' : ''}</p>
  </div>
}
