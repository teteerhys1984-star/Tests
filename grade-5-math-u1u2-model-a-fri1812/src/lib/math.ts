import katex from 'katex'

/** Exact rational number. */
export type Q = { n: number; d: number }
const gcd = (a: number, b: number): number => {
  a = Math.abs(a)
  b = Math.abs(b)
  while (b) [a, b] = [b, a % b]
  return a || 1
}
const mk = (n: number, d: number): Q => {
  if (d < 0) {
    n = -n
    d = -d
  }
  const g = gcd(n, d)
  return { n: n / g, d: d / g }
}
export const qEq = (a: Q | null, b: Q | null) => !!a && !!b && a.n === b.n && a.d === b.d

const AR = '٠١٢٣٤٥٦٧٨٩'
const PE = '۰۱۲۳۴۵۶۷۸۹'
export function latinDigits(s: string): string {
  return s.replace(/[٠-٩]/g, (c) => String(AR.indexOf(c))).replace(/[۰-۹]/g, (c) => String(PE.indexOf(c)))
}

const UNIT_RE = /(^|[\d\s)])(km|cm|mm|kg|m|g|°)(\s*\^\s*[23])?(?![A-Za-z])/gi

/** Normalise student-typed math into a plain ASCII expression the evaluator understands. */
export function norm(src: string): string {
  let s = latinDigits(src)
  s = s.replace(/٫/g, '.').replace(/\$/g, '').replace(/[\u200e\u200f\u2066-\u2069\u202a-\u202e]/g, '')
  s = s.replace(/(\d)[,،](?=\d{3}(\D|$))/g, '$1')
  s = s.replace(/[×·⋅*]/g, '*').replace(/(\d)\s*[xX]\s*(?=[\d(])/g, '$1*')
  s = s.replace(/[÷:]/g, '/').replace(/[−–—]/g, '-')
  s = s.replace(/²/g, '^2').replace(/³/g, '^3')
  s = s.replace(UNIT_RE, (_m, p) => p)
  s = s.replace(/(\d+)\s+(\d+)\s*\/\s*(\d+)/g, '($1+$2/$3)')
  // A space can be a valid thousands separator (for example, 12 345 678),
  // but it must not silently join two unrelated numbers such as "1 2".
  s = s.replace(/(^|[^\d])(\d{1,3}(?:\s+\d{3})+)(?=\D|$)/g, (_m, prefix: string, group: string) => prefix + group.replace(/\s+/g, ''))
  if (/\d\s+\d/.test(s)) return '\u0000'
  s = s.replace(/\s+/g, '')
  return s
}

type Tok = string
function tokenize(s: string): Tok[] | null {
  const out: Tok[] = []
  const re = /\d+\.\d+|\.\d+|\d+|[+\-*/^()]/y
  let i = 0
  while (i < s.length) {
    re.lastIndex = i
    const m = re.exec(s)
    if (!m) return null
    out.push(m[0])
    i = re.lastIndex
  }
  return out
}
function dec(t: string): Q {
  if (t.includes('.')) {
    const [a, b] = t.split('.')
    return mk(parseInt((a || '0') + b, 10), Math.pow(10, b.length))
  }
  return mk(parseInt(t, 10), 1)
}
function qpow(b: Q, e: number): Q | null {
  if (!Number.isInteger(e) || e < 0 || e > 6) return null
  let r: Q = { n: 1, d: 1 }
  for (let i = 0; i < e; i++) r = mk(r.n * b.n, r.d * b.d)
  return r
}

export function evalExpr(raw: string): Q | null {
  const toks = tokenize(raw)
  if (!toks || toks.length === 0) return null
  let p = 0
  let bad = false
  const peek = () => toks[p]
  const expr = (): Q => {
    let v = term()
    while (peek() === '+' || peek() === '-') {
      const op = toks[p++]
      const r = term()
      v = op === '+' ? mk(v.n * r.d + r.n * v.d, v.d * r.d) : mk(v.n * r.d - r.n * v.d, v.d * r.d)
    }
    return v
  }
  const term = (): Q => {
    let v = pow()
    for (;;) {
      const t = peek()
      if (t === '*' || t === '/') {
        p++
        const r = pow()
        if (t === '/') {
          if (r.n === 0) {
            bad = true
            return v
          }
          v = mk(v.n * r.d, v.d * r.n)
        } else v = mk(v.n * r.n, v.d * r.d)
      } else if (t === '(') {
        const r = pow()
        v = mk(v.n * r.n, v.d * r.d)
      } else break
    }
    return v
  }
  const pow = (): Q => {
    const b = un()
    if (peek() === '^') {
      p++
      const e = un()
      const r = e.d === 1 ? qpow(b, e.n) : null
      if (!r) {
        bad = true
        return b
      }
      return r
    }
    return b
  }
  const un = (): Q => {
    if (peek() === '-') {
      p++
      const v = un()
      return mk(-v.n, v.d)
    }
    return prim()
  }
  const prim = (): Q => {
    const t = toks[p++]
    if (t === undefined) {
      bad = true
      return { n: 0, d: 1 }
    }
    if (t === '(') {
      const v = expr()
      if (toks[p++] !== ')') bad = true
      return v
    }
    if (/^[\d.]/.test(t)) return dec(t)
    bad = true
    return { n: 0, d: 1 }
  }
  const v = expr()
  if (bad || p !== toks.length) return null
  return v
}

export const qOf = (s: string): Q | null => evalExpr(norm(s))

export type Parsed = { q: Q | null; form: 'mixed' | 'frac' | 'dec' | 'int' | 'other' }
export function parseAnswer(s: string): Parsed {
  const l = latinDigits(s).replace(/٫/g, '.').replace(/\$/g, '').replace(/[\u200e\u200f\u2066-\u2069\u202a-\u202e]/g, '').replace(/(\d)[,،](?=\d{3}(\D|$))/g, '$1').trim()
  const stripped = l.replace(UNIT_RE, (_m, p) => p).trim()
  let form: Parsed['form'] = 'other'
  if (/^\d+\s+\d+\s*\/\s*\d+$/.test(stripped)) form = 'mixed'
  else if (/^\d+\s*\/\s*\d+$/.test(stripped)) form = 'frac'
  else if (/^\d*\.\d+$/.test(stripped)) form = 'dec'
  else if (/^\d+$/.test(stripped)) form = 'int'
  return { q: qOf(stripped), form }
}
export function unitOf(s: string): string | null {
  const clean = latinDigits(s).replace(/\$/g, '').replace(/[\u200e\u200f\u2066-\u2069\u202a-\u202e]/g, '').trim()
  const m = clean.match(/(km|cm|mm|kg|m|g|°)\s*(\^\s*[23]|²|³)?\s*$/i)
  return m ? m[1].toLowerCase() + (m[2] ? m[2].replace(/\s|\^/g, '').replace('²', '2').replace('³', '3') : '') : null
}

/** Accept every mathematically equivalent exact form; the prompt still describes the requested form. */
export function sameValue(typed: string, expected: string, _form?: 'mixed' | 'dec' | 'frac'): boolean {
  const t = parseAnswer(typed)
  const e = parseAnswer(expected)
  return !!t.q && !!e.q && qEq(t.q, e.q)
}

export type RowInfo = { vals: Q[]; nums: number[]; operands: Q[] }

const absolute = (value: Q): Q => ({ n: Math.abs(value.n), d: value.d })

/** Values of additive terms at every parenthesis depth, plus each subexpression's value. */
function additiveOperands(raw: string): Q[] {
  const out: Q[] = []
  const add = (value: Q | null) => {
    if (value) out.push(value, absolute(value))
  }
  const evaluate = (part: string) => evalExpr(part.replace(/^\s*\+/, ''))
  const visit = (source: string) => {
    const expression = norm(source)
    if (!expression || expression === '\u0000') return
    add(evaluate(expression))
    let depth = 0
    let start = 0
    const flush = (end: number) => add(evaluate(expression.slice(start, end)))
    for (let i = 0; i < expression.length; i++) {
      const char = expression[i]
      if (char === '(') depth++
      else if (char === ')') depth = Math.max(0, depth - 1)
      else if (depth === 0 && (char === '+' || char === '-')) {
        let previous = i - 1
        while (previous >= 0 && /\s/.test(expression[previous])) previous--
        // A sign after another operator is unary, not a new additive term.
        if (previous >= 0 && /[\d)]/.test(expression[previous])) {
          flush(i)
          start = i
        }
      }
    }
    flush(expression.length)
    // Parentheses can contain a complete worked step, e.g. 2 × (9 + 4).
    for (let i = 0; i < expression.length; i++) {
      if (expression[i] !== '(') continue
      let nested = 1
      let end = i + 1
      for (; end < expression.length && nested > 0; end++) {
        if (expression[end] === '(') nested++
        else if (expression[end] === ')') nested--
      }
      if (nested === 0) {
        visit(expression.slice(i + 1, end - 1))
        i = end - 1
      }
    }
  }
  visit(raw)
  return out
}

function numbersIn(text: string): number[] {
  let s = latinDigits(text).replace(/٫/g, '.').replace(/\$/g, '')
  s = s.replace(/(\d)[,،](?=\d{3}(\D|$))/g, '$1')
  s = s.replace(/(^|[^\d])(\d{1,3}(?:\s+\d{3})+)(?=\D|$)/g, (_m, prefix: string, group: string) => prefix + group.replace(/\s+/g, ''))
  return (s.match(/\d+(?:\.\d+)?/g) || []).map(Number).filter((n) => Number.isFinite(n))
}

function mathSource(text: string): string {
  let source = text.replace(/\$/g, '')
  // Arabic prose may surround a calculation; retain digits and math punctuation.
  source = source.replace(/[\u0621-\u064A\u0670\u0640]/g, ' ')
  source = source.replace(/^[^\dA-Za-z+().\-\s/]+/, '')
  // Labels such as AB = ... are not part of the numeric expression.
  return source.replace(/(^|[=≈])\s*[A-Za-z]+\s*(?==)/g, '$1')
}

export function rowInfo(text: string): RowInfo {
  const dollarSources = Array.from(text.matchAll(/\$([^$]*)\$/g), (match) => match[1])
  const sources = (dollarSources.length ? dollarSources : [text]).map(mathSource)
  const vals: Q[] = []
  const operands: Q[] = []
  for (const source of sources) {
    const n = norm(source)
    if (!n || n === '\u0000') continue
    for (const side of n.split(/[=≈]/)) {
      const value = evalExpr(side)
      if (value) vals.push(value)
      operands.push(...additiveOperands(side))
    }
  }
  return { vals, nums: numbersIn(text), operands }
}

/** Convert typed or authored math text into LaTeX. */
export function toLatex(src: string): string {
  let s = latinDigits(src)
  s = s.replace(/[\\{}$]/g, '')
  s = s.replace(/(\d)\s*\^\s*\(([^)]*)\)/g, '$1^{$2}')
  s = s.replace(/(\d+)\s+(\d+)\s*\/\s*(\d+)/g, '$1\\,\\tfrac{$2}{$3}')
  s = s.replace(/\(([^()]+)\)\s*\/\s*\(([^()]+)\)/g, '\\tfrac{$1}{$2}')
  s = s.replace(/(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/g, '\\tfrac{$1}{$2}')
  s = s.replace(/<=|≤/g, '\\le ').replace(/>=|≥/g, '\\ge ').replace(/!=|≠/g, '\\ne ')
  s = s.replace(/[×*·]/g, '\\times ').replace(/(\d)\s*[xX]\s*(?=[\d(])/g, '$1\\times ').replace(/÷/g, '\\div ')
  s = s.replace(/[−–—]/g, '-')
  s = s.replace(/°/g, '^\\circ ').replace(/∠/g, '\\angle ').replace(/∥/g, '\\parallel ').replace(/⊥/g, '\\perp ')
  s = s.replace(/□/g, '\\square ').replace(/→/g, '\\to ').replace(/%/g, '\\%')
  s = s.replace(/\^(\d+)/g, '^{$1}').replace(/²/g, '^{2}').replace(/³/g, '^{3}')
  s = s.replace(/(\d),(?=\d{3})/g, '$1{,}').replace(/(\d),(?=\d{3})/g, '$1{,}')
  s = s.replace(/(^|[\d}\s])(km|cm|mm|kg|m|g)(\^\{[23]\})?(?![A-Za-z])/g, (_m, p, u, e) => `${p}\\,\\text{${u}}${e || ''}`)
  return s
}

export function renderTex(src: string): string {
  try {
    return katex.renderToString(toLatex(src), { throwOnError: false, output: 'html', strict: false })
  } catch {
    return src
  }
}

export const plain = (s: string) => s.replace(/[$\u200e\u200f\u2066\u2069\u202a-\u202e]/g, '')
