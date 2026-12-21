import { useId } from 'react'
import { gridSize, samePoint, type Point } from '../core/designs'

const spacing = 24
const side = gridSize * spacing
const margin = spacing / 2
const extent = side + 2 * margin
const coordinates = Array.from({ length: gridSize + 1 }, (_, i) => i)

export default function DrawingGrid({ points, factor = 1, closed, plot, original = false }: {
  points: Point[]
  factor?: number
  closed: boolean
  plot?: (point: Point) => void
  original?: boolean
}) {
  const pattern = useId()
  const colour = original ? '#0f766e' : '#4338ca'
  const path = points.map(([x, y]) => [x * spacing, y * spacing].join(',')).join(' ')
  return (
    <div className="relative mx-auto w-full max-w-[390px]">
      <svg className="block w-full rounded-xl bg-slate-50" viewBox={`0 0 ${extent} ${extent}`}
        role="img" aria-label={`12 by 12 grid. Corners from the bottom left: ${points.map(([x,y]) => `(${x * factor}, ${y * factor})`).join(', ')}`}>
        <defs>
          <pattern id={pattern} width={spacing} height={spacing} patternUnits="userSpaceOnUse">
            <path d={`M0 ${spacing}V0H${spacing}`} stroke="#cbd5e1" strokeWidth="1.5" fill="none" />
          </pattern>
        </defs>
        <g transform={`translate(${margin} ${side + margin}) scale(1 -1)`}>
          <rect width={side} height={side} fill={`url(#${pattern})`} stroke="#94a3b8" />
          <g className="motion-safe:transition-transform motion-safe:duration-500"
            style={{ transform: `scale(${factor})`, transformOrigin: '0 0' }}>
            {points.length > 1 && (closed
              ? <polygon points={path} fill={colour} fillOpacity=".16" stroke={colour}
                  strokeWidth="3" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              : <polyline points={path} fill="none" stroke={colour} strokeWidth="3" />)}
          </g>
          {points.map(([x, y], i) => (
            <g key={i} className="motion-safe:transition-transform motion-safe:duration-500"
              style={{ transform: `translate(${x * spacing * factor}px, ${y * spacing * factor}px) scaleY(-1)` }}>
              <circle r="8" fill={i === 0 ? '#0f172a' : colour} stroke="white" />
              <text y="3.5" textAnchor="middle" fill="white" fontWeight="bold" fontSize="10">{i + 1}</text>
            </g>
          ))}
        </g>
      </svg>
      {plot && (
        <div className="absolute inset-0 grid" role="group" aria-label="Plot corners using arrow keys and Enter, or tap an intersection"
          style={{ gridTemplateColumns: `repeat(${gridSize + 1}, 1fr)` }}>
          {coordinates.map(row => coordinates.map(x => {
            const y = gridSize - row
            const point: Point = [x, y]
            return (
              <button key={x + '-' + y} type="button" aria-label={`Across ${x}, up ${y}`}
                aria-pressed={points.some(p => samePoint(p, point))}
                tabIndex={x === 0 && y === 0 ? 0 : -1}
                className="group grid place-items-center rounded-full focus-visible:z-10"
                onClick={() => plot(point)}
                onKeyDown={event => {
                  const moves: Record<string, Point> = {
                    ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1],
                  }
                  const move = moves[event.key]
                  if (!move) return
                  event.preventDefault()
                  const col = x + move[0]
                  const nextRow = row - move[1]
                  if (col < 0 || col > gridSize || nextRow < 0 || nextRow > gridSize) return
                  const next = event.currentTarget.parentElement?.children[nextRow * (gridSize + 1) + col]
                  if (next instanceof HTMLElement) next.focus({ preventScroll: true })
                }}>
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-400/40 group-hover:bg-indigo-600 group-focus-visible:bg-indigo-600" />
              </button>
            )
          }))}
        </div>
      )}
    </div>
  )
}
