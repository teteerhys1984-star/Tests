import { AR_LETTERS, QUESTIONS, TOTAL_BRANCHES, TOTAL_MARKS } from '../data'
import { EXAM_ID, EXAM_TITLE } from '../config'
import { gradeBranch, keyAnswer, rubric, scoreAll, type Scored } from '../lib/grade'
import { plain } from '../lib/math'
import { branchLessonTitles, lessonOverlap, lessonTotals } from '../lib/lessons'
import { gradeLabel } from '../lib/submit'
import type { Attempt } from '../lib/store'

const STATUS: Record<string, string> = { correct: 'صحيحة', partial: 'علامة جزئية', wrong: 'خاطئة', blank: 'غير مجابة' }
const line = '─'.repeat(40)
const elapsed = (attempt: Attempt) => {
  const seconds = Math.max(0, Math.floor((Date.parse(attempt.submitAt) - Date.parse(attempt.startAt)) / 1000))
  const hh = String(Math.floor(seconds / 3600)).padStart(2, '0')
  const mm = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0')
  const ss = String(seconds % 60).padStart(2, '0')
  return `${hh}:${mm}:${ss}`
}

export function buildReport(attempt: Attempt, sc?: Scored): string {
  const scored = sc ?? scoreAll(QUESTIONS, attempt.answers)
  const lessons = lessonTotals(scored)
  const overlaps = lessonOverlap()
  const out: string[] = [
    EXAM_TITLE,
    `EXAM_ID: ${EXAM_ID}`,
    `اسم الطالبة: ${attempt.name}`,
    `بداية الاختبار: ${attempt.startAt}`,
    `تسليم الاختبار: ${attempt.submitAt}`,
    `المدة (HH:MM:SS): ${elapsed(attempt)}`,
    `عدد الأسئلة الرئيسية: ${QUESTIONS.length}`,
    `عدد الفروع: ${TOTAL_BRANCHES}`,
    `العلامة النهائية: ${scored.total} / ${scored.max} (المصدر: ${TOTAL_MARKS})`,
    `النسبة المئوية: ${scored.pct}%`,
    `التقدير: ${gradeLabel(scored.pct)}`,
    `الأسئلة الكاملة: ${scored.fullQuestions} | الجزئية: ${scored.partialQuestions} | الخاطئة: ${scored.wrongQuestions}`,
    `الفروع الصحيحة: ${scored.ok} | الجزئية: ${scored.part} | الخاطئة: ${scored.wrong} | غير المجابة: ${scored.blank}`,
    '',
    'توزيع العلامات على الدروس (المصدر الموحّد للتقرير والنتائج وGoogle Sheets):',
    ...lessons.map((lesson) => `  ${lesson.title}: ${lesson.awarded} / ${lesson.max}`),
    `  مجموع توزيعات الدروس: ${lessons.reduce((sum, lesson) => sum + lesson.max, 0)}؛ مجموع الاختبار الفعلي: ${scored.max}.`,
    overlaps.length
      ? `  الأسئلة/الفروع المشتركة تُحتسب في كل درس مشمول، لذا يكون الفائض بسبب التداخل الحقيقي وليس خطأً.`
      : '  لا توجد فروع مشتركة بين الدروس.',
  ]
  if (overlaps.length) {
    out.push('  الفروع المشتركة:')
    overlaps.forEach((item) => out.push(`    السؤال ${item.question} — ${item.partId}: ${item.lessons.join(' + ')}`))
  }
  out.push(line)
  for (const question of QUESTIONS) {
    const questionScore = question.b.reduce((sum, branch) => sum + scored.per[branch.id].earned, 0)
    out.push('')
    out.push(`السؤال ${question.n} — (${Math.round(questionScore * 100) / 100} / ${question.b.length})`)
    out.push(plain(question.ctx))
    for (let i = 0; i < question.b.length; i++) {
      const branch = question.b[i]
      const result = scored.per[branch.id]
      out.push('')
      out.push(`  الفرع ${AR_LETTERS[i]} — ${STATUS[result.status]} (${result.earned} / 1)`)
      out.push(`  نص الفرع: ${plain(branch.p)}`)
      out.push(`  الدروس: ${branchLessonTitles(branch).join(' + ')}`)
      out.push(`  إجابة الطالبة: ${plain(result.student).replace(/\n/g, '\n     ')}`)
      out.push(`  الإجابة الصحيحة: ${plain(result.correct).replace(/\n/g, '\n     ')}`)
      out.push('  الشرح:')
      branch.sol.forEach((text, index) => out.push(`     ${index + 1}. ${plain(text)}`))
    }
  }
  out.push('')
  out.push(line)
  out.push('المهندس سومر شاهين — 0930215022')
  return out.join('\n')
}

export function teacherKeyText(): string {
  const out: string[] = [`${EXAM_TITLE} — مفاتيح الإجابات`, line]
  for (const question of QUESTIONS) {
    out.push('', `السؤال ${question.n}: ${plain(question.ctx)}`)
    question.b.forEach((branch, i) => {
      out.push(
        `  الفرع ${AR_LETTERS[i]} [${branch.src.u === 1 ? 'الوحدة الأولى' : 'الوحدة الثانية'} — ${branch.src.l} — ${branch.src.pg}]`,
        `  ${plain(branch.p)}`,
        `  مفتاح الإجابة: ${plain(gradeBranch(branch, keyAnswer(branch)).correct)}`,
      )
      rubric(branch).forEach((rule) => out.push('   معيار: ' + rule))
    })
  }
  return out.join('\n')
}

export function downloadTxt(name: string, text: string) {
  const blob = new Blob(['\uFEFF' + text], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  const safe = name.replace(/[\\/:*?"<>|\s]+/g, '_')
  anchor.href = url
  anchor.download = `نتيجة_Grade5_Math_U1U2_Model_A_${safe}.txt`
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
