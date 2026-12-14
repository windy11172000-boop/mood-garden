import { emotions } from '../data/emotions'
import type { EmotionId } from '../types/materials'

const faces: Record<EmotionId, { fill: string; eyes: string; mouth: string; detail?: string }> = {
  happy: { fill: '#f3d582', eyes: 'M12 19q3-5 6 0m10 0q3-5 6 0', mouth: 'M14 26q9 13 18 0Z' },
  sad: { fill: '#b4d2e0', eyes: 'M12 18l6 2m10 0 6-2', mouth: 'M17 32q6-8 12 0', detail: 'M33 24q-5 7 0 8 5-1 0-8Z' },
  angry: { fill: '#edab9a', eyes: 'M12 16l7 5m8 0 7-5m-20 7h1m16 0h1', mouth: 'M17 32q6-7 12 0' },
  afraid: { fill: '#cfbddb', eyes: 'M13 20h3m14 0h3', mouth: 'M23 25a4 5 0 1 1 0 10 4 5 0 0 1 0-10Z' },
  calm: { fill: '#b8cba7', eyes: 'M12 20q3 4 6 0m10 0q3 4 6 0', mouth: 'M17 28q6 6 12 0' },
  nervous: { fill: '#f2c3a2', eyes: 'M12 21l6-2m10 0 6 2', mouth: 'M16 30q3-4 6-1t7 0', detail: 'M36 11q-6 7-1 9 5-1 1-9Z' },
}

export function MoodFace({ id }: { id: EmotionId }) {
  const face = faces[id]
  return <svg className="mood-face" viewBox="0 0 46 46" aria-hidden="true">
    <path d="M5 17C9 5 17 2 25 4c12 0 17 9 17 19 0 11-9 19-20 19C11 42 3 32 4 23Z" fill={face.fill} stroke="#776450" strokeWidth="1.2" />
    <g fill="none" stroke="#504035" strokeWidth="2" strokeLinecap="round">
      <path d={face.eyes} /><path d={face.mouth} />
      {face.detail && <path d={face.detail} fill="#f1f8ef" strokeWidth="1" />}
    </g>
  </svg>
}

export function MoodStickers({ selected, change }: {
  selected: readonly EmotionId[]; change: (ids: EmotionId[]) => void
}) {
  return <div className="mood-stickers" role="group" aria-label="心情貼紙，可複選">
    {emotions.map(({ id, name }) => <button type="button" key={id} aria-pressed={selected.includes(id)}
      onClick={() => change(selected.includes(id) ? selected.filter((value) => value !== id) : [...selected, id])}>
      <MoodFace id={id} /><span>{name}</span>
    </button>)}
  </div>
}
