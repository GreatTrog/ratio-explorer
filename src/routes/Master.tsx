import { useEffect, useMemo, useRef, useState } from 'react'
import BarModel from '../components/BarModel'
import QuestionCard from '../components/QuestionCard'
import Stepper from '../components/Stepper'
import { genPartPartGivenOne, genPartWholeTotal, genSimplify, type GeneratedQuestion } from '../core/generator'
import { simplify, solveFromKnown } from '../core/ratioMath'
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

function normaliseRatioAnswer(input: string): string {
  return input.replace(/\s+/g, '').replace(/×/g, 'x')
}

export default function Master() {
  const [templatePick, setTemplatePick] = useState<TemplateKey>('partPart')
  const [question, setQuestion] = useState<GeneratedQuestion | null>(null)
  const [correctCount, setCorrectCount] = useState(0)
  const [errorCount, setErrorCount] = useState(0)

  const [studentA, setStudentA] = useState(1)
  const [studentB, setStudentB] = useState(1)
  const [pattern, setPattern] = useState(false)

  const [feedback, setFeedback] = useState<{ kind: FeedbackKind; text: string } | null>(null)
  const timerRef = useRef<number | null>(null)

  const [answerA, setAnswerA] = useState('')
  const [answerB, setAnswerB] = useState('')
  const [answerRatio, setAnswerRatio] = useState('')
  const didInitRef = useRef(false)

  const studentParts = useMemo(() => [studentA, studentB], [studentA, studentB])
  const labels = useMemo(() => question?.ratio.labels ?? ['Part A', 'Part B'], [question])
  const isMatch = useMemo(() => (question ? checkMatch(question, studentParts) : false), [question, studentParts])

  function generateQuestion(nextTemplate: TemplateKey): GeneratedQuestion {
    const options = { difficultyScale: 12, wholeNumberAnswersOnly: true, maxPart: 12, maxTotal: 240 }
    return nextTemplate === 'partPart'
      ? genPartPartGivenOne(options)
      : nextTemplate === 'partWhole'
        ? genPartWholeTotal(options)
        : genSimplify(options)
  }

  function startNewQuestion(nextTemplate = templatePick) {
    const q = generateQuestion(nextTemplate)
    setQuestion(q)
    setStudentA(1)
    setStudentB(1)
    setFeedback(null)
    setAnswerA('')
    setAnswerB('')
    setAnswerRatio('')
  }

  function help() {
    if (!question) return
    if (checkMatch(question, studentParts)) {
      setFeedback({ kind: 'good', text: 'Great! Your model matches the question.' })
      return
    }
    setFeedback({ kind: 'try', text: suggestionText(question) })
  }

  function correctAnswer() {
    if (!question) return null
    if (question.template === 'simplify') {
      const s = simplify(question.ratio.parts)
      return { kind: 'ratio' as const, ratio: s.simplifiedParts.join(':') }
    }
    const solved = solveFromKnown(question.ratio, question.known!)
    if (question.template === 'partWhole') {
      return { kind: 'both' as const, a: solved.partValues?.[0], b: solved.partValues?.[1] }
    }
    const knownIdx = question.known?.partIndex ?? 0
    const otherIdx = knownIdx === 0 ? 1 : 0
    return { kind: 'single' as const, value: solved.partValues?.[otherIdx] }
  }

  function checkAnswer() {
    if (!question) return
    if (!isMatch) {
      setFeedback({ kind: 'try', text: `Make your model match first. ${suggestionText(question)}` })
      setErrorCount((n) => n + 1)
      return
    }

    const correct = correctAnswer()
    if (!correct) return

    const ok =
      correct.kind === 'single'
        ? Number(answerA) === correct.value
        : correct.kind === 'both'
          ? Number(answerA) === correct.a && Number(answerB) === correct.b
          : normaliseRatioAnswer(answerRatio) === normaliseRatioAnswer(correct.ratio)

    if (!ok) {
      setFeedback({ kind: 'try', text: 'Not quite yet. Check your unit value and try again.' })
      setErrorCount((n) => n + 1)
      return
    }

    setFeedback({ kind: 'good', text: 'Amazing! Correct answer. Next question coming up…' })
    setCorrectCount((n) => n + 1)
    if (timerRef.current) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => {
      startNewQuestion()
    }, 2000)
  }

  useEffect(() => {
    if (didInitRef.current) return
    didInitRef.current = true
    startNewQuestion()
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
    }
  }, [])

  useEffect(() => {
    if (!didInitRef.current) return
    startNewQuestion(templatePick)
    // score should NOT reset on template change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [templatePick])

  const showHelpButton = Boolean(question) && !isMatch

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-br from-emerald-500 via-sky-500 to-violet-600 p-6 text-white shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-[240px] flex-1">
            <div className="text-xs font-bold uppercase tracking-wide opacity-90">Mastery</div>
            <div className="mt-2 text-2xl font-black leading-tight sm:text-3xl">
              {question ? question.prompt : 'Tap Randomise to get a question.'}
            </div>
            {feedback ? (
              <div
                className={[
                  'mt-4 rounded-2xl p-3 text-sm font-bold',
                  feedback.kind === 'good' ? 'bg-white/20' : 'bg-black/15',
                ].join(' ')}
              >
                {feedback.text}
              </div>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2">
            {showHelpButton ? (
              <button
                type="button"
                className="h-12 rounded-2xl bg-white/20 px-5 font-extrabold text-white shadow-sm ring-2 ring-white/25 hover:bg-white/25"
                onClick={help}
              >
                Help
              </button>
            ) : null}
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
              Build the bar model, then type the answer and check.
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

            <div className="rounded-2xl border-2 border-slate-200 bg-white p-4 text-sm font-extrabold text-slate-900 shadow-sm">
              Score: <span className="text-emerald-700">{correctCount} correct</span> •{' '}
              <span className="text-rose-700">{errorCount} errors</span>
            </div>

            {!question ? (
              <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white/60 p-4 text-sm font-bold text-slate-700">
                Getting a question ready…
              </div>
            ) : null}
          </div>
        </QuestionCard>

        <div className="grid gap-6">
          <BarModel parts={studentParts} labels={labels} pattern={pattern} />

          <div className="rounded-3xl border-2 border-slate-200 bg-white/80 p-5 shadow-sm backdrop-blur">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-lg font-extrabold text-slate-900">Your answer</div>
              <button
                type="button"
                className="h-12 rounded-2xl bg-amber-300 px-5 font-extrabold text-slate-900 shadow-sm hover:bg-amber-200 disabled:opacity-40"
                onClick={checkAnswer}
                disabled={!question}
              >
                Check
              </button>
            </div>

            <div className="mt-4 grid gap-3">
              {question?.template === 'partWhole' ? (
                <div className="grid grid-cols-2 gap-3">
                  <input
                    className="h-12 rounded-2xl border-2 border-slate-200 bg-white px-3 text-lg font-extrabold text-slate-900 shadow-sm"
                    inputMode="numeric"
                    placeholder={`${labels[0]} value`}
                    value={answerA}
                    onChange={(e) => setAnswerA(e.target.value)}
                  />
                  <input
                    className="h-12 rounded-2xl border-2 border-slate-200 bg-white px-3 text-lg font-extrabold text-slate-900 shadow-sm"
                    inputMode="numeric"
                    placeholder={`${labels[1]} value`}
                    value={answerB}
                    onChange={(e) => setAnswerB(e.target.value)}
                  />
                </div>
              ) : question?.template === 'simplify' ? (
                <input
                  className="h-12 rounded-2xl border-2 border-slate-200 bg-white px-3 text-lg font-extrabold text-slate-900 shadow-sm"
                  placeholder="e.g. 2:3"
                  value={answerRatio}
                  onChange={(e) => setAnswerRatio(e.target.value)}
                />
              ) : (
                <input
                  className="h-12 rounded-2xl border-2 border-slate-200 bg-white px-3 text-lg font-extrabold text-slate-900 shadow-sm"
                  inputMode="numeric"
                  placeholder="Your number"
                  value={answerA}
                  onChange={(e) => setAnswerA(e.target.value)}
                />
              )}

              <div className="text-sm font-bold text-slate-700">
                1) <span className="font-extrabold">Set it up</span> • 2) <span className="font-extrabold">Check</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
