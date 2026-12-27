import katex from 'katex'
import './katex-lite.css'

/* كل الرموز والأرقام والعبارات الرياضية تُعرض بخط KaTeX وباتجاه LTR دائماً */
const macros = {
  '\\un': '\\,\\mathrm{#1}',
  '\\mC': '\\,\\mu\\mathrm{C}',
}

export const r = String.raw

export function render(tex: string, display = false): string {
  try {
    return katex.renderToString(tex, { output: 'html', throwOnError: false, strict: 'ignore', displayMode: display, macros })
  } catch {
    return tex
  }
}

/** معادلة مضمّنة (سطرية) من TeX خام */
export function Tex({ s, display = false }: { s: string; display?: boolean }) {
  if (!s) return null
  if (display)
    return <div className="mathblock" dir="ltr" dangerouslySetInnerHTML={{ __html: render(s, true) }} />
  return <bdi className="formula" dir="ltr" dangerouslySetInnerHTML={{ __html: render(s) }} />
}

/** نص عربي يحوي مقاطع رياضية بين علامتي $ ... $ */
export function Rich({ s }: { s: string }) {
  return (
    <>
      {s.split('$').map((v, i) => (i % 2 ? <Tex key={i} s={v} /> : <span key={i}>{v}</span>))}
    </>
  )
}

export const abc = 'ABCD'
export const letters = ['أ', 'ب', 'ج', 'د']
export const nums = (s: string) =>
  s.replace(/[٠-٩]/g, (c) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace(/[٫,]/g, '.')

/* ---------- محوّل مدخلات الطالب (صيغة نصية ← TeX) ---------- */
function paired(s: string, prefix: string, open: string, close: string): string {
  const i = s.indexOf(prefix + '(')
  if (i < 0) return s
  let n = 1
  let j = i + prefix.length + 1
  const a = j
  while (j < s.length && n) {
    if (s[j] === '(') n++
    if (s[j] === ')') n--
    j++
  }
  if (n) return s
  return s.slice(0, i) + open + paired(s.slice(a, j - 1), prefix, open, close) + close + paired(s.slice(j), prefix, open, close)
}

function frac(s: string): string {
  let n = 0
  for (let i = 0; i < s.length; i++) {
    if ('({'.includes(s[i])) n++
    if (')}'.includes(s[i])) n--
    if (!n && s[i] === '/' && i && i < s.length - 1 && !s.includes('mathrm') && !/[+-]/.test(s.slice(i + 1).replace(/\(.*\)/g, '')) && !s.slice(i + 1).includes('\\times')) {
      const left = s.slice(0, i)
      if (!/[+-]/.test(left.replace(/\(.*\)|\{.*\}/g, ''))) return `\\frac{${left}}{${s.slice(i + 1)}}`
    }
  }
  return s.replace(/√/g, '\\surd ')
}

function toTex(x: string): string {
  const s = nums(x)
    .replace(/[\\${}#%&~]/g, '')
    .replace(/(cm|N|m|C)/g, '\\mathrm{$1}')
    .replace(/([FWMq])⃗/g, '\\vec{$1}')
    .replace(/([₁₂₃])/g, (c) => '_' + '₀₁₂₃'.indexOf(c))
    .replace(/sqrt/g, '√')
    .replace(/\*/g, '×')
    .replace(/²/g, '^{2}')
    .replace(/³/g, '^{3}')
    .replace(/×/g, '\\times ')
    .replace(/÷/g, '\\div ')
    .replace(/−/g, '-')
    .replace(/·/g, '\\cdot ')
    .replace(/μ/g, '\\mu ')
    .replace(/′/g, "'")
    .replace(/≈/g, '\\approx ')
    .replace(/\^(-?\d+)/g, '^{$1}')
    .replace(/\s+(?=\\(?:mathrm|mu))/g, '\\,')
  const rr = paired(paired(s, '√', '\\sqrt{', '}'), '^', '^{', '}')
  let n = 0
  for (let i = 0; i < rr.length; i++) {
    if ('({'.includes(rr[i])) n++
    if (')}'.includes(rr[i])) n--
    if (!n && rr[i] === '=') return rr.split('=').map(frac).join('=')
  }
  return frac(rr)
}

/** عرض مدخل الطالب بخط KaTeX */
export function MathView({ s }: { s: string }) {
  if (!s) return null
  let html = ''
  try {
    html = katex.renderToString(toTex(s), { output: 'html', strict: 'ignore', throwOnError: false })
  } catch {
    return <bdi dir="ltr">{s.replace(/[\\$]/g, '')}</bdi>
  }
  return <bdi className="formula" dir="ltr" aria-label={s} dangerouslySetInnerHTML={{ __html: html }} />
}

/* ---------- مقيّم الإجابات الرقمية ---------- */
function calc(src: string): number {
  const tk = src.match(/\d+\.?\d*|\.\d+|[+\-*/^()√]/g) || []
  let i = 0
  const add = (): number => {
    let a = mul()
    while (tk[i] === '+' || tk[i] === '-') {
      const op = tk[i++]
      const b = mul()
      a = op === '+' ? a + b : a - b
    }
    return a
  }
  const mul = (): number => {
    let a = unary()
    while (tk[i] === '*' || tk[i] === '/') {
      const op = tk[i++]
      const b = unary()
      a = op === '*' ? a * b : a / b
    }
    return a
  }
  const unary = (): number => {
    if (tk[i] === '-') {
      i++
      return -unary()
    }
    if (tk[i] === '+') {
      i++
      return unary()
    }
    return pow()
  }
  const pow = (): number => {
    const a = prim()
    if (tk[i] === '^') {
      i++
      return a ** unary()
    }
    return a
  }
  const prim = (): number => {
    const t = tk[i++]
    if (t === undefined) return NaN
    if (t === '(') {
      const v = add()
      if (tk[i++] !== ')') return NaN
      return v
    }
    if (t === '√') return Math.sqrt(prim())
    return Number(t)
  }
  if (!tk.length) return NaN
  const v = add()
  return i === tk.length ? v : NaN
}

const clean = (s: string) =>
  nums(s)
    .replace(/[−–]/g, '-')
    .replace(/[×·*]/g, '*')
    .replace(/÷/g, '/')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/(\d)\s*[eE]\s*([+-]?\d+)/g, '$1*10^($2)')
    .replace(/sqrt/gi, '√')
    .replace(/[^0-9.+\-*/^()√]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

/** يستخرج القيم العددية من حقل «النتيجة النهائية» */
export function extractValues(text: string): number[] {
  const pieces = nums(text || '').split(/[،;\n]|\s+و\s+/)
  const vals = pieces
    .map((p) => {
      const last = p.split(/[=≈]/).pop() || ''
      return calc(clean(last))
    })
    .filter((v) => Number.isFinite(v))
  if (vals.length) return vals
  return (nums(text || '').match(/\d+\.?\d*/g) || []).map(Number)
}

export function matches(text: string, expected: number[]): boolean {
  const vals = extractValues(text)
  if (!vals.length) return false
  return expected.every((e) =>
    vals.some((v) => (e === 0 ? Math.abs(v) < 1e-9 : Math.abs(Math.abs(v) - Math.abs(e)) <= Math.abs(e) * 0.012)),
  )
}
