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

    <div className="workspace" data-red-blue={presetKey === 'red-blue'}>
      <QuestionCard title="Build a ratio">
        <div className="grid gap-5">
          <label className="grid gap-2 text-sm font-semibold">Pick a story
            <select value={presetKey} onChange={e => setPresetKey(e.target.value)}>
              {LABEL_PRESETS.map(p => <option key={p.key} value={p.key}>
                {p.a.icon} {p.a.label} &amp; {p.b.icon} {p.b.label}
              </option>)}
            </select>
          </label>
          <div className="parts">
            <Stepper label={preset.a.label} value={a} onChange={setA} min={1} max={12} />
            <Stepper label={preset.b.label} value={b} onChange={setB} min={1} max={12} />
          </div>
          <Stepper label="Scale factor" value={k} onChange={setK} min={1} max={12} />
          {view === 'bar' && <label><input type="checkbox" checked={pattern}
            onChange={e => setPattern(e.target.checked)} /> Show patterns</label>}
          <button className="primary" aria-expanded={showSimplify} onClick={() => setShowSimplify(!showSimplify)}>
            {showSimplify ? 'Hide simplification' : 'Simplify'}
          </button>
          <button className="secondary" aria-expanded={showEquivs} onClick={() => setShowEquivs(!showEquivs)}>
            {showEquivs ? 'Hide equivalents' : 'Show equivalents'}
          </button>
        </div>
      </QuestionCard>

      <div className="grid min-w-0 gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="eyebrow">Current ratio</div>
            <h1 className="mt-1 text-4xl font-bold tracking-tight">
              <span className="part-a">{scaled[0]}</span> : <span className="part-b">{scaled[1]}</span>
            </h1>
          </div>
          <SegmentedToggle<ViewMode> label="View" value={view} options={[
            { value: 'bar', label: 'Bar' },
            { value: 'numberLine', label: 'Number line' },
            { value: 'table', label: 'Table' },
          ]} onChange={setView} />
        </div>
        {view === 'bar' ? <BarModel parts={parts} labels={labels} scaleFactor={k} pattern={pattern} /> :
          view === 'numberLine' ? <DoubleNumberLine parts={parts} labels={labels} scaleFactor={k} /> :
          <RatioTable parts={parts} labels={labels} scaleFactor={k} />}
        {showSimplify && <div className="grid gap-3 reveal">
          <h2 className="text-lg font-bold">{simplifyResult.factor === 1 ? 'Already in simplest form' :
            `Divide both parts by ${simplifyResult.factor} to get ${simplifyResult.simplifiedParts.join(':')}`}</h2>
          {simplifyResult.factor > 1 && <BarModel parts={scaled} labels={labels}
            chunkSize={simplifyResult.factor} pattern={pattern} />}
        </div>}
        {showEquivs && <QuestionCard title="Choose an equivalent ratio">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {equivs.map((p, i) => <button className="secondary" key={i} aria-pressed={k === i + 2}
              onClick={() => setK(i + 2)}>×{i + 2} → {p.join(':')}</button>)}
          </div>
        </QuestionCard>}
      </div>
    </div>
  )
}
