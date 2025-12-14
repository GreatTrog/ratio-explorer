import { useEffect, useMemo, useRef, useState } from 'react'
import BarModel from '../components/BarModel'
import QuestionCard from '../components/QuestionCard'
import StepReveal from '../components/StepReveal'
import Stepper from '../components/Stepper'
import {
  genPartPartGivenOne,
  genPartWholeTotal,
  genSimplify,
  type GeneratedQuestion,
} from '../core/generator'
import { simplify, solveFromKnown } from '../core/ratioMath'
import type { SolveResult } from '../core/types'
import { TEMPLATES, type TemplateKey } from '../core/templates'

type FeedbackKind = 'good' | 'try'

function checkMatch(question: GeneratedQuestion, studentParts: number[]): boolean {
  return (
    question.ratio.parts.length === studentParts.length &&
    question.ratio.parts.every((p, i) => p === studentParts[i])
  )
}

function suggestionText(question: GeneratedQuestion): string {
  const [aLabel, bLabel] = question.ratio.labels
  const [a, b] = question.ratio.parts
  return `Try this: ${aLabel} needs ${a} parts and ${bLabel} needs ${b} parts.`
}

export default function Practise() {
  const [templatePick, setTemplatePick] = useState<TemplateKey>('partPart')
  const [question, setQuestion] = useState<GeneratedQuestion | null>(null)

  const [studentA, setStudentA] = useState(1)
  const [studentB, setStudentB] = useState(1)
  const [pattern, setPattern] = useState(false)

  const [feedback, setFeedback] = useState<{ kind: FeedbackKind; text: string } | null>(null)
  const [result, setResult] = useState<SolveResult | null>(null)
  const [stepState, setStepState] = useState<{ index: number; showAll: boolean }>({ index: 0, showAll: false })
  const [highlightPartIndex, setHighlightPartIndex] = useState<number | undefined>(undefined)
  const didInitRef = useRef(false)

  const studentParts = useMemo(() => [studentA, studentB], [studentA, studentB])
  const labels = useMemo(() => question?.ratio.labels ?? ['Part A', 'Part B'], [question])

  const isMatch = useMemo(() => (question ? checkMatch(question, studentParts) : false), [question, studentParts])

  const simplifyMeta = useMemo(() => {
    if (!question || question.template !== 'simplify' || !result) return null
    const s = simplify(question.ratio.parts)
    return { factor: s.factor, simplifiedParts: s.simplifiedParts }
  }, [question, result])

  function randomise() {
    const options = { difficultyScale: 12, wholeNumberAnswersOnly: true, maxPart: 12, maxTotal: 240 }
    const q =
      templatePick === 'partPart'
        ? genPartPartGivenOne(options)
        : templatePick === 'partWhole'
          ? genPartWholeTotal(options)
          : genSimplify(options)

    setQuestion(q)
    setStudentA(1)
    setStudentB(1)
    setFeedback(null)
    setResult(null)
    setStepState({ index: 0, showAll: false })
    setHighlightPartIndex(undefined)
  }

  useEffect(() => {
    if (didInitRef.current) return
    didInitRef.current = true
    randomise()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function help() {
    if (!question) return
    if (checkMatch(question, studentParts)) {
      setFeedback({ kind: 'good', text: 'Well done! That representation matches the question.' })
      return
    }
    setFeedback({ kind: 'try', text: suggestionText(question) })
  }

  function solveTogether() {
    if (!question) return
    if (!isMatch) {
      setFeedback({ kind: 'try', text: `Make your model match the question first. ${suggestionText(question)}` })
      return
    }

    if (question.template === 'simplify') {
      const s = simplify(question.ratio.parts)
      setResult({
        steps: [
          { title: 'Find the highest common factor', text: `The HCF of ${question.ratio.parts[0]} and ${question.ratio.parts[1]} is ${s.factor}.` },
          { title: 'Group the parts', text: `Group the blocks into ${s.factor}s.` },
          { title: 'Divide each part', text: `${question.ratio.parts.join(':')} divided by ${s.factor} = ${s.simplifiedParts.join(':')}.` },
          { title: 'Check', text: s.factor === 1 ? 'It is already simplified.' : `Check: ${s.simplifiedParts.join(':')} x ${s.factor} = ${question.ratio.parts.join(':')}.` },
        ],
      })
      return
    }

    const solved = solveFromKnown(question.ratio, question.known!)
    setResult(solved)
  }

  const showHelpButton = Boolean(question) && !isMatch

  const barModelProps = useMemo(() => {
    if (!question || !result || question.template !== 'simplify' || !simplifyMeta) {
      return {
        parts: studentParts,
        scaleFactor: 1,
        renderMode: undefined as any,
      }
    }

    const showGrouped = stepState.showAll || stepState.index >= 1
    if (!showGrouped || simplifyMeta.factor <= 1) {
      return {
        parts: studentParts,
        scaleFactor: 1,
        renderMode: 'flat' as const,
      }
    }

    return {
      parts: simplifyMeta.simplifiedParts,
      scaleFactor: simplifyMeta.factor,
      renderMode: 'scaleGroups' as const,
    }
  }, [question, result, simplifyMeta, stepState.index, stepState.showAll, studentParts])

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-br from-violet-600 via-fuchsia-600 to-rose-500 p-6 text-white shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-[240px] flex-1">
            <div className="text-xs font-bold uppercase tracking-wide opacity-90">Practise</div>
            <div className="mt-2 text-2xl font-black leading-tight sm:text-3xl">
              {question ? question.prompt : 'Tap Randomise to get a question.'}
            </div>
            {feedback ? (
              <div
                className={[
                  'mt-4 rounded-2xl p-3 text-sm font-bold',
                  feedback.kind === 'good' ? 'bg-emerald-400/25' : 'bg-white/15',
                ].join(' ')}
              >
                {feedback.text}
              </div>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="h-12 rounded-2xl bg-white px-5 font-extrabold text-slate-900 shadow-sm hover:bg-slate-50"
              onClick={randomise}
            >
              Randomise
            </button>
            {showHelpButton ? (
              <button
                type="button"
                className="h-12 rounded-2xl bg-slate-900/25 px-5 font-extrabold text-white shadow-sm ring-2 ring-white/25 hover:bg-slate-900/35"
                onClick={help}
              >
                Help
              </button>
            ) : null}
            <button
              type="button"
              className="h-12 rounded-2xl bg-amber-300 px-5 font-extrabold text-slate-900 shadow-sm hover:bg-amber-200 disabled:opacity-40"
              onClick={solveTogether}
              disabled={!question || !isMatch}
              title={!question ? 'Randomise a question first' : !isMatch ? 'Make your model match first' : undefined}
            >
              Solve together
            </button>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <QuestionCard title="Set it up">
          <div className="grid gap-4">
            <div className="flex flex-col gap-1">
              <div className="text-sm font-bold text-slate-900">Question type</div>
              <select
                className="h-12 rounded-2xl border-2 border-slate-200 bg-white px-3 text-base font-extrabold text-slate-900 shadow-sm"
                value={templatePick}
                onChange={(e) => setTemplatePick(e.target.value as TemplateKey)}
              >
                {TEMPLATES.map((t) => (
                  <option key={t.key} value={t.key}>
                    {t.title}
                  </option>
                ))}
              </select>
              <div className="mt-1 text-xs font-semibold text-slate-700">This only changes what Randomise makes.</div>
            </div>

            <div className="rounded-2xl bg-slate-900 p-4 text-sm font-bold text-white">
              Build the bar model for the question using ratio parts.
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Stepper label={`${labels[0]} parts`} value={studentA} onChange={setStudentA} min={1} max={12} />
              <Stepper label={`${labels[1]} parts`} value={studentB} onChange={setStudentB} min={1} max={12} />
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

            {!question ? (
              <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white/60 p-4 text-sm font-bold text-slate-700">
                Tap <span className="font-extrabold">Randomise</span> to start.
              </div>
            ) : null}
          </div>
        </QuestionCard>

        <div className="grid gap-6">
          <BarModel
            parts={barModelProps.parts}
            labels={labels}
            scaleFactor={barModelProps.scaleFactor}
            pattern={pattern}
            renderMode={barModelProps.renderMode}
            highlightPartIndex={highlightPartIndex}
            partValues={result?.partValues}
            showPartValues={Boolean(result) && question?.template !== 'simplify' && (stepState.showAll || stepState.index >= 2)}
            unitValue={result?.unitValue}
            showUnitValueOnBlocks={Boolean(result?.unitValue) && question?.template !== 'simplify' && (stepState.showAll || stepState.index >= 1)}
          />

          {result ? (
            <StepReveal
              steps={result.steps}
              onStateChange={(index, showAll) => {
                setStepState({ index, showAll })
                if (!question || question.template !== 'partPart') {
                  setHighlightPartIndex(undefined)
                  return
                }
                const knownIdx = question.known?.partIndex ?? 0
                if (index === 1) setHighlightPartIndex(knownIdx)
                else if (index === 2) setHighlightPartIndex(knownIdx === 0 ? 1 : 0)
                else setHighlightPartIndex(undefined)
              }}
            />
          ) : (
            <div className="rounded-3xl border-2 border-dashed border-slate-300 bg-white/60 p-6 text-center text-sm font-bold text-slate-700">
              1) <span className="font-extrabold">Set it up</span> • 2) <span className="font-extrabold">Solve together</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
