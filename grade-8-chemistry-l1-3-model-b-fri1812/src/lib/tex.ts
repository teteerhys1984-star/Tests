import katex from 'katex'

/**
 * محرك عرض الصيغ: يحوّل نصاً عربياً يحتوي على رموز كيميائية إلى HTML.
 *   {{Al2(SO4)3}}   صيغة كيميائية  (الأرقام بعد الرمز أو القوس تصبح أرقاماً سفلية، ^ تبدأ الشحنة)
 *   {{n:23,11,Na^+}} تمثيل نووي: العدد الكتلي أعلى يسار، العدد الذري أسفل يسار
 *   $...$           تعبير رياضي خام (KaTeX)
 *   [[2-8-1]]       نص لاتيني/رقمي معزول LTR (توزيع إلكتروني مثلاً)
 * كل صيغة تُعرض داخل عنصر dir="ltr" معزول عن النص العربي.
 */

export function chemToTex(src: string): string {
  const s = src.trim()
  if (s.startsWith('n:')) {
    const parts = s.slice(2).split(',')
    const a = parts[0].trim()
    const z = parts[1].trim()
    const rest = parts.slice(2).join(',').trim()
    const m = rest.match(/^([A-Za-z]+)(?:\^(.+))?$/)
    if (!m) throw new Error('bad nuclear notation: ' + src)
    const charge = m[2] ? `^{${m[2]}}` : ''
    return `{}^{${a}}_{${z}}\\mathrm{${m[1]}}${charge}`
  }
  let out = ''
  let i = 0
  let prev = ''
  while (i < s.length) {
    const c = s[i]
    if (c === '-' && s[i + 1] === '>') {
      out += '\\rightarrow '
      i += 2
      prev = '>'
      continue
    }
    if (c === ' ') {
      out += '\\;'
      i++
      prev = ' '
      continue
    }
    if (c === '^') {
      let j = i + 1
      let ch = ''
      while (j < s.length && /[0-9+\-]/.test(s[j]) && !(s[j] === '-' && s[j + 1] === '>')) {
        ch += s[j]
        j++
      }
      out += `^{${ch}}`
      i = j
      prev = '^'
      continue
    }
    if (/[0-9]/.test(c)) {
      let j = i
      let d = ''
      while (j < s.length && /[0-9]/.test(s[j])) {
        d += s[j]
        j++
      }
      if (/[A-Za-z)\]]/.test(prev)) out += `_{${d}}`
      else out += d
      i = j
      prev = '0'
      continue
    }
    out += c
    prev = c
    i++
  }
  return `\\mathrm{${out}}`
}

function esc(t: string): string {
  return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/** نص عادي: يُعزل كل تعبير رياضي أو شحنة أو مدى أرقام أو رمز لاتيني في عنصر LTR (KaTeX) حتى لا ينعكس ترتيبه داخل الفقرة العربية */
const OPND = String.raw`[(]?[+−\-]?(?:\d+(?:\.\d+)?|[A-Za-z])(?:\([A-Za-z0-9]+\))?[)]?[²³]?`
const OPER = String.raw`\s*[+−×÷=–\-]\s*`
const RUN = new RegExp(
  `(${OPND}(?:${OPER}${OPND})+)` + // تعبير: عمليات بين أعداد/متغيرات
    String.raw`|((?<![\w.(])[(]?[+−]\d+[)]?(?![\w.]))` + // عدد مسبوق بإشارة
    String.raw`|((?<![\w.])\d+[+−](?![\w(\d]))`, // شحنة مثل 2+ أو 1−
  'g',
)
const LATIN = /([A-Za-z][A-Za-z0-9]*(?:\([A-Za-z0-9]+\)[A-Za-z0-9]*)*)/

function mathRunToTex(run: string): string {
  return run
    .replace(/−/g, '-')
    .replace(/–/g, '-')
    .replace(/×/g, '\\times ')
    .replace(/÷/g, '\\div ')
    .replace(/²/g, '^{2}')
    .replace(/³/g, '^{3}')
    .replace(/\s+/g, ' ')
}

function latinChunk(t: string): string {
  return t
    .split(LATIN)
    .map((part, i) => (i % 2 === 1 ? renderTex(chemToTex(part), part) : esc(part).replace(/\n/g, '<br/>')))
    .join('')
}

function plainSegment(t: string): string {
  let out = ''
  let last = 0
  RUN.lastIndex = 0
  let m: RegExpExecArray | null
  while ((m = RUN.exec(t))) {
    let start = m.index
    let txt = m[0]
    // لا نبتلع قوساً غير متوازن: يبقى خارج العنصر المعزول ليُعكس بشكل صحيح في السياق العربي
    const count = (x: string, c: string) => x.split(c).length - 1
    while (txt.endsWith(')') && count(txt, ')') > count(txt, '(')) {
      txt = txt.slice(0, -1)
      RUN.lastIndex -= 1
    }
    while (txt.startsWith('(') && count(txt, '(') > count(txt, ')')) {
      txt = txt.slice(1)
      start += 1
    }
    out += latinChunk(t.slice(last, start))
    if (m[3] !== undefined) {
      // شحنة: تُعرض كصيغة (2+ / 1−)
      out += renderTex(chemToTex(txt.replace('−', '-')), txt)
    } else if (/^[()\dA-Za-z\-–]+$/.test(txt)) {
      out += `<span class="ltr-plain" dir="ltr">${esc(txt)}</span>`
    } else {
      out += renderTex(mathRunToTex(txt), txt)
    }
    last = start + txt.length
  }
  out += latinChunk(t.slice(last))
  return out
}

function renderTex(tex: string, label?: string): string {
  const html = katex.renderToString(tex, { throwOnError: true, strict: 'error', output: 'html' })
  const aria = esc((label ?? tex).replace(/[\\{}]/g, ''))
  return `<span class="fx" dir="ltr" role="img" aria-label="${aria}"><span aria-hidden="true">${html}</span></span>`
}

const TOKEN = /\{\{([^}]+)\}\}|\$([^$]+)\$|\[\[([^\]]+)\]\]/g

export function richToHtml(text: string): string {
  let out = ''
  let last = 0
  let m: RegExpExecArray | null
  TOKEN.lastIndex = 0
  while ((m = TOKEN.exec(text))) {
    out += plainSegment(text.slice(last, m.index))
    if (m[1] !== undefined) out += renderTex(chemToTex(m[1]), chemToPlain(m[1]))
    else if (m[2] !== undefined) out += renderTex(m[2])
    else out += `<span class="ltr-plain" dir="ltr">${esc(m[3])}</span>`
    last = m.index + m[0].length
  }
  out += plainSegment(text.slice(last))
  return out
}

/* ---------- نص عادي للتقرير TXT: أرقام سفلية وشحنات بيونيكود ---------- */
const SUB = '₀₁₂₃₄₅₆₇₈₉'
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹'
const toSub = (d: string) => d.replace(/[0-9]/g, (x) => SUB[+x])
const toSup = (d: string) =>
  d
    .replace(/[0-9]/g, (x) => SUP[+x])
    .replace(/\+/g, '⁺')
    .replace(/-/g, '⁻')

export function chemToPlain(src: string): string {
  const s = src.trim()
  if (s.startsWith('n:')) {
    const parts = s.slice(2).split(',')
    const rest = parts.slice(2).join(',').trim()
    const m = rest.match(/^([A-Za-z]+)(?:\^(.+))?$/)!
    return `${toSup(parts[0].trim())}${toSub(parts[1].trim())}${m[1]}${m[2] ? toSup(m[2]) : ''}`
  }
  let out = ''
  let prev = ''
  let i = 0
  while (i < s.length) {
    const c = s[i]
    if (c === '-' && s[i + 1] === '>') {
      out += '→'
      i += 2
      prev = '>'
      continue
    }
    if (c === '^') {
      let j = i + 1
      let ch = ''
      while (j < s.length && /[0-9+\-]/.test(s[j]) && !(s[j] === '-' && s[j + 1] === '>')) {
        ch += s[j]
        j++
      }
      out += toSup(ch)
      i = j
      prev = '^'
      continue
    }
    if (/[0-9]/.test(c)) {
      let j = i
      let d = ''
      while (j < s.length && /[0-9]/.test(s[j])) {
        d += s[j]
        j++
      }
      out += /[A-Za-z)\]]/.test(prev) ? toSub(d) : d
      i = j
      prev = '0'
      continue
    }
    out += c
    prev = c
    i++
  }
  return out
}

export function richToPlain(text: string): string {
  return text.replace(TOKEN, (_m, a, b, c) => {
    if (a !== undefined) return '\u2066' + chemToPlain(a) + '\u2069'
    if (b !== undefined)
      return (
        '\u2066' +
        b
          .replace(/\\times/g, '×')
          .replace(/\\rightarrow/g, '→')
          .replace(/\\;/g, ' ')
          .replace(/[{}]/g, '') +
        '\u2069'
      )
    return '\u2066' + c + '\u2069'
  })
}
