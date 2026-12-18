import { QUESTIONS, AR_LETTERS } from '../data'
import { rubric, scoreAll, type Scored } from '../lib/grade'
import { plain } from '../lib/math'

const STATUS: Record<string, string> = { correct: 'صحيحة', partial: 'علامة جزئية', wrong: 'خاطئة', blank: 'غير مجابة' }
const line = '─'.repeat(40)

export function buildReport(name: string, answers: Record<string, unknown>, sc?: Scored): string {
  const s = sc ?? scoreAll(QUESTIONS, answers)
  const out: string[] = []
  out.push('اختبار الرياضيات – الصف الخامس')
  out.push(`اسم الطالبة: ${name}`)
  out.push(`العلامة النهائية: ${s.total} / ${s.max}`)
  out.push(`النسبة المئوية: ${s.pct}%`)
  out.push(`الفروع الصحيحة: ${s.ok} | الجزئية: ${s.part} | الخاطئة: ${s.wrong} | غير المجابة: ${s.blank}`)
  out.push(line)
  for (const q of QUESTIONS) {
    const qs = q.b.reduce((a, b) => a + s.per[b.id].earned, 0)
    out.push('')
    out.push(`السؤال ${q.n} — (${Math.round(qs * 100) / 100} / 3)`)
    out.push(plain(q.ctx))
    for (let i = 0; i < q.b.length; i++) {
      const b = q.b[i]
      const r = s.per[b.id]
      out.push('')
      out.push(`  الفرع ${AR_LETTERS[i]} — ${STATUS[r.status]} (${r.earned} / 1)`)
      out.push(`  نص الفرع: ${plain(b.p)}`)
      out.push(`  إجابة الطالبة: ${plain(r.student).replace(/\n/g, '\n     ')}`)
      out.push(`  الإجابة الصحيحة: ${plain(r.correct).replace(/\n/g, '\n     ')}`)
      out.push('  الشرح:')
      b.sol.forEach((t, k) => out.push(`     ${k + 1}. ${plain(t)}`))
    }
  }
  out.push('')
  out.push(line)
  out.push('المهندس سومر شاهين — 0930215022')
  return out.join('\n')
}

export function teacherKeyText(): string {
  const out: string[] = ['اختبار الرياضيات – الصف الخامس — مفاتيح الإجابات', line]
  for (const q of QUESTIONS) {
    out.push('', `السؤال ${q.n}: ${plain(q.ctx)}`)
    q.b.forEach((b, i) => {
      out.push(`  الفرع ${AR_LETTERS[i]} [${b.src.u === 1 ? 'الوحدة الأولى' : 'الوحدة الثانية'} — ${b.src.l} — ${b.src.pg}]`, `  ${plain(b.p)}`)
      rubric(b).forEach((r) => out.push('   معيار: ' + r))
    })
  }
  return out.join('\n')
}

export function downloadTxt(name: string, text: string) {
  const blob = new Blob(['\uFEFF' + text], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const safe = name.replace(/[\\/:*?"<>|\s]+/g, '_')
  a.href = url
  a.download = `نتيجة_اختبار_الرياضيات_${safe}.txt`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
