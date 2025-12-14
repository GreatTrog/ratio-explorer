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
    <div className="flex flex-col gap-1">
      <div className="text-sm font-bold text-slate-900">{label}</div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="h-12 w-12 rounded-2xl bg-rose-500 text-2xl font-extrabold text-white shadow-sm hover:bg-rose-600 disabled:opacity-40"
          onClick={() => onChange(Math.max(min, value - step))}
          disabled={decDisabled}
          aria-label={`${label}: decrease`}
        >
          -
        </button>
        <input
          className="h-12 w-24 rounded-2xl border-2 border-slate-200 bg-white px-3 text-center text-xl font-extrabold text-slate-900 shadow-sm"
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => {
            const parsed = Number(e.target.value)
            if (Number.isFinite(parsed)) onChange(Math.min(max, Math.max(min, parsed)))
          }}
        />
        <button
          type="button"
          className="h-12 w-12 rounded-2xl bg-emerald-500 text-2xl font-extrabold text-white shadow-sm hover:bg-emerald-600 disabled:opacity-40"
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

