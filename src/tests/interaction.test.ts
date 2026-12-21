// @vitest-environment jsdom
import { act, createElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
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
