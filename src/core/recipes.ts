import { scale } from './ratioMath'

export type Ingredient = {
  name: string
  amount: number
  unit: 'g' | 'ml' | 'items'
  icon: string
}
export type Recipe = {
  name: string
  icon: string
  serves: number
  ingredients: Ingredient[]
}

export const recipes: Recipe[] = [
  {
    name: 'Banana pancakes', icon: '🥞', serves: 4,
    ingredients: [
      { name: 'Flour', amount: 200, unit: 'g', icon: '🌾' },
      { name: 'Milk', amount: 300, unit: 'ml', icon: '🥛' },
      { name: 'Eggs', amount: 4, unit: 'items', icon: '🥚' },
      { name: 'Bananas', amount: 4, unit: 'items', icon: '🍌' },
    ],
  },
  {
    name: 'Berry smoothies', icon: '🍓', serves: 2,
    ingredients: [
      { name: 'Strawberries', amount: 240, unit: 'g', icon: '🍓' },
      { name: 'Oat milk', amount: 250, unit: 'ml', icon: '🥛' },
      { name: 'Yoghurt', amount: 100, unit: 'g', icon: '🥣' },
      { name: 'Ice cubes', amount: 4, unit: 'items', icon: '🧊' },
    ],
  },
  {
    name: 'Tomato pasta', icon: '🍝', serves: 4,
    ingredients: [
      { name: 'Pasta', amount: 320, unit: 'g', icon: '🍝' },
      { name: 'Passata', amount: 500, unit: 'ml', icon: '🍅' },
      { name: 'Cheese', amount: 80, unit: 'g', icon: '🧀' },
      { name: 'Basil leaves', amount: 8, unit: 'items', icon: '🌿' },
    ],
  },
]

export function scaleRecipe(recipe: Recipe, servings: number) {
  const factor = servings / recipe.serves
  const amounts = scale(recipe.ingredients.map(item => item.amount), factor)
  return { factor, amounts }
}

export function unitLabel(item: Ingredient) {
  return item.unit === 'items' ? '' : item.unit
}

export function challenge(recipe: Recipe, servings: number, index: number) {
  const item = recipe.ingredients[index]
  const { factor, amounts } = scaleRecipe(recipe, servings)
  const amount = amounts[index]
  const label = unitLabel(item)
  const unit = label ? ' ' + label : ''
  const hints = [
    `Find one serving first. Divide ${item.amount}${unit} by ${recipe.serves}.`,
    servings === 1 ? `What number multiplied by ${recipe.serves} gives ${item.amount}${unit}?`
      : `One serving needs ${item.amount / recipe.serves}${unit}. Multiply that by ${servings}.`,
    `Multiply ${item.amount}${unit} by the scale factor, ${factor}.`,
  ]

  function check(input: string) {
    const value = Number(input)
    if (!/^(?:\d+\.?\d*|\.\d+)$/.test(input.trim()) || !Number.isFinite(value) || value <= 0) {
      return { correct: false, text: 'Enter a positive number without the unit.' }
    }
    if (value === amount) {
      return { correct: true, text: `Correct! Both methods give ${amount}${unit}.` }
    }
    if (value === item.amount / recipe.serves) {
      return { correct: false, text: `That makes one serving. Multiply it by ${servings}.` }
    }
    if (value === item.amount) {
      return { correct: false, text: `That is the original amount. You need ${servings > recipe.serves ? 'more' : 'less'} for ${servings}.` }
    }
    return { correct: false, text: `Try a ${value < amount ? 'larger' : 'smaller'} number. Check your steps using the other method.` }
  }
  return { item, hints, check }
}
