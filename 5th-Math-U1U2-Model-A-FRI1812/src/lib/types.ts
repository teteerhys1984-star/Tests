export type Blank =
  | { k: 'sel'; o: string[]; a: number }
  | { k: 'num'; a: string; u?: string; f?: 'mixed' | 'dec' | 'frac'; w?: number }
export type Seg = string | Blank

/** A single scoring check inside a worked (multi-step) answer. */
export type Check = { d: string; w: number; v?: string[]; h?: number[] }
export type Part = {
  q?: string
  rows: number
  a: string
  u?: string
  f?: 'mixed' | 'dec' | 'frac'
  checks: Check[]
  key: string[]
}
export type Tool = 'point' | 'label' | 'equal' | 'par' | 'right' | 'segment'
export type GeoKey = {
  pt?: [number, number]
  lab?: string
  eq?: string[]
  par?: string[][]
  right?: string[]
  segs?: string[]
}
export type Input =
  | { t: 'mcq'; o: string[]; a: number }
  | { t: 'cloze'; s: Seg[] }
  | { t: 'math'; p: Part[] }
  | { t: 'order'; o: string[]; a: number[] }
  | { t: 'geo'; tools: Tool[]; key: GeoKey; labels?: string[] }

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type FigSpec = { id: string; [k: string]: any }

export type Branch = {
  id: string
  d: 1 | 2 | 3
  kind: string
  p: string
  fig?: FigSpec
  i: Input
  sol: string[]
  src: { u: 1 | 2; l: string; pg: string }
}
export type Question = { n: number; ctx: string; fig?: FigSpec; b: Branch[] }

export type GeoAns = {
  pt?: [number, number] | null
  lab?: string | null
  eq: string[]
  p1: string[]
  p2: string[]
  right: string[]
  segs: string[]
}
export type MathAns = { rows: string[]; fin: string }
export const emptyGeo = (): GeoAns => ({ pt: null, lab: null, eq: [], p1: [], p2: [], right: [], segs: [] })
