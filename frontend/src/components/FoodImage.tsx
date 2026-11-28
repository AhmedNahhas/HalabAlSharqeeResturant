interface FoodImageProps {
  name: string
  imagePath?: string
  className?: string
}

const palettes = [
  ['#f4dcae', '#d9a441', '#a9741f'],
  ['#efcfac', '#c98a45', '#8f5a22'],
  ['#e7d6b4', '#b79a5c', '#7c6533'],
  ['#f0c7a1', '#c47b45', '#8a4a24'],
  ['#dfd2b8', '#9c8a63', '#6a5a3a'],
]

function paletteIndex(name: string): number {
  let sum = 0
  for (let i = 0; i < name.length; i += 1) {
    sum += name.charCodeAt(i)
  }
  return sum % palettes.length
}

export function FoodImage({ name, imagePath, className }: FoodImageProps) {
  if (imagePath) {
    return (
      <img
        className={`food-image ${className ?? ''}`}
        src={imagePath}
        alt={name}
        loading="lazy"
      />
    )
  }

  const [light, mid, dark] = palettes[paletteIndex(name)]

  return (
    <div
      className={`food-image food-image--placeholder ${className ?? ''}`}
      style={{
        background: `radial-gradient(120% 120% at 30% 15%, ${light} 0%, ${mid} 62%, ${dark} 100%)`,
      }}
      role="img"
      aria-label={name}
    >
      <svg viewBox="0 0 120 120" className="food-image__art" aria-hidden="true">
        <circle cx="60" cy="66" r="35" fill="rgba(255,255,255,0.9)" />
        <circle
          cx="60"
          cy="66"
          r="25"
          fill="none"
          stroke="rgba(25,24,23,0.14)"
          strokeWidth="2.5"
        />
        <circle cx="60" cy="66" r="10" fill="rgba(217,164,65,0.35)" />
        <g
          stroke="rgba(25,24,23,0.42)"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        >
          <path d="M23 42v34" />
          <path d="M18.5 42v9a4.5 4.5 0 0 0 9 0v-9" />
          <path d="M97 42v34" />
          <path d="M92 42c0 7 10 7 10 0" />
        </g>
        <g
          stroke="rgba(255,255,255,0.75)"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        >
          <path d="M52 24c-3-4 3-7 0-11" />
          <path d="M60 22c-3-4 3-7 0-11" />
          <path d="M68 24c-3-4 3-7 0-11" />
        </g>
      </svg>
    </div>
  )
}
