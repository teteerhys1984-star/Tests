import { ALL_BRANCHES, LESSONS, QUESTIONS, TOTAL_MARKS } from '../data'
import { LETTERS } from '../data/types'
import { chemToTex, richToHtml } from './tex'

export interface Check {
  id: string
  label: string
  ok: boolean
  detail: string
}

function allRichStrings(): string[] {
  const out: string[] = []
  const figStrings = (f: { items: unknown[]; legend?: string } | undefined) => {
    if (!f) return
    if (f.legend) out.push(f.legend)
    for (const it of f.items as Record<string, unknown>[]) {
      if (typeof it.cap === 'string') out.push(it.cap)
      if (it.t === 'table') {
        for (const h of it.head as string[]) out.push(h)
        for (const r of it.rows as string[][]) out.push(...r)
      }
    }
  }
  for (const q of QUESTIONS) {
    if (q.stem) out.push(q.stem)
    figStrings(q.figure)
    for (const b of q.branches) {
      out.push(b.prompt, b.explanation, ...b.options.filter(Boolean), ...b.reasons)
      figStrings(b.figure)
      b.optionFigures?.forEach(figStrings)
    }
  }
  return out
}

/** يتحقق من بنية الاختبار والمعايير الإلزامية. يُستخدم في منطقة المعلم وفي سكربت الفحص. */
export function runChecks(): Check[] {
  const checks: Check[] = []
  const add = (id: string, label: string, ok: boolean, detail = '') => checks.push({ id, label, ok, detail })

  add('q12', 'عدد الأسئلة الرئيسية = 12', QUESTIONS.length === 12, `${QUESTIONS.length}`)
  add('q3each', 'لكل سؤال رئيسي 3 فروع بالضبط', QUESTIONS.every((q) => q.branches.length === 3), QUESTIONS.map((q) => q.branches.length).join(','))
  add('b36', 'مجموع الفروع = 36', ALL_BRANCHES.length === 36, `${ALL_BRANCHES.length}`)

  const perLesson = [1, 2, 3].map((n) => QUESTIONS.filter((q) => q.lesson === n).length)
  add('lesson4', 'أربعة أسئلة رئيسية لكل درس', perLesson.every((n) => n === 4), `الدرس 1: ${perLesson[0]} · الدرس 2: ${perLesson[1]} · الدرس 3: ${perLesson[2]}`)

  add(
    'opts',
    'لكل فرع أربعة خيارات A و B و C و D',
    ALL_BRANCHES.every(({ b }) => b.options.length === 4 && b.reasons.length === 4 && (b.optionFigures ? b.optionFigures.length === 4 : b.options.every((o) => o.trim().length > 0))),
    '',
  )
  add('one', 'إجابة صحيحة واحدة لكل فرع (حرف من A–D) مع تعليل لكل خيار', ALL_BRANCHES.every(({ b }) => LETTERS.includes(b.answer) && b.reasons.every((r) => r.trim().length > 5)), '')
  add(
    'reasonsPrefix',
    'تعليل الخيار الصحيح يبدأ بـ «صحيح» وتعليل كل خيار مشتت يبدأ بـ «خطأ»',
    ALL_BRANCHES.every(({ b }) => b.reasons.every((r, i) => r.startsWith(LETTERS[i] === b.answer ? 'صحيح' : 'خطأ'))),
    '',
  )
  add('sum100', 'مجموع علامات الفروع = 100', TOTAL_MARKS === 100, `${TOTAL_MARKS}`)
  add('marksPos', 'لكل فرع علامة صحيحة موجبة', ALL_BRANCHES.every(({ b }) => Number.isInteger(b.marks) && b.marks > 0), '')
  const ids = ALL_BRANCHES.map((x) => x.b.id)
  add('uniq', 'معرّفات الفروع فريدة', new Set(ids).size === ids.length, '')
  const nos = QUESTIONS.map((q) => q.no)
  add('nos', 'أرقام الأسئلة متسلسلة 1–12', nos.every((n, i) => n === i + 1), nos.join(','))

  const seq = QUESTIONS.map((q) => q.lesson)
  const sorted = [...seq].sort()
  const adjacent = seq.some((l, i) => i > 0 && seq[i - 1] === l)
  add('mixed', 'ترتيب الدروس مختلط (غير متسلسل ولا يتكرر درس متجاور)', JSON.stringify(seq) !== JSON.stringify(sorted) && !adjacent, `تسلسل الدروس: ${seq.join('-')}`)

  const dist: Record<string, number> = { A: 0, B: 0, C: 0, D: 0 }
  ALL_BRANCHES.forEach(({ b }) => dist[b.answer]++)
  add('dist', 'توزيع حروف الإجابات الصحيحة متوازن (9 لكل حرف)', Object.values(dist).every((n) => n === 9), `A:${dist.A} B:${dist.B} C:${dist.C} D:${dist.D}`)

  add('src', 'لكل فرع صفحة مرجعية وبنود سجل مصدر ومهارة', ALL_BRANCHES.every(({ b }) => b.page && b.ledger && b.skill && b.bookBasis), '')

  let renderOk = true
  let renderErr = ''
  try {
    for (const s of allRichStrings()) richToHtml(s)
  } catch (e) {
    renderOk = false
    renderErr = String(e)
  }
  add('katex', 'جميع الصيغ تُعرض بـ KaTeX دون أخطاء', renderOk, renderErr)

  // لا علامات $ أو أقواس غير معالجة تظهر في HTML الناتج
  let raw = false
  for (const s of allRichStrings()) {
    const html = richToHtml(s).replace(/<[^>]+>/g, '')
    if (/\$|\{\{|\}\}|\[\[|\]\]/.test(html)) raw = true
  }
  add('noraw', 'لا يظهر LaTeX خام ولا علامات $ في النص الناتج', !raw, '')

  const banned = /تلميح|hint|ملاحظة للحل|الدرس الأول|الدرس الثاني|الدرس الثالث/i
  const stu = ALL_BRANCHES.map(({ b, q }) => [q.stem, b.prompt, ...b.options].join(' ')).join(' ')
  add('nohint', 'نصوص الطالب (السؤال والخيارات) خالية من التلميحات وأسماء الدروس', !banned.test(stu), '')

  add('lessons', 'مصادر الدروس الثلاثة معرّفة بصفحاتها', LESSONS.length === 3 && LESSONS[0].pages === '3–12' && LESSONS[1].pages === '13–17' && LESSONS[2].pages === '18–23', '')
  void chemToTex
  return checks
}
