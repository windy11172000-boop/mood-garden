import type { BadgeId } from '../data/exploration'

const art: Record<BadgeId, { color: string; path: string }> = {
  'body-signals': { color: '#d4dfb5', path: 'M13 24q11-14 22 0-11 14-22 0Zm11-4a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z' },
  'emotion-words': { color: '#f1caba', path: 'M24 34 14 24c-4-7 4-12 10-6 6-6 14-1 10 6Z' },
  perspectives: { color: '#e8d8ad', path: 'M13 17q7-2 11 3 5-5 11-3v14q-5-2-11 3-5-5-11-3Zm11 3v14' },
  'safe-choices': { color: '#c4dce2', path: 'M24 13 34 17v8q-1 7-10 11-9-4-10-11v-8Zm-5 11 4 4 6-7' },
  'rest-practice': { color: '#dfcfea', path: 'M24 34V19m0 10q-12 0-12-12 12 1 12 12Zm0 0q12 0 12-12-12 1-12 12Z' },
  'rest-toolkit': { color: '#f3d59c', path: 'M13 21h22v13H13Zm6 0v-5h10v5m-16 6h22m-13-2h4v5h-4z' },
}

export function ExplorationBadge({ id, earned }: { id: BadgeId; earned: boolean }) {
  const { color, path } = art[id]
  return <svg className={earned ? 'explore-badge' : 'explore-badge unearned'} viewBox="0 0 48 48" aria-hidden="true">
    <path d="m24 2 7 4 8 1 2 8 5 9-5 7-2 9-8 2-7 4-7-4-8-2-2-9-5-7 5-9 2-8 8-1z" fill={color} stroke="#687759" />
    <circle cx="24" cy="24" r="16" fill="#fff8df" stroke="#7e8969" strokeDasharray="2 2" />
    <path d={path} fill="none" stroke="#415944" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
}
