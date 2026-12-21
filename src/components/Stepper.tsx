export default function Stepper({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
}: {
  label: string
  value: number
  onChange: (next: number) => void
  min?: number
  max?: number
  step?: number
}) {
  const decDisabled = value - step < min
  const incDisabled = value + step > max

  return (
    <div className="grid min-w-0 gap-2">
      <div className="text-sm font-bold text-slate-900">{label}</div>
      <div className="stepper">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - step))}
          disabled={decDisabled}
          aria-label={`${label}: decrease`}
        >
          -
        </button>
        <input
          aria-label={label}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => {
            const parsed = Number(e.target.value)
            if (Number.isInteger(parsed)) onChange(Math.min(max, Math.max(min, parsed)))
          }}
        />
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + step))}
          disabled={incDisabled}
          aria-label={`${label}: increase`}
        >
          +
        </button>
      </div>
    </div>
  )
}
