/* =====================================================================
   اختبار القبول النهائي — فحوص فعلية تُنفَّذ على البيانات والمكوّنات
   التشغيل: npx tsx scripts/validate.ts
   ===================================================================== */
import katex from 'katex'
import { renderToStaticMarkup } from 'react-dom/server'
import React from 'react'
import fs from 'node:fs'
import path from 'node:path'
import { QUESTIONS, TOTAL_MARKS, EXAM } from '../src/data/questions'
import { ELEMENTS, RADICALS, parseFormula, chargeSum, validateAtom, validateLewis, simplestRatio } from '../src/data/chem'
import { buildLeaves, grade, leafStatus, normalizeNum, fmtTime, buildReport, TOTAL_LEAVES, type Answers, type Attempt } from '../src/lib/engine'
import { Start } from '../src/screens/Start'
import { Exam } from '../src/screens/Exam'
import { Results } from '../src/screens/Results'
import { Teacher } from '../src/screens/Teacher'

/* بيئة node للشاشات */
const store = () => {
  const m = new Map<string, string>()
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) }
}
;(globalThis as any).localStorage = store()
;(globalThis as any).sessionStorage = store()
;(globalThis as any).window = { location: { hash: '' }, addEventListener() {}, removeEventListener() {}, scrollTo() {}, print() {} }

let pass = 0
let fail = 0
const failures: string[] = []
function check(name: string, cond: boolean, detail = '') {
  if (cond) {
    pass++
  } else {
    fail++
    failures.push(name + (detail ? ' — ' + detail : ''))
    console.error('✗ FAIL:', name, detail)
  }
}
function section(t: string) {
  console.log('\n=== ' + t + ' ===')
}

/* ---------- جمع كل النصوص العلمية ---------- */
function allStrings(): { where: string; s: string }[] {
  const out: { where: string; s: string }[] = []
  const push = (where: string, s: string | undefined) => s !== undefined && out.push({ where, s })
  for (const q of QUESTIONS) {
    push(`q${q.n}.stem`, q.stem)
    push(`q${q.n}.notation`, q.notation)
    push(`q${q.n}.title`, q.title)
    for (const b of q.branches) {
      const w = `q${q.n}.${b.id}`
      push(w + '.prompt', b.prompt)
      b.solution.forEach((s, i) => push(`${w}.sol${i}`, s))
      b.errors.forEach((s, i) => push(`${w}.err${i}`, s))
      push(w + '.partial', b.partial)
      if (b.kind === 'mcq') b.choices.forEach((c, i) => push(`${w}.c${i}`, c))
      if (b.kind === 'tf') b.statements.forEach((s, i) => push(`${w}.s${i}`, s.text))
      if (b.kind === 'match') {
        b.left.forEach((s, i) => push(`${w}.l${i}`, s))
        b.right.forEach((s, i) => push(`${w}.r${i}`, s))
      }
      if (b.kind === 'cells') {
        b.columns.forEach((c, i) => push(`${w}.col${i}`, c))
        b.rows.forEach((r, ri) => {
          push(`${w}.row${ri}.label`, r.label)
          r.given.forEach((g, gi) => push(`${w}.row${ri}.g${gi}`, g))
          r.cells.forEach((c, ci) => {
            if ('choices' in c) c.choices.forEach((ch, j) => push(`${w}.row${ri}.c${ci}.${j}`, ch))
          })
        })
      }
    }
  }
  return out
}

const ARABIC_INDIC = /[٠-٩۰-۹]/
const strings = allStrings()

/* ================= 1) المنهاج والأسئلة ================= */
section('1) المنهاج والأسئلة')
check('عدد الأسئلة الرئيسية = 10 بالضبط', QUESTIONS.length === 10, `العدد ${QUESTIONS.length}`)
const lessonCount = [0, 0, 0, 0]
for (const q of QUESTIONS) for (const l of q.lessons) lessonCount[l]++
check('تغطية الدروس الثلاثة', lessonCount[1] >= 2 && lessonCount[2] >= 2 && lessonCount[3] >= 2, JSON.stringify(lessonCount))
check('لا درس رابع أو ما بعده', QUESTIONS.every((q) => q.lessons.every((l) => l >= 1 && l <= 3)))
check('لا مراجع خارج الدروس 1–3', QUESTIONS.every((q) => q.refs.every((r) => r.lesson >= 1 && r.lesson <= 3)))
const pageRange: Record<number, [number, number]> = { 1: [3, 12], 2: [13, 17], 3: [18, 23] }
let pagesOk = true
for (const q of QUESTIONS)
  for (const r of q.refs) {
    const nums = r.pages.split('–').map(Number)
    const [lo, hi] = pageRange[r.lesson]
    if (nums.some((n) => n < lo || n > hi)) pagesOk = false
  }
check('كل المراجع ضمن صفحات الدروس (3–23)', pagesOk)
const forbidden = ['الدرس الرابع', 'الدرس الخامس', 'الدرس السادس', 'الدرس السابع', 'الوحدة الثانية', 'التفاعلات الكيميائية', 'قانون حفظ الكتلة', 'المول', 'غرام']
const allText = strings.map((x) => x.s).join('\n')
check('لا محتوى من دروس/وحدات خارج النطاق', forbidden.every((f) => !allText.includes(f)))
const kinds = new Set(QUESTIONS.flatMap((q) => q.branches.map((b) => b.kind)))
check('تنوع أساليب الأسئلة (6 أنواع فروع)', kinds.size >= 6, [...kinds].join(','))
check('ليست كل الأسئلة اختياراً من متعدد', kinds.size > 1)
const totalBranches = QUESTIONS.reduce((s, q) => s + q.branches.length, 0)
check('تفرع الأسئلة (30+ فرعاً)', totalBranches >= 30, String(totalBranches))
check('مجموع العلامات = 40', TOTAL_MARKS === 40, String(TOTAL_MARKS))
let marksOk = true
for (const q of QUESTIONS) {
  const bs = q.branches.reduce((s, b) => s + b.marks, 0)
  if (Math.abs(bs - q.marks) > 1e-9) marksOk = false
}
check('مجموع علامات الفروع = علامة كل سؤال', marksOk)
const leaves = buildLeaves()
check('مجموع علامات الوحدات = 40', Math.abs(leaves.reduce((s, l) => s + l.marks, 0) - 40) < 1e-9)
check('كل علامات الوحدات مضاعفات 0.5', leaves.every((l) => Math.abs(l.marks * 2 - Math.round(l.marks * 2)) < 1e-9))
check('عدد وحدات الإجابة = 57', leaves.length === TOTAL_LEAVES && TOTAL_LEAVES === 57, String(TOTAL_LEAVES))

/* صحة الإجابات النموذجية بنيوياً */
let answersValid = true
for (const q of QUESTIONS)
  for (const b of q.branches) {
    if (b.kind === 'mcq' && (b.correct < 0 || b.correct >= b.choices.length)) answersValid = false
    if (b.kind === 'match') {
      if (b.mapping.length !== b.left.length) answersValid = false
      if (b.mapping.some((m) => m < 0 || m >= b.right.length)) answersValid = false
      if (new Set(b.mapping).size !== b.mapping.length) answersValid = false
    }
    if (b.kind === 'num' && !Number.isFinite(b.answer)) answersValid = false
    if (b.kind === 'cells')
      for (const r of b.rows)
        for (const c of r.cells) if ('choices' in c && (c.correct < 0 || c.correct >= c.choices.length)) answersValid = false
  }
check('كل الإجابات النموذجية صالحة بنيوياً', answersValid)

/* توزيع مواضع الإجابات الصحيحة (لا نمط متوقع) */
const mcqCorrect = QUESTIONS.flatMap((q) => q.branches.filter((b) => b.kind === 'mcq').map((b) => (b as any).correct as number))
const dist = [0, 0, 0, 0]
mcqCorrect.forEach((c) => dist[c]++)
check('توزيع مواضع الإجابات الصحيحة متنوع', dist.every((d) => d >= 1), JSON.stringify(dist))

/* الأصالة: لا نقل حرفي من بنوك المستودع */
const bankPrompts: string[] = []
for (const f of ['chem-u1-l1.ts', 'chem-u1-l2.ts', 'chem-u1-l3.ts']) {
  const p = path.join('.repo-cache/src/data/testArea/banks', f)
  if (fs.existsSync(p)) {
    const src = fs.readFileSync(p, 'utf8')
    for (const m of src.matchAll(/prompt:\s*'([^']*)'/g)) bankPrompts.push(m[1])
  }
}
const norm = (s: string) => s.replace(/[\s$\\{}()[\]،,.:؛؟?!-]/g, '')
const myPrompts = QUESTIONS.flatMap((q) => q.branches.map((b) => b.prompt))
const copied = myPrompts.filter((p) => bankPrompts.some((bp) => norm(bp) === norm(p)))
check('لا سؤال منقول حرفياً من بنوك المستودع', copied.length === 0, copied.join(' | '))
check('تم فحص بنوك المستودع فعلياً', bankPrompts.length > 40, String(bankPrompts.length))

/* ================= 2) KaTeX والترميز ================= */
section('2) KaTeX والترميز العلمي')
let balanced = true
let renderOk = true
const badRender: string[] = []
for (const { where, s } of strings) {
  const parts = s.split('$')
  if (parts.length % 2 === 0) {
    balanced = false
    console.error('  $ غير متوازن:', where)
  }
  parts.forEach((p, i) => {
    if (i % 2 === 1) {
      try {
        katex.renderToString(p, { throwOnError: true, strict: 'ignore' })
      } catch (e) {
        renderOk = false
        badRender.push(where + ': ' + p)
      }
    }
  })
}
check('كل مقاطع $...$ متوازنة', balanced)
check('كل تعبير علمي يُrender عبر KaTeX بلا خطأ', renderOk, badRender.slice(0, 3).join(' | '))
check('لا أرقام عربية هندية في أي نص', !ARABIC_INDIC.test(allText))

/* انحدار: تسلسلات هروب مفقودة (\mathrm → mathrm) — تُقيَّم النصوص وقت التشغيل */
const brokenEscape = strings.filter(({ s }) => /(?<!\\)(mathrm|rightarrow|neq|equiv)/.test(s) || /(?<!\\)text\{/.test(s))
check('لا تسلسلات TeX مفقودة الشرطة (mathrm/text/...) في النصوص المُقيَّمة', brokenEscape.length === 0, brokenEscape.slice(0, 3).map((x) => x.where).join(' | '))
/* وكل مقطع علمي مقيَّم يجب ألا يحوي أوامر TeX بلا شرطة داخل KaTeX */
let cmdLeak = true
for (const { s } of strings) {
  s.split('$').forEach((p, i) => {
    if (i % 2 === 1 && /(^|[^\\])(mathrm|text\{|rightarrow)/.test(p)) cmdLeak = false
  })
}
check('كل أوامر TeX داخل المقاطع العلمية مسبوقة بشرطة', cmdLeak)

/* كل لاتيني وكل رقم داخل مقطع علمي */
let latinLeak: string[] = []
let digitLeak: string[] = []
for (const { where, s } of strings) {
  const parts = s.split('$')
  parts.forEach((p, i) => {
    if (i % 2 === 0) {
      if (/[A-Za-z]/.test(p)) latinLeak.push(where + ': ' + p.slice(0, 40))
      if (/[0-9]/.test(p)) digitLeak.push(where + ': ' + p.slice(0, 40))
    }
  })
}
check('لا حروف لاتينية علمية خارج KaTeX', latinLeak.length === 0, latinLeak.slice(0, 3).join(' | '))
check('لا أرقام خارج KaTeX في نصوص الأسئلة', digitLeak.length === 0, digitLeak.slice(0, 3).join(' | '))

/* مواضع الأرقام والشحنات: كل ^{...} و _{...} */
let positionOk = true
const positionBad: string[] = []
for (const { where, s } of strings) {
  const parts = s.split('$')
  parts.forEach((p, i) => {
    if (i % 2 !== 1) return
    for (const m of p.matchAll(/\^\{([^}]*)\}/g)) {
      const v = m[1]
      // عدد كتلي (أرقام فقط) أو شحنة أيون (مقدار ثم إشارة)
      if (!/^\d+$/.test(v) && !/^\d*[+-]$/.test(v)) {
        positionOk = false
        positionBad.push(`${where}: ^{${v}}`)
      }
    }
    for (const m of p.matchAll(/_\{([^}]*)\}/g)) {
      if (!/^\d+$/.test(m[1])) {
        positionOk = false
        positionBad.push(`${where}: _{${m[1]}}`)
      }
    }
    // شحنة أيون بإشارة أولاً ممنوعة داخل ^{...}
    if (/\^\{[+-]\d/.test(p)) {
      positionOk = false
      positionBad.push(where + ': إشارة قبل المقدار في شحنة أيون')
    }
  })
}
check('مواضع الأرقام العلوية/السفلية والشحنات صحيحة (المقدار ثم الإشارة في الأيون)', positionOk, positionBad.slice(0, 4).join(' | '))

/* رموز العناصر المستخدمة موجودة في جداول الدرس */
const symUsed = new Set<string>()
for (const { s } of strings) {
  const parts = s.split('$')
  parts.forEach((p, i) => {
    if (i % 2 !== 1) return
    for (const m of p.matchAll(/\\mathrm\{([^}]+)\}/g)) {
      const content = m[1]
      if (/^[IVX]+$/.test(content)) continue // أرقام رومانية (تكافؤ) وليست رموز عناصر
      if (/^[A-Z][a-z]?$/.test(content)) symUsed.add(content)
    }
  })
}
const unknownSym = [...symUsed].filter((s) => !ELEMENTS[s])
check('كل رموز العناصر من جداول الدرس', unknownSym.length === 0, unknownSym.join(','))
check('رموز مستخدمة فعلياً (12+)', symUsed.size >= 12, String(symUsed.size))

/* الجذور المستخدمة من جدول ص21 */
const radicalIds = RADICALS.map((r) => r.plain)
check('الجذور الثمانية من المصدر', radicalIds.length === 8 && ['NO3', 'SO4', 'CO3', 'PO4', 'OH', 'NH4', 'HCOO', 'CH3COO'].every((r) => radicalIds.includes(r)))

/* التحقق من التعادل الكهربائي لكل صيغة أيونية في الاختبار */
const formulas: { f: string; parts: { sym: string; count: number }[]; atoms?: Record<string, number> }[] = [
  { f: 'K2SO4', parts: [{ sym: 'K', count: 2 }, { sym: 'SO4', count: 1 }] },
  { f: 'Ca(OH)2', parts: [{ sym: 'Ca', count: 1 }, { sym: 'OH', count: 2 }], atoms: { Ca: 1, O: 2, H: 2 } },
  { f: 'Al(NO3)3', parts: [{ sym: 'Al', count: 1 }, { sym: 'NO3', count: 3 }], atoms: { Al: 1, N: 3, O: 9 } },
  { f: 'Na2CO3', parts: [{ sym: 'Na', count: 2 }, { sym: 'CO3', count: 1 }] },
  { f: 'Fe2(SO4)3', parts: [{ sym: 'Fe', count: 2 }, { sym: 'SO4', count: 3 }], atoms: { Fe: 2, S: 3, O: 12 } },
  { f: 'Ag2O', parts: [{ sym: 'Ag', count: 2 }, { sym: 'O', count: 1 }] },
  { f: 'Ca(NO3)2', parts: [{ sym: 'Ca', count: 1 }, { sym: 'NO3', count: 2 }], atoms: { Ca: 1, N: 2, O: 6 } },
  { f: 'MgO', parts: [{ sym: 'Mg', count: 1 }, { sym: 'O', count: 1 }] },
  { f: 'KCl', parts: [{ sym: 'K', count: 1 }, { sym: 'Cl', count: 1 }] },
  { f: 'KBr', parts: [{ sym: 'K', count: 1 }, { sym: 'Br', count: 1 }] },
  { f: 'CaS', parts: [{ sym: 'Ca', count: 1 }, { sym: 'S', count: 1 }] },
  { f: 'NaCl', parts: [{ sym: 'Na', count: 1 }, { sym: 'Cl', count: 1 }] },
]
let neutralOk = true
let atomsOk = true
for (const { f, parts, atoms } of formulas) {
  if (chargeSum(parts) !== 0) {
    neutralOk = false
    console.error('  صيغة غير متعادلة:', f, chargeSum(parts))
  }
  if (atoms) {
    const parsed = parseFormula(f)
    for (const k in atoms) if (parsed[k] !== atoms[k]) atomsOk = false
  }
}
check('كل الصيغ الأيونية تحقق التعادل الكهربائي (مجموع الشحنات = 0)', neutralOk)
check('عدّ الذرات في الصيغ ذات الأقواس صحيح', atomsOk)
check('التبادل المتقاطع: Fe(3)×SO4(2) → 2:3', JSON.stringify(simplestRatio(3, 2)) === '[2,3]')
check('التبادل المتقاطع: Ca(2)×NO3(1) → 1:2', JSON.stringify(simplestRatio(2, 1)) === '[1,2]')
check('صيغ خاطئة مقصودة غير متعادلة فعلاً (KSO4)', chargeSum([{ sym: 'K', count: 1 }, { sym: 'SO4', count: 1 }]) === -1)
check('K(SO4)2 غير متعادلة', chargeSum([{ sym: 'K', count: 1 }, { sym: 'SO4', count: 2 }]) === -3)
check('K2(SO4)2 غير متعادلة', chargeSum([{ sym: 'K', count: 2 }, { sym: 'SO4', count: 2 }]) === -2)
check('CaNO3 غير متعادلة', chargeSum([{ sym: 'Ca', count: 1 }, { sym: 'NO3', count: 1 }]) === 1)
check('AlNO3 غير متعادلة', chargeSum([{ sym: 'Al', count: 1 }, { sym: 'NO3', count: 1 }]) === 2)
check('NaCO3 غير متعادلة', chargeSum([{ sym: 'Na', count: 1 }, { sym: 'CO3', count: 1 }]) === -1)

/* أمثلة الترميز المرجعية الإلزامية */
const refExamples = [
  '{}^{23}_{11}\\mathrm{Na}',
  '{}^{35}_{17}\\mathrm{Cl}^{-}',
  '\\mathrm{Ca}^{2+}',
  '\\mathrm{O}^{2-}',
  '\\mathrm{H_2O}',
  '\\mathrm{CaCl_2}',
  '\\mathrm{Al_2(SO_4)_3}',
]
let refOk = true
for (const t of refExamples) {
  try {
    const h = katex.renderToString(t, { throwOnError: true, strict: 'ignore' })
    if (!h.includes('katex')) refOk = false
  } catch {
    refOk = false
  }
}
check('أمثلة الترميز المرجعية تُrender صحيحاً', refOk)
const naHtml = katex.renderToString('{}^{23}_{11}\\mathrm{Na}', { throwOnError: true })
check('الترميز النووي يبني msupsub (كتلي أعلى/ذري أسفل يسار)', naHtml.includes('msupsub') && naHtml.includes('vlist'))

/* ================= 3) الرسومات ================= */
section('3) الرسومات والنماذج')
let diaOk = true
for (const q of QUESTIONS) {
  const d = q.diagram
  if (!d) continue
  if (d.type === 'atom') {
    const issues = validateAtom(`q${q.n}`, d.protons, d.shells)
    if (issues.length) diaOk = false
    if (ELEMENTS[d.sym].z !== d.protons) diaOk = false
    if (JSON.stringify(ELEMENTS[d.sym].shells) !== JSON.stringify(d.shells)) diaOk = false
    if (!d.nucleusLabel.includes(String(d.protons))) diaOk = false
  }
  if (d.type === 'twoAtoms') {
    for (const a of [d.a, d.b]) {
      const issues = validateAtom(`q${q.n}:${a.sym}`, ELEMENTS[a.sym].z, a.shells)
      if (issues.length) diaOk = false
      if (JSON.stringify(ELEMENTS[a.sym].shells) !== JSON.stringify(a.shells)) diaOk = false
    }
  }
  if (d.type === 'lewis') {
    const vl = ELEMENTS[d.left].shells.at(-1)!
    const vr = ELEMENTS[d.right].shells.at(-1)!
    const issues = validateLewis(`q${q.n}`, vl, vr, d.sharedPairs, d.loneLeft, d.loneRight)
    if (issues.length) diaOk = false
  }
}
check('كل الرسومات متطابقة مع البيانات العلمية (بروتونات/إلكترونات/تكافؤ)', diaOk)
const q1 = QUESTIONS[0].diagram!
check('نموذج السؤال 1: ألمنيوم 13 بروتوناً وتوزيع 2-8-3', q1.type === 'atom' && q1.protons === 13 && JSON.stringify(q1.shells) === '[2,8,3]')
const q5 = QUESTIONS[4].diagram!
check('نموذج السؤال 5: Mg (2-8-2) وO (2-6)', q5.type === 'twoAtoms' && JSON.stringify(q5.a.shells) === '[2,8,2]' && JSON.stringify(q5.b.shells) === '[2,6]')
const q8 = QUESTIONS[7].diagram!
check('لويس السؤال 8: N2 ثلاثة أزواج مشتركة وزوج حر لكل ذرة', q8.type === 'lewis' && q8.sharedPairs === 3 && q8.loneLeft === 1 && q8.loneRight === 1)
check('اتجاه الانتقال في حل السؤال 5 من الفلز إلى اللافلز', QUESTIONS[4].branches[0].kind === 'mcq' && (QUESTIONS[4].branches[0] as any).choices[0].includes('من ذرّة المغنزيوم إلى ذرّة الأكسجين'))

/* ================= 4) المحرك والوظائف ================= */
section('4) المحرك والوظائف')
const correctAnswers: Answers = {}
for (const l of leaves) correctAnswers[l.key] = l.kind === 'tf' ? String(l.correct) : String(l.correct)
const full = grade(correctAnswers)
check('الإجابات الصحيحة كاملة → 40/40', full.total === 40, String(full.total))
check('كل الوحدات صحيحة عند الإجابات النموذجية', full.counts.correct === TOTAL_LEAVES && full.counts.wrong === 0 && full.counts.unanswered === 0)
const empty = grade({})
check('بدون إجابات → 0 وكل الوحدات غير مجابة', empty.total === 0 && empty.counts.unanswered === TOTAL_LEAVES)
const partial: Answers = { '4.d.0': 'true', '4.d.1': 'true' }
const pr = grade(partial)
const q4d = pr.questions.find((q) => q.qn === 4)!.branches.find((b) => b.id === 'd')!
check('علامة جزئية: عبارتان صحيحتان من ثلاث → 1 من 1.5', q4d.earned === 1 && q4d.marks === 1.5, String(q4d.earned))
check('تطبيع الأرقام العربية الهندية', normalizeNum('١٤') === '14' && normalizeNum('٢') === '2')
check('قبول العدد المكتوب بأرقام هندية في التصحيح', leafStatus(leaves.find((l) => l.key === '1.b.0')!, '١٤') === 'correct')
check('رفض العدد الخاطئ', leafStatus(leaves.find((l) => l.key === '1.b.0')!, '40') === 'wrong')
check('تنسيق الوقت', fmtTime(1800) === '30:00' && fmtTime(65) === '01:05')
check('مدة الاختبار 30 دقيقة', EXAM.durationSec === 1800)
const att: Attempt = { id: 'test', name: 'طالب تجريبي', startedAt: Date.now() - 600000, submittedAt: Date.now(), elapsedSec: 600, answers: correctAnswers, total: 40, pct: 100 }
const report = buildReport(att, full)
check('التقرير يبدأ بـ BOM (UTF-8)', report.charCodeAt(0) === 0xfeff)
check('التقرير يحوي الاسم والعلامة', report.includes('طالب تجريبي') && report.includes('40 من 40'))
check('التقرير يحوي الحل العلمي', report.includes('الحل:'))
check('لا أرقام هندية في التقرير', !ARABIC_INDIC.test(report))
check('لا شعبة في التقرير', !report.includes('شعبة'))
check('صيغ التقرير نصية بلا LaTeX خام', !report.includes('\\mathrm') && !report.includes('\\text'))

/* ================= 5) الشاشات (SSR فعلي) ================= */
section('5) الشاشات ومزج العربية والكيمياء')
const noop = () => {}
const startHtml = renderToStaticMarkup(React.createElement(Start, { progress: null, muted: false, onToggleMute: noop, onStart: noop, onResume: noop, onDiscard: noop, hasResult: false, onViewResult: noop }))
check('شاشة البداية تُrender', startHtml.length > 1000)
check('البداية: اسم الطالب هو الحقل الوحيد', (startHtml.match(/<input/g) || []).length === 1)
check('البداية: زر ابدأ الاختبار', startHtml.includes('ابدأ الاختبار'))
check('البداية: مدخل منطقة المعلم', startHtml.includes('منطقة المعلم'))
check('البداية: بيانات التواصل', startHtml.includes('0930215022') && startHtml.includes('wa.me/963930215022') && startHtml.includes('سومر شاهين'))
check('البداية: أيقونة WhatsApp بصيغة SVG', startHtml.includes('<svg') && startHtml.includes('wa'))
check('لا اسم منصة في واجهة الطالب', !startHtml.includes('Arena') && !startHtml.includes('arena'))

const examHtml = renderToStaticMarkup(React.createElement(Exam, { name: 'طالب', startedAt: Date.now(), answers: {}, index: 0, muted: false, onToggleMute: noop, onAnswer: noop, onNav: noop, onSubmit: noop }))
check('الاختبار: زر التسليم بالنص الحرفي', examHtml.includes('تسليم الاختبار'))
check('الاختبار: لا حلول قبل التسليم', !examHtml.includes('الحل العلمي') && !examHtml.includes('هوية العنصر من العدد الذري وحده') && !examHtml.includes('الإجابة النموذجية'))
check('الاختبار: لا كلمة الصحيحة/صواب في تغذية راجعة', !examHtml.includes('إجابة صحيحة'))
check('الاختبار: KaTeX حاضر', examHtml.includes('class="katex"'))
check('الاختبار: نموذج ذري SVG للسؤال 1', examHtml.includes('<svg') && examHtml.includes('نموذج ذرة'))

let allQRender = true
let diaRender = true
let visibleClean = true
const leakQ: number[] = []
for (let i = 0; i < QUESTIONS.length; i++) {
  const h = renderToStaticMarkup(React.createElement(Exam, { name: 'طالب', startedAt: Date.now(), answers: {}, index: i, muted: false, onToggleMute: noop, onAnswer: noop, onNav: noop, onSubmit: noop }))
  if (!h.includes('class="katex"')) allQRender = false
  if (QUESTIONS[i].diagram && !h.includes('<svg')) diaRender = false
  const visible = h.replace(/<math[\s\S]*?<\/math>/g, '').replace(/<[^>]+>/g, '')
  if (/mathrm|rightarrow|\\text/.test(visible)) {
    visibleClean = false
    leakQ.push(i + 1)
  }
}
check('كل الأسئلة العشرة تُrender مع KaTeX', allQRender)
check('رسومات الأسئلة تُrender فعلياً', diaRender)
check('لا أوامر TeX ظاهرة كنص في أي سؤال من العشرة', visibleClean, 'الأسئلة: ' + leakQ.join(','))

const resultHtml = renderToStaticMarkup(React.createElement(Results, { attempt: att, result: full, onNewExam: noop }))
check('النتائج: الحلول تظهر بعد التسليم', resultHtml.includes('الحل العلمي والتفسير'))
check('النتائج: اسم الطالب والعلامة', resultHtml.includes('طالب تجريبي'))
check('النتائج: إجابة الطالب والصحيحة', resultHtml.includes('إجابتك:') && resultHtml.includes('الصحيحة:'))
check('النتائج: تنزيل التقرير', resultHtml.includes('تنزيل التقرير'))
check('النتائج: KaTeX في الصيغ', resultHtml.includes('class="katex"'))
check('النتائج: العلامات الجزئية', resultHtml.includes('قاعدة العلامة الجزئية'))

const teacherHtml = renderToStaticMarkup(React.createElement(Teacher))
check('المعلم: بوابة كلمة المرور', teacherHtml.includes('كلمة المرور'))
check('المعلم: كلمة المرور غير معروضة في HTML', !teacherHtml.includes('somer173'))
check('المعلم: تنبيه حاجز الواجهة', teacherHtml.includes('حاجز واجهة فقط'))

/* مزج العربية والكيمياء: كل katex داخل غلاف ltr معزول */
function bidiAudit(html: string, name: string) {
  const katexCount = (html.match(/class="katex"/g) || []).length
  const isolateCount = (html.match(/unicode-bidi:isolate/g) || []).length
  check(`${name}: كل مقطع KaTeX معزول LTR (${katexCount} مقطع)`, katexCount > 0 && isolateCount >= katexCount, `katex=${katexCount} isolate=${isolateCount}`)
  // لا LaTeX خام خارج حاويات katex (نزيل MathML الذي يحوي annotation المصدر)
  const stripped = html.replace(/<math[\s\S]*?<\/math>/g, '').replace(/<annotation[\s\S]*?<\/annotation>/g, '')
  check(`${name}: لا LaTeX خام مرئي`, !/\\mathrm|\\text\{|\\rightarrow/.test(stripped))
  check(`${name}: لا أرقام هندية`, !ARABIC_INDIC.test(html))
  check(`${name}: لا شعبة`, !html.includes('شعبة'))
  // النص المرئي فعلياً (بلا وسوم وبلا MathML): لا يجوز أن تظهر حروف أوامر TeX
  const visible = html.replace(/<math[\s\S]*?<\/math>/g, '').replace(/<[^>]+>/g, '')
  check(`${name}: لا أوامر TeX ظاهرة كنص (mathrm/text/...)`, !/mathrm|rightarrow|\\text/.test(visible))
}
bidiAudit(startHtml, 'البداية')
bidiAudit(examHtml, 'الاختبار')
bidiAudit(resultHtml, 'النتائج')

/* صيغ داخل جمل عربية فعلية — فحص الترتيب */
const mixed = renderToStaticMarkup(React.createElement('p', null, 'الصيغة ', React.createElement('span', { dir: 'ltr', style: { direction: 'ltr', unicodeBidi: 'isolate' }, dangerouslySetInnerHTML: { __html: katex.renderToString('\\mathrm{Ca(OH)_2}', { throwOnError: true }) } }), ' تحقق التعادل.'))
check('صيغة داخل جملة عربية معزولة', mixed.includes('dir="ltr"') && mixed.includes('unicode-bidi:isolate') && mixed.includes('Ca'))
const ionHtml = katex.renderToString('\\mathrm{SO_4}^{2-}', { throwOnError: true })
check('شحنة الجذر أعلى اليمين (msupsub)', ionHtml.includes('msupsub'))
const order = ionHtml.indexOf('2') < ionHtml.indexOf('−') || ionHtml.includes('2-')
check('المقدار قبل الإشارة في شحنة الأيون', order)

/* ================= 6) الملفات ================= */
section('6) الملفات والبناء')
const indexHtml = fs.readFileSync('index.html', 'utf8')
check('index.html: عربي RTL', indexHtml.includes('lang="ar"') && indexHtml.includes('dir="rtl"'))
check('index.html: عنوان مناسب', indexHtml.includes('اختبار الكيمياء التفاعلي'))
check('index.html: لا Arena', !indexHtml.includes('Arena'))
let srcFiles: string[] = []
function walk(dir: string) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) walk(p)
    else if (/\.(ts|tsx|css|html)$/.test(e.name)) srcFiles.push(p)
  }
}
walk('src')
srcFiles.push('index.html')
let shubaFound = false
for (const f of srcFiles) if (fs.readFileSync(f, 'utf8').includes('شعبة')) shubaFound = true
check('لا حقل شعبة في أي ملف مصدري', !shubaFound)
const teacherSrc = fs.readFileSync('src/screens/Teacher.tsx', 'utf8')
check('كلمة المرور الافتراضية somer173', teacherSrc.includes("PASSWORD = 'somer173'"))
/* انحدار: سمات JSX النصية لا تعالج الهروب — شرطة مزدوجة فيها خطأ */
let jsxAttrBad: string[] = []
for (const f of srcFiles.filter((x) => /\.tsx$/.test(x))) {
  const src = fs.readFileSync(f, 'utf8')
  for (const m of src.matchAll(/\bt="([^"]*)"/g)) if (m[1].includes('\\\\')) jsxAttrBad.push(f)
}
check('لا شرطة مزدوجة داخل سمات JSX النصية t="..."', jsxAttrBad.length === 0, [...new Set(jsxAttrBad)].join(','))
const examSrc = fs.readFileSync('src/screens/Exam.tsx', 'utf8')
check('نص زر التسليم الحرفي في المصدر', examSrc.includes('تسليم الاختبار'))
check('لا نافذة تأكيد للتسليم', !examSrc.includes('confirm(') && !fs.readFileSync('src/App.tsx', 'utf8').includes('confirm('))
if (fs.existsSync('dist/index.html')) {
  const dist = fs.readFileSync('dist/index.html', 'utf8')
  check('dist: ملف واحد مستقل', !/src="\/assets|href="\/assets/.test(dist))
  check('dist: الخطوط مضمنة data URI', dist.includes('data:font/woff2') || dist.includes('data:application/font-woff2') || dist.includes('data:font/woff'))
  check('dist: KaTeX مضمن', dist.includes('katex'))
  const distVisible = dist.replace(/<script[\s\S]*?<\/script>/g, '')
  check('dist: لا أرقام هندية في الواجهة المبنية المرئية', !ARABIC_INDIC.test(distVisible))
} else {
  check('dist/index.html موجود (شغّل npm run build أولاً)', false)
}

/* ================= الخلاصة ================= */
console.log('\n' + '='.repeat(50))
console.log(`النتيجة: ${pass} فحصاً ناجحاً، ${fail} إخفاقاً`)
if (failures.length) {
  console.log('الإخفاقات:')
  failures.forEach((f) => console.log('  ✗ ' + f))
  process.exit(1)
} else {
  console.log('✓ اجتاز الاختبار كل فحوص القبول')
}
