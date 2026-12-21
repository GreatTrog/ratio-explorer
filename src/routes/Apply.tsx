import { useState } from 'react'
import IngredientModel from '../components/IngredientModel'
import Stepper from '../components/Stepper'
import SegmentedToggle from '../components/SegmentedToggle'
import { challenge, unitLabel, recipes, scaleRecipe, type Recipe } from '../core/recipes'

type Mode = 'scale' | 'missing'

export default function Apply() {
  const [recipe, setRecipe] = useState(recipes[0])
  const [mode, setMode] = useState<Mode>('scale')
  const [servings, setServings] = useState(6)
  const [round, setRound] = useState(0)
  const [ingredient, setIngredient] = useState(0)
  const { factor, amounts } = scaleRecipe(recipe, servings)
  const missing = mode === 'scale' ? -1 : round % recipe.ingredients.length
  const [solved, setSolved] = useState(false)
  const index = mode === 'scale' ? ingredient : missing
  const item = recipe.ingredients[index]
  const unit = unitLabel(item)
  const suffix = unit ? ` ${unit}` : ''
  const original = item.amount + suffix
  const perServing = item.amount / recipe.serves + suffix
  const result = amounts[index] + suffix

  function reset(target: number, nextRound = 0) {
    setServings(target)
    setRound(nextRound)
    setSolved(false)
  }

  function next() {
    const targets = [1, 8, 3, 12, 5, 6, 9]
    const target = targets[round % targets.length]
    reset(target === servings ? targets[(round + 1) % targets.length] : target, round + 1)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="eyebrow">Apply</div>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Recipe Kitchen</h1>
        </div>
        <SegmentedToggle<Mode> label="Activity" options={[
          { value: 'scale', label: 'Scale' },
          { value: 'missing', label: 'Missing amount' },
        ]} value={mode} onChange={value => {
          if (value === mode) return
          setMode(value)
          reset(servings)
        }} />
      </div>
      <div className="workspace">
        <section className="panel grid gap-5">
          <label className="grid gap-2 text-sm font-bold">Choose a recipe
            <select value={recipe.name} onChange={e => {
              const selected = recipes[e.target.selectedIndex]
              setRecipe(selected)
              setIngredient(0)
              reset(selected.serves * 1.5)
            }}>
              {recipes.map(r => <option key={r.name} value={r.name}>{r.icon} {r.name}</option>)}
            </select>
          </label>
          <Stepper label="Servings" min={1} max={12} value={servings}
            onChange={value => { if (value !== servings) reset(value, round) }} />
          <div className="flex flex-wrap gap-2">
            {['Half', 'Original', 'Double'].map((name, i) => {
              const target = recipe.serves * [0.5, 1, 2][i]
              return <button className="secondary flex-1 px-2" key={name} aria-pressed={target === servings}
                onClick={() => { if (target !== servings) reset(target, round) }}>{name}</button>
            })}
          </div>
          {mode !== 'scale' && <Challenge key={[recipe.name, mode, servings, round].join('-')}
            recipe={recipe} servings={servings} index={missing}
            solved={solved} solve={() => setSolved(true)} next={next} />}
          {mode === 'scale' && (
            <label className="grid gap-2 text-sm font-bold">Compare methods for
              <select value={ingredient} onChange={e => setIngredient(Number(e.target.value))}>
                {recipe.ingredients.map((part, i) =>
                  <option key={part.name} value={i}>{part.name}</option>
                )}
              </select>
            </label>
          )}
          <div className="grid gap-3 font-semibold" aria-live="polite">
            <div className="rounded-xl bg-indigo-50 p-4 text-indigo-950">
              <h3 className="eyebrow">Scale factor</h3>
              <p className="mt-2">{servings} ÷ {recipe.serves} = {factor}</p>
              <p>{original} × {factor} = {mode === 'scale' || solved ? result : '?'}</p>
            </div>
            <div className="rounded-xl bg-teal-50 p-4 text-teal-950">
              <h3 className="eyebrow text-teal-800">Unit value · One serving</h3>
              {mode === 'scale' || solved ? (
                <>
                  <p className="mt-2">{original} ÷ {recipe.serves} = {perServing}</p>
                  <p>{perServing} × {servings} = {result}</p>
                </>
              ) : (
                <>
                  <p className="mt-2">{original} ÷ {recipe.serves} = ?</p>
                  <p className="text-sm font-normal">Multiply the amount for one serving by {servings}.</p>
                </>
              )}
            </div>
          </div>
        </section>
        <section className="panel">
          <h2 className="mb-4 flex items-center gap-3 text-xl font-bold">
            <span className="rounded-xl bg-amber-50 p-2 text-3xl" aria-hidden="true">{recipe.icon}</span>
            {recipe.name}
          </h2>
          <table className="w-full table-fixed text-center text-sm sm:text-base">
            <thead className="text-xs text-slate-600 sm:text-sm">
              <tr>
                <th className="w-[32%] text-left">Ingredient</th>
                <th className="w-[20%]">For {recipe.serves}</th>
                <th className="w-[21%] rounded-t-xl bg-teal-50 py-3 text-teal-900">For {servings}</th>
                <th>Measure</th>
              </tr>
            </thead>
            <tbody>
              {recipe.ingredients.map((item, i) => {
                const hidden = i === missing && !solved
                const unit = unitLabel(item)
                return (
                  <tr key={item.name} className="border-t border-slate-100">
                    <th scope="row" className="break-words py-4 pr-1 text-left">
                      <span aria-hidden="true" className="mr-2 block text-xl lg:inline">{item.icon}</span>{item.name}
                    </th>
                    <td>{item.amount} {unit}</td>
                    <td className="bg-teal-50 font-bold text-teal-900">
                      <span className="reveal inline-block" key={String(hidden) + amounts[i]}>
                        {hidden ? '?' : amounts[i]} {unit}
                      </span>
                    </td>
                    <td className="py-2">
                      <div className="flex min-h-20 items-center justify-center">
                        {hidden ? <span className="text-2xl font-bold text-indigo-700">?</span> :
                          <IngredientModel item={item} amount={amounts[i]} />}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <p className="mt-4 text-sm text-slate-600">
            The measures show the quantities for your chosen servings.
          </p>
        </section>
      </div>
    </div>
  )
}

function Challenge({ recipe, servings, index, solved, solve, next }: {
  recipe: Recipe, servings: number, index: number,
  solved: boolean, solve: () => void, next: () => void
}) {
  const [input, setInput] = useState('')
  const [feedback, setFeedback] = useState('')
  const [hintCount, setHintCount] = useState(0)
  const { item, hints, check } = challenge(recipe, servings, index)
  const unit = unitLabel(item)
  return (
    <form className="grid gap-3" onSubmit={e => {
      e.preventDefault()
      if (solved) return
      const result = check(input)
      setFeedback(result.text)
      if (result.correct) solve()
    }}>
      <label className="grid gap-2 font-semibold">
        {item.name} for {servings} {servings === 1 ? 'serving' : 'servings'} {unit && `(${unit})`}
        <input className="answer" inputMode="decimal" value={input} disabled={solved}
          placeholder="Missing amount" onChange={e => { setInput(e.target.value); setFeedback('') }} />
      </label>
      <div role="status" className="grid gap-2 text-sm font-medium empty:hidden">
        {feedback && <p className={solved ? 'text-teal-800' : 'text-indigo-800'}>{feedback}</p>}
        {!solved && hintCount > 0 && <p>{hints[hintCount - 1]}</p>}
      </div>
      {solved ? <button key="next" type="button" className="primary" onClick={next}>Next challenge</button> :
        <div className="flex flex-wrap gap-2">
          <button className="primary flex-1">Check</button>
          <button className="secondary" type="button" disabled={hintCount === hints.length}
            onClick={() => setHintCount(hintCount + 1)}>{hintCount ? 'Next hint' : 'Get a hint'}</button>
        </div>}
    </form>
  )
}
