import type { GeneratedQuestion } from './generator'
import { simplify, solveFromKnown } from './ratioMath'
import type { Ratio } from './types'

export function modelHint({ parts, labels }: Ratio, model: number[], hints: number) {
  const i = parts.findIndex((p, index) => p !== model[index])
  if (i < 0) return ''
  if (parts[0] === model[1] && parts[1] === model[0]) {
    return `Your bars are reversed. Put ${labels[0]} first.`
  }
  if (hints === 0) return `Check ${labels[i]}. Does the bar need more or fewer blocks to match the ${i ? 'second' : 'first'} number?`
  const action = parts[i] > model[i] ? 'Add' : 'Remove'
  const count = Math.abs(parts[i] - model[i])
  return `${labels[i]} needs ${parts[i]} ${parts[i] === 1 ? 'block' : 'blocks'}. ${action} ${count} ${count === 1 ? 'block' : 'blocks'}.`
}

type Assessment = { kind: 'correct' | 'invalid' | 'retry', text: string }

export function assess(q: GeneratedQuestion, entries: string[], attempts: number): Assessment {
  const { parts, labels } = q.ratio
  const correct: Assessment = { kind: 'correct', text: 'Correct! Your model and answer match.' }
  const retry = (text: string): Assessment => ({ kind: 'retry', text })
  const values = q.template === 'simplify' ? entries[0].split(':') : entries
  const numbers = values.map(Number)
  if (values.length !== (q.template === 'partPart' ? 1 : 2) ||
      values.some((v, i) => !/^\d+$/.test(v.trim()) || !Number.isSafeInteger(numbers[i]) || numbers[i] < 1)) {
    return { kind: 'invalid', text: q.template === 'simplify'
      ? 'Enter two positive whole numbers separated by a colon, like 2:3.'
      : 'Fill in each answer with a positive whole number.' }
  }
  const [a, b] = numbers
  if (q.template === 'simplify') {
    const { factor, simplifiedParts } = simplify(parts)
    if (a === simplifiedParts[0] && b === simplifiedParts[1]) return correct
    if (attempts >= 2) return retry(`Divide both numbers in ${parts.join(':')} by ${factor}, their highest common factor.`)
    if (a * parts[1] === b * parts[0]) return retry('That ratio is equivalent. Which number still divides both parts?')
    if (a * parts[0] === b * parts[1]) return retry('The parts are reversed. Keep them in the original order.')
    return retry('Divide both parts by the same number. Check that neither leaves a remainder.')
  }
  const known = q.known!
  const { partValues, unitValue } = solveFromKnown(q.ratio, known)
  const i = known.partIndex ?? 0
  const whole = q.template === 'partWhole'
  const targets = whole ? [0, 1] : [1 - i]
  const wrong = targets.find((index, j) => numbers[j] !== partValues![index])
  if (wrong === undefined) return correct
  if (attempts >= 2) return retry(`One block is worth ${unitValue}. For ${labels[wrong]}, multiply ${parts[wrong]} by ${unitValue}.`)
  if (attempts === 0) {
    if (whole && a + b !== known.totalValue) return retry(`Your two amounts add to ${a + b}. They need to total ${known.totalValue}.`)
    if (whole && a === partValues![1]) return retry(`Check the order. Enter ${labels[0]} first.`)
    if (!whole && a === unitValue) return retry(`You found one block. How much are all ${parts[wrong]} blocks worth?`)
    return retry(`Find the value of one block before working out ${labels[wrong]}.`)
  }
  return retry(`One block is worth ${whole ? known.totalValue : known.partValue} ÷ ${whole ? parts[0] + parts[1] : parts[i]}. Then multiply by ${parts[wrong]} for ${labels[wrong]}.`)
}
