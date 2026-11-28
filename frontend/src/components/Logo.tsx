import { ChefHatIcon } from './icons'

interface LogoProps {
  tone?: 'light' | 'dark'
  showText?: boolean
  size?: 'sm' | 'md' | 'lg'
}

export function Logo({ tone = 'dark', showText = true, size = 'md' }: LogoProps) {
  return (
    <span className={`logo logo--${tone} logo--${size}`}>
      <span className="logo__mark" aria-hidden="true">
        <ChefHatIcon />
      </span>
      {showText && (
        <span className="logo__text">
          <strong>حلب الشرقي</strong>
          <small>مطعم</small>
        </span>
      )}
    </span>
  )
}
