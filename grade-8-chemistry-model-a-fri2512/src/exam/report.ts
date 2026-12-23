import { richToText } from '../lib/chem'
import { EXAM_TITLE, QUESTIONS } from './questions'
import { formatMark, STATUS_TEXT } from './text'
import type { Attempt, Branch, BranchResult, ExamKey, ExamResult } from './types'

const RLM = '\u200f'
const LRM = '\u200e'

/** يعزل المقاطع اللاتينية (الصيغ والأرقام) حتى لا تنعكس داخل السطر العربي */
const isolate = (text: string) =>
  text.replace(/[A-Za-z0-9⁰¹²³⁴-⁹₀-₉(+][A-Za-z0-9⁰¹²³⁴-⁹₀-₉⁺⁻()=×+−\-.]*(?: [→+=−×] [A-Za-z0-9⁰¹²³⁴-⁹₀-₉⁺⁻()]+)*/g, `${LRM}$&${LRM}`)
export const plain = (text: string) => isolate(richToText(text))

/** المعادلة اللفظية تُقرأ من اليسار إلى اليمين، فنفصل كلماتها العربية بعلامات اتجاه */
export const equationLine = (text: string) => `${LRM}${text.replace(/ (→|\+) /g, `${LRM} $1 ${LRM}`)}${LRM}`

function answerLines(branch: Branch, result: BranchResult): string[] {
  if (result.status === 'blank' && branch.type !== 'mcq') {
    const expected = result.expectedText
      ? [branch.type === 'equation' ? equationLine(result.expectedText) : isolate(result.expectedText)]
      : result.parts.map((part) => (part.label ? `${plain(part.label)}: ${plain(part.expected)}` : plain(part.expected)))
    return ['إجابة الطالب: (لم يُجب)', 'الإجابة الصحيحة:', ...expected.map((line) => `  - ${line}`)]
  }
  if (branch.type === 'mcq') {
    const [part] = result.parts
    return [`إجابة الطالب: ${part.given ? plain(part.given) : '(لم يُجب)'}`, `الإجابة الصحيحة: ${plain(part.expected)}`]
  }
  const whole =
    branch.type === 'equation'
      ? [`إجابة الطالب: ${equationLine(result.givenText ?? '')}`, `الإجابة الصحيحة: ${equationLine(result.expectedText ?? '')}`]
      : result.expectedText
        ? [`إجابة الطالب: ${isolate(result.givenText ?? '')}`, `الإجابة الصحيحة: ${isolate(result.expectedText)}`]
        : []
  return [
    ...whole,
    'تفصيل العلامة:',
    ...result.parts.map(
      (part) =>
        `  - ${plain(part.label)}: إجابة الطالب: ${part.given ? plain(part.given) : '(فارغ)'} | الصحيح: ${plain(part.expected)} | ${LRM}${formatMark(part.earned)}${LRM} من ${LRM}${formatMark(part.max)}${LRM}`,
    ),
  ]
}

export function buildReport(attempt: Attempt, result: ExamResult, key: ExamKey): string {
  const { counts } = result
  const lines: string[] = [
    `تقرير اختبار ${EXAM_TITLE}`,
    '='.repeat(44),
    `اسم الطالب: ${attempt.name}`,
    `العلامة: ${LRM}${formatMark(result.score)}${LRM} من ${LRM}100${LRM}`,
    `النسبة المئوية: ${LRM}${formatMark(result.score)}%${LRM}`,
    `الفروع الصحيحة: ${counts.correct}`,
    `الفروع الصحيحة جزئياً: ${counts.partial}`,
    `الفروع الخاطئة: ${counts.wrong}`,
    `الفروع غير المجابة: ${counts.blank}`,
    '',
  ]
  for (const question of QUESTIONS) {
    const total = result.questions[question.number - 1]
    lines.push('-'.repeat(44))
    lines.push(`السؤال ${question.number}: ${LRM}${formatMark(total.score)}${LRM} من ${LRM}${total.max}${LRM}`)
    if (question.stem) lines.push(plain(question.stem))
    question.branches.forEach((branch, index) => {
      const graded = result.branches[branch.id]
      lines.push('')
      lines.push(
        `الفرع ${index + 1} (${STATUS_TEXT[graded.status]}): ${LRM}${formatMark(graded.score)}${LRM} من ${LRM}${graded.max}${LRM}`,
      )
      lines.push(`نص الفرع: ${plain(branch.prompt)}`)
      if (branch.formula) lines.push(plain(`⟦${branch.formula}⟧`))
      if (branch.wordEquation)
        lines.push(equationLine(`${branch.wordEquation.left.join(' + ')} → ${branch.wordEquation.right.join(' + ')}`))
      lines.push(...answerLines(branch, graded))
      lines.push(`الشرح: ${plain(key[branch.id].explanation)}`)
    })
    lines.push('')
  }
  return lines.map((line) => (line ? RLM + line : line)).join('\r\n')
}

export function reportFileName(name: string): string {
  const safe = name
    .trim()
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '')
    .replace(/\s+/g, '-')
    .slice(0, 60)
  return `تقرير-الكيمياء-${safe || 'الطالب'}.txt`
}

export function downloadReport(attempt: Attempt, result: ExamResult, key: ExamKey): void {
  const blob = new Blob(['\ufeff', buildReport(attempt, result, key)], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = reportFileName(attempt.name)
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
