import type { ReactNode } from 'react'

export function ProgressStats({ items }: { items: readonly { label: string; value: ReactNode }[] }) {
  return <dl className="stat-grid" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
    {items.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
  </dl>
}
