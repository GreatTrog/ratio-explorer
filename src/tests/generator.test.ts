import { describe, expect, it } from 'vitest'
import { createMulberry32, genPartPartGivenOne, genPartWholeTotal, genSimplify } from '../core/generator'
import { solveFromKnown, simplify } from '../core/ratioMath'

describe('generator', () => {
  const rng = createMulberry32(12345)
  const options = { difficultyScale: 12, wholeNumberAnswersOnly: true, maxPart: 12, maxTotal: 240 }

  it('genPartPartGivenOne produces whole-number answers when toggle on', () => {
    for (let i = 0; i < 50; i++) {
      const q = genPartPartGivenOne(options, rng)
      expect(q.known?.partIndex).toBeTypeOf('number')
      expect(q.known?.partValue).toBeTypeOf('number')
      const solved = solveFromKnown(q.ratio, q.known!)
      expect(Number.isInteger(solved.unitValue)).toBe(true)
      expect(solved.partValues?.every((v) => Number.isInteger(v))).toBe(true)
    }
  })

  it('genPartWholeTotal produces whole-number answers when toggle on', () => {
    for (let i = 0; i < 50; i++) {
      const q = genPartWholeTotal(options, rng)
      expect(q.known?.totalValue).toBeTypeOf('number')
      const solved = solveFromKnown(q.ratio, q.known!)
      expect(Number.isInteger(solved.unitValue)).toBe(true)
      expect(solved.partValues?.every((v) => Number.isInteger(v))).toBe(true)
    }
  })

  it('genSimplify produces ratios that simplify', () => {
    for (let i = 0; i < 50; i++) {
      const q = genSimplify(options, rng)
      const s = simplify(q.ratio.parts)
      expect(s.factor).toBeGreaterThan(1)
      expect(s.simplifiedParts.length).toBe(2)
    }
  })
})

