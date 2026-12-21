import { expect, it } from 'vitest'
import { challenge, unitLabel, recipes, scaleRecipe } from '../core/recipes'

it.each([
  [1, 0.25, [50, 75, 1, 1]],
  [2, 0.5, [100, 150, 2, 2]],
  [4, 1, [200, 300, 4, 4]],
  [6, 1.5, [300, 450, 6, 6]],
  [12, 3, [600, 900, 12, 12]],
] as const)('scales pancakes to %i servings', (servings, factor, amounts) => {
  expect(scaleRecipe(recipes[0], servings)).toEqual({ factor, amounts })
})

it('keeps quantities proportional, countable and within the measuring range', () => {
  for (const recipe of recipes) {
    for (let n = 1; n <= 12; n++) {
      const { amounts } = scaleRecipe(recipe, n)
      recipe.ingredients.forEach((item, i) => {
        expect(amounts[i] * recipe.serves).toBe(item.amount * n)
        expect(Number.isInteger(amounts[i])).toBe(true)
        expect(amounts[i]).toBeGreaterThan(0)
        expect(amounts[i]).toBeLessThanOrEqual(2000)
      })
    }
  }
})

it('keeps the original units even above 1000 and leaves counts unlabelled', () => {
  const [berries, milk, , ice] = recipes[1].ingredients
  expect([berries, milk, ice].map(unitLabel)).toEqual(['g', 'ml', ''])
  expect(challenge(recipes[1], 12, 0).check('1440').text).toContain('1440 g')
  expect(challenge(recipes[1], 12, 1).check('1500').text).toContain('1500 ml')
  expect(challenge(recipes[1], 12, 3).check('24').correct).toBe(true)
})

it('distinguishes per-serving and original quantity mistakes', () => {
  const { check } = challenge(recipes[0], 6, 0)
  expect(check('50').text).toContain('one serving')
  expect(check('200').text).toContain('original')
  expect(check('300').correct).toBe(true)
  for (const input of ['', '0', '-1', '300g', '3e-1', '1/2', '0.3']) {
    expect(check(input).correct).toBe(false)
  }
})
