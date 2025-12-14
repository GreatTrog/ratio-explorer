import { useEffect, useMemo, useState } from 'react'

export default function StepReveal({
  steps,
  onStateChange,
}: {
  steps: { title: string; text: string }[]
  onStateChange?: (index: number, showAll: boolean) => void
}) {
  const [index, setIndex] = useState(0)
  const [showAll, setShowAll] = useState(false)

  useEffect(() => {
    onStateChange?.(index, showAll)
  }, [index, onStateChange, showAll])

  const shownSteps = useMemo(() => {
    if (showAll) return steps
    return steps.slice(0, Math.min(steps.length, index + 1))
  }, [index, showAll, steps])

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-lg font-semibold">Solve together</div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="h-11 rounded-xl border border-slate-200 bg-white px-4 font-semibold hover:bg-slate-50 disabled:opacity-40"
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
            disabled={showAll || index <= 0}
          >
            Back
          </button>
          <button
            type="button"
            className="h-11 rounded-xl border border-slate-200 bg-white px-4 font-semibold hover:bg-slate-50 disabled:opacity-40"
            onClick={() => setIndex((i) => Math.min(steps.length - 1, i + 1))}
            disabled={showAll || index >= steps.length - 1}
          >
            Next
          </button>
          <button
            type="button"
            className="h-11 rounded-xl bg-slate-900 px-4 font-semibold text-white hover:bg-slate-800"
            onClick={() => setShowAll((v) => !v)}
          >
            {showAll ? 'Hide' : 'Show all'}
          </button>
        </div>
      </div>

      <ol className="mt-4 space-y-3">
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
