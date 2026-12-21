import type { SolveResult } from '../core/types'

export default function StepReveal({ steps, index, onChange }: {
  steps: SolveResult['steps']
  index: number
  onChange: (index: number) => void
}) {
  const showAll = index === steps.length
  const shownSteps = steps.slice(0, index + 1)

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-lg font-semibold">Solve together</div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            className="h-11 rounded-xl border border-slate-200 bg-white px-3 font-semibold hover:bg-slate-50 disabled:opacity-40"
            onClick={() => onChange(index - 1)}
            disabled={showAll || index <= 0}
          >
            Back
          </button>
          <button
            type="button"
            className="h-11 rounded-xl border border-slate-200 bg-white px-3 font-semibold hover:bg-slate-50 disabled:opacity-40"
            onClick={() => onChange(index + 1)}
            disabled={showAll || index >= steps.length - 1}
          >
            Next
          </button>
          <button
            type="button"
            className="h-11 rounded-xl bg-slate-900 px-3 font-semibold text-white hover:bg-slate-800"
            onClick={() => onChange(showAll ? 0 : steps.length)}
          >
            {showAll ? 'Restart' : 'Show all'}
          </button>
        </div>
      </div>

      <ol aria-live="polite" className="mt-4 space-y-3">
        {shownSteps.map((s, i) => (
          <li key={`${s.title}-${i}`} className="rounded-xl bg-slate-50 p-4">
            <div className="text-sm font-semibold text-slate-900">
              Step {i + 1}: {s.title}
            </div>
            <div className="mt-1 text-slate-800">{s.text}</div>
          </li>
        ))}
      </ol>
    </div>
  )
}
