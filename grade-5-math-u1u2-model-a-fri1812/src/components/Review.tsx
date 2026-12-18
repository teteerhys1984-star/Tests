import { AR_LETTERS, QUESTIONS, TOTAL_BRANCHES } from '../data'
import { answered, gradeBranch } from '../lib/grade'
import { Figure } from './figures'
import { Rich } from './Tex'

export function Review({
  answers,
  onBack,
  onConfirm,
  onEdit,
}: {
  answers: Record<string, unknown>
  onBack: () => void
  onConfirm: () => void
  onEdit: (question: number) => void
}) {
  const done = QUESTIONS.reduce((sum, question) => sum + question.b.filter((branch) => answered(branch, answers[branch.id])).length, 0)
  return (
    <div className="exam review">
      <section className="card review-hero">
        <h2>مراجعة الإجابات قبل التسليم</h2>
        <p className="lead">راجعي إجاباتك وعدّلي ما تحتاجينه. لا تظهر المفاتيح أو خطوات الحل قبل التسليم.</p>
        <div className="res-stats" aria-label="ملخص المراجعة">
          <div className="st ok"><b dir="ltr">{done}</b><span>فرعاً مجاباً</span></div>
          <div className="st bl"><b dir="ltr">{TOTAL_BRANCHES - done}</b><span>فرعاً غير مجاب</span></div>
          <div className="st pa"><b dir="ltr">{QUESTIONS.length}</b><span>سؤالاً رئيسياً</span></div>
        </div>
      </section>

      {QUESTIONS.map((question) => {
        const questionDone = question.b.filter((branch) => answered(branch, answers[branch.id])).length
        return (
          <details key={question.n} className="card rq">
            <summary>
              <span className="qn">السؤال <b dir="ltr">{question.n}</b></span>
              <span className="qs" dir="ltr">{questionDone} / {question.b.length}</span>
            </summary>
            <div className="rq-body">
              <div className="ctx"><Rich t={question.ctx} /></div>
              {question.fig && <div className="figbox"><Figure f={question.fig} /></div>}
              {question.b.map((branch, i) => (
                <div key={branch.id} className="rb review-branch">
                  <div className="rb-h">
                    <span className="bl-badge">{AR_LETTERS[i]}</span>
                    <b>{answered(branch, answers[branch.id]) ? 'تمت الإجابة' : 'لم تتم الإجابة'}</b>
                    <button type="button" className="btn ghost sm" onClick={() => onEdit(i === 0 ? question.n - 1 : question.n - 1)}>تعديل السؤال</button>
                  </div>
                  <div className="prompt"><Rich t={branch.p} /></div>
                  {branch.fig && <div className="figbox"><Figure f={branch.fig} /></div>}
                  <div className="ans s">
                    <h5>إجابتك</h5>
                    <div className="pre"><Rich t={gradeBranch(branch, answers[branch.id]).student} /></div>
                  </div>
                </div>
              ))}
            </div>
          </details>
        )
      })}

      <div className="pager">
        <button type="button" className="btn ghost" onClick={onBack}>العودة إلى الأسئلة</button>
        <button type="button" className="btn submit" onClick={onConfirm}>تأكيد التسليم النهائي</button>
      </div>
    </div>
  )
}
