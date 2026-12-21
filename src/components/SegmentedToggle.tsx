export type SegmentedOption<T extends string> = { value: T; label: string }

export default function SegmentedToggle<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: SegmentedOption<T>[]
  onChange: (next: T) => void
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="sr-only">{label}</div>
      <div className="inline-flex flex-wrap rounded-xl bg-slate-200 p-1">
        {options.map((opt) => {
          const active = opt.value === value
          return (
            <button
              key={opt.value}
              type="button"
              className={[
                'h-10 rounded-lg px-3 text-sm font-semibold transition',
                active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-700 hover:text-slate-900',
              ].join(' ')}
              onClick={() => onChange(opt.value)}
              aria-pressed={active}
            >
              {opt.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
