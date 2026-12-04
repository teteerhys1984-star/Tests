import { BrandMark, ClockK, StudentAnswer } from '../components/AnswerDisplay'
import { ALL_PARTS, QUESTIONS, partLetter, qMarks } from '../data/questions'
import {
  isPartAnswered,
  marksWordAr,
  questionAnsweredCount,
  totalAnsweredCount,
  type Attempt,
} from '../lib/engine'
import { K, Rich } from '../lib/tex'

interface ReviewProps {
  attempt: Attempt
  remainingSec: number
  onJumpToQuestion: (idx: number) => void
  onBackToExam: () => void
  onConfirmSubmit: () => void
}

export function Review({
  attempt,
  remainingSec,
  onJumpToQuestion,
  onBackToExam,
  onConfirmSubmit,
}: ReviewProps) {
  const answered = totalAnsweredCount(attempt.answers)
  const unanswered = ALL_PARTS.length - answered

  return (
    <section id="view-review" className="view-anim">
      <div className="quiz-topbar">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandMark small />
            <div className="min-w-0">
              <p className="font-extrabold text-[0.92rem] leading-tight truncate text-[var(--navy-deep)]">
                مراجعة الإجابات قبل التسليم
              </p>
              <p className="text-[0.72rem] text-[var(--ink-3)] leading-tight">
                الطالب: {attempt.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 ms-auto">
            <span className={`timer-pill${remainingSec <= 300 ? ' low' : ''}`}>
              <ClockK sec={remainingSec} />
            </span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onBackToExam}>
              العودة للاختبار
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="card p-6 mb-5">
          <h2 className="font-black text-xl text-[var(--navy-deep)] mb-2">
            ملخص حالة الإجابات
          </h2>
          <p className="text-[0.9rem] text-[var(--ink-2)] mb-4">
            راجع جميع الأسئلة وخانات الإجابة أدناه. يمكنك الضغط على أي سؤال لتعديل إجابتك قبل
            التسليم النهائي.
          </p>

          <div className="grid grid-cols-3 gap-2.5 mb-4">
            <div className="stat-tile stat-tile-compact">
              <p className="text-[0.72rem] font-bold text-[var(--ink-3)]">إجمالي الخانات</p>
              <p className="stat-num stat-num-sm text-[var(--navy)]">
                <K t={ALL_PARTS.length} />
              </p>
            </div>
            <div className="stat-tile stat-tile-compact">
              <p className="text-[0.72rem] font-bold text-[var(--green)]">مجابة</p>
              <p className="stat-num stat-num-sm text-[var(--green)]">
                <K t={answered} />
              </p>
            </div>
            <div className="stat-tile stat-tile-compact">
              <p className="text-[0.72rem] font-bold text-[var(--amber)]">غير مجابة</p>
              <p className="stat-num stat-num-sm text-[var(--amber)]">
                <K t={unanswered} />
              </p>
            </div>
          </div>

          {unanswered > 0 ? (
            <div
              className="rounded-xl border border-[#efd9ae] bg-[var(--amber-soft)] text-[var(--amber)] px-4 py-3 text-[0.86rem] font-semibold mb-4"
              role="status"
            >
              تنبيه: لديك <K t={unanswered} /> خانة لم تُجب عنها بعد. يمكنك العودة لإكمالها أو
              التسليم كما هي.
            </div>
          ) : (
            <div
              className="rounded-xl border border-[#bfe5cf] bg-[var(--green-soft)] text-[var(--green)] px-4 py-3 text-[0.86rem] font-semibold mb-4"
              role="status"
            >
              ممتاز! أجبتَ عن جميع خانات الاختبار (<K t={ALL_PARTS.length} /> /{' '}
              <K t={ALL_PARTS.length} />
              ).
            </div>
          )}

          <div className="flex flex-wrap gap-2.5">
            <button
              id="btn-confirm-submit"
              type="button"
              className="btn btn-submit px-7 py-3"
              onClick={onConfirmSubmit}
            >
              تسليم الاختبار
            </button>
            <button type="button" className="btn btn-ghost" onClick={onBackToExam}>
              العودة لتعديل الإجابات
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {QUESTIONS.map((q, qi) => {
            const c = questionAnsweredCount(q, attempt.answers)
            const t = q.parts.length
            const full = c === t
            return (
              <div key={q.id} className="card p-4">
                <div className="flex items-center gap-2 flex-wrap mb-2">
                  <span className="chip chip-navy">
                    السؤال <K t={qi + 1} />
                  </span>
                  <span className="chip chip-teal">{q.topic}</span>
                  <span className={`chip chip-sm ${full ? 'badge-ok' : c > 0 ? 'badge-wait' : 'badge-skip'}`}>
                    <K t={c} /> / <K t={t} /> مجاب
                  </span>
                  <span className="chip chip-sm">
                    <K t={qMarks(q)} /> {marksWordAr(qMarks(q))}
                  </span>
                  <button
                    type="button"
                    className="btn btn-ghost btn-xs ms-auto"
                    onClick={() => onJumpToQuestion(qi)}
                  >
                    {full ? 'تعديل' : 'إكمال'}
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 gap-1.5 text-[0.82rem]">
                  {q.parts.map((p) => {
                    const ok = isPartAnswered(p, attempt.answers)
                    return (
                      <div
                        key={p.id}
                        className={`rounded-lg border px-2.5 py-1.5 flex items-start gap-2 ${
                          ok
                            ? 'border-[#bfe5cf] bg-[var(--green-soft)]/50'
                            : 'border-[var(--line)] bg-[var(--surface-2)]'
                        }`}
                      >
                        <span className="part-letter part-letter-xs">{partLetter(q, p)}</span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[var(--ink-3)] text-[0.74rem] truncate">
                            <Rich text={p.text} />
                          </p>
                          <p className="font-semibold text-[var(--ink)] break-words">
                            <StudentAnswer part={p} answers={attempt.answers} />
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>

        <div className="card p-5 mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[0.86rem] text-[var(--ink-2)]">
            عند الضغط على <b>تسليم الاختبار</b> تُقفل الإجابات وتظهر النتائج والحلول التفصيلية
            فوراً.
          </p>
          <button
            type="button"
            className="btn btn-submit px-7 py-3"
            onClick={onConfirmSubmit}
          >
            تسليم الاختبار
          </button>
        </div>
      </div>
    </section>
  )
}
