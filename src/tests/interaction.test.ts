// @vitest-environment jsdom
import { act, createElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import RecipeKitchen from '../routes/RecipeKitchen'
import Explore from '../routes/Explore'
import Master from '../routes/Master'
import Practise from '../routes/Practise'

vi.mock('../core/generator', () => ({
  generateSet: ({ templates }: { templates: string[] }) => [{
    template: templates[0], ratio: { labels: templates[0] === 'simplify' ? ['Red', 'Blue'] : ['Cats', 'Dogs'], parts: [2, 4] },
    known: { partIndex: 0, partValue: 6 }, prompt: 'Test ratio',
  }],
}))

let root: Root
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  root = createRoot(document.body.appendChild(document.createElement('div')))
})
afterEach(() => {
  act(() => root.unmount())
  document.body.replaceChildren()
  vi.unstubAllGlobals()
})

function click(label: string) {
  const button = Array.from(document.querySelectorAll('button')).find(b =>
    (b.getAttribute('aria-label') ?? b.textContent?.trim()) === label)
  expect(button, label).toBeDefined()
  act(() => button!.click())
}

function match() {
  click('Cats: increase')
  for (let i = 0; i < 3; i++) click('Dogs: increase')
}

it('scales, groups and switches representations without losing the ratio', () => {
  act(() => root.render(createElement(Explore)))
  click('Scale factor: increase')
  expect(document.querySelectorAll('.unit')).toHaveLength(10)
  click('Simplify')
  expect(document.querySelectorAll('.graph')[1].querySelectorAll('.grouped')).toHaveLength(5)
  click('Number line')
  expect(document.querySelectorAll('li')).toHaveLength(6)
  click('Table')
  expect(document.querySelector('tbody tr:last-child td:last-child')?.textContent).toBe('10')
})

it('reveals units in step with the explanation and clears stale working', () => {
  act(() => root.render(createElement(Practise)))
  click('Get a hint')
  click('Another hint')
  expect(document.body.textContent).toContain('Add 1 block')
  match()
  click('Solve together')
  click('Next')
  expect(document.querySelector('.unit')?.textContent).toBe('3')
  click('Back')
  expect(document.querySelector('.unit')?.textContent).toBe('')
  click('Cats: decrease')
  expect(document.querySelector('ol')).toBeNull()
})

it('does not score empty answers or award duplicate credit', () => {
  act(() => root.render(createElement(Master)))
  match()
  click('Check')
  expect(document.body.textContent).toContain('0 errors')
  const input = document.querySelector<HTMLInputElement>('.answer')!
  function enter(value: string) {
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value)
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    click('Check')
  }
  enter('3')
  expect(document.body.textContent).toContain('one block')
  enter('12')
  act(() => document.querySelector('form')!.requestSubmit())
  expect(document.body.textContent).toContain('1 correct · 1 error')
  click('Next question')
  expect(document.querySelector<HTMLInputElement>('.answer')?.value).toBe('')
  expect(document.body.textContent).toContain('1 correct')
})


function selectOption(value: string) {
  const select = document.querySelector('select')!
  act(() => {
    select.value = value
    select.dispatchEvent(new Event('change', { bubbles: true }))
  })
}

it('switches the palette with the Explore story', () => {
  act(() => root.render(createElement(Explore)))
  selectOption('red-blue')
  expect(document.querySelector('.workspace')?.getAttribute('data-red-blue')).toBe('true')
  selectOption('cats-dogs')
  expect(document.querySelector('.workspace')?.getAttribute('data-red-blue')).toBe('false')
})

it.each([Master, Practise])('uses the red and blue palette for colour questions in %s', Page => {
  act(() => root.render(createElement(Page)))
  selectOption('simplify')
  expect(document.querySelector('.workspace')?.getAttribute('data-red-blue')).toBe('true')
  const bars = document.querySelectorAll<HTMLElement>('.unit')
  expect(bars[0].style.backgroundColor).toBe('var(--bar-a)')
  expect(bars[1].style.backgroundColor).toBe('var(--bar-b)')
})


it('opens Apply from the navigation and updates the recipe measures', () => {
  act(() => root.render(createElement(MemoryRouter, {}, createElement(App))))
  act(() => document.querySelector<HTMLAnchorElement>('a[href="/apply"]')!.click())
  expect(document.querySelector('h1')?.textContent).toBe('Recipe Kitchen')
  click('Half')
  expect(document.querySelector('[aria-label="Measuring jug with 150 ml"]')).toBeTruthy()
  click('Double')
  expect(document.querySelector('[aria-label="Kitchen scales showing 400 g"]')).toBeTruthy()
  click('Servings: increase')
  expect(document.body.textContent).toContain('9 ÷ 4 = 2.25')
})

it('compares both methods for pasta and updates the working for other ingredients and servings', () => {
  act(() => root.render(createElement(RecipeKitchen)))
  selectOption('Tomato pasta')
  expect(document.body.textContent).toContain('6 ÷ 4 = 1.5')
  expect(document.body.textContent).toContain('320 g × 1.5 = 480 g')
  expect(document.body.textContent).toContain('320 g ÷ 4 = 80 g')
  expect(document.body.textContent).toContain('80 g × 6 = 480 g')
  const ingredient = document.querySelectorAll('select')[1]
  act(() => {
    ingredient.value = '1'
    ingredient.dispatchEvent(new Event('change', { bubbles: true }))
  })
  click('Half')
  expect(document.body.textContent).toContain('500 ml × 0.5 = 250 ml')
  expect(document.body.textContent).toContain('125 ml × 2 = 250 ml')
})

function submitAmount(value: string) {
  const input = document.querySelector<HTMLInputElement>('.answer')!
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
  click('Check')
}

it('hides the answer, offers staged hints and reveals the model on success', () => {
  act(() => root.render(createElement(RecipeKitchen)))
  click('Missing amount')
  const flour = document.querySelector('tbody tr:first-child')!
  expect(flour.textContent).toContain('? g')
  expect(flour.querySelector('svg')).toBeNull()
  expect(document.body.textContent).toContain('200 g × 1.5 = ?')
  expect(document.body.textContent).not.toContain('300 g')
  click('Get a hint')
  expect(document.body.textContent).toContain('Divide 200 g by 4')
  click('Next hint')
  expect(document.body.textContent).toContain('One serving needs 50 g')
  submitAmount('300')
  expect(document.body.textContent).toContain('50 g × 6 = 300 g')
  expect(document.body.textContent).toContain('200 g × 1.5 = 300 g')
  expect(document.querySelector('[aria-label="Kitchen scales showing 300 g"]')).toBeTruthy()
  click('Next challenge')
  expect(document.body.textContent).toContain('Milk for 1 serving')
  click('Get a hint')
  click('Next hint')
  expect(document.body.textContent).not.toContain('75 ml')
  expect(document.querySelector<HTMLInputElement>('.answer')?.value).toBe('')
  expect(document.body.textContent).not.toContain('Correct!')
})

it('resets scaling feedback when changing servings and recipes', () => {
  act(() => root.render(createElement(RecipeKitchen)))
  expect(document.body.textContent).not.toContain('Convert')
  click('Missing amount')
  submitAmount('50')
  expect(document.body.textContent).toContain('That makes one serving')
  click('Half')
  expect(document.body.textContent).not.toContain('That makes one serving')
  submitAmount('100')
  expect(document.body.textContent).toContain('Correct!')
  selectOption('Berry smoothies')
  expect(document.body.textContent).toContain('Strawberries for 3 servings')
  expect(document.body.textContent).not.toContain('Correct!')
  submitAmount('360')
  click('Next challenge')
  expect(document.body.textContent).toContain('Oat milk for 1 serving (ml)')
  submitAmount('125')
  expect(document.body.textContent).toContain('1000 ml')
  expect(document.body.textContent).not.toMatch(/\b(kg|L)\b/)
  expect(document.body.textContent).toContain('Correct!')
})


function openStudio() {
  act(() => root.render(createElement(MemoryRouter, { initialEntries: ['/apply'] }, createElement(App))))
  act(() => document.querySelector<HTMLAnchorElement>('a[href="/apply/design-studio"]')!.click())
}

it('compares drawings, changes scale and returns to the kitchen', () => {
  openStudio()
  expect(document.body.textContent).toContain('Width 6 × 1.5 = 9 squares')
  click('×0.5')
  expect(document.body.textContent).toContain('Height 4 × 0.5 = 2 squares')
  selectOption('Boat sail')
  expect(document.body.textContent).toContain('Width 4 × 0.5 = 2 squares')
  act(() => document.querySelector<HTMLAnchorElement>('.activity-link[href="/apply"]')!.click())
  expect(document.querySelector('h1')?.textContent).toBe('Recipe Kitchen')
})

it('supports drawing, checking, correcting and moving on', () => {
  openStudio()
  click('Draw it')
  click('Across 9, up 0')
  click('Across 9, up 6')
  click('Across 0, up 5')
  expect(document.querySelectorAll('svg[aria-label^="12 by 12"]')[1].textContent).toBe('1234')
  click('Check')
  expect(document.body.textContent).toContain('corner 4')
  click('Undo')
  click('Across 0, up 6')
  click('Check')
  expect(document.body.textContent).toContain('Correct!')
  click('Next challenge')
  expect(document.body.textContent).toContain('1 of 5 corners')
  expect(document.body.textContent).not.toContain('Correct!')
})

it('moves keyboard focus, clears corners and resets a drawing on scale changes', () => {
  openStudio()
  click('Draw it')
  const origin = document.querySelector<HTMLButtonElement>('[aria-label="Across 0, up 0"]')!
  origin.focus()
  act(() => origin.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true })))
  expect(document.activeElement?.getAttribute('aria-label')).toBe('Across 0, up 1')
  click('Across 0, up 1')
  click('Clear')
  expect(document.body.textContent).toContain('1 of 4 corners')
  click('Across 0, up 1')
  click('Hint')
  click('×2')
  expect(document.body.textContent).toContain('1 of 4 corners')
  expect(document.body.textContent).not.toContain('Hide hint')
})
