import { EXAM_TITLE, QUESTIONS, TOTAL_MARKS } from '../data'
import { LETTERS } from '../data/types'
import { grade, gradeLabel, type Answers } from './store'
import { richToPlain } from './tex'

const SEP = '='.repeat(60)
const SEP2 = '-'.repeat(60)

export function buildReport(name: string, answers: Answers): string {
  const g = grade(answers)
  const byId = new Map(g.items.map((i) => [i.id, i]))
  const L: string[] = []
  L.push(EXAM_TITLE)
  L.push(SEP)
  L.push(`اسم الطالب: ${name}`)
  L.push(`العلامة: ${g.score} من ${TOTAL_MARKS}`)
  L.push(`النسبة المئوية: ${g.percent}%`)
  L.push(`التقدير: ${gradeLabel(g.percent)}`)
  L.push(`الإجابات الصحيحة: ${g.correct}`)
  L.push(`الإجابات الخاطئة: ${g.wrong}`)
  L.push(`غير المجابة: ${g.blank}`)
  L.push(SEP)
  for (const q of QUESTIONS) {
    L.push('')
    L.push(`السؤال ${q.no}`)
    if (q.stem) L.push(richToPlain(q.stem))
    if (q.figure) {
      for (const it of q.figure.items) {
        if (it.t === 'table') {
          L.push('[جدول] ' + it.head.map(richToPlain).join(' | '))
          for (const r of it.rows) L.push('        ' + r.map(richToPlain).join(' | '))
        } else if (it.t === 'bohr') L.push(`[رسم] نموذج ذرة ${it.sym}: التوزيع ${it.shells.join('-')}`)
        else if (it.t === 'lewisAtom') L.push(`[رسم] تمثيل لويس للذرة ${it.sym}`)
        else if (it.t === 'lewisMol') L.push(`[رسم] تمثيل لويس: ${it.atoms.map((a) => a.sym).join(' - ')}`)
        else if (it.t === 'nucleus') L.push(`[رسم] نواة: ${it.p} بروتون و${it.n} نيوترون`)
        else if (it.t === 'ballStick') L.push(`[رسم] نموذج جزيء: ذرة ${it.center} مرتبطة بـ ${it.count} ذرات ${it.outer}`)
      }
    }
    q.branches.forEach((b, bi) => {
      const gi = byId.get(b.id)!
      const sel = answers[b.id]
      L.push(SEP2)
      L.push(`${q.no}.${bi + 1}  (${b.marks} علامات)  ${richToPlain(b.prompt)}`)
      if (b.figure) L.push('   [رسم مرفق بالسؤال]')
      LETTERS.forEach((l, i) => {
        const txt = b.options[i] ? richToPlain(b.options[i]) : b.optionFigures ? '[رسم لويس]' : ''
        L.push(`   ${l}) ${txt}`)
      })
      L.push(`   إجابة الطالب: ${sel ?? 'لم تتم الإجابة'}`)
      L.push(`   الإجابة الصحيحة: ${b.answer}`)
      L.push(`   النتيجة: ${gi.status === 'correct' ? 'صحيحة' : gi.status === 'wrong' ? 'خاطئة' : 'غير مجابة'} — العلامة ${gi.earned} من ${gi.marks}`)
      L.push(`   التفسير: ${richToPlain(b.explanation)}`)
      L.push('   توضيح الخيارات:')
      LETTERS.forEach((l, i) => L.push(`     ${l}: ${richToPlain(b.reasons[i])}`))
    })
  }
  L.push('')
  L.push(SEP)
  L.push('انتهى التقرير')
  return L.join('\r\n')
}

export function reportFileName(name: string): string {
  const safe = name
    .trim()
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 40)
  return `تقرير_اختبار_الكيمياء_${safe || 'طالب'}.txt`
}

export function downloadText(filename: string, text: string) {
  const blob = new Blob(['\ufeff' + text], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
