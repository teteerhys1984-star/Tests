import { useMemo } from 'react'
import { AR_LETTERS, BRANCH_MARKS, QUESTIONS } from '../data'
import { scoreAll } from '../lib/grade'
import { lessonOverlap, lessonTotals } from '../lib/lessons'
import { buildPayload, type SendStatus, type SubmissionPayload } from '../lib/submit'
import type { Attempt } from '../lib/store'
import { Figure } from './figures'
import { Rich } from './Tex'
import { buildReport, downloadTxt } from './report'

const LABEL: Record<string, string> = { correct: 'صحيحة', partial: 'علامة جزئية', wrong: 'خاطئة', blank: 'غير مجابة' }
const SEND_LABEL: Record<SendStatus, string> = {
  idle: 'حالة إرسال هذه الجلسة غير معروفة بعد إعادة التحميل؛ يمكنك إعادة المحاولة.',
  sending: 'جارٍ إرسال النتيجة…',
  success: 'أكّد الخادم استلام النتيجة.',
  failed: 'لم يصل تأكيد الاستلام؛ حُفظ الإرسال محلياً ويمكن إعادة المحاولة.',
}

export function Results({
  attempt,
  teacher = false,
  onNew,
  sendStatus = 'idle',
  onResend,
}: {
  attempt: Attempt
  teacher?: boolean
  onNew?: () => void
  sendStatus?: SendStatus
  onResend?: (payload: SubmissionPayload) => void
}) {
  const { name, answers } = attempt
  const scored = useMemo(() => scoreAll(QUESTIONS, answers), [answers])
  const reportText = useMemo(() => buildReport(attempt, scored), [attempt, scored])
  const payload = useMemo(() => buildPayload({ attempt, reportText }), [attempt, reportText])
  const lessons = useMemo(() => lessonTotals(scored), [scored])
  const overlaps = useMemo(() => lessonOverlap(), [])
  const emoji = scored.pct >= 90 ? 'ممتاز! أحسنتِ' : scored.pct >= 70 ? 'عمل جيد جداً' : scored.pct >= 50 ? 'جهد جيد، واصلي التدرّب' : 'لا بأس، راجعي الشروح وحاولي مجدداً'

  return (
    <div className="results">
      <section className="card hero-res">
        <div className="res-name">الطالبة: <b>{name}</b></div>
        <div className="res-score">
          <span dir="ltr" className="big">{scored.total}</span>
          <span className="of" dir="ltr">/ {scored.max}</span>
        </div>
        <div className="res-pct" dir="ltr">{scored.pct}%</div>
        <p className="res-msg">{emoji}</p>
        <p className="muted"><Rich t={`الأسئلة الكاملة ${scored.fullQuestions}، الجزئية ${scored.partialQuestions}، الخاطئة ${scored.wrongQuestions}.`} /></p>
        <div className="res-stats">
          <div className="st ok"><b dir="ltr">{scored.ok}</b><span>فروع صحيحة</span></div>
          <div className="st pa"><b dir="ltr">{scored.part}</b><span>علامات جزئية</span></div>
          <div className="st wr"><b dir="ltr">{scored.wrong}</b><span>فروع خاطئة</span></div>
          <div className="st bl"><b dir="ltr">{scored.blank}</b><span>غير مجابة</span></div>
        </div>
        <div className="res-actions no-print">
          <button className="btn" onClick={() => downloadTxt(name, reportText)}>تنزيل التقرير (TXT)</button>
          <button className="btn ghost" onClick={() => window.print()}>طباعة</button>
          {onNew && <button className="btn ghost" onClick={onNew}>اختبار جديد</button>}
          {!teacher && onResend && (
            <button className="btn ghost" disabled={sendStatus === 'sending'} onClick={() => onResend(payload)}>إعادة إرسال النتيجة</button>
          )}
        </div>
        {!teacher && <p className={'send-status ' + sendStatus} role="status">{SEND_LABEL[sendStatus]}</p>}
      </section>

      <section className="card lesson-res">
        <h3>توزيع العلامات على الدروس</h3>
        <div className="tablewrap">
          <table className="ttable">
            <thead><tr><th>الدرس</th><th>العلامة المكتسبة</th><th>الحد الأقصى</th></tr></thead>
            <tbody>{lessons.map((lesson) => (
              <tr key={lesson.title}><td>{lesson.title}</td><td dir="ltr">{lesson.awarded}</td><td dir="ltr">{lesson.max}</td></tr>
            ))}</tbody>
          </table>
        </div>
        <p className="muted">
          <Rich t={overlaps.length
            ? `الفروع المشتركة ${overlaps.length} تُحتسب في كل درس مشمول؛ لذلك قد يتجاوز مجموع توزيعات الدروس ${scored.max}، بينما يبقى مجموع الاختبار ${scored.max} دون تكرار.`
            : `لا توجد فروع مشتركة؛ مجموع توزيعات الدروس يساوي مجموع الاختبار ${scored.max}.`} />
        </p>
      </section>

      {QUESTIONS.map((question) => {
        const questionScore = Math.round(question.b.reduce((sum, branch) => sum + scored.per[branch.id].earned, 0) * 100) / 100
        const questionMax = question.b.length * BRANCH_MARKS
        return (
          <details key={question.n} className="card rq" open={teacher ? false : undefined}>
            <summary>
              <span className="qn">السؤال {question.n}</span>
              <span className="qs" dir="ltr">{questionScore} / {questionMax}</span>
              <span className="dots">
                {question.b.map((branch) => (
                  <i key={branch.id} className={'rd ' + scored.per[branch.id].status} title={LABEL[scored.per[branch.id].status]} />
                ))}
              </span>
            </summary>
            <div className="rq-body">
              <div className="ctx"><Rich t={question.ctx} /></div>
              {question.fig && <div className="figbox"><Figure f={question.fig} /></div>}
              {question.b.map((branch, i) => {
                const result = scored.per[branch.id]
                return (
                  <div key={branch.id} className={'rb ' + result.status}>
                    <div className="rb-h">
                      <span className="bl-badge">{AR_LETTERS[i]}</span>
                      <b className={'tag ' + result.status}>{LABEL[result.status]}</b>
                      <span className="rb-m" dir="ltr">{result.earned} / {BRANCH_MARKS}</span>
                    </div>
                    <div className="prompt"><Rich t={branch.p} /></div>
                    {branch.fig && <div className="figbox"><Figure f={branch.fig} /></div>}
                    <div className="ans-grid">
                      <div className="ans s"><h5>إجابتك</h5><div className="pre"><Rich t={result.student} /></div></div>
                      <div className="ans c"><h5>الإجابة الصحيحة</h5><div className="pre"><Rich t={result.correct} /></div></div>
                    </div>
                    <div className="sol">
                      <h5>شرح الحل</h5>
                      <ol>{branch.sol.map((text, index) => <li key={index}><Rich t={text} /></li>)}</ol>
                    </div>
                    {teacher && <div className="src"><Rich t={`المصدر: ${branch.src.u === 1 ? 'الوحدة الأولى' : 'الوحدة الثانية'} — ${branch.src.l} — ${branch.src.pg}`} /></div>}
                  </div>
                )
              })}
            </div>
          </details>
        )
      })}
    </div>
  )
}
