/* تحويلات الصيغ الكيميائية بين ثلاث صور:
   - مصدر mhchem الذي يعرضه KaTeX:   Al2(SO4)3   ,   ^{16}_{8}O^{2-}
   - نص Unicode للتقرير والوصول:      Al₂(SO₄)₃  ,   ¹⁶₈O²⁻
   - ما يكتبه الطالب في حقل الإجابة. */

const SUP: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻',
}
const SUB: Record<string, string> = {
  '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
}
const invert = (map: Record<string, string>) => Object.fromEntries(Object.entries(map).map(([k, v]) => [v, k]))
const SUP_BACK: Record<string, string> = invert(SUP)
const SUB_BACK: Record<string, string> = invert(SUB)

const mapAll = (text: string, map: Record<string, string>) => [...text].map((c) => map[c] ?? c).join('')

/** الأرقام العربية المشرقية والفارسية ← أرقام إنجليزية */
export function toEnglishDigits(text: string): string {
  return text
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
}

/** مصدر mhchem ← نص Unicode */
export function ceToText(ce: string): string {
  let out = ''
  let i = 0
  let subRun = false
  while (i < ce.length) {
    const c = ce[i]
    if (ce.startsWith('->', i)) {
      out += '→'
      i += 2
      subRun = false
      continue
    }
    if (c === '^' || c === '_') {
      const map = c === '^' ? SUP : SUB
      if (ce[i + 1] === '{') {
        const end = ce.indexOf('}', i)
        out += mapAll(ce.slice(i + 2, end), map)
        i = end + 1
      } else {
        out += mapAll(ce[i + 1] ?? '', map)
        i += 2
      }
      subRun = false
      continue
    }
    const prev = ce[i - 1] ?? ' '
    if (/\d/.test(c) && (subRun || /[A-Za-z)]/.test(prev))) {
      out += SUB[c]
      subRun = true
    } else {
      out += c
      subRun = false
    }
    i += 1
  }
  return out
}

/** نص غني (فيه ⟦…⟧) ← نص عادي بصيغ Unicode */
export function richToText(rich: string): string {
  return rich.replace(/⟦(.+?)⟧/g, (_, body: string) => {
    if (body.startsWith('#')) return body.slice(1)
    if (!body.startsWith('$')) return ceToText(body)
    return body
      .slice(1, -1)
      .replace(/\\mathrm\{([^}]*)\}/g, '$1')
      .replace(/\\times/g, '×')
      .replace(/-/g, '−')
      .replace(/\^(\d)/g, (_m, d: string) => SUP[d])
  })
}

/** صيغة كتبها الطالب ← مصدر رياضي صالح للعرض، أو null إن تعذّر عرضها */
export function typedToTex(text: string): string | null {
  if (!/^[A-Za-z0-9()₀-₉⁰¹²³⁴-⁹⁺⁻\-−, ]+$/.test(text)) return null
  let depth = 0
  for (const c of text) {
    if (c === '(') depth += 1
    if (c === ')') depth -= 1
    if (depth < 0) return null
  }
  if (depth !== 0 || !/^[A-Za-z0-9(]/.test(text)) return null
  let out = ''
  let i = 0
  while (i < text.length) {
    let run = ''
    while (i < text.length && SUP_BACK[text[i]] !== undefined) run += SUP_BACK[text[i++]]
    if (run) {
      out += `^{${run}}`
      continue
    }
    while (i < text.length && SUB_BACK[text[i]] !== undefined) run += SUB_BACK[text[i++]]
    if (run) {
      out += `_{${run}}`
      continue
    }
    out += text[i] === '-' ? '\\text{-}' : text[i]
    i += 1
  }
  return `\\mathrm{${out}}`
}

/* ------------------------------------------------------- الكتابة في الحقل */

const isSub = (c: string | undefined) => c !== undefined && SUB_BACK[c] !== undefined
const isSup = (c: string | undefined) => c !== undefined && SUP_BACK[c] !== undefined

/** ينسّق ما يُكتب من لوحة المفاتيح: الرقم بعد رمز ← سفلي، و+ أو - ← شحنة علوية.
    الرموز التي أدرجتها اللوحة العلمية تبقى كما أرادها الطالب. */
export function formatTypedFormula(raw: string): string {
  const input = toEnglishDigits(raw).replace(/[−–—]/g, '-')
  let out = ''
  for (const c of input) {
    const prev = out[out.length - 1]
    if (/\d/.test(c)) {
      if (prev === '^') out = out.slice(0, -1) + SUP[c]
      else if (prev === '⁺' || prev === '⁻') out += SUP[c]
      else if (prev !== undefined && (/[A-Za-z)]/.test(prev) || isSub(prev))) out += SUB[c]
      else out += c
    } else if (c === '+' || c === '-') {
      if (prev === '^') out = out.slice(0, -1)
      const run = out.match(/[₀-₉]+$/)?.[0] ?? ''
      const before = out.slice(0, out.length - run.length)
      const single = /^[A-Z][a-z]?$/.test(before)
      if (run.length >= 2 || (run.length === 1 && single)) {
        const last = out[out.length - 1]
        out = out.slice(0, -1) + SUP[SUB_BACK[last]]
      }
      out += SUP[c]
    } else if (c === '^' || /[A-Za-z()]/.test(c) || isSub(c) || isSup(c)) {
      out += c
    }
  }
  return out
}

/** ينظّف حقل التوزّع الإلكتروني: أرقام إنجليزية وفواصل فقط */
export function formatTypedConfig(raw: string): string {
  return toEnglishDigits(raw)
    .replace(/[−–—_]/g, '-')
    .replace(/،/g, ',')
    .replace(/[^0-9KLMNklmn(), -]/g, '')
}

/** صورة موحّدة للمقارنة: بلا فراغات ولا علامات اتجاه */
export function normalizeFormula(text: string): string {
  return text
    .replace(/[\s\u200e\u200f\u2066-\u2069]/g, '')
    .replace(/[−–-]/g, '⁻')
    .replace(/\+/g, '⁺')
}

/** "2-8-5" أو "2, 8, 5" أو "K(2) L(8) M(5)" ← [2, 8, 5] */
export function parseLevels(text: string): number[] {
  return (toEnglishDigits(text).match(/\d+/g) ?? []).map(Number)
}
