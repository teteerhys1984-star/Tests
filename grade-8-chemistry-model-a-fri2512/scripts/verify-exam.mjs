/* تدقيق آلي لمحتوى الاختبار ومحرك التصحيح.
   التشغيل:  node scripts/verify-exam.mjs [مسار نسخة محلية من مستودع الدروس]
   عند تمرير المسار يتحقق أيضاً من وجود كل معرّف مصدر داخل ملفه. */
import { existsSync, readFileSync, rmSync } from 'node:fs'
import { build } from 'esbuild'
import { fileURLToPath, pathToFileURL } from 'node:url'
import plainKey from '../key/answer-key.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const repo = process.argv[2]
const bundle = `${root}node_modules/.verify-exam.mjs`
await build({
  stdin: {
    contents: `export * from './src/exam/questions'; export * from './src/exam/grade'; export * from './src/exam/unseal';
      export * from './src/exam/progress'; export * from './src/exam/report'; export * from './src/lib/chem'; export { ARROW } from './src/exam/types'`,
    resolveDir: root,
    loader: 'ts',
  },
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: bundle,
  logLevel: 'error',
})
const m = await import(pathToFileURL(bundle).href)
rmSync(bundle)

let passed = 0
const failures = []
const check = (name, ok, detail = '') => {
  if (ok) passed += 1
  else failures.push(`${name}${detail ? ` — ${detail}` : ''}`)
}
const { QUESTIONS, BRANCHES, gradeBranch, gradeExam, openKey, ARROW } = m
const key = openKey()
const byId = Object.fromEntries(BRANCHES.map((b) => [b.id, b]))

/* ---- البنية */
check('12 سؤالاً بالضبط', QUESTIONS.length === 12)
check('3 فروع لكل سؤال', QUESTIONS.every((q) => q.branches.length === 3))
check('36 فرعاً', BRANCHES.length === 36 && new Set(BRANCHES.map((b) => b.id)).size === 36)
check('ترقيم متسلسل', QUESTIONS.every((q, i) => q.number === i + 1))
check('مجموع العلامات 100', BRANCHES.reduce((s, b) => s + b.marks, 0) === 100)
check('المفتاح يغطي الفروع كلها دون زيادة', Object.keys(key).sort().join() === BRANCHES.map((b) => b.id).sort().join())
check('المفتاح المرمَّز مطابق للأصل', JSON.stringify(key) === JSON.stringify(plainKey), 'شغّل node scripts/seal-key.mjs')

/* ---- التنوع والتوزيع */
const types = {}
BRANCHES.forEach((b) => (types[b.type] = (types[b.type] ?? 0) + 1))
check('تسعة أنواع مختلفة', Object.keys(types).length === 9, JSON.stringify(types))
const lessons = { 1: 0, 2: 0, 3: 0, 4: 0 }
const marksByLesson = { 1: 0, 2: 0, 3: 0, 4: 0 }
BRANCHES.forEach((b) => {
  lessons[key[b.id].source.lesson] += 1
  marksByLesson[key[b.id].source.lesson] += b.marks
})
check('9 فروع لكل درس', Object.values(lessons).every((n) => n === 9), JSON.stringify(lessons))
const order = QUESTIONS.map((q) => key[q.branches[0].id].source.lesson)
check('الترتيب لا يتبع الدروس', order.join() !== [...order].sort().join(), order.join())
const ranges = { 1: [3, 12], 2: [13, 17], 3: [18, 23], 4: [24, 29] }
BRANCHES.forEach((b) => {
  const { lesson, pages, files, item } = key[b.id].source
  const nums = pages.match(/\d+/g).map(Number)
  check(`${b.id}: الصفحات داخل درسها`, nums.every((n) => n >= ranges[lesson][0] && n <= ranges[lesson][1]), pages)
  check(`${b.id}: مصدر وشرح ومعيار`, files.length > 0 && item && key[b.id].explanation && key[b.id].rubric)
  if (!repo) return
  files.forEach(({ path, ids }) => {
    const file = `${repo}/${path}`
    check(`${b.id}: الملف ${path}`, existsSync(file))
    const text = existsSync(file) ? readFileSync(file, 'utf8') : ''
    ids.forEach((id) => {
      const templated = id.replace(/[^-]+$/, '${')
      const listed = id.replace(/\d+$/, '${')
      check(`${b.id}: المعرّف ${id}`, text.includes(id) || text.includes(templated) || text.includes(listed), path)
    })
  })
})

/* ---- قاعدة علّل / فسّر / لماذا */
const why = /علّل|علل|فسّر|فسر|اشرح|لماذا|وضّح|بيّن سبب|استنتج السبب/
BRANCHES.forEach((b) => check(`${b.id}: التعليل ⇔ فراغات منسدلة`, why.test(b.prompt) === (b.type === 'dropdown'), b.prompt))
BRANCHES.filter((b) => b.type === 'dropdown').forEach((b) =>
  b.blanks.forEach((blank) => {
    const accepted = key[b.id].answer[blank.id]
    check(`${b.id}/${blank.id}: الفراغ في الجملة`, b.sentence.includes(`{${blank.id}}`))
    check(`${b.id}/${blank.id}: الإجابات ضمن الخيارات`, accepted.length > 0 && accepted.every((a) => blank.options.includes(a)))
    check(`${b.id}/${blank.id}: مشتّتات وخيارات فريدة`, blank.options.length > accepted.length && new Set(blank.options).size === blank.options.length)
    check(`${b.id}/${blank.id}: الإجابة ليست في نص الجملة`, accepted.every((a) => !` ${b.sentence} `.includes(` ${a} `)))
  }),
)
const positions = BRANCHES.filter((b) => b.type === 'mcq').map((b) => b.options.findIndex((o) => o.id === key[b.id].answer))
check('مواقع إجابات الاختيار موزّعة', positions.every((p) => p >= 0) && new Set(positions).size >= 3, positions.join())

/* ---- حدود المنهاج */
const studentText = JSON.stringify(QUESTIONS)
;['موازن', 'وازن', 'انحفاظ', 'حفظ الكتلة', 'النسب الثابتة', 'لافوازييه', 'بروست', 'المول', 'الكتلة المولية', 'الحجم المولي'].forEach((w) =>
  check(`خارج النطاق: ${w}`, !studentText.includes(w)),
)
check('أرقام إنجليزية فقط', !/[٠-٩]/.test(studentText))

/* ---- إجابات نموذجية كاملة */
const perfect = (b) => {
  const a = key[b.id].answer
  if (b.type === 'dropdown') return Object.fromEntries(Object.entries(a).map(([k, v]) => [k, v[0]]))
  if (b.type === 'fill') return Object.fromEntries(Object.entries(a).map(([k, v]) => [k, String(v)]))
  if (b.type === 'formula') return b.mode === 'config' ? { dist: a.levels.join('-') } : Object.fromEntries(Object.entries(a).map(([k, v]) => [k, v[0]]))
  if (b.type === 'lewis') return { top: 2, right: 1, bottom: 2, left: 1 }
  if (b.type === 'equation') return [...a.left, ARROW, ...a.right]
  return a
}
const allRight = Object.fromEntries(BRANCHES.map((b) => [b.id, perfect(b)]))
const full = gradeExam(allRight, key)
check('الإجابات النموذجية = 100', full.score === 100 && full.counts.correct === 36, `${full.score}`)
BRANCHES.forEach((b) => {
  const r = full.branches[b.id]
  check(`${b.id}: أجزاء العلامة = علامة الفرع`, Math.abs(r.parts.reduce((s, p) => s + p.max, 0) - b.marks) < 1e-9)
  check(`${b.id}: مكتمل عند الإجابة`, m.completeness(b, allRight[b.id]) === 'complete')
})
const none = gradeExam({}, key)
check('بلا إجابات = 0 و36 غير مجاب', none.score === 0 && none.counts.blank === 36)

/* ---- كل فراغ يُصحَّح وحده */
BRANCHES.filter((b) => b.type === 'dropdown').forEach((b) =>
  b.blanks.forEach((blank) => {
    blank.options.forEach((option) => {
      const r = gradeBranch(b, key[b.id], { [blank.id]: option })
      const right = key[b.id].answer[blank.id].includes(option)
      check(`${b.id}/${blank.id} «${option}»`, r.score === (right ? b.marks / b.blanks.length : 0) && r.status === (right ? 'partial' : 'wrong'))
    })
  }),
)
const g = (id, answer) => gradeBranch(byId[id], key[id], answer)

/* ---- الاختيار والمطابقة والتصنيف: كل بديل خاطئ = 0 */
BRANCHES.filter((b) => b.type === 'mcq').forEach((b) =>
  b.options.forEach((o) => check(`${b.id}: خيار ${o.id}`, g(b.id, o.id).score === (o.id === key[b.id].answer ? b.marks : 0))),
)
check('مطابقة جزئية', g('q4b1', { nh4cl: 'ammonium-chloride', feo: 'fe3' }).score === 1)
check('تصنيف جزئي', g('q2b3', { k: 'element', kion: 'element' }).score === 0.5)
check('صح/خطأ جزئي', g('q9b1', { s1: true, s2: true }).score === 0.5)

/* ---- الأرقام */
check('أرقام عربية مقبولة', g('q2b1', { z: '١١', a: '٢٣', e: '10' }).score === 3)
check('عدد خاطئ', g('q2b1', { z: '11', a: '12', e: '11' }).score === 1)

/* ---- الصيغ */
const formula = (id, text) => g(id, { formula: m.formatTypedFormula(text) }).score
check('Ca(OH)2', formula('q6b3', 'Ca(OH)2') === 2)
;['CaOH2', 'CaOH', 'Ca(OH)', 'Ca2(OH)', '(OH)2Ca', 'Ca(OH2)', 'CaO', 'ca(oh)2', 'CaO2H2'].forEach((t) => check(`مرفوضة ${t}`, formula('q6b3', t) === 0))
check('Cu2O', formula('q4b3', 'Cu2O') === 2)
;['CuO', 'CuO2', 'OCu2', 'Cu2O2', 'CU2O'].forEach((t) => check(`مرفوضة ${t}`, formula('q4b3', t) === 0))
check('Al2O3', formula('q10b2', 'Al2O3') === 2)
;['Al3O2', 'AlO', 'O3Al2', 'Al2O', 'AL2O3'].forEach((t) => check(`مرفوضة ${t}`, formula('q10b2', t) === 0))
const ion = (id, text) => g(id, { ion: m.formatTypedFormula(text) }).score
check('Ca2+ / Ca^2+ / Ca+2 / Ca++', ['Ca2+', 'Ca^2+', 'Ca+2', 'Ca++'].every((t) => ion('q6b3', t) === 1))
check('أيونات مرفوضة', ['Ca', 'Ca+', 'Ca2-', 'Ca3+', '2Ca+'].every((t) => ion('q6b3', t) === 0))
check('Al3+ وCu+', ion('q10b2', 'Al3+') === 1 && ion('q4b3', 'Cu+') === 1)
check('الصيغة الخاطئة لا تأخذ علامة باسم المركّب', g('q4b3', { formula: 'أكسيد النحاس' }).score === 0)
const typed = { Al2O3: 'Al₂O₃', 'Ca(OH)2': 'Ca(OH)₂', 'SO42-': 'SO₄²⁻', 'NH4+': 'NH₄⁺', 'Ca2+': 'Ca²⁺', 'PO43-': 'PO₄³⁻', 'OH-': 'OH⁻', 'Al٢O٣': 'Al₂O₃' }
Object.entries(typed).forEach(([raw, want]) => check(`تنسيق ${raw}`, m.formatTypedFormula(raw) === want, m.formatTypedFormula(raw)))

/* ---- التوزع الإلكتروني */
;['2-8-5', '2,8,5', '2 8 5', 'K(2) L(8) M(5)', '٢-٨-٥'].forEach((t) => check(`توزّع ${t}`, g('q8b2', { dist: t }).score === 3))
check('توزّع جزئي 2-8-8', g('q8b2', { dist: '2-8-8' }).score === 2)
check('سوية زائدة', g('q8b2', { dist: '2-8-5-1' }).score === 2)

/* ---- لويس */
const dots = (top, right, bottom, left) => g('q12b2', { top, right, bottom, left }).score
check('لويس كل التوزيعات الصحيحة', [[2, 2, 1, 1], [1, 2, 1, 2], [1, 1, 2, 2], [2, 1, 2, 1]].every((d) => dots(...d) === 2))
check('لويس 6 بثلاثة أزواج = درجة', dots(2, 2, 2, 0) === 1)
check('لويس عدد خاطئ = 0', dots(2, 1, 1, 1) === 0 && dots(2, 2, 2, 2) === 0)

/* ---- المعادلات اللفظية */
const eq = (id, ...t) => g(id, t).score
check('ترتيب المتفاعلين لا يؤثر', eq('q9b2', 'sulfur', 'zinc', ARROW, 'zinc-sulfide') === 3)
check('معادلة معكوسة = 0', eq('q9b2', 'zinc-sulfide', ARROW, 'zinc', 'sulfur') === 0)
check('ناتج خاطئ: حسم', eq('q9b2', 'zinc', 'sulfur', ARROW, 'zinc-oxide') === 1)
check('دون سهم = 0', eq('q9b2', 'zinc', 'sulfur', 'zinc-sulfide') === 0)
check('احتراق البوتان الكامل', eq('q1b3', 'oxygen', 'butane', ARROW, 'water', 'co2') === 2)
check('كل المواد معاً لا تكسب العلامة', eq('q1b3', 'butane', 'oxygen', ARROW, 'co2', 'water', 'co', 'carbon') === 1)

/* ---- التقرير */
const report = m.buildReport({ id: 1, name: 'طالب تجريبي', answers: allRight, score: 100 }, full, key)
check('التقرير: الاسم والعلامة و36 فرعاً', report.includes('طالب تجريبي') && (report.match(/نص الفرع:/g) ?? []).length === 36)
check('التقرير بلا وقت ولا مصادر', !/\d{1,2}:\d{2}|\b20\d\d\b|الوقت|التاريخ|المدة|chemistryLesson|الصفحة/.test(report))
check('التقرير بلا رموز خام', !/⟦|⟧|\\mathrm|\\ce|\^\{|_\{|undefined|NaN/.test(report))
check('اسم الملف', m.reportFileName('سومر / شاهين') === 'تقرير-الكيمياء-سومر-شاهين.txt', m.reportFileName('سومر / شاهين'))

console.log(`الأنواع: ${JSON.stringify(types)}\nالفروع لكل درس: ${JSON.stringify(lessons)} | العلامات: ${JSON.stringify(marksByLesson)} | تسلسل الدروس: ${order.join(' ')}`)
console.log(`نجح ${passed} فحصاً، وفشل ${failures.length}`)
if (failures.length) {
  console.log(failures.map((f) => `  ✗ ${f}`).join('\n'))
  process.exitCode = 1
}
