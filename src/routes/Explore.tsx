import { useMemo, useState } from 'react'
import BarModel from '../components/BarModel'
import DoubleNumberLine from '../components/DoubleNumberLine'
import QuestionCard from '../components/QuestionCard'
import RatioTable from '../components/RatioTable'
import SegmentedToggle from '../components/SegmentedToggle'
import Stepper from '../components/Stepper'
import { equivalentRatios, scale, simplify } from '../core/ratioMath'

type ViewMode = 'bar' | 'table' | 'numberLine'

type LabelPreset = {
  key: string
  a: { label: string; icon: string }
  b: { label: string; icon: string }
}

const LABEL_PRESETS: LabelPreset[] = [
  { key: 'cats-dogs', a: { label: 'Cats', icon: '🐱' }, b: { label: 'Dogs', icon: '🐶' } },
  { key: 'apples-oranges', a: { label: 'Apples', icon: '🍎' }, b: { label: 'Oranges', icon: '🍊' } },
  { key: 'red-blue', a: { label: 'Red', icon: '🟥' }, b: { label: 'Blue', icon: '🟦' } },
  { key: 'girls-boys', a: { label: 'Girls', icon: '👧' }, b: { label: 'Boys', icon: '👦' } },
  { key: 'cars-bikes', a: { label: 'Cars', icon: '🚗' }, b: { label: 'Bikes', icon: '🚲' } },
  { key: 'football-basketball', a: { label: 'Football', icon: '⚽' }, b: { label: 'Basketball', icon: '🏀' } },
  { key: 'pencils-rubbers', a: { label: 'Pencils', icon: '✏️' }, b: { label: 'Rubbers', icon: '🧽' } },
  { key: 'sun-moon', a: { label: 'Sun', icon: '☀️' }, b: { label: 'Moon', icon: '🌙' } },
  { key: 'stars-hearts', a: { label: 'Stars', icon: '⭐' }, b: { label: 'Hearts', icon: '❤️' } },
  { key: 'choc-icecream', a: { label: 'Chocolate', icon: '🍫' }, b: { label: 'Ice cream', icon: '🍦' } },
]

function presetByKey(key: string): LabelPreset {
  return LABEL_PRESETS.find((p) => p.key === key) ?? LABEL_PRESETS[0]
}

export default function Explore() {
  const [a, setA] = useState(2)
  const [b, setB] = useState(3)
  const [presetKey, setPresetKey] = useState(LABEL_PRESETS[0].key)
  const [k, setK] = useState(1)
  const [view, setView] = useState<ViewMode>('bar')
  const [showEquivs, setShowEquivs] = useState(false)
  const [showSimplify, setShowSimplify] = useState(false)
  const [pattern, setPattern] = useState(false)

  const preset = useMemo(() => presetByKey(presetKey), [presetKey])
  const parts = useMemo(() => [a, b], [a, b])
  const labels = useMemo(
    () => [`${preset.a.icon} ${preset.a.label}`, `${preset.b.icon} ${preset.b.label}`],
    [preset.a.icon, preset.a.label, preset.b.icon, preset.b.label],
  )
  const scaled = useMemo(() => scale(parts, k), [parts, k])
  const simplifyResult = useMemo(() => simplify(scaled), [scaled])
  const equivs = useMemo(() => equivalentRatios(parts, 12), [parts])

  return (
    <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
      <QuestionCard title="Play with a ratio">
        <div className="grid gap-5">
          <div className="rounded-3xl bg-gradient-to-br from-sky-500 to-violet-600 p-4 text-white shadow-sm">
            <div className="text-xs font-bold uppercase tracking-wide opacity-90">Current ratio</div>
            <div className="mt-1 text-3xl font-black">
              {a}:{b}
            </div>
            <div className="mt-1 text-sm font-semibold opacity-90">
              {labels[0]} : {labels[1]}
              {k !== 1 ? `  |  x${k} = ${scaled.join(':')}` : null}
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <div className="text-sm font-bold text-slate-900">Pick a story</div>
            <select
              className="h-12 rounded-2xl border-2 border-slate-200 bg-white px-3 text-base font-extrabold text-slate-900 shadow-sm"
              value={presetKey}
              onChange={(e) => setPresetKey(e.target.value)}
            >
              {LABEL_PRESETS.map((p) => (
                <option key={p.key} value={p.key}>
                  {p.a.icon} {p.a.label} & {p.b.icon} {p.b.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Stepper label={`${preset.a.icon} Part A`} value={a} onChange={setA} min={1} max={12} />
            <Stepper label={`${preset.b.icon} Part B`} value={b} onChange={setB} min={1} max={12} />
          </div>

          <SegmentedToggle<ViewMode>
            label="View"
            value={view}
            options={[
              { value: 'bar', label: 'Bar' },
              { value: 'numberLine', label: 'Number line' },
              { value: 'table', label: 'Table' },
            ]}
            onChange={setView}
          />

          <Stepper label="Scale (x k)" value={k} onChange={setK} min={1} max={12} />

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="h-12 flex-1 rounded-2xl bg-amber-400 px-4 font-extrabold text-slate-900 shadow-sm hover:bg-amber-300"
              onClick={() => setShowSimplify(true)}
            >
              Simplify
            </button>
            <button
              type="button"
              className="h-12 flex-1 rounded-2xl bg-white px-4 font-extrabold text-slate-900 shadow-sm hover:bg-slate-50"
              onClick={() => setShowEquivs((v) => !v)}
            >
              {showEquivs ? 'Hide equivalents' : 'Show equivalents'}
            </button>
          </div>

          <label className="flex items-center gap-3 rounded-2xl border-2 border-slate-200 bg-white p-3 shadow-sm">
            <input
              type="checkbox"
              className="h-5 w-5"
              checked={pattern}
              onChange={(e) => setPattern(e.target.checked)}
            />
            <span className="text-sm font-extrabold text-slate-900">Pattern overlay</span>
          </label>
        </div>
      </QuestionCard>

      <div className="grid gap-6">
        {view === 'bar' ? (
          <BarModel parts={parts} labels={labels} scaleFactor={k} pattern={pattern} />
        ) : view === 'numberLine' ? (
          <DoubleNumberLine parts={parts} labels={labels} scaleFactor={k} />
        ) : (
          <RatioTable parts={parts} labels={labels} scaleFactor={k} />
        )}

        {showEquivs ? (
          <QuestionCard title="Equivalent ratios">
            <div className="text-sm font-semibold text-slate-800">Tap one to set k.</div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {equivs.map((p, idx) => {
                const kk = idx + 2
                return (
                  <button
                    key={kk}
                    type="button"
                    className="rounded-2xl border-2 border-slate-200 bg-white p-3 text-left font-extrabold text-slate-900 shadow-sm hover:bg-slate-50"
                    onClick={() => setK(kk)}
                  >
                    {parts.join(':')} x{kk} = {p.join(':')}
                  </button>
                )
              })}
            </div>
          </QuestionCard>
        ) : null}

        {showSimplify ? (
          <QuestionCard
            title="Simplify"
            actions={
              <button
                type="button"
                className="h-11 rounded-2xl bg-white px-4 font-extrabold text-slate-900 shadow-sm hover:bg-slate-50"
                onClick={() => setShowSimplify(false)}
              >
                Close
              </button>
            }
          >
            <div className="grid gap-4">
              <div className="rounded-2xl bg-slate-900 p-4 text-base font-extrabold text-white">
                {scaled.join(':')} divided by {simplifyResult.factor} = {simplifyResult.simplifiedParts.join(':')}
              </div>
              <BarModel
                parts={simplifyResult.factor > 1 ? simplifyResult.simplifiedParts : scaled}
                labels={labels}
                scaleFactor={simplifyResult.factor > 1 ? simplifyResult.factor : 1}
                pattern={pattern}
                renderMode={simplifyResult.factor > 1 ? 'scaleGroups' : 'flat'}
              />
            </div>
          </QuestionCard>
        ) : null}
      </div>
    </div>
  )
}

