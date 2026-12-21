import { useState } from 'react'
import { generateSet, type GeneratedQuestion } from '../core/generator'
import { assess, modelHint } from '../core/feedback'
import { simplify, solveFromKnown } from '../core/ratioMath'
import { TEMPLATES, type TemplateKey } from '../core/templates'
import type { SolveResult } from '../core/types'
import BarModel from './BarModel'
import QuestionCard from './QuestionCard'
import StepReveal from './StepReveal'
import Stepper from './Stepper'

function generate(template: TemplateKey) {
  return generateSet({
    templates: [template], count: 1,
    options: { difficultyScale: 12, wholeNumberAnswersOnly: true, maxPart: 12, maxTotal: 240 },
  })[0]
}

function solution(q: GeneratedQuestion): SolveResult {
  if (q.template !== 'simplify') return solveFromKnown(q.ratio, q.known!)
  const { factor, simplifiedParts } = simplify(q.ratio.parts)
  const original = q.ratio.parts.join(':')
  const reduced = simplifiedParts.join(':')
  return { steps: [
    { title: 'Find a common factor', text: `The largest number that divides both parts of ${original} is ${factor}.` },
    { title: 'Group the blocks', text: `Make groups of ${factor} in each bar. Count the groups.` },
    { title: 'Divide both parts', text: `${original} divided by ${factor} gives ${reduced}.` },
    { title: 'Check', text: `Multiply both parts of ${reduced} by ${factor} to get ${original}.` },
  ] }
}

export default function Lesson({ mode }: { mode: 'Practise' | 'Master' }) {
  const [round, setRound] = useState(() => ({ id: 0, question: generate('partPart') }))
  const [score, setScore] = useState({ correct: 0, errors: 0 })
  const [pattern, setPattern] = useState(false)
  const { question } = round
  return (
    <div className="space-y-5">
      <section className="panel">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="eyebrow">{mode}</span>
          {mode === 'Master' && <strong>{score.correct} correct · {score.errors} {score.errors === 1 ? 'error' : 'errors'}</strong>}
          <button className="secondary" onClick={() => setRound({ id: round.id + 1, question: generate(question.template) })}>
            New question
          </button>
        </div>
        <h1 className="mt-3 text-xl font-bold sm:text-2xl">{question.prompt}</h1>
      </section>
      <Exercise key={round.id} q={question} guided={mode === 'Practise'}
        pattern={pattern} setPattern={setPattern}
        next={template => setRound({ id: round.id + 1, question: generate(template) })}
        record={key => setScore(previous => ({ ...previous, [key]: previous[key] + 1 }))} />
    </div>
  )
}

function Exercise({ q, guided, pattern, setPattern, next, record }: {
  q: GeneratedQuestion
  guided: boolean
  pattern: boolean
  setPattern: (value: boolean) => void
  next: (template: TemplateKey) => void
  record: (key: 'correct' | 'errors') => void
}) {
  const [model, setModel] = useState([1, 1])
  const [entries, setEntries] = useState(q.template === 'partWhole' ? ['', ''] : [''])
  const [hints, setHints] = useState(0)
  const [attempts, setAttempts] = useState(0)
  const [feedback, setFeedback] = useState('')
  const [done, setDone] = useState(false)
  const [step, setStep] = useState(-1)
  const { parts, labels } = q.ratio
  const match = parts.every((p, i) => model[i] === p)
  const result = step >= 0 ? solution(q) : undefined
  const known = q.known?.partIndex
  const group = q.template === 'simplify' && step >= 1 ? simplify(parts).factor : undefined

  function hint() {
    setFeedback(modelHint(q.ratio, model, hints))
    setHints(hints + 1)
  }

  function check() {
    if (done) return
    if (!match) return hint()
    const answer = assess(q, entries, attempts)
    setFeedback(answer.text)
    if (answer.kind === 'correct') {
      setDone(true)
      record('correct')
    } else if (answer.kind === 'retry') {
      setAttempts(attempts + 1)
      record('errors')
    }
  }

  return (
    <div className="workspace" data-red-blue={labels[0] === 'Red' && labels[1] === 'Blue'}>
      <QuestionCard title="Build your model">
        <div className="grid gap-5">
          <label className="grid gap-2 text-sm font-semibold">Question type
            <select value={q.template} onChange={e => next(e.target.value as TemplateKey)}>
              {TEMPLATES.map(t => <option key={t.key} value={t.key}>{t.title}</option>)}
            </select>
          </label>
          <fieldset disabled={done} className="parts">
            {labels.map((label, i) => (
              <Stepper key={label} label={label} value={model[i]} min={1} max={12} onChange={value => {
                setModel(model.map((p, j) => j === i ? value : p))
                setStep(-1)
                setFeedback('')
              }} />
            ))}
          </fieldset>
          <label><input type="checkbox" checked={pattern} onChange={e => setPattern(e.target.checked)} /> Show patterns</label>
          {!match && <button className="secondary" onClick={hint}>{hints ? 'Another hint' : 'Get a hint'}</button>}
          {guided && <button className="primary" disabled={!match || step >= 0} onClick={() => setStep(0)}>Solve together</button>}
          <div role="status" className="text-sm font-semibold">
            {match ? 'Your model matches the question.' : feedback || 'Match each bar to the ratio in the question.'}
          </div>
        </div>
      </QuestionCard>
      <div className="grid min-w-0 gap-5">
        <BarModel parts={model} labels={labels} pattern={pattern} chunkSize={group}
          highlightPartIndex={known === undefined ? undefined : step === 1 ? known : step === 2 ? 1 - known : undefined}
          partValues={result?.partValues} showPartValues={step >= 2}
          unitValue={result?.unitValue} showUnitValueOnBlocks={step >= 1} />
        {result && <StepReveal steps={result.steps} index={step} onChange={setStep} />}
        {!guided && <QuestionCard title="Your answer">
          <form className="grid gap-3" onSubmit={e => { e.preventDefault(); check() }}>
            <div className="flex flex-wrap items-end gap-3">
              {entries.map((entry, i) => (
                <label key={i} className="grid min-w-0 flex-1 basis-32 gap-2 font-semibold">
                  {q.template === 'simplify' ? 'Simplest ratio' : labels[known === undefined ? i : 1 - known]}
                  <input className="answer" disabled={done} value={entry}
                    inputMode={q.template === 'simplify' ? 'text' : 'numeric'}
                    placeholder={q.template === 'simplify' ? 'e.g. 2:3' : 'Amount'}
                    onChange={e => {
                      setEntries(entries.map((v, j) => i === j ? e.target.value : v))
                      if (match) setFeedback('')
                    }} />
                </label>
              ))}
              {done ? <button key="next" type="button" className="primary" onClick={() => next(q.template)}>Next question</button>
                : <button key="check" className="primary" disabled={!match}>Check</button>}
            </div>
            <div role="status" className="font-semibold">{match ? feedback : 'Complete both bars before checking.'}</div>
          </form>
        </QuestionCard>}
      </div>
    </div>
  )
}
