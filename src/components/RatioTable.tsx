import { scale, simplify, totalUnits } from '../core/ratioMath'

export default function RatioTable({
  parts,
  labels,
  scaleFactor,
}: {
  parts: number[]
  labels: string[]
  scaleFactor: number
}) {
  const scaled = scale(parts, scaleFactor)
  const { simplifiedParts, factor } = simplify(scaled)

  return (
    <div className="rounded-3xl border-2 border-slate-200 bg-white/80 p-5 shadow-sm backdrop-blur">
      <div className="text-lg font-extrabold text-slate-900">Table</div>
      <div className="mt-4 overflow-x-auto">
        <table className="min-w-full border-separate border-spacing-0">
          <thead>
            <tr className="text-left text-sm font-bold text-slate-700">
              <th className="border-b-2 border-slate-200 py-2 pr-4">Part</th>
              <th className="border-b-2 border-slate-200 py-2 pr-4">Units</th>
              <th className="border-b-2 border-slate-200 py-2 pr-4">Scaled (x{scaleFactor})</th>
            </tr>
          </thead>
          <tbody>
            {parts.map((p, i) => (
              <tr key={i} className="text-slate-900">
                <td className="border-b border-slate-100 py-2 pr-4 font-extrabold">{labels[i] ?? `Part ${i + 1}`}</td>
                <td className="border-b border-slate-100 py-2 pr-4 font-semibold">{p}</td>
                <td className="border-b border-slate-100 py-2 pr-4 font-semibold">{scaled[i]}</td>
              </tr>
            ))}
            <tr className="text-slate-900">
              <td className="pt-3 pr-4 font-extrabold">Total units</td>
              <td className="pt-3 pr-4 font-extrabold">{totalUnits(parts)}</td>
              <td className="pt-3 pr-4 font-extrabold">{totalUnits(scaled)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="mt-4 rounded-2xl bg-slate-900 p-4 text-sm font-bold text-white">
        {factor !== 1
          ? `Simplified scaled ratio: ${scaled.join(':')} divided by ${factor} = ${simplifiedParts.join(':')}`
          : `Simplified scaled ratio: ${scaled.join(':')} (already simplified)`}
      </div>
    </div>
  )
}

