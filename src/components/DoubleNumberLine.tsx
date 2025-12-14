export default function DoubleNumberLine({
  parts,
  labels,
  scaleFactor,
}: {
  parts: number[]
  labels: string[]
  scaleFactor: number
}) {
  const vbW = 1000
  const vbH = 180
  const padX = 140
  const lineW = vbW - padX * 2

  const topY = 60
  const bottomY = 140
  const lineColor = '#312e81' // indigo-900-ish
  const labelColor = '#0f172a'
  const numberColor = '#d946ef' // fuchsia-500
  const topColor = '#2563eb' // blue-600
  const bottomColor = '#f97316' // orange-500

  const steps = Math.max(1, Math.floor(scaleFactor))
  const topPart = Math.max(1, Math.floor(parts[0] ?? 1))
  const bottomPart = Math.max(1, Math.floor(parts[1] ?? 1))

  function xForStep(stepIndex: number) {
    return padX + (stepIndex / steps) * lineW
  }

  return (
    <div className="rounded-3xl border-2 border-slate-200 bg-white/80 p-5 shadow-sm backdrop-blur">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-lg font-extrabold text-slate-900">Double number line</div>
          <div className="mt-1 text-sm font-semibold text-slate-700">
            Same number of jumps on both lines.
          </div>
        </div>
        <div className="rounded-2xl bg-slate-900 px-3 py-2 text-sm font-extrabold text-white shadow-sm">
          x{scaleFactor}
        </div>
      </div>

      <div className="mt-4">
        <svg
          viewBox={`0 0 ${vbW} ${vbH}`}
          width="100%"
          height="180"
          role="img"
          aria-label="Double number line for the ratio"
        >
          <defs>
            <marker id="arrow" markerWidth="4" markerHeight="4" refX="3.5" refY="2" orient="auto">
              <path d="M0,0 L4,2 L0,4 z" fill={lineColor} />
            </marker>
          </defs>

          <text x={padX - 18} y={topY - 22} fontSize="26" fontWeight="900" fill={labelColor} textAnchor="end">
            {labels[0]}
          </text>
          <text x={padX - 18} y={bottomY - 22} fontSize="26" fontWeight="900" fill={labelColor} textAnchor="end">
            {labels[1]}
          </text>

          <line x1={padX} x2={padX} y1={topY} y2={bottomY} stroke={lineColor} strokeWidth="10" strokeLinecap="round" />

          <line
            x1={padX}
            x2={vbW - padX}
            y1={topY}
            y2={topY}
            stroke={lineColor}
            strokeWidth="10"
            strokeLinecap="round"
            markerEnd="url(#arrow)"
          />
          <line
            x1={padX}
            x2={vbW - padX}
            y1={bottomY}
            y2={bottomY}
            stroke={lineColor}
            strokeWidth="10"
            strokeLinecap="round"
            markerEnd="url(#arrow)"
          />

          {Array.from({ length: steps + 1 }).map((_, stepIndex) => {
            const x = xForStep(stepIndex)
            const topValue = stepIndex * topPart
            const bottomValue = stepIndex * bottomPart

            return (
              <g key={stepIndex}>
                <line x1={x} x2={x} y1={topY - 18} y2={topY + 18} stroke={lineColor} strokeWidth="4" />
                <line x1={x} x2={x} y1={bottomY - 18} y2={bottomY + 18} stroke={lineColor} strokeWidth="4" />

                <text x={x} y={topY - 28} fontSize="26" fontWeight="900" fill={numberColor} textAnchor="middle">
                  {topValue}
                </text>
                <text x={x} y={bottomY + 46} fontSize="26" fontWeight="900" fill={numberColor} textAnchor="middle">
                  {bottomValue}
                </text>

                {stepIndex === steps ? (
                  <>
                    <circle cx={x} cy={topY} r="11" fill={topColor} stroke="white" strokeWidth="4" />
                    <circle cx={x} cy={bottomY} r="11" fill={bottomColor} stroke="white" strokeWidth="4" />
                  </>
                ) : null}
              </g>
            )
          })}
        </svg>
      </div>
    </div>
  )
}
