import type { ReactNode } from 'react'

export type IconName = 'book' | 'house' | 'water' | 'sprout' | 'sun' | 'seed' | 'heart' | 'flower'

const lines: Record<IconName, ReactNode> = {
  book: <><path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1v14"/><path d="M6 9h3m-3 4h3m6-4h3m-3 4h3"/></>,
  house: <><path d="m3 11 9-7 9 7M6 10v10h12V10m-8 10v-6h4v6"/><path d="M9 7c0-2 2-4 4-4"/></>,
  water: <><path d="M3 14c3 0 3-2 6-2s3 2 6 2 3-2 6-2M3 19c3 0 3-2 6-2s3 2 6 2 3-2 6-2"/><path d="M12 3c1.5 2 3 3.5 3 5a3 3 0 0 1-6 0c0-1.5 1.5-3 3-5Z"/></>,
  sprout: <><path d="M12 21v-9m0 3c-6 0-8-3-8-7 5 0 8 2 8 7Zm0-2c0-5 3-8 8-8 0 5-3 8-8 8ZM7 21h10"/></>,
  sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19"/></>,
  seed: <><path d="M6 16C4 11 9 6 18 5c1 8-2 14-7 14-2 0-4-1-5-3Zm-1 4 9-9"/></>,
  heart: <path d="M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11Z"/>,
  flower: <><path d="M12 8C8 2 4 7 8 11c-6 1-4 7 1 6 1 6 7 5 7-1 6 0 6-6 0-6 2-5-3-7-4-2Z"/><circle cx="12" cy="13" r="2"/></>,
}

export function GardenIcon({ name }: { name: IconName }) {
  return <svg className="garden-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{lines[name]}</svg>
}

export function Placeholder({ icon, tone }: { icon: IconName; tone: string }) {
  return <span className={`placeholder tone-${tone}`} aria-hidden="true"><GardenIcon name={icon} /></span>
}

export function PageTitle({ title, description, back }: {
  title: string; description?: string; back?: { to: string; label: string }
}) {
  return <div className="page-title">
    {back && <a className="back-link" href={`#/${back.to}`}>← {back.label}</a>}
    <h1>{title}</h1>
    {description && <p>{description}</p>}
  </div>
}
