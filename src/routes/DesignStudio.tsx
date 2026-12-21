import { useState } from 'react'
import DrawingGrid from '../components/DrawingGrid'
import SegmentedToggle from '../components/SegmentedToggle'
import { checkDrawing, designs, dimensions, factors, samePoint, type Design, type Point } from '../core/designs'

export default function DesignStudio() {
  const [design, setDesign] = useState(designs[0])
  const [factor, setFactor] = useState(1.5)
  const [mode, setMode] = useState<'compare' | 'draw'>('compare')
  const { width, height } = dimensions(design.vertices)

  function next() {
    setDesign(designs[(designs.indexOf(design) + 1) % designs.length])
    setFactor(factor === 1.5 ? 0.5 : factor === 0.5 ? 2 : 1.5)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight">Design Studio</h1>
        <SegmentedToggle label="Activity" value={mode} onChange={setMode} options={[
          { value: 'compare', label: 'Compare' },
          { value: 'draw', label: 'Draw it' },
        ]} />
      </div>
      <section className="panel flex flex-wrap items-end gap-5">
        <label className="grid flex-1 basis-48 gap-2 text-sm font-bold">Choose a design
          <select value={design.name} onChange={e => setDesign(designs[e.target.selectedIndex])}>
            {designs.map(d => <option key={d.name}>{d.name}</option>)}
          </select>
        </label>
        <fieldset className="min-w-0">
          <legend className="mb-2 text-sm font-bold">Scale factor</legend>
          <div className="flex flex-wrap gap-1.5">
            {factors.map(f => <button key={f} className="secondary min-h-12 px-3" aria-pressed={factor === f}
              onClick={() => setFactor(f)}>×{f}</button>)}
          </div>
        </fieldset>
        <div className="flex-1 basis-60 self-center text-sm leading-relaxed">
          <p>{design.context}</p>
          <strong className="text-indigo-800">{factor === 1 ? 'Keep the same lengths.' :
            `${factor > 1 ? 'Enlarge' : 'Reduce'} every length by multiplying by ${factor}.`}</strong>
        </div>
      </section>

      <div className="grid items-start gap-5 md:grid-cols-2">
        <section className="panel grid gap-3">
          <h2 className="flex flex-wrap justify-between gap-2 text-lg font-bold">
            Original <span className="text-teal-700">{width} wide × {height} high</span>
          </h2>
          <DrawingGrid points={design.vertices} original closed />
          <p className="text-sm text-slate-600">Count the squares between corners. Both grids use the same spacing.</p>
        </section>
        {mode === 'compare' ? (
          <section className="panel grid gap-3">
            <h2 className="flex flex-wrap justify-between gap-2 text-lg font-bold">
              Scaled copy <span className="text-indigo-700">{width * factor} wide × {height * factor} high</span>
            </h2>
            <DrawingGrid points={design.vertices} factor={factor} closed />
            <div aria-live="polite" className="flex flex-wrap justify-between gap-2 text-sm font-semibold">
              <span>Width {width} × {factor} = {width * factor} squares</span>
              <span>Height {height} × {factor} = {height * factor} squares</span>
            </div>
          </section>
        ) : (
          <DrawingTask key={design.name + factor} design={design} factor={factor} next={next} />
        )}
      </div>
    </div>
  )
}

function DrawingTask({ design, factor, next }: { design: Design, factor: number, next: () => void }) {
  const [points, setPoints] = useState<Point[]>([design.vertices[0]])
  const [feedback, setFeedback] = useState('')
  const [solved, setSolved] = useState(false)
  const [hint, setHint] = useState(false)
  const complete = points.length === design.vertices.length

  function edit(updated: Point[]) {
    setPoints(updated)
    setFeedback('')
  }

  function plot(p: Point) {
    if (complete) return
    if (points.some(old => samePoint(old, p))) {
      setFeedback('That corner is already marked. Choose a new point.')
      return
    }
    edit([...points, p])
  }

  function check() {
    const result = checkDrawing(design, factor, points)
    setFeedback(result.text)
    setSolved(result.correct)
  }

  return (
    <section className="panel grid gap-3">
      <h2 className="flex flex-wrap justify-between gap-2 text-lg font-bold">
        Your drawing <span className="text-indigo-700">{points.length} of {design.vertices.length} corners</span>
      </h2>
      <DrawingGrid points={points} closed={complete} plot={complete ? undefined : plot} />
      <p className="text-sm text-slate-600">{complete ? 'The outline has closed automatically.' :
        'Corner 1 is ready. Tap each remaining corner in order, or use the arrow keys and Enter.'}</p>
      <div role="status" className="text-sm font-bold text-indigo-900">
        {feedback || (complete ? 'Ready to check your drawing?' : `Plot corner ${points.length + 1}.`)}
      </div>
      {solved ? <button className="primary" onClick={next}>Next challenge</button> : (
        <div className="flex flex-wrap gap-2">
          <button className="secondary" disabled={points.length === 1} onClick={() => edit(points.slice(0, -1))}>Undo</button>
          <button className="secondary" disabled={points.length === 1} onClick={() => edit(points.slice(0, 1))}>Clear</button>
          <button className="secondary" aria-expanded={hint} onClick={() => setHint(!hint)}>{hint ? 'Hide hint' : 'Hint'}</button>
          <button className="primary flex-1" disabled={!complete} onClick={check}>Check</button>
        </div>
      )}
      {hint && !solved && <p className="rounded-xl bg-indigo-50 p-3 text-sm">
        From corner 1, count how far across and up each original corner is. Multiply both distances by {factor}.
        For example, corner 2 is {design.vertices[1][0]} × {factor} = {design.vertices[1][0] * factor} squares across.
      </p>}
    </section>
  )
}
