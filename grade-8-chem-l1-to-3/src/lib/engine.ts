/* =====================================================================
   محرك الاختبار: التصحيح، العلامات الجزئية، الحفظ المعزول، الصوت، التقرير
   ===================================================================== */
import { ATTEMPTS_KEY, PREFS_KEY, PROGRESS_KEY } from '../config'
import { QUESTIONS, TOTAL_MARKS, EXAM, type Question } from '../data/questions'
import { lessonTotals, overlapSummaryNote } from './lessons'

/* ---------------- نموذج الأوراق القابلة للتصحيح ---------------- */
export interface Leaf {
  key: string
  qn: number
  branchId: string
  kind: 'pick' | 'num' | 'tf'
  marks: number
  correct: number | boolean
  choices?: string[]
  label: string
}

const cleanMarks = (m: number) => Math.round(m * 100) / 100

export function buildLeaves(questions: Question[] = QUESTIONS): Leaf[] {
  const leaves: Leaf[] = []
  for (const q of questions) {
    for (const b of q.branches) {
      const base = { qn: q.n, branchId: b.id }
      const key = (s: string) => `${q.n}.${b.id}.${s}`
      if (b.kind === 'mcq') {
        leaves.push({ ...base, key: key('0'), kind: 'pick', marks: b.marks, correct: b.correct, choices: b.choices, label: b.prompt })
      } else if (b.kind === 'num') {
        leaves.push({ ...base, key: key('0'), kind: 'num', marks: b.marks, correct: b.answer, label: b.prompt })
      } else if (b.kind === 'tf') {
        const per = cleanMarks(b.marks / b.statements.length)
        b.statements.forEach((s, i) =>
          leaves.push({ ...base, key: key(String(i)), kind: 'tf', marks: per, correct: s.answer, label: s.text }),
        )
      } else if (b.kind === 'match') {
        const per = cleanMarks(b.marks / b.left.length)
        b.left.forEach((l, i) =>
          leaves.push({ ...base, key: key(String(i)), kind: 'pick', marks: per, correct: b.mapping[i], choices: b.right, label: l }),
        )
      } else if (b.kind === 'cells') {
        const total = b.rows.reduce((s, r) => s + r.cells.length, 0)
        const per = cleanMarks(b.marks / total)
        b.rows.forEach((r, ri) =>
          r.cells.forEach((c, ci) => {
            const colName = b.columns[1 + r.given.length + ci] ?? b.columns[r.given.length + ci] ?? ''
            const label = `${r.label} — ${colName}`
            if ('num' in c) leaves.push({ ...base, key: key(`${ri}.${ci}`), kind: 'num', marks: per, correct: c.num, label })
            else leaves.push({ ...base, key: key(`${ri}.${ci}`), kind: 'pick', marks: per, correct: c.correct, choices: c.choices, label })
          }),
        )
      } else if (b.kind === 'builder') {
        const per = cleanMarks(b.marks / 3)
        leaves.push({ ...base, key: key('x'), kind: 'num', marks: per, correct: b.x, label: `العدد السفلي بعد $\\mathrm{${b.cation}}$` })
        leaves.push({ ...base, key: key('y'), kind: 'num', marks: per, correct: b.y, label: `العدد السفلي بعد $\\mathrm{${b.anion}}$` })
        leaves.push({ ...base, key: key('br'), kind: 'pick', marks: per, correct: b.brackets ? 0 : 1, choices: ['نعم، لأن الجذر يتكرر', 'لا حاجة إلى أقواس'], label: 'هل تحتاج الصيغة أقواساً حول الجذر؟' })
      }
    }
  }
  return leaves
}

export const LEAVES = buildLeaves()
export const TOTAL_LEAVES = LEAVES.length
export const TOTAL_BRANCHES = QUESTIONS.reduce((s, q) => s + q.branches.length, 0)

/* ---------------- الإجابات والتصحيح ---------------- */
export type Answers = Record<string, string>

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩'
export function normalizeNum(raw: string): string {
  return raw
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[\s،٫]/g, '')
    .replace(/,/g, '.')
    .replace(/^\+/, '')
}

export type LeafStatus = 'correct' | 'wrong' | 'unanswered'

export function leafStatus(leaf: Leaf, raw: string | undefined): LeafStatus {
  if (raw === undefined || raw === '') return 'unanswered'
  if (leaf.kind === 'num') {
    const v = Number(normalizeNum(raw))
    return Number.isFinite(v) && Math.abs(v - (leaf.correct as number)) < 1e-9 ? 'correct' : 'wrong'
  }
  if (leaf.kind === 'tf') return (raw === 'true') === (leaf.correct as boolean) ? 'correct' : 'wrong'
  return Number(raw) === (leaf.correct as number) ? 'correct' : 'wrong'
}

export interface BranchResult {
  id: string
  earned: number
  marks: number
  leaves: { leaf: Leaf; status: LeafStatus; earned: number; raw: string | undefined }[]
}
export interface QuestionResult {
  qn: number
  earned: number
  marks: number
  branches: BranchResult[]
}
export interface ExamResult {
  total: number
  totalMarks: number
  pct: number
  counts: { correct: number; wrong: number; unanswered: number }
  questions: QuestionResult[]
}

export function grade(answers: Answers): ExamResult {
  const questions: QuestionResult[] = QUESTIONS.map((q) => {
    const branches: BranchResult[] = q.branches.map((b) => {
      const ls = LEAVES.filter((l) => l.qn === q.n && l.branchId === b.id).map((leaf) => {
        const raw = answers[leaf.key]
        const status = leafStatus(leaf, raw)
        return { leaf, status, earned: status === 'correct' ? leaf.marks : 0, raw }
      })
      return { id: b.id, earned: cleanMarks(ls.reduce((s, l) => s + l.earned, 0)), marks: b.marks, leaves: ls }
    })
    return { qn: q.n, earned: cleanMarks(branches.reduce((s, b) => s + b.earned, 0)), marks: q.marks, branches }
  })
  const total = cleanMarks(questions.reduce((s, q) => s + q.earned, 0))
  const counts = { correct: 0, wrong: 0, unanswered: 0 }
  for (const q of questions) for (const b of q.branches) for (const l of b.leaves) counts[l.status]++
  const pct = TOTAL_MARKS ? Math.round((total / TOTAL_MARKS) * 10000) / 100 : 0
  return { total, totalMarks: TOTAL_MARKS, pct, counts, questions }
}

export function answeredCount(answers: Answers): number {
  return LEAVES.filter((l) => answers[l.key] !== undefined && answers[l.key] !== '').length
}

export function questionProgress(q: Question, answers: Answers): 'full' | 'partial' | 'none' {
  const ls = LEAVES.filter((l) => l.qn === q.n)
  const done = ls.filter((l) => answers[l.key] !== undefined && answers[l.key] !== '').length
  return done === 0 ? 'none' : done === ls.length ? 'full' : 'partial'
}

export function branchProgress(qn: number, branchId: string, answers: Answers): 'full' | 'partial' | 'none' {
  const ls = LEAVES.filter((l) => l.qn === qn && l.branchId === branchId)
  const done = ls.filter((l) => answers[l.key] !== undefined && answers[l.key] !== '').length
  return done === 0 ? 'none' : done === ls.length ? 'full' : 'partial'
}

/* ---------------- الحفظ المحلي المعزول بـ EXAM_ID ---------------- */
export interface Progress {
  name: string
  startedAt: number
  answers: Answers
  index: number
}
export interface Attempt {
  id: string
  name: string
  startedAt: number
  submittedAt: number
  elapsedSec: number
  answers: Answers
  total: number
  pct: number
}
export interface Prefs {
  muted: boolean
}

function read<T>(key: string): T | null {
  try {
    const s = localStorage.getItem(key)
    return s ? (JSON.parse(s) as T) : null
  } catch {
    return null
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* مساحة ممتلئة أو وضع خاص — نتجاهل بصمت */
  }
}

export const loadProgress = () => read<Progress>(PROGRESS_KEY)
export const saveProgress = (p: Progress) => write(PROGRESS_KEY, p)
export const clearProgress = () => {
  try {
    localStorage.removeItem(PROGRESS_KEY)
  } catch {
    /* ignore */
  }
}
export const loadAttempts = () => read<Attempt[]>(ATTEMPTS_KEY) ?? []
export const saveAttempt = (a: Attempt) => {
  const all = loadAttempts().filter((x) => x.id !== a.id)
  all.unshift(a)
  write(ATTEMPTS_KEY, all.slice(0, 200))
}
export const deleteAttempt = (id: string) => write(ATTEMPTS_KEY, loadAttempts().filter((a) => a.id !== id))
export const loadPrefs = () => read<Prefs>(PREFS_KEY) ?? { muted: false }
export const savePrefs = (p: Prefs) => write(PREFS_KEY, p)

export function remainingSec(startedAt: number): number {
  return Math.max(0, EXAM.durationSec - Math.floor((Date.now() - startedAt) / 1000))
}

export function fmtTime(sec: number): string {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

/* ---------------- أصوات محلية (WebAudio) ---------------- */
let ctx: AudioContext | null = null
function audio(): AudioContext | null {
  try {
    if (!ctx) ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}
function tone(freq: number, at: number, dur: number, gain = 0.08) {
  const ac = audio()
  if (!ac) return
  const o = ac.createOscillator()
  const g = ac.createGain()
  o.type = 'sine'
  o.frequency.value = freq
  g.gain.setValueAtTime(0.0001, ac.currentTime + at)
  g.gain.exponentialRampToValueAtTime(gain, ac.currentTime + at + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur)
  o.connect(g).connect(ac.destination)
  o.start(ac.currentTime + at)
  o.stop(ac.currentTime + at + dur + 0.05)
}
export function playStart(muted: boolean) {
  if (muted) return
  tone(523.25, 0, 0.22)
  tone(783.99, 0.14, 0.3)
}
export function playSubmit(muted: boolean) {
  if (muted) return
  tone(523.25, 0, 0.18)
  tone(659.25, 0.12, 0.18)
  tone(783.99, 0.24, 0.34)
}

/* ---------------- تحويل TeX إلى نص للتقرير وبيانات الإرسال ---------------- */
export function texToPlain(tex: string): string {
  return tex
    .replace(/(?:\{\})?\^\{(\d+)\}_\{(\d+)\}\\mathrm\{([A-Za-z]+)\}/g, '($1/$2)$3')
    .replace(/\\mathrm\{([^{}]*)\}/g, '$1')
    .replace(/\\text\{([^{}]*)\}/g, '$1')
    .replace(/\^\{([^{}]*)\}/g, '^$1')
    .replace(/_\{([^{}]*)\}/g, '$1')
    .replace(/\^(\w)/g, '^$1')
    .replace(/_(\w)/g, '$1')
    .replace(/\\times/g, '×')
    .replace(/\\rightarrow/g, '→')
    .replace(/\\neq/g, '≠')
    .replace(/\\equiv/g, '≡')
    .replace(/\\%/g, '%')
    .replace(/\\[a-zA-Z]+/g, '')
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export function richToPlain(s: string): string {
  return s
    .split('$')
    .map((p, i) => (i % 2 === 1 ? texToPlain(p) : p))
    .join('')
}

export function leafStudentPlain(leaf: Leaf, raw: string | undefined): string {
  if (raw === undefined || raw === '') return 'بدون إجابة'
  if (leaf.kind === 'tf') return raw === 'true' ? 'صواب' : 'خطأ'
  if (leaf.kind === 'pick') return richToPlain(leaf.choices?.[Number(raw)] ?? '')
  return normalizeNum(raw)
}

export function leafCorrectPlain(leaf: Leaf): string {
  if (leaf.kind === 'tf') return leaf.correct ? 'صواب' : 'خطأ'
  if (leaf.kind === 'pick') return richToPlain(leaf.choices?.[leaf.correct as number] ?? '')
  return String(leaf.correct)
}

/* ---------------- تقرير TXT ---------------- */
export function buildReport(att: Attempt, result: ExamResult): string {
  const L: string[] = []
  const date = new Date(att.submittedAt)
  const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
  const lessons = lessonTotals(result)
  L.push('تقرير نتيجة اختبار الكيمياء التفاعلي — الصف الثامن الأساسي (Grade 8 Chem L1-3)')
  L.push('الوحدة الأولى: الذرّة والعنصر (ص3–12)، الروابط الكيميائية (ص13–17)، صيغة المركّبات (ص18–23)')
  L.push('='.repeat(64))
  L.push(`اسم الطالب: ${att.name}`)
  L.push(`تاريخ التسليم: ${dateStr}`)
  L.push(`الوقت المستغرق: ${fmtTime(att.elapsedSec)}`)
  L.push(`العلامة النهائية: ${att.total} من ${TOTAL_MARKS}`)
  L.push(`النسبة المئوية: ${Math.round(att.pct)}%`)
  L.push(`الإجابات الصحيحة: ${result.counts.correct} | الخاطئة: ${result.counts.wrong} | غير المجابة: ${result.counts.unanswered}`)
  L.push('-'.repeat(64))
  L.push('توزيع العلامات حسب الدروس:')
  for (const lt of lessons) {
    L.push(`  - ${lt.fullTitle} (ص${lt.pages}): ${lt.awarded} من ${lt.max}`)
  }
  const note = overlapSummaryNote()
  if (note) L.push(`  ${note}`)
  L.push('='.repeat(64))
  for (const q of QUESTIONS) {
    const qr = result.questions.find((x) => x.qn === q.n)!
    L.push('')
    L.push(`السؤال ${q.n}: ${q.title} — العلامة ${qr.earned} من ${q.marks}`)
    L.push(`نص السؤال: ${richToPlain(q.stem)}`)
    for (const b of q.branches) {
      const br = qr.branches.find((x) => x.id === b.id)!
      L.push(`  الفرع (${b.id}) [${br.earned}/${b.marks}]: ${richToPlain(b.prompt)}`)
      for (const lr of br.leaves) {
        const ans = leafStudentPlain(lr.leaf, lr.raw)
        const correct = leafCorrectPlain(lr.leaf)
        const mark = lr.status === 'correct' ? '✓' : lr.status === 'wrong' ? '✗' : '—'
        L.push(`    ${mark} ${richToPlain(lr.leaf.label)}`)
        L.push(`      إجابة الطالب: ${ans} | الصحيحة: ${correct} | العلامة: ${lr.earned}/${lr.leaf.marks}`)
      }
      L.push(`    الحل: ${b.solution.map(richToPlain).join(' ← ')}`)
    }
  }
  L.push('')
  L.push('='.repeat(64))
  L.push('إعداد: المهندس سومر شاهين — 0930215022')
  return '\uFEFF' + L.join('\n')
}

export function downloadReport(att: Attempt, result: ExamResult) {
  const blob = new Blob([buildReport(att, result)], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `chemistry-result-${att.name.replace(/\s+/g, '-')}.txt`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export { EXAM, TOTAL_MARKS }
