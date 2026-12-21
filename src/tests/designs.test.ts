import { expect, it } from 'vitest'
import { checkDrawing, designs, dimensions, factors, gridSize, resize, type Point } from '../core/designs'

it('keeps every design on grid intersections at all supported factors', () => {
  for (const design of designs) {
    for (const factor of factors) {
      const scaled = resize(design.vertices, factor)
      for (const distance of scaled.flat()) {
        expect(Number.isInteger(distance)).toBe(true)
        expect(distance).toBeGreaterThanOrEqual(0)
        expect(distance).toBeLessThanOrEqual(gridSize)
      }
      expect(checkDrawing(design, factor, scaled).correct).toBe(true)
      expect(checkDrawing(design, factor, [scaled[0], ...scaled.slice(1).reverse()]).correct).toBe(true)
    }
  }
})

it('scales both axes, including the roof peak and inside corner', () => {
  expect(resize(designs[1].vertices, 1.5)[3]).toEqual([3, 9])
  expect(resize(designs[2].vertices, 0.5)[3]).toEqual([1, 1])
  expect(dimensions(resize(designs[0].vertices, 2))).toEqual({ width: 12, height: 8 })
})

it('distinguishes addition, unchanged sides and incorrect internal corners', () => {
  const added: Point[] = [[0,0], [8,0], [8,6], [0,6]]
  expect(checkDrawing(designs[0], 2, added).text).toContain('added')
  expect(checkDrawing(designs[0], 2, [[0,0], [12,0], [12,4], [0,4]]).text).toContain('height')
  const park = resize(designs[2].vertices, 1.5)
  park[3] = [4, 3]
  expect(checkDrawing(designs[2], 1.5, park).text).toContain('corner 4')
  expect(checkDrawing(designs[2], 1.5, park.slice(1)).correct).toBe(false)
})
