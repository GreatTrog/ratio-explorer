export type Point = readonly [number, number]
export type Design = {
  name: string
  context: string
  vertices: Point[]
}

export const gridSize = 12
export const factors = [0.5, 1, 1.5, 2]
export const designs: Design[] = [
  {
    name: 'Classroom plan',
    context: 'Redraw a rectangular classroom for a floor plan.',
    vertices: [[0, 0], [6, 0], [6, 4], [0, 4]],
  },
  {
    name: 'Model house',
    context: 'Resize the front of a model house. Keep the roof peak centred.',
    vertices: [[0, 0], [4, 0], [4, 4], [2, 6], [0, 4]],
  },
  {
    name: 'Park map',
    context: 'Copy an L-shaped park onto a new map. Remember the inside corner.',
    vertices: [[0, 0], [6, 0], [6, 2], [2, 2], [2, 6], [0, 6]],
  },
  {
    name: 'Boat sail',
    context: 'Resize a triangular sail for a model boat.',
    vertices: [[0, 0], [4, 0], [0, 6]],
  },
]

export function resize(vertices: Point[], factor: number): Point[] {
  return vertices.map(([x, y]) => [x * factor, y * factor])
}

export function dimensions(points: Point[]) {
  return {
    width: Math.max(...points.map(([x]) => x)),
    height: Math.max(...points.map(([, y]) => y)),
  }
}

export function samePoint(a: Point, b: Point) {
  return a[0] === b[0] && a[1] === b[1]
}

// All designs start at the marked origin. Either direction around the outline is valid.
export function checkDrawing(design: Design, factor: number, points: Point[]) {
  const target = resize(design.vertices, factor)
  if (points.length !== target.length) {
    return { correct: false, text: 'Plot all the corners before checking.' }
  }
  const reversed = [target[0], ...target.slice(1).reverse()]
  const mismatch = (path: Point[]) => path.findIndex((p, i) => !samePoint(p, points[i]))
  const forward = mismatch(target)
  const backward = mismatch(reversed)
  if (forward === -1 || backward === -1) {
    return { correct: true, text: 'Correct! Every corner is in the right place and the shape has kept its proportions.' }
  }
  const original = dimensions(design.vertices)
  const actual = dimensions(points)
  const goal = dimensions(target)
  if (actual.width === original.width + factor || actual.height === original.height + factor) {
    return { correct: false, text: `It looks like you added ${factor}. Multiply each original length by ${factor} instead.` }
  }
  for (const axis of ['width', 'height'] as const) {
    if (actual[axis] !== goal[axis]) {
      return { correct: false, text: `Check the ${axis}. You drew ${actual[axis]} squares. Work out ${original[axis]} × ${factor}.` }
    }
  }
  const corner = Math.max(forward, backward)
  return { correct: false, text: `The width and height match. Check corner ${corner + 1} and the order you joined the corners.` }
}
