import type { ReactNode } from 'react'
import type { Tone } from '../lib/labels'

interface StatCardProps {
  label: string
  value: string
  tone?: Tone
  icon?: ReactNode
  hint?: string
}

export function StatCard({ label, value, tone = 'gold', icon, hint }: StatCardProps) {
  return (
    <div className={`stat-card stat-card--${tone}`}>
      <div className="stat-card__top">
        {icon && <span className="stat-card__icon">{icon}</span>}
        <span className="stat-card__label">{label}</span>
      </div>
      <div className="stat-card__value">{value}</div>
      {hint && <div className="stat-card__hint">{hint}</div>}
    </div>
  )
}
