import type { Known, Ratio, SolveResult } from './types'

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a))
  let y = Math.abs(Math.trunc(b))
  while (y !== 0) {
    const t = y
    y = x % y
    x = t
  }
  return x
}

export function gcdAll(numbers: number[]): number {
  if (numbers.length === 0) return 0
  return numbers.reduce((acc, n) => gcd(acc, n), 0)
}

export function simplify(parts: number[]): { simplifiedParts: number[]; factor: number } {
  const g = gcdAll(parts)
  const factor = g === 0 ? 1 : g
  if (factor === 1) return { simplifiedParts: [...parts], factor: 1 }
  return { simplifiedParts: parts.map((p) => p / factor), factor }
}

export function scale(parts: number[], k: number): number[] {
  return parts.map((p) => p * k)
}

export function equivalentRatios(parts: number[], maxK = 12): number[][] {
  const out: number[][] = []
  for (let k = 2; k <= maxK; k++) out.push(scale(parts, k))
  return out
}

export function totalUnits(parts: number[]): number {
  return parts.reduce((sum, p) => sum + p, 0)
}

function ratioText(parts: number[], labels: string[]): string {
  if (parts.length !== labels.length) return parts.join(':')
  return `${labels[0]} to ${labels[1]} is ${parts[0]}:${parts[1]}`
}

function isWholeNumber(n: number): boolean {
  return Number.isFinite(n) && Math.abs(n - Math.round(n)) < 1e-9
}

function checkMatchesBaseRatio(parts: number[], values: number[]): boolean {
  if (!values.every(isWholeNumber)) return false
  const { simplifiedParts: got } = simplify(values.map((v) => Math.round(v)))
  const { simplifiedParts: want } = simplify(parts)
  return got.length === want.length && got.every((p, i) => p === want[i])
}

export function solveFromKnown(ratio: Ratio, known: Known): SolveResult {
  const parts = ratio.parts
  const labels = ratio.labels
  if (parts.length < 2) throw new Error('Ratio must have at least 2 parts')
  if (labels.length !== parts.length) throw new Error('labels must match parts length')

  if (known.partIndex !== undefined && known.partValue !== undefined) {
    const idx = known.partIndex
    if (idx < 0 || idx >= parts.length) throw new Error('Invalid partIndex')

    const unitValue = known.partValue / parts[idx]
    const partValues = parts.map((p) => p * unitValue)
    const totalValue = partValues.reduce((s, v) => s + v, 0)
    const checkOk = checkMatchesBaseRatio(parts, partValues)

    return {
      unitValue,
      partValues,
      totalValue,
      steps: [
        {
          title: 'Identify ratio units',
          text: `The ratio ${ratioText(parts, labels)}. That means ${parts
            .map((p, i) => `${labels[i]} has ${p} units`)
            .join(' and ')}.`,
        },
        {
          title: 'Find 1 unit',
          text: `${labels[idx]} has value ${known.partValue} and has ${parts[idx]} units, so 1 unit = ${known.partValue} divided by ${parts[idx]} = ${unitValue}.`,
        },
        {
          title: 'Find each part',
          text: parts.map((p, i) => `${labels[i]} = ${p} x ${unitValue} = ${partValues[i]}`).join('. '),
        },
        {
          title: 'Check',
          text: checkOk
            ? `Check: ${partValues.map((v) => v.toString()).join(':')} simplifies to ${simplify(parts).simplifiedParts.join(':')}, so it matches the original ratio.`
            : `Check: the values give ${partValues.map((v) => v.toString()).join(':')}.`,
        },
      ],
    }
  }

  if (known.totalValue !== undefined) {
    const units = totalUnits(parts)
    const unitValue = known.totalValue / units
    const partValues = parts.map((p) => p * unitValue)
    const checkOk = checkMatchesBaseRatio(parts, partValues)

    return {
      unitValue,
      partValues,
      totalValue: known.totalValue,
      steps: [
        {
          title: 'Total units',
          text: `The ratio ${ratioText(parts, labels)} so there are ${units} total units (${parts.join(' + ')}).`,
        },
        {
          title: 'Find 1 unit',
          text: `Total value is ${known.totalValue}, so 1 unit = ${known.totalValue} divided by ${units} = ${unitValue}.`,
        },
        {
          title: 'Find each part',
          text: parts.map((p, i) => `${labels[i]} = ${p} x ${unitValue} = ${partValues[i]}`).join('. '),
        },
        {
          title: 'Check',
          text: checkOk
            ? `Check: ${partValues.map((v) => v.toString()).join(':')} simplifies to ${simplify(parts).simplifiedParts.join(':')}, so it matches the original ratio.`
            : `Check: the values give ${partValues.map((v) => v.toString()).join(':')}.`,
        },
      ],
    }
  }

  throw new Error('Known must include partIndex+partValue or totalValue for MVP')
}

