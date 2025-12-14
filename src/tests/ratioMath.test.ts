import { describe, expect, it } from 'vitest'
import { gcd, gcdAll, simplify, solveFromKnown, totalUnits } from '../core/ratioMath'
import type { Ratio } from '../core/types'

describe('ratioMath', () => {
  it('gcd works', () => {
    expect(gcd(12, 18)).toBe(6)
    expect(gcd(18, 12)).toBe(6)
    expect(gcd(0, 12)).toBe(12)
  })

  it('gcdAll works', () => {
    expect(gcdAll([12, 18])).toBe(6)
    expect(gcdAll([8, 12, 20])).toBe(4)
  })

  it('simplify returns factor', () => {
    expect(simplify([12, 18])).toEqual({ simplifiedParts: [2, 3], factor: 6 })
    expect(simplify([2, 3])).toEqual({ simplifiedParts: [2, 3], factor: 1 })
  })

  it('totalUnits sums parts', () => {
    expect(totalUnits([2, 3])).toBe(5)
  })

  it('solveFromKnown (part known) unitises', () => {
    const ratio: Ratio = { parts: [2, 3], labels: ['Red', 'Blue'] }
    const res = solveFromKnown(ratio, { partIndex: 0, partValue: 8 })
    expect(res.unitValue).toBe(4)
    expect(res.partValues).toEqual([8, 12])
    expect(res.totalValue).toBe(20)
    expect(res.steps.length).toBeGreaterThanOrEqual(4)
  })

  it('solveFromKnown (total known) unitises', () => {
    const ratio: Ratio = { parts: [2, 5], labels: ['Cats', 'Dogs'] }
    const res = solveFromKnown(ratio, { totalValue: 21 })
    expect(res.unitValue).toBe(3)
    expect(res.partValues).toEqual([6, 15])
    expect(res.totalValue).toBe(21)
    expect(res.steps.length).toBeGreaterThanOrEqual(4)
  })
})

