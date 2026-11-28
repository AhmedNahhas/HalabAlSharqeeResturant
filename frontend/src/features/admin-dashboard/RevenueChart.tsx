import { useId } from 'react'
import { formatMoney, formatNumber } from '../../lib/format'

interface RevenueChartProps {
  data: Array<{ label: string; value: number }>
  currencyCode: string
}

export function RevenueChart({ data, currencyCode }: RevenueChartProps) {
  const rawId = useId()
  const gradientId = `rev-${rawId.replace(/[^a-zA-Z0-9]/g, '')}`
  const width = 640
  const height = 230
  const padTop = 18
  const padBottom = 38
  const padX = 18
  const innerW = width - padX * 2
  const innerH = height - padTop - padBottom
  const max = Math.max(...data.map((point) => point.value), 1)
  const stepX = data.length > 1 ? innerW / (data.length - 1) : 0

  const points = data.map((point, index) => ({
    x: padX + index * stepX,
    y: padTop + innerH - (point.value / max) * innerH,
  }))

  const line = points
    .map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`)
    .join(' ')

  const area =
    points.length > 0
      ? `${line} L${points[points.length - 1].x.toFixed(1)} ${padTop + innerH} L${points[0].x.toFixed(1)} ${padTop + innerH} Z`
      : ''

  return (
    <div className="chart">
      <span className="chart__max">{formatNumber(max)}</span>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="chart__svg"
        role="img"
        aria-label="مخطط الإيرادات"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d9a441" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#d9a441" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {[0, 0.5, 1].map((ratio) => {
          const y = padTop + innerH * ratio
          return (
            <line
              key={ratio}
              x1={padX}
              x2={width - padX}
              y1={y}
              y2={y}
              className="chart__grid"
            />
          )
        })}

        {area && <path d={area} fill={`url(#${gradientId})`} />}
        {line && <path d={line} fill="none" className="chart__line" />}

        {points.map((point, index) => (
          <circle
            key={data[index].label + index}
            cx={point.x}
            cy={point.y}
            r={3.6}
            className="chart__dot"
          >
            <title>{`${data[index].label}: ${formatMoney(
              data[index].value,
              currencyCode,
            )}`}</title>
          </circle>
        ))}

        {data.map((point, index) => (
          <text
            key={point.label + index}
            x={points[index].x}
            y={height - 12}
            textAnchor="middle"
            className="chart__label"
          >
            {point.label}
          </text>
        ))}
      </svg>
    </div>
  )
}
