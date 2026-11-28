import { MinusIcon, PlusIcon } from './icons'

interface QuantityStepperProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  ariaLabel?: string
}

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  ariaLabel = 'الكمية',
}: QuantityStepperProps) {
  return (
    <div className="stepper" role="group" aria-label={ariaLabel}>
      <button
        type="button"
        className="stepper__btn"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="تقليل الكمية"
      >
        <MinusIcon />
      </button>
      <span className="stepper__value">{value}</span>
      <button
        type="button"
        className="stepper__btn"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="زيادة الكمية"
      >
        <PlusIcon />
      </button>
    </div>
  )
}
