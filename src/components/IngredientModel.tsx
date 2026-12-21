import type { Ingredient } from '../core/recipes'

export default function IngredientModel({ item, amount }: { item: Ingredient, amount: number }) {
  if (item.unit === 'items') {
    return (
      <div aria-hidden="true" className="flex max-w-40 flex-wrap justify-center text-base leading-5">
        {Array.from({ length: amount }, (_, i) =>
          <span key={i} className="reveal" style={{ animationDelay: `${i * 15}ms` }}>{item.icon}</span>
        )}
      </div>
    )
  }

  // Keep the same 2000 g / 2000 ml range across servings so the movement is proportional.
  const fraction = amount / 2000
  if (item.unit === 'ml') {
    return (
      <svg role="img" aria-label={`Measuring jug with ${amount} ml`} width="92" height="76" viewBox="0 0 92 76">
        <path d="M65 19h9q15 0 9 14L66 54" fill="none" stroke="#475569" strokeWidth="3" />
        <rect x="16" y="9" width="49" height="60" fill="#eff6ff" />
        <rect x="16" y="9" width="49" height="60" fill="#5eead4"
          className="origin-bottom motion-safe:transition-transform motion-safe:duration-500"
          style={{ transformBox: 'fill-box', transform: `scaleY(${fraction})` }} />
        <path d="M16 69V18L6 7H65V69Z" stroke="#475569" strokeWidth="2" fill="none" strokeLinejoin="round" />
        {[9, 24, 39, 54].map((y, i) => <path key={y} d={`M16 ${y}h${i % 2 ? 7 : 14}`} stroke="#475569" strokeWidth="2" />)}
        <g fontSize="8" fontWeight="bold" fill="#334155">
          <text x="31" y="16">2000 ml</text>
          <text x="31" y="42">1000 ml</text>
        </g>
      </svg>
    )
  }

  return (
    <svg role="img" aria-label={`Kitchen scales showing ${amount} g`} width="92" height="76" viewBox="0 0 92 76">
      <path d="M12 5h68Q76 24 46 24T12 5" fill="#99f6e4" stroke="#0f766e" strokeWidth="2" />
      <rect x="18" y="22" width="56" height="51" rx="11" fill="#4338ca" />
      <circle cx="46" cy="48" r="22" fill="white" />
      {[0, 1, 2, 3, 4].map(i => <path key={i} d="M46 29v4" stroke="#475569" strokeWidth="2"
        transform={`rotate(${i * 60 - 120} 46 48)`} />)}
      <path d="M46 48V32" stroke="#e11d48" strokeWidth="3" strokeLinecap="round"
        className="motion-safe:transition-transform motion-safe:duration-500"
        style={{ transformOrigin: '46px 48px', transform: `rotate(${fraction * 240 - 120}deg)` }} />
      <circle cx="46" cy="48" r="3" fill="#334155" />
      <text x="46" y="61" textAnchor="middle" fontSize="8" fontWeight="bold">{amount} g</text>
    </svg>
  )
}
