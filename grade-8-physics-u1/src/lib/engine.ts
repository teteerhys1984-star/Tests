/* =====================================================================
 * محرك الاختبار — التخزين المعزول، تحليل الأعداد، التصحيح، والتقرير النصي
 * ===================================================================== */
import {
  CURRENT_ATTEMPT_KEY,
  EXAM_DURATION_SEC,
  EXAM_ID,
  EXAM_TITLE,
  HISTORY_KEY,
  MUTE_KEY,
} from '../config'
import {
  ALL_PARTS,
  AUTO_MAX,
  EXAM_META,
  MANUAL_MAX,
  QUESTIONS,
  TOTAL_MARKS,
  partLabelPlain,
  qMarks,
  type ExamPart,
  type ExamQuestion,
} from '../data/questions'
import { lessonOverlaps, lessonTotals, overlapSummaryNote } from './lessons'
import { plain, texPlain } from './tex'

export type AnswersMap = Record<string, string>
export type ManualScoresMap = Record<string, number>

export interface PartGrade {
  manual: boolean
  answered: boolean
  /** null لبنود المراجعة اليدوية قبل أن يقيّمها المعلم */
  earned: number | null
  /** null للبنود اليدوية أو غير المجابة */
  ok: boolean | null
}

export interface QuestionGrade {
  qn: number
  qid: string
  max: number
  autoMax: number
  manualMax: number
  earned: number
  knownMax: number
  manualPending: number
}

export interface ExamResult {
  autoScore: number
  manualGiven: number
  manualGradedMax: number
  manualPending: number
  /** العلامة المحصَّلة حتى الآن (autoScore + manualGiven) */
  knownEarned: number
  /** العلامة العظمى للجزء المصحَّح فقط (AUTO_MAX + manualGradedMax) */
  knownMax: number
  /** النسبة المئوية على الجزء المصحَّح فقط (كما في المصدر) */
  knownPct: number
  /** النسبة المئوية من العلامة الكلية للاختبار (TOTAL_MARKS = 50) — مطابقة لـ Google Sheets */
  totalPct: number
  correct: number
  wrong: number
  skipped: number
  manualAnsweredPending: number
  manualUnansweredPending: number
  perPart: Record<string, PartGrade>
  questions: QuestionGrade[]
}

export interface Attempt {
  id: string
  examId: string
  name: string
  startedAt: number
  deadline: number
  answers: AnswersMap
  manual: ManualScoresMap
  curIndex: number
  submitted: boolean
  submittedAt?: number
  timeTaken?: number
}

export const round2 = (v: number): number => Math.round(v * 100) / 100

/** تنسيق عدد العلامات بالعربية بدقة (علامة / علامتان / علامات) */
export function marksWordAr(m: number): string {
  if (m === 1) return 'علامة'
  if (m === 2) return 'علامتان'
  if (m >= 3 && m <= 10) return 'علامات'
  return 'علامة'
}

export function newAttemptId(): string {
  try {
    const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto
    if (c && typeof c.randomUUID === 'function') return c.randomUUID()
  } catch {
    /* متصفح قديم */
  }
  const rand = () => Math.random().toString(36).slice(2, 10)
  return `${Date.now()}-${rand()}${rand()}`
}

/**
 * تحليل الإجابة الرقمية مع دعم الأرقام العربية/الفارسية والفاصلة العشرية والوحدات الشائعة
 * ورفض التعبيرات غير الصالحة مثل "10-5" أو "30 40" أو "abc".
 */
export function parseNum(v: unknown): number {
  if (typeof v === 'number') return Number.isFinite(v) ? v : NaN
  if (v == null) return NaN
  let s = String(v).trim()
  if (!s) return NaN
  // تحويل الأرقام العربية-الهندية والفارسية إلى 0-9
  s = s.replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660))
  s = s.replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x6f0))
  // تحويل علامة السالب اليونيكود
  s = s.replace(/[\u2212\u2013]/g, '-')
  // إزالة الوحدات الشائعة في نهاية النص (N, cm, m, نيوتن, سم, م)
  s = s.replace(/\s*(cm|mm|km|m|n|نيوتن|سم|متر)\s*$/i, '').trim()
  // توحيد الفاصلة العشرية العربية وإزالة فواصل الآلاف
  s = s.replace(/[\u066B\u060C]/g, '.')
  if (/^[+-]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) {
    s = s.replace(/,/g, '')
  } else if (/^[+-]?\d+,\d+$/.test(s)) {
    s = s.replace(',', '.')
  }
  s = s.replace(/[\u066C]/g, '').trim()
  if (!/^[+-]?(\d+(\.\d+)?|\.\d+)$/.test(s)) return NaN
  const n = Number(s)
  return Number.isFinite(n) ? n : NaN
}

export function isPartAnswered(p: ExamPart, answers: AnswersMap): boolean {
  const v = answers[p.id]
  if (p.type === 'mcq') return v === 'A' || v === 'B' || v === 'C' || v === 'D'
  if (p.type === 'tf') return v === 'T' || v === 'F'
  if (p.type === 'num') return v != null && String(v).trim() !== '' && Number.isFinite(parseNum(v))
  if (p.type === 'select') {
    if (v == null || String(v).trim() === '') return false
    const idx = Number(v)
    return Number.isInteger(idx) && idx >= 0 && idx < p.options.length
  }
  if (p.type === 'text') return v != null && String(v).trim().length > 0
  return false
}

export function questionAnsweredCount(q: ExamQuestion, answers: AnswersMap): number {
  return q.parts.filter((p) => isPartAnswered(p, answers)).length
}

export function totalAnsweredCount(answers: AnswersMap): number {
  return ALL_PARTS.filter((p) => isPartAnswered(p, answers)).length
}

export function gradePart(
  p: ExamPart,
  answers: AnswersMap,
  manual: ManualScoresMap = {},
): PartGrade {
  const v = answers[p.id]
  const answered = isPartAnswered(p, answers)
  if (p.manual) {
    const rawGiven = manual[p.id]
    const given =
      typeof rawGiven === 'number' && Number.isFinite(rawGiven)
        ? round2(Math.max(0, Math.min(p.marks, rawGiven)))
        : null
    return { manual: true, answered, earned: given, ok: null }
  }
  if (!answered) return { manual: false, answered: false, earned: 0, ok: null }
  let ok = false
  if (p.type === 'mcq' || p.type === 'tf') ok = v === p.answer
  else if (p.type === 'num') {
    const x = parseNum(v)
    ok = Number.isFinite(x) && Math.abs(x - p.answer) <= p.tol
  } else if (p.type === 'select') {
    ok = String(v) === String(p.answer)
  }
  return { manual: false, answered: true, earned: ok ? p.marks : 0, ok }
}

export function computeResult(
  answers: AnswersMap,
  manual: ManualScoresMap = {},
): ExamResult {
  let autoScore = 0
  let manualGiven = 0
  let manualGradedMax = 0
  let manualPending = 0
  let correct = 0
  let wrong = 0
  let skipped = 0
  let manualAnsweredPending = 0
  let manualUnansweredPending = 0
  const perPart: Record<string, PartGrade> = {}
  const questions: QuestionGrade[] = []

  for (const q of QUESTIONS) {
    let qEarned = 0
    let qKnownMax = 0
    let qAutoMax = 0
    let qManualMax = 0
    let qPending = 0

    for (const p of q.parts) {
      const g = gradePart(p, answers, manual)
      perPart[p.id] = g
      if (p.manual) {
        qManualMax += p.marks
        if (g.earned !== null) {
          manualGiven += g.earned
          manualGradedMax += p.marks
          qEarned += g.earned
          qKnownMax += p.marks
        } else {
          manualPending += p.marks
          qPending += p.marks
          if (g.answered) manualAnsweredPending++
          else manualUnansweredPending++
        }
      } else {
        qAutoMax += p.marks
        const pts = g.earned ?? 0
        autoScore += pts
        qEarned += pts
        qKnownMax += p.marks
        if (!g.answered) skipped++
        else if (g.ok) correct++
        else wrong++
      }
    }

    questions.push({
      qn: q.n,
      qid: q.id,
      max: qMarks(q),
      autoMax: qAutoMax,
      manualMax: qManualMax,
      earned: round2(qEarned),
      knownMax: round2(qKnownMax),
      manualPending: round2(qPending),
    })
  }

  autoScore = round2(autoScore)
  manualGiven = round2(manualGiven)
  manualGradedMax = round2(manualGradedMax)
  manualPending = round2(manualPending)
  const knownEarned = round2(autoScore + manualGiven)
  const knownMax = round2(AUTO_MAX + manualGradedMax)
  const knownPct = knownMax > 0 ? Math.round((knownEarned / knownMax) * 100) : 0
  const totalPct = TOTAL_MARKS > 0 ? Math.round((knownEarned / TOTAL_MARKS) * 100) : 0

  return {
    autoScore,
    manualGiven,
    manualGradedMax,
    manualPending,
    knownEarned,
    knownMax,
    knownPct,
    totalPct,
    correct,
    wrong,
    skipped,
    manualAnsweredPending,
    manualUnansweredPending,
    perPart,
    questions,
  }
}

export function gradeLabelAr(pct: number): string {
  if (pct >= 95) return 'ممتاز'
  if (pct >= 85) return 'جيد جداً'
  if (pct >= 75) return 'جيد'
  if (pct >= 65) return 'مقبول'
  if (pct >= 50) return 'ضعيف'
  return 'يحتاج إلى دعم'
}

export function studentAnswerPlain(p: ExamPart, answers: AnswersMap): string {
  const v = answers[p.id]
  if (v == null || String(v).trim() === '') return 'لم يُجب'
  if (p.type === 'mcq') {
    const o = p.options.find((x) => x.c === v)
    return `${v}) ${plain(o?.t ?? '')}`
  }
  if (p.type === 'tf') return v === 'T' ? 'صواب' : 'خطأ'
  if (p.type === 'num') {
    const pn = parseNum(v)
    return `${Number.isFinite(pn) ? pn : v} ${texPlain(p.unit)}`
  }
  if (p.type === 'select') return p.options[Number(v)] ?? String(v)
  return String(v)
}

export function correctAnswerPlain(p: ExamPart): string {
  if (p.type === 'mcq') {
    const o = p.options.find((x) => x.c === p.answer)
    return `${p.answer}) ${plain(o?.t ?? '')}`
  }
  if (p.type === 'tf') return p.answer === 'T' ? 'صواب' : 'خطأ'
  if (p.type === 'num') return `${p.answer} ${texPlain(p.unit)}`
  if (p.type === 'select') return p.options[p.answer] ?? ''
  return plain(p.model)
}

export function formatClockParts(sec: number): string {
  const s = Math.max(0, Math.floor(sec))
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${m < 10 ? '0' : ''}${m}:${r < 10 ? '0' : ''}${r}`
}

export function remainingSecOf(att: Attempt | null, now = Date.now()): number {
  if (!att) return EXAM_DURATION_SEC
  return Math.max(0, Math.round((att.deadline - now) / 1000))
}

export function buildReport(att: Attempt, precomputed?: ExamResult): string {
  const res = precomputed ?? computeResult(att.answers, att.manual)
  const submittedAt = att.submittedAt ?? Date.now()
  const timeTaken = Math.max(0, Math.floor(att.timeTaken ?? 0))
  const lessons = lessonTotals(res)
  const overlaps = lessonOverlaps()

  const L: string[] = []
  L.push('══════════════════════════════════════════════')
  L.push(`تقرير اختبار الفيزياء — الصف الثامن (${EXAM_TITLE})`)
  L.push('الوحدة الأولى: الحركة والقوى — الدرس الأول (ص 55–62) والدرس الثاني (ص 63–70)')
  L.push(`إعداد: ${EXAM_META.author} — ${EXAM_META.phone}`)
  L.push('══════════════════════════════════════════════')
  L.push(`معرّف الاختبار: ${EXAM_ID}`)
  L.push(`معرّف المحاولة: ${att.id}`)
  L.push(`اسم الطالب: ${att.name}`)
  L.push(`تاريخ التسليم: ${new Date(submittedAt).toISOString()}`)
  L.push(
    `الزمن المستغرق: ${Math.floor(timeTaken / 60)} دقيقة و ${timeTaken % 60} ثانية (من ${EXAM_META.durationMin} دقيقة)`,
  )
  L.push('')
  L.push('── النتيجة ──')
  L.push(
    `العلامة من إجمالي الاختبار: ${res.knownEarned} / ${TOTAL_MARKS} (${res.totalPct}%) — ${gradeLabelAr(res.totalPct)}`,
  )
  L.push(`التصحيح الآلي: ${res.autoScore} / ${AUTO_MAX}`)
  L.push(
    `المراجعة اليدوية: ${
      res.manualPending > 0
        ? `${res.manualGiven} / ${MANUAL_MAX} (متبقٍ ${res.manualPending} ${marksWordAr(res.manualPending)} بانتظار المعلم)`
        : `${res.manualGiven} / ${MANUAL_MAX} (مكتملة)`
    }`,
  )
  L.push(`العلامة المعروفة (الجزء المصحَّح فقط): ${res.knownEarned} / ${res.knownMax} (${res.knownPct}%)`)
  L.push(`العلامة الكلية للاختبار: ${TOTAL_MARKS}`)
  L.push(
    `التصحيح الآلي — صحيحة: ${res.correct} | خاطئة: ${res.wrong} | غير مجابة: ${res.skipped}`,
  )
  L.push('')
  L.push('── توزيع العلامات على الدروس ──')
  for (const lt of lessons) {
    L.push(
      `• ${lt.fullTitle} (ص ${lt.pages}): ${lt.awarded} / ${lt.max}  [حصرية: ${lt.exclusiveMax} + مشتركة: ${lt.sharedMax} | الأسئلة: ${lt.questionNums.join('، ')}]`,
    )
  }
  if (overlaps.length > 0) {
    L.push(overlapSummaryNote())
  }
  L.push('')

  QUESTIONS.forEach((q) => {
    L.push('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    L.push(`السؤال ${q.n} — ${q.topic}  [${qMarks(q)} ${marksWordAr(qMarks(q))}]`)
    L.push(
      `المرجع: ${q.lesson === 1 ? 'الدرس الأول' : q.lesson === 2 ? 'الدرس الثاني' : 'الدرسان معاً'} ص ${q.pages} | ${q.refs.join(' | ')}`,
    )
    L.push(plain(q.intro))
    for (const p of q.parts) {
      const g = res.perPart[p.id]
      const label = partLabelPlain(q, p)
      L.push('')
      L.push(
        `  (${label}) [${p.marks} ${marksWordAr(p.marks)}${p.manual ? ' — مراجعة المعلم' : ''}] ${plain(p.text)}`,
      )
      L.push(`      إجابة الطالب: ${studentAnswerPlain(p, att.answers)}`)
      L.push(`      ${p.manual ? 'الإجابة النموذجية' : 'الإجابة الصحيحة'}: ${correctAnswerPlain(p)}`)
      if (p.manual) {
        L.push(
          `      التقييم اليدوي: ${g.earned !== null ? `${g.earned} / ${p.marks}` : 'بانتظار مراجعة المعلم'}`,
        )
        if (p.type === 'text' && p.rubric.length) {
          L.push(`      سلم التقييم: ${p.rubric.map(plain).join(' | ')}`)
        }
      } else {
        L.push(
          `      العلامة: ${g.earned ?? 0} / ${p.marks}${
            !g.answered ? ' (غير مجاب)' : g.ok ? ' (صحيح)' : ' (خطأ)'
          }`,
        )
      }
      L.push('      الحل:')
      for (const s of p.solution) {
        L.push(`        • ${plain(s)}`)
      }
    }
    L.push('')
  })

  L.push('══════════════════════════════════════════════')
  L.push('نهاية التقرير — أُنشئ محلياً من تطبيق الاختبار المستقل.')
  return '\uFEFF' + L.join('\r\n')
}

export function downloadReport(att: Attempt, result?: ExamResult): void {
  const txt = buildReport(att, result)
  const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' })
  const safe =
    (att.name || 'طالب')
      .replace(/[\\/:*?"<>|]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .slice(0, 40) || 'طالب'
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `تقرير-اختبار-الفيزياء-${safe}.txt`
  document.body.appendChild(a)
  a.click()
  setTimeout(() => {
    URL.revokeObjectURL(url)
    a.remove()
  }, 400)
}

/* ---------------- Isolated localStorage helpers ---------------- */
export function loadCurrentAttempt(): Attempt | null {
  try {
    const raw = window.localStorage.getItem(CURRENT_ATTEMPT_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<Attempt>
    if (!parsed || typeof parsed !== 'object' || typeof parsed.name !== 'string') return null
    if (parsed.examId && parsed.examId !== EXAM_ID) return null
    return {
      id: typeof parsed.id === 'string' && parsed.id ? parsed.id : newAttemptId(),
      examId: EXAM_ID,
      name: parsed.name,
      startedAt: typeof parsed.startedAt === 'number' ? parsed.startedAt : Date.now(),
      deadline:
        typeof parsed.deadline === 'number'
          ? parsed.deadline
          : Date.now() + EXAM_DURATION_SEC * 1000,
      answers: parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
      manual: parsed.manual && typeof parsed.manual === 'object' ? parsed.manual : {},
      curIndex: typeof parsed.curIndex === 'number' ? parsed.curIndex : 0,
      submitted: Boolean(parsed.submitted),
      submittedAt: typeof parsed.submittedAt === 'number' ? parsed.submittedAt : undefined,
      timeTaken: typeof parsed.timeTaken === 'number' ? parsed.timeTaken : undefined,
    }
  } catch {
    return null
  }
}

export function saveCurrentAttempt(att: Attempt): void {
  try {
    window.localStorage.setItem(CURRENT_ATTEMPT_KEY, JSON.stringify(att))
  } catch {
    /* التخزين غير متاح */
  }
}

export function clearCurrentAttempt(): void {
  try {
    window.localStorage.removeItem(CURRENT_ATTEMPT_KEY)
  } catch {
    /* التخزين غير متاح */
  }
}

export function loadHistory(): Attempt[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as Attempt[]) : []
  } catch {
    return []
  }
}

export function upsertHistory(att: Attempt): Attempt[] {
  const hist = loadHistory()
  const idx = hist.findIndex((a) => a.id === att.id)
  if (idx >= 0) hist[idx] = att
  else hist.push(att)
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(hist))
  } catch {
    /* التخزين غير متاح */
  }
  return hist
}

export function clearHistory(): void {
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify([]))
  } catch {
    /* التخزين غير متاح */
  }
}

export function loadMuted(): boolean {
  try {
    return window.localStorage.getItem(MUTE_KEY) === 'true'
  } catch {
    return false
  }
}

export function saveMuted(muted: boolean): void {
  try {
    window.localStorage.setItem(MUTE_KEY, muted ? 'true' : 'false')
  } catch {
    /* التخزين غير متاح */
  }
}

export interface SelfCheckItem {
  name: string
  pass: boolean
  detail: string
}

export function runSelfChecks(): SelfCheckItem[] {
  const checks: SelfCheckItem[] = []
  const add = (name: string, pass: boolean, detail = '') =>
    checks.push({ name, pass: Boolean(pass), detail })

  add('عدد الأسئلة الرئيسية = 10 بالضبط', QUESTIONS.length === 10, `الفعلي: ${QUESTIONS.length}`)
  add(
    'مجموع العلامات = 50 (آلي 43 + يدوي 7)',
    TOTAL_MARKS === 50 && AUTO_MAX === 43 && MANUAL_MAX === 7,
    `${TOTAL_MARKS} / ${AUTO_MAX} / ${MANUAL_MAX}`,
  )
  const mcqOk = ALL_PARTS.filter((p) => p.type === 'mcq').every(
    (p) =>
      p.options.length === 4 &&
      p.options.map((o) => o.c).join('') === 'ABCD' &&
      'ABCD'.includes(p.answer),
  )
  add('كل اختيار من متعدد بأربعة خيارات A B C D ومفتاح صالح', mcqOk)
  add(
    'كل فرع يملك حلاً مفصلاً، وكل بند يدوي يملك سلماً وإجابة نموذجية',
    ALL_PARTS.every(
      (p) =>
        p.solution.length > 0 &&
        (!p.manual || (p.type === 'text' && p.rubric.length > 0 && p.model.length > 0)),
    ),
  )
  const arith = [
    Math.hypot(6, 8) === 10,
    Math.hypot(30, 40) === 50,
    20 + 30 === 50,
    20 * 30 === 30 * 20,
    1500 / 50 === 30,
    45 - 25 === 20,
    45 * 50 === 25 * 90,
    1000 / 20 === 50,
    90 - 50 === 40,
    70 - 40 === 30,
    40 * 15 === 30 * 20,
    600 / 30 === 20,
    15 + 20 === 35,
    10 * 30 === 30 * 10,
    1200 / 40 === 30,
    40 - 30 === 10,
  ]
  add(
    'التحقق الحسابي من كل مسألة (قوانين، تعويض، نتائج، فروق مسافات)',
    arith.every(Boolean),
    `${arith.filter(Boolean).length} / ${arith.length}`,
  )
  const numKeys: Record<string, number> = {
    q1e: 30,
    q2c: 10,
    q4b: 20,
    q4f: 50,
    q5a: 30,
    q5b: 40,
    q5d: 50,
    q8a: 30,
    q8c: 20,
    q8d: 35,
    q10b: 30,
  }
  add(
    'مفاتيح الحقول الرقمية مطابقة للقيم المحسوبة',
    Object.entries(numKeys).every(([k, val]) => {
      const p = ALL_PARTS.find((x) => x.id === k)
      return p?.type === 'num' && p.answer === val
    }),
  )
  const dataStr = JSON.stringify(QUESTIONS)
  add(
    'لا أرقام هندية (U+0660..U+06F9) في بيانات الأسئلة — الأرقام 0-9 فقط',
    !/[\u0660-\u0669\u06F0-\u06F9]/.test(dataStr),
  )
  const q3Children = ALL_PARTS.filter((p) => p.childOf && p.id.startsWith('q3'))
  add(
    'لا تلميحات مسرِّبة للإجابة في فروع السؤال 3',
    q3Children.length === 4 &&
      q3Children.every((p) => !p.text.includes('الخاطئة أعلاه') && p.text.includes('إن كانت خاطئة')),
  )
  const seq = QUESTIONS.map((q) => q.lesson).join(',')
  add(
    'ترتيب الأسئلة مخلوط بين الدرسين (مطابق للمصدر)',
    seq === '2,1,0,2,1,0,1,2,0,2',
    seq,
  )
  const lCheck = lessonTotals(computeResult({}))
  const sharedSum = lessonOverlaps().reduce((s, o) => s + o.marks, 0)
  add(
    'توزيع الدروس بلا تكرار في المجموع النهائي (30 + 36 - 16 = 50)',
    lCheck[0].max === 30 && lCheck[1].max === 36 && sharedSum === 16 && 30 + 36 - 16 === TOTAL_MARKS,
    `د1=${lCheck[0].max} | د2=${lCheck[1].max} | مشترك=${sharedSum} | كلي=${TOTAL_MARKS}`,
  )
  return checks
}
