export type TemplateKey = 'partPart' | 'partWhole' | 'simplify'

export type TemplateDefinition = {
  key: TemplateKey
  title: string
}

export const TEMPLATES: TemplateDefinition[] = [
  { key: 'partPart', title: 'Part : Part (given one part)' },
  { key: 'partWhole', title: 'Part : Whole (total given)' },
  { key: 'simplify', title: 'Simplify ratio' },
]

