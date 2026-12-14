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

const spiritDetails: Record<EmotionId, string> = {
  happy: 'M23 7q-8-8-2-10 5-2 5 6 6-9 10-5 3 5-7 10Z',
  sad: 'M15 8q-11 1-13-5 11-4 17 3m10 1q8-9 13-4-2 6-10 7',
  angry: 'M14 8 11-1l10 5 3-8 4 8 9-5-2 10',
  afraid: 'M17 9Q5 3 10-5q8-2 11 12m6 0q0-12 8-12 7 6-4 14',
  calm: 'M18 7Q7 4 9-3q10-1 13 9m1 0q1-11 12-10 4 5-8 12',
  nervous: 'M21 7q-9-7-4-11 7 0 8 9 2-8 7-7 5 4-4 10',
}

export function MoodFace({ id, spirit = false }: { id: EmotionId; spirit?: boolean }) {
  const face = faces[id]
  return <svg className="mood-face" viewBox={spirit ? '-9 -10 64 64' : '0 0 46 46'} aria-hidden="true">
    {spirit && <g stroke="#776450" strokeWidth="1.2" strokeLinejoin="round">
      <path d="M7 26q-12-7-10 0 1 5 9 5m31-4q10-10 13-4-1 7-11 9M13 38q-7 9 0 10 6 0 9-8m5 0q1 9 7 8 6-2 1-10" fill={face.fill} />
      <path d={spiritDetails[id]} fill={id === 'calm' || id === 'happy' ? '#91a879' : face.fill} />
    </g>}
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
