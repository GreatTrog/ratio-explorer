export type Ratio = {
  parts: number[] // e.g. [2,3] or [2,3,5]
  labels: string[] // e.g. ["Red", "Blue"]
}

export type Known = {
  partIndex?: number // index into parts
  partValue?: number // value for that part
  totalValue?: number // total across all parts
  difference?: {
    aIndex: number
    bIndex: number
    diffValue: number
  }
}

export type SolveResult = {
  unitValue?: number // value of 1 ratio unit (when determinable)
  scaleFactor?: number // when determinable
  partValues?: number[] // computed values per part
  totalValue?: number
  steps: { title: string; text: string }[]
}

