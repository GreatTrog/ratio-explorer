import type { CSSProperties } from 'react'

type PartStyle = { color: string }
export type BarModelRenderMode = 'flat' | 'scaleGroups' | 'chunks'

function blockStyle(color: string, pattern: boolean): CSSProperties {
  if (!pattern) return { backgroundColor: color }
  return {
    backgroundColor: color,
    backgroundImage:
      'repeating-linear-gradient(45deg, rgba(255,255,255,0.45) 0px, rgba(255,255,255,0.45) 6px, rgba(255,255,255,0) 6px, rgba(255,255,255,0) 12px)',
  }
}

export default function BarModel({
  parts,
  labels,
  scaleFactor = 1,
  pattern = false,
  highlightPartIndex,
  renderMode,
  chunkSize,
  partValues,
  showPartValues,
  unitValue,
  showUnitValueOnBlocks,
}: {
  parts: number[]
  labels: string[]
  scaleFactor?: number
  pattern?: boolean
  highlightPartIndex?: number
  renderMode?: BarModelRenderMode
  chunkSize?: number
  partValues?: Array<number | undefined>
  showPartValues?: boolean
  unitValue?: number
  showUnitValueOnBlocks?: boolean
}) {
  const baseStyles: PartStyle[] = [
    { color: '#2563eb' }, // blue
    { color: '#f97316' }, // orange
    { color: '#22c55e' }, // green (v1.1)
  ]

  const mode: BarModelRenderMode =
    renderMode ?? (chunkSize && chunkSize > 1 ? 'chunks' : scaleFactor > 1 ? 'scaleGroups' : 'flat')

  const showUnitText = Boolean(showUnitValueOnBlocks) && unitValue !== undefined && Number.isFinite(unitValue)
  const unitText = showUnitText
    ? Number.isInteger(unitValue)
      ? String(unitValue)
      : String(Math.round(unitValue * 100) / 100)
    : ''

  return (
    <div className="rounded-3xl border-2 border-slate-200 bg-white/80 p-5 shadow-sm backdrop-blur">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-lg font-extrabold text-slate-900">Bar model</div>
          <div className="mt-1 text-sm font-semibold text-slate-700">
            Ratio: {parts.join(':')}
            {scaleFactor !== 1 ? `  |  x${scaleFactor} = ${parts.map((p) => p * scaleFactor).join(':')}` : null}
          </div>
        </div>
        <div className="text-sm font-semibold text-slate-700">{pattern ? 'Patterns: on' : 'Patterns: off'}</div>
      </div>

      <div className="mt-4 space-y-4">
        {parts.map((baseCount, partIndex) => {
          const label = labels[partIndex] ?? `Part ${partIndex + 1}`
          const style = baseStyles[partIndex] ?? { color: '#0f766e' }
          const isHighlight = highlightPartIndex === partIndex
          const value = partValues?.[partIndex]

          const flatCount = baseCount * scaleFactor
          const usedChunk = mode === 'chunks' && chunkSize && chunkSize > 1 ? chunkSize : undefined

          const headerRight =
            mode === 'scaleGroups' && scaleFactor > 1
              ? `${scaleFactor} groups of ${baseCount} = ${flatCount}`
              : mode === 'chunks' && usedChunk
                ? `${flatCount} (grouped in ${usedChunk}s)`
                : `${flatCount}`

          const canShowUnitInsideBlocks = showUnitText && flatCount <= 60

          return (
            <div
              key={`${label}-${partIndex}`}
              className={[
                'rounded-3xl border-2 p-4',
                isHighlight
                  ? 'border-yellow-400 shadow-[0_0_0_4px_rgba(250,204,21,0.35)]'
                  : 'border-slate-200',
              ].join(' ')}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="text-base font-extrabold text-slate-900">{label}</div>
                  {showPartValues && value !== undefined ? (
                    <div className="rounded-2xl bg-gradient-to-br from-emerald-500 to-sky-500 px-3 py-1 text-sm font-black text-white shadow-sm">
                      = {value}
                    </div>
                  ) : null}
                </div>
                <div className="text-sm font-semibold text-slate-700">{headerRight}</div>
              </div>

              <div className="mt-3">
                <div className="flex flex-wrap gap-2">
                  {mode === 'scaleGroups' && scaleFactor > 1 ? (
                    Array.from({ length: scaleFactor }).map((_, g) => (
                      <div
                        key={`sg-${g}`}
                        className="flex flex-wrap gap-1 rounded-2xl border-2 border-slate-200 bg-slate-50 p-2"
                        aria-label={`${label} group ${g + 1}`}
                      >
                        {Array.from({ length: baseCount }).map((__, i) => (
                          <div
                            key={`${g}-${i}`}
                            className="relative grid h-7 w-7 place-items-center rounded-xl shadow-sm sm:h-8 sm:w-8"
                            style={blockStyle(style.color, pattern)}
                          >
                            {canShowUnitInsideBlocks ? (
                              <span className="select-none text-[11px] font-black text-white drop-shadow sm:text-xs">
                                {unitText}
                              </span>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    ))
                  ) : mode === 'chunks' && usedChunk ? (
                    Array.from({ length: flatCount / usedChunk }).map((_, g) => (
                      <div
                        key={`cg-${g}`}
                        className="flex flex-wrap gap-1 rounded-2xl border-2 border-slate-200 bg-slate-50 p-2"
                        aria-label={`${label} chunk ${g + 1}`}
                      >
                        {Array.from({ length: usedChunk }).map((__, i) => (
                          <div
                            key={`${g}-${i}`}
                            className="relative grid h-7 w-7 place-items-center rounded-xl shadow-sm sm:h-8 sm:w-8"
                            style={blockStyle(style.color, pattern)}
                          >
                            {canShowUnitInsideBlocks ? (
                              <span className="select-none text-[11px] font-black text-white drop-shadow sm:text-xs">
                                {unitText}
                              </span>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    ))
                  ) : (
                    Array.from({ length: flatCount }).map((_, i) => (
                      <div
                        key={i}
                        className="relative grid h-7 w-7 place-items-center rounded-xl shadow-sm sm:h-8 sm:w-8"
                        style={blockStyle(style.color, pattern)}
                        aria-label={`${label} unit ${i + 1}`}
                      >
                        {canShowUnitInsideBlocks ? (
                          <span className="select-none text-[11px] font-black text-white drop-shadow sm:text-xs">
                            {unitText}
                          </span>
                        ) : null}
                      </div>
                    ))
                  )}
                </div>
                {showUnitText && !canShowUnitInsideBlocks ? (
                  <div className="mt-3 text-sm font-bold text-slate-700">
                    Each block is worth {unitText}.
                  </div>
                ) : null}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
