import type { Known, Ratio } from './types'
import { solveFromKnown, simplify, totalUnits } from './ratioMath'
import type { TemplateKey } from './templates'

export type GeneratorOptions = {
  difficultyScale: number
  wholeNumberAnswersOnly: boolean
  maxPart: number
  maxTotal: number
}

export type GeneratedQuestion = {
  template: TemplateKey
  ratio: Ratio
  known?: Known
  prompt: string
  answerText: string
}

export type Rng = () => number

const DEFAULT_LABEL_PAIRS: [string, string][] = [
  ['Red', 'Blue'],
  ['Cats', 'Dogs'],
  ['Girls', 'Boys'],
  ['Apples', 'Oranges'],
  ['Water', 'Juice'],
]

function randInt(rng: Rng, min: number, max: number): number {
  const n = Math.floor(rng() * (max - min + 1)) + min
  return Math.min(max, Math.max(min, n))
}

function pickOne<T>(rng: Rng, items: T[]): T {
  return items[randInt(rng, 0, items.length - 1)]
}

function signature(q: GeneratedQuestion): string {
  const p = q.ratio.parts.join(':')
  const k = q.known
  if (!k) return `${q.template}:${p}`
  if (k.totalValue !== undefined) return `${q.template}:${p}:T${k.totalValue}`
  if (k.partIndex !== undefined && k.partValue !== undefined) return `${q.template}:${p}:P${k.partIndex}=${k.partValue}`
  return `${q.template}:${p}`
}

export function createMulberry32(seed: number): Rng {
  let t = seed >>> 0
  return () => {
    t += 0x6d2b79f5
    let x = t
    x = Math.imul(x ^ (x >>> 15), x | 1)
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61)
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296
  }
}

export function genPartPartGivenOne(
  options: GeneratorOptions,
  rng: Rng = Math.random,
): GeneratedQuestion {
  const labels = pickOne(rng, DEFAULT_LABEL_PAIRS)

  for (let attempts = 0; attempts < 2000; attempts++) {
    const a = randInt(rng, 1, options.maxPart)
    const b = randInt(rng, 1, options.maxPart)
    const parts = [a, b]
    const unitValue = randInt(rng, 1, Math.max(1, options.difficultyScale))
    const partIndex = randInt(rng, 0, 1)
    const partValue = parts[partIndex] * unitValue
    const total = (a + b) * unitValue
    if (total > options.maxTotal) continue

    const ratio: Ratio = { parts, labels: [...labels] }
    const known: Known = { partIndex, partValue }
    const solved = solveFromKnown(ratio, known)

    if (options.wholeNumberAnswersOnly) {
      if (!Number.isInteger(solved.unitValue)) continue
      if (!solved.partValues?.every((v) => Number.isInteger(v))) continue
    }

    const knownLabel = ratio.labels[partIndex]
    const otherLabel = ratio.labels[partIndex === 0 ? 1 : 0]
    const prompt = `The ratio of ${ratio.labels[0]} to ${ratio.labels[1]} is ${a}:${b}. If ${knownLabel} is ${partValue}, how many are ${otherLabel}?`
    const answerText = `${otherLabel} = ${solved.partValues?.[partIndex === 0 ? 1 : 0]}`

    return { template: 'partPart', ratio, known, prompt, answerText }
  }

  throw new Error('Could not generate a valid Part:Part question within limits.')
}

export function genPartWholeTotal(
  options: GeneratorOptions,
  rng: Rng = Math.random,
): GeneratedQuestion {
  const labels = pickOne(rng, DEFAULT_LABEL_PAIRS)

  for (let attempts = 0; attempts < 2000; attempts++) {
    const a = randInt(rng, 1, options.maxPart)
    const b = randInt(rng, 1, options.maxPart)
    const parts = [a, b]
    const units = totalUnits(parts)
    const maxUnit = Math.floor(options.maxTotal / units)
    if (maxUnit < 1) continue
    const unitValue = randInt(rng, 1, Math.min(Math.max(1, options.difficultyScale), maxUnit))
    const totalValue = units * unitValue
    if (totalValue > options.maxTotal) continue

    const ratio: Ratio = { parts, labels: [...labels] }
    const known: Known = { totalValue }
    const solved = solveFromKnown(ratio, known)

    if (options.wholeNumberAnswersOnly) {
      if (!Number.isInteger(solved.unitValue)) continue
      if (!solved.partValues?.every((v) => Number.isInteger(v))) continue
    }

    const prompt = `The ratio of ${ratio.labels[0]} to ${ratio.labels[1]} is ${a}:${b}. There are ${totalValue} altogether. How many ${ratio.labels[0]} and how many ${ratio.labels[1]}?`
    const answerText = `${ratio.labels[0]} = ${solved.partValues?.[0]}, ${ratio.labels[1]} = ${solved.partValues?.[1]}`
    return { template: 'partWhole', ratio, known, prompt, answerText }
  }

  throw new Error('Could not generate a valid Part:Whole question within limits.')
}

export function genSimplify(options: GeneratorOptions, rng: Rng = Math.random): GeneratedQuestion {
  const labels = pickOne(rng, DEFAULT_LABEL_PAIRS)

  for (let attempts = 0; attempts < 2000; attempts++) {
    const f = randInt(rng, 2, 12)
    const pMax = Math.floor(options.maxPart / f)
    if (pMax < 1) continue
    const p = randInt(rng, 1, pMax)
    const q = randInt(rng, 1, pMax)
    if (p === q) continue // avoid trivial 1:1 simplified ratio
    if (simplify([p, q]).factor !== 1) continue // ensure base is already simplified
    const parts = [p * f, q * f]

    const ratio: Ratio = { parts, labels: [...labels] }
    const simplified = simplify(parts)
    const prompt = `Simplify ${parts[0]}:${parts[1]}.`
    const answerText = simplified.simplifiedParts.join(':')
    return { template: 'simplify', ratio, prompt, answerText }
  }

  throw new Error('Could not generate a valid Simplify question within limits.')
}

export function generateSet({
  templates,
  count,
  options,
  rng = Math.random,
}: {
  templates: TemplateKey[]
  count: number
  options: GeneratorOptions
  rng?: Rng
}): GeneratedQuestion[] {
  const out: GeneratedQuestion[] = []
  const seen = new Set<string>()

  for (let attempts = 0; out.length < count && attempts < count * 500; attempts++) {
    const t = pickOne(rng, templates)
    const q =
      t === 'partPart'
        ? genPartPartGivenOne(options, rng)
        : t === 'partWhole'
          ? genPartWholeTotal(options, rng)
          : genSimplify(options, rng)
    const sig = signature(q)
    if (seen.has(sig)) continue
    seen.add(sig)
    out.push(q)
  }

  return out
}
