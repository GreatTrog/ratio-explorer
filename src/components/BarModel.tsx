import type { CSSProperties } from 'react'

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

  const grouped = renderMode !== 'flat' && scaleFactor > 1
  const totals = parts.map(p => p * scaleFactor)
  const chunk = chunkSize && chunkSize > 1 ? chunkSize : undefined
  const longest = Math.max(...parts, chunk ?? 1)
  return (
    <section className="panel">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Bar model</h2>
        <strong className="text-xl tracking-wide" aria-live="polite">
          {parts.join(' : ')}{grouped && ` × ${scaleFactor} = ${totals.join(' : ')}`}
        </strong>
      </div>
      <div className="graph mt-5 grid gap-6" style={{ '--longest': longest } as CSSProperties}>
        {totals.map((total, i) => {
          const size = chunk ?? (grouped ? parts[i] : total)
          const groups = total / size
          const label = labels[i]
          return (
            <div key={i} className={highlightPartIndex === i ? 'rounded-lg ring-4 ring-amber-300 ring-offset-4' : ''}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-bold">
                <span>{label}{showPartValues && partValues?.[i] !== undefined && ` = ${partValues[i]}`}</span>
                <span>{chunk ? `${total} ÷ ${size} = ${groups} ${groups === 1 ? 'group' : 'groups'}` :
                  grouped ? `${groups} × ${size} = ${total}` : total}</span>
              </div>
              <div className="flex flex-wrap gap-3" key={chunk ? 'divide' : 'scale'}>
                {Array.from({ length: groups }, (_, g) => (
                  <div key={g} className={chunk || grouped ? 'blocks grouped' : 'blocks'}
                    style={{ animationDelay: `${g * 45}ms` }}>
                    {Array.from({ length: size }, (_, j) => (
                      <div key={j} className="unit" style={{
                        ...blockStyle(i ? 'var(--bar-b)' : 'var(--bar-a)', pattern),
                        animationDelay: `${Math.min(g + j, 15) * 30}ms`,
                      }}>
                        {showUnitValueOnBlocks && unitValue !== undefined && <span className="reveal">{unitValue}</span>}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
      <p className="mt-4 text-sm font-medium text-slate-600">
        {chunk ? `Each group contains ${chunk} blocks. Count the groups in each bar.` :
          grouped ? `Both bars have ${scaleFactor} copies of their original group.` :
          `Each block represents ${showUnitValueOnBlocks ? unitValue : 'one ratio part'}.`}
      </p>
    </section>
  )
}
