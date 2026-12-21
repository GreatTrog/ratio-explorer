import { expect, it } from 'vitest'
import { assess, modelHint } from '../core/feedback'
import type { GeneratedQuestion } from '../core/generator'

const ratio = { parts: [4, 6], labels: ['Cats', 'Dogs'] }
const q: GeneratedQuestion = { template: 'simplify', ratio, prompt: '', answerText: '2:3' }

it('distinguishes reversed bars from a missing block and escalates hints', () => {
  expect(modelHint(ratio, [6, 4], 0)).toContain('reversed')
  expect(modelHint(ratio, [4, 5], 0)).toContain('Dogs')
  expect(modelHint(ratio, [4, 5], 1)).toContain('Add 1 block')
  expect(modelHint(ratio, [4, 6], 2)).toBe('')
})

it('recognises equivalent, reversed, incomplete and simplified ratios', () => {
  expect(assess(q, ['4:6'], 0).text).toContain('equivalent')
  expect(assess(q, ['3:2'], 0).text).toContain('reversed')
  expect(assess(q, ['4:6'], 2).text).toContain('by 2')
  expect(assess(q, ['2:'], 0).kind).toBe('invalid')
  expect(assess(q, ['2 : 3'], 0).kind).toBe('correct')
})

it('checks totals and order before scaffolding the division', () => {
  const whole: GeneratedQuestion = { ...q, template: 'partWhole', known: { totalValue: 30 } }
  expect(assess(whole, ['10', '10'], 0).text).toContain('total 30')
  expect(assess(whole, ['18', '12'], 0).text).toContain('order')
  expect(assess(whole, ['10', '10'], 1).text).toContain('30 ÷ 10')
  expect(assess(whole, ['12', '18'], 2).kind).toBe('correct')
})

it('uses the given part even when it is second', () => {
  const one: GeneratedQuestion = { ...q, template: 'partPart', known: { partIndex: 1, partValue: 18 } }
  expect(assess(one, ['3'], 0).text).toContain('one block')
  expect(assess(one, ['5'], 1).text).toContain('18 ÷ 6')
  expect(assess(one, ['5'], 2).text).toContain('4 by 3')
  expect(assess(one, ['12'], 0).kind).toBe('correct')
})
