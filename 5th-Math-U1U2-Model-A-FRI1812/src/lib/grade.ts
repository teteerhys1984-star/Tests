import type { Branch, GeoAns, GeoKey, MathAns, Part, Question, Seg } from './types'
import { emptyGeo } from './types'
import { parseAnswer, qEq, rowInfo, sameValue, unitOf } from './math'

const LET = ['A', 'B', 'C', 'D']
export type Detail = { label: string; student: string; correct: string; earned: number; max: number }
export type BranchResult = { earned: number; status: 'correct' | 'partial' | 'wrong' | 'blank'; student: string; correct: string; details: Detail[] }

const clean = (s: string) => s.replace(/\$/g, '').trim()
const num = (s: string) => (s.trim() ? `$${clean(s)}$` : '—')

export function answered(b: Branch, a: unknown): boolean {
  if (a === undefined || a === null) return false
  switch (b.i.t) {
    case 'mcq':
      return typeof a === 'number'
    case 'cloze':
      return Array.isArray(a) && (a as string[]).some((x) => x && x.trim() !== '')
    case 'math':
      return Array.isArray(a) && (a as MathAns[]).some((m) => m && (m.fin?.trim() || m.rows?.some((r) => r.trim())))
    case 'order':
      return Array.isArray(a) && a.length > 0
    case 'geo': {
      const g = a as GeoAns
      return !!(g.pt || g.eq?.length || g.p1?.length || g.p2?.length || g.right?.length || g.segs?.length)
    }
  }
}

const setScore = (st: string[], key: string[]) => {
  const k = new Set(key)
  const hit = st.filter((x) => k.has(x)).length
  const bad = st.filter((x) => !k.has(x)).length
  return Math.max(0, (hit - bad) / key.length)
}

function checkPass(c: Part['checks'][number], rows: ReturnType<typeof rowInfo>[]): boolean {
  if (c.v) {
    const want = c.v.map((x) => parseAnswer(x).q)
    return rows.some((r) => r.vals.some((q) => want.some((w) => qEq(q, w))))
  }
  if (c.h) return rows.some((r) => c.h!.every((n) => r.nums.includes(n)))
  return false
}

function gradePart(p: Part, m: MathAns | undefined): { earned: number; text: string; details: Detail[] } {
  const rows = (m?.rows ?? []).filter((r) => r.trim())
  const fin = m?.fin ?? ''
  let earned = 0
  const det: Detail[] = []
  const valueOK = fin.trim() ? sameValue(fin, p.a, p.f) : false
  if (valueOK) {
    const uOK = !p.u || unitOf(fin) === p.u
    earned = uOK ? 1 : 0.8
    det.push({ label: 'الجواب النهائي', student: num(fin), correct: `$${p.a}${p.u ? ' ' + p.u : ''}$`, earned, max: 1 })
  } else {
    const infos = [...rows, fin].filter((x) => x.trim()).map(rowInfo)
    let s = 0
    for (const c of p.checks) {
      const ok = checkPass(c, infos)
      if (ok) s += c.w
      det.push({ label: c.d, student: ok ? 'ظهرت في الحل' : 'لم تظهر', correct: '', earned: ok ? c.w : 0, max: c.w })
    }
    earned = Math.min(0.6, s)
    det.unshift({ label: 'الجواب النهائي', student: num(fin), correct: `$${p.a}${p.u ? ' ' + p.u : ''}$`, earned: 0, max: 1 })
  }
  const text = (rows.length ? rows.map((r, i) => `(${i + 1}) $${clean(r)}$`).join('\n') + '\n' : '') + 'الجواب: ' + num(fin)
  return { earned, text, details: det }
}

export function clozeBlanks(s: Seg[]) {
  return s.filter((x) => typeof x !== 'string') as Exclude<Seg, string>[]
}
export function clozeText(s: Seg[], vals: string[] | 'key'): string {
  let bi = -1
  const lines: { txt: string; ar: boolean }[] = [{ txt: '', ar: false }]
  for (const seg of s) {
    if (typeof seg === 'string') {
      seg.split('\n').forEach((part, k) => {
        if (k > 0) lines.push({ txt: '', ar: false })
        const l = lines[lines.length - 1]
        l.txt += part
        if (/[\u0600-\u06FF]/.test(part)) l.ar = true
      })
      continue
    }
    bi++
    const l = lines[lines.length - 1]
    if (seg.k === 'sel') {
      const idx = vals === 'key' ? seg.a : vals[bi] === undefined || vals[bi] === '' ? -1 : Number(vals[bi])
      l.txt += idx < 0 ? '＿＿＿' : /[\u0600-\u06FF]/.test(seg.o[idx]) ? `«${clean(seg.o[idx])}»` : `$${clean(seg.o[idx])}$`
    } else {
      const v = vals === 'key' ? seg.a : (vals[bi] ?? '')
      l.txt += v.toString().trim() ? `$${clean(v.toString())}${seg.u ? ' ' + seg.u : ''}$` : '＿＿＿'
    }
  }
  return lines
    .filter((l) => l.txt.trim())
    .map((l) => (l.ar ? l.txt : '\u2066' + l.txt + '\u2069'))
    .join('\n')
}

export function gradeBranch(b: Branch, a: unknown): BranchResult {
  const blank = !answered(b, a)
  const mk = (earned: number, student: string, correct: string, details: Detail[] = []): BranchResult => ({
    earned: Math.round(earned * 1000) / 1000,
    status: blank ? 'blank' : earned >= 0.999 ? 'correct' : earned > 0 ? 'partial' : 'wrong',
    student: blank ? 'لم تُجِب' : student,
    correct,
    details,
  })
  const i = b.i
  if (i.t === 'mcq') {
    const v = a as number | undefined
    return mk(v === i.a ? 1 : 0, v === undefined ? '' : `${LET[v]}) ${i.o[v]}`, `${LET[i.a]}) ${i.o[i.a]}`)
  }
  if (i.t === 'cloze') {
    const vals = (Array.isArray(a) ? (a as string[]) : []) as string[]
    const blanks = clozeBlanks(i.s)
    let hit = 0
    const det: Detail[] = blanks.map((bl, k) => {
      const v = vals[k] ?? ''
      let ok = false
      let st = '—'
      let co = ''
      if (bl.k === 'sel') {
        ok = v !== '' && Number(v) === bl.a
        st = v === '' ? '—' : clean(bl.o[Number(v)])
        co = clean(bl.o[bl.a])
      } else {
        ok = v.trim() !== '' && sameValue(v, bl.a, bl.f)
        st = v.trim() ? `$${clean(v)}$` : '—'
        co = `$${bl.a}$`
      }
      if (ok) hit++
      return { label: `الفراغ ${k + 1}`, student: st, correct: co, earned: ok ? 1 : 0, max: 1 }
    })
    return mk(blanks.length ? hit / blanks.length : 0, clozeText(i.s, vals), clozeText(i.s, 'key'), det)
  }
  if (i.t === 'math') {
    const arr = (Array.isArray(a) ? (a as MathAns[]) : []) as MathAns[]
    const res = i.p.map((p, k) => gradePart(p, arr[k]))
    const earned = res.reduce((s, r) => s + r.earned, 0) / i.p.length
    const det: Detail[] = []
    res.forEach((r, k) => {
      r.details.forEach((d) => det.push({ ...d, label: (i.p.length > 1 ? `الطلب ${k + 1}: ` : '') + d.label, earned: d.earned / i.p.length, max: d.max / i.p.length }))
    })
    // normalise: show part-level marks
    const details: Detail[] = i.p.map((p, k) => ({
      label: i.p.length > 1 ? `الطلب ${k + 1}` : 'الحل',
      student: res[k].text,
      correct: `$${p.a}${p.u ? ' ' + p.u : ''}$`,
      earned: res[k].earned / i.p.length,
      max: 1 / i.p.length,
    }))
    return mk(
      earned,
      res.map((r, k) => (i.p.length > 1 ? `الطلب ${k + 1}:\n` : '') + r.text).join('\n'),
      i.p.map((p, k) => (i.p.length > 1 ? `الطلب ${k + 1}: ` : '') + `$${p.a}${p.u ? ' ' + p.u : ''}$`).join('\n'),
      details,
    )
  }
  if (i.t === 'order') {
    const v = (Array.isArray(a) ? (a as number[]) : []) as number[]
    const hit = i.a.filter((x, k) => v[k] === x).length
    const fmt = (arr: number[]) => arr.map((x) => (x === undefined ? '—' : i.o[x])).join('  ،  ')
    return mk(hit / i.a.length, v.length ? fmt(v) : '', fmt(i.a))
  }
  const g = (a as GeoAns) ?? emptyGeo()
  const key = i.key
  const comps: { n: string; s: number }[] = []
  if (key.pt) {
    const okPt = !!g.pt && g.pt[0] === key.pt[0] && g.pt[1] === key.pt[1]
    const okLab = key.lab ? g.lab === key.lab : true
    comps.push({ n: 'موضع النقطة', s: key.lab ? (okPt ? 0.7 : 0) + (okLab ? 0.3 : 0) : okPt ? 1 : 0 })
  }
  if (key.eq) comps.push({ n: 'علامات تساوي الأطوال', s: setScore(g.eq, key.eq) })
  if (key.right) comps.push({ n: 'علامات الزوايا القائمة', s: setScore(g.right, key.right) })
  if (key.segs) comps.push({ n: 'القطع المرسومة', s: setScore(g.segs, key.segs) })
  if (key.par) {
    const groups = [g.p1, g.p2].filter((x) => x.length)
    const hit = key.par.filter((pr) => groups.some((gr) => gr.length === pr.length && pr.every((x) => gr.includes(x)))).length
    comps.push({ n: 'علامات التوازي', s: hit / key.par.length })
  }
  const earned = comps.reduce((s, c) => s + c.s, 0) / comps.length
  const mkTxt = (x: GeoAns | GeoKey, isKey: boolean) => {
    const out: string[] = []
    const gg = x as GeoAns
    const kk = x as GeoKey
    const pt = isKey ? kk.pt : gg.pt
    if (pt) out.push(`النقطة: $(${pt[0]}, ${pt[1]})$${(isKey ? kk.lab : gg.lab) ? ' باسم ' + (isKey ? kk.lab : gg.lab) : ''}`)
    if (isKey ? kk.eq : gg.eq?.length) out.push('أضلاع متساوية: ' + (isKey ? kk.eq : gg.eq)!.map((s) => `$${s}$`).join('، '))
    if (isKey) {
      if (kk.par) out.push('أضلاع متوازية: ' + kk.par.map((p) => p.map((s) => `$${s}$`).join(' ∥ ')).join(' ، '))
    } else if (gg.p1.length || gg.p2.length) {
      out.push('أضلاع متوازية: ' + [gg.p1, gg.p2].filter((z) => z.length).map((z) => z.map((s) => `$${s}$`).join(' ∥ ')).join(' ، '))
    }
    if (isKey ? kk.right : gg.right?.length) out.push('زوايا قائمة عند: ' + (isKey ? kk.right : gg.right)!.map((s) => `$${s}$`).join('، '))
    if (isKey ? kk.segs : gg.segs?.length) out.push('قطع مرسومة: ' + (isKey ? kk.segs : gg.segs)!.map((s) => `$[${s}]$`).join('، '))
    return out.join('\n')
  }
  return mk(earned, mkTxt(g, false), mkTxt(key, true), comps.map((c) => ({ label: c.n, student: '', correct: '', earned: c.s / comps.length, max: 1 / comps.length })))
}

/** A perfect answer in the same shape the student UI produces (used for self-checks and teacher key). */
export function keyAnswer(b: Branch): unknown {
  const i = b.i
  switch (i.t) {
    case 'mcq':
      return i.a
    case 'cloze':
      return clozeBlanks(i.s).map((bl) => (bl.k === 'sel' ? String(bl.a) : bl.a))
    case 'math':
      return i.p.map((p) => ({ rows: [], fin: p.a + (p.u ? ' ' + p.u : '') }))
    case 'order':
      return i.a
    case 'geo': {
      const k = i.key
      const g = emptyGeo()
      g.pt = k.pt ?? null
      g.lab = k.lab ?? null
      g.eq = k.eq ?? []
      g.p1 = k.par?.[0] ?? []
      g.p2 = k.par?.[1] ?? []
      g.right = k.right ?? []
      g.segs = k.segs ?? []
      return g
    }
  }
}

export function rubric(b: Branch): string[] {
  const i = b.i
  const out: string[] = []
  if (i.t === 'mcq') out.push('علامة كاملة (1) للخيار الصحيح، وصفر لغيره.')
  if (i.t === 'cloze') {
    const n = clozeBlanks(i.s).length
    out.push(`${n} فراغات؛ لكل فراغ صحيح ${(1 / n).toFixed(2)} من العلامة (علامات جزئية).`)
  }
  if (i.t === 'order') out.push(`لكل موضع صحيح في الترتيب ${(1 / i.a.length).toFixed(2)} من العلامة.`)
  if (i.t === 'math') {
    i.p.forEach((p, k) => {
      const w = 1 / i.p.length
      out.push(`${i.p.length > 1 ? `الطلب ${k + 1} (${w.toFixed(2)}): ` : ''}الجواب النهائي الصحيح (مع الوحدة) = العلامة كاملة؛ بدون الوحدة الصحيحة = 80%.`)
      p.checks.forEach((c) => out.push(`   • عند خطأ النتيجة: ${c.d} (+${(c.w * w).toFixed(2)})`))
    })
    out.push('أقصى علامة جزئية للحل بنتيجة خاطئة = 60% من الطلب. تُقبل جميع الصيغ المكافئة رياضياً.')
  }
  if (i.t === 'geo') {
    const n = [i.key.pt, i.key.eq, i.key.par, i.key.right, i.key.segs].filter(Boolean).length
    out.push(`العلامة موزعة بالتساوي على ${n} عنصر/عناصر مطلوبة؛ كل علامة زائدة خاطئة تُسقط علامة صحيحة.`)
    if (i.key.pt && i.key.lab) out.push('موضع النقطة 70% وتسميتها 30%.')
  }
  return out
}

export type Scored = { total: number; max: number; pct: number; ok: number; part: number; wrong: number; blank: number; per: Record<string, BranchResult> }
export function scoreAll(qs: Question[], answers: Record<string, unknown>): Scored {
  const per: Record<string, BranchResult> = {}
  let total = 0
  let ok = 0
  let part = 0
  let wrong = 0
  let blank = 0
  let max = 0
  for (const q of qs)
    for (const b of q.b) {
      const r = gradeBranch(b, answers[b.id])
      per[b.id] = r
      total += r.earned
      max += 1
      if (r.status === 'correct') ok++
      else if (r.status === 'partial') part++
      else if (r.status === 'wrong') wrong++
      else blank++
    }
  total = Math.round(total * 100) / 100
  return { total, max, pct: Math.round((total / max) * 1000) / 10, ok, part, wrong, blank, per }
}
