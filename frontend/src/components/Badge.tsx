import type { ReactNode } from 'react'
import type { Tone } from '../lib/labels'

interface BadgeProps {
  tone?: Tone
  dot?: boolean
  children: ReactNode
}

export function Badge({ tone = 'gray', dot = false, children }: BadgeProps) {
  return (
    <span className={`badge badge--${tone}`}>
      {dot && <span className="badge__dot" aria-hidden="true" />}
      {children}
    </span>
  )
}
