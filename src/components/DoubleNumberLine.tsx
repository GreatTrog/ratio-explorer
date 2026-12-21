export default function DoubleNumberLine({ parts, labels, scaleFactor }: {
  parts: number[]
  labels: string[]
  scaleFactor: number
}) {
  return (
    <section className="panel">
      <h2 className="text-lg font-bold">Double number line</h2>
      <p>Make {scaleFactor} equal {scaleFactor === 1 ? 'jump' : 'jumps'} on each line.</p>
      <div className="graph mt-5 overflow-x-auto" tabIndex={0}>
        <div style={{ minWidth: (scaleFactor + 1) * 44 }} key={parts.join(':') + '-' + scaleFactor}>
          {labels.map((label, i) => (
            <div className={i ? 'mt-8 part-b' : 'part-a'} key={label}>
              <strong>{label} (+{parts[i]})</strong>
              <ol className="relative mx-5 mt-5 flex justify-between border-t-2 border-current">
                {Array.from({ length: scaleFactor + 1 }, (_, j) => (
                  <li key={j} className="reveal w-0" style={{ animationDelay: `${j * 70}ms` }}>
                    <div className="-ml-1.5 -mt-[7px] h-3 w-3 rounded-full bg-current" />
                    <div className="-ml-5 mt-2 w-10 text-center font-bold">{j * parts[i]}</div>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
