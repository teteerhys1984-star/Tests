import { ClockK, CorrectAnswer, StudentAnswer } from '../components/AnswerDisplay'
import {
  AUTO_MAX,
  MANUAL_MAX,
  QUESTIONS,
  TOTAL_MARKS,
  partLetter,
  qMarks,
} from '../data/questions'
import {
  gradeLabelAr,
  marksWordAr,
  type Attempt,
  type ExamResult,
} from '../lib/engine'
import { lessonOverlaps, lessonTotals, overlapSummaryNote } from '../lib/lessons'
import type { SendStatus } from '../lib/submit'
import { K, Rich } from '../lib/tex'

interface ResultsProps {
  attempt: Attempt
  result: ExamResult
  sendStatus: SendStatus
  onResend: () => void
  onDownloadReport: () => void
  onNewAttempt: () => void
}

function SendStatusBanner({
  status,
  onResend,
}: {
  status: SendStatus
  onResend: () => void
}) {
  if (status === 'idle') return null
  const label =
    status === 'sending'
      ? 'جارٍ إرسال النتيجة إلى سجلّ المعلم…'
      : status === 'success'
        ? 'تم إرسال النتيجة إلى سجلّ المعلم بنجاح.'
        : 'تعذّر إرسال النتيجة حالياً. حُفظت النتيجة محلياً وستُعاد المحاولة تلقائياً، أو اضغط إعادة الإرسال.'

  return (
    <div
      className={`send-banner send-${status}`}
      role="status"
      aria-live="polite"
      data-send-status={status}
    >
      <span>{label}</span>
      {status === 'failed' && (
        <button
          id="btn-resend-result"
          type="button"
          className="btn btn-ghost btn-xs"
          onClick={onResend}
        >
          إعادة إرسال النتيجة
        </button>
      )}
    </div>
  )
}

export function Results({
  attempt,
  result,
  sendStatus,
  onResend,
  onDownloadReport,
  onNewAttempt,
}: ResultsProps) {
  const lessons = lessonTotals(result)
  const overlaps = lessonOverlaps()

  return (
    <section id="view-results" className="view-anim">
      <div className="max-w-4xl mx-auto px-4 pt-8 pb-4" id="results-mount">
        <div className="card p-6 md:p-7 mb-5">
          <div className="flex items-center gap-3 flex-wrap mb-4">
            <span className="w-12 h-12 rounded-xl bg-[var(--teal)] flex items-center justify-center">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M5 13l4 4L19 7"
                  stroke="#fff"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <div className="flex-1 min-w-[200px]">
              <h2 className="font-black text-xl text-[var(--navy-deep)]">
                نتيجة الاختبار — تم التسليم
              </h2>
              <p className="text-[0.9rem] text-[var(--ink-2)]">
                الطالب: <b>{attempt.name}</b>
              </p>
            </div>
            <span className="chip chip-navy">الحركة والقوى · الدرس 1 و 2</span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 mb-4">
            <div className="stat-tile">
              <p className="text-[0.75rem] text-[var(--ink-3)] font-bold mb-1">
                العلامة من الإجمالي
              </p>
              <p className="stat-num text-[var(--navy)]" data-testid="total-score">
                <K t={result.knownEarned} />{' '}
                <span className="text-[0.9rem] text-[var(--ink-3)]">
                  / <K t={TOTAL_MARKS} />
                </span>
              </p>
              <p className="text-[0.72rem] text-[var(--ink-3)] font-semibold mt-0.5">
                <K t={`${result.totalPct}\\%`} /> · {gradeLabelAr(result.totalPct)}
              </p>
            </div>
            <div className="stat-tile">
              <p className="text-[0.75rem] text-[var(--ink-3)] font-bold mb-1">
                نسبة الجزء المصحَّح
              </p>
              <p className="stat-num text-[var(--teal-deep)]" data-testid="known-pct">
                <K t={`${result.knownPct}\\%`} />
              </p>
              <p className="text-[0.72rem] text-[var(--ink-3)] font-semibold mt-0.5">
                <K t={result.knownEarned} /> / <K t={result.knownMax} />
              </p>
            </div>
            <div className="stat-tile">
              <p className="text-[0.75rem] text-[var(--ink-3)] font-bold mb-1">الزمن المستغرق</p>
              <p className="stat-num text-[var(--navy)]">
                <ClockK sec={attempt.timeTaken ?? 0} />
              </p>
            </div>
            <div className="stat-tile">
              <p className="text-[0.75rem] text-[var(--ink-3)] font-bold mb-1">التصحيح الآلي</p>
              <p className="stat-num text-[var(--navy)]" data-testid="auto-score">
                <K t={result.autoScore} />{' '}
                <span className="text-[0.9rem] text-[var(--ink-3)]">
                  / <K t={AUTO_MAX} />
                </span>
              </p>
            </div>
          </div>

          <div className="flex gap-2 flex-wrap text-[0.85rem] font-bold">
            <span className="chip badge-ok">
              صحيحة: <K t={result.correct} />
            </span>
            <span className="chip badge-no">
              خاطئة: <K t={result.wrong} />
            </span>
            <span className="chip badge-skip">
              غير مجابة: <K t={result.skipped} />
            </span>
            {result.manualPending > 0 ? (
              <span className="chip badge-wait">
                بانتظار مراجعة المعلم: <K t={result.manualPending} />{' '}
                {marksWordAr(result.manualPending)} (تعليل وتصحيح)
              </span>
            ) : (
              <span className="chip badge-ok">
                اكتملت المراجعة اليدوية: <K t={result.manualGiven} /> / <K t={MANUAL_MAX} />
              </span>
            )}
          </div>

          {result.manualPending > 0 && (
            <p className="text-[0.8rem] text-[var(--ink-3)] mt-3 leading-relaxed">
              العلامة الكلية للاختبار <K t={TOTAL_MARKS} /> علامة (<K t={AUTO_MAX} /> آلي +{' '}
              <K t={MANUAL_MAX} /> مراجعة يدوية للتعليل والتصحيح). تُرسَل العلامة المحصَّلة حتى الآن{' '}
              (<K t={result.knownEarned} /> / <K t={TOTAL_MARKS} />) إلى سجلّ المعلم مع جميع
              إجاباتك النصية ليُتمّ تقييمها.
            </p>
          )}

          <SendStatusBanner status={sendStatus} onResend={onResend} />

          <div className="flex gap-2 flex-wrap mt-5">
            <button id="btn-report" type="button" className="btn btn-teal" onClick={onDownloadReport}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M12 3v12m0 0 4-4m-4 4-4-4M4 21h16"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              تنزيل تقرير TXT
            </button>
            <button id="btn-new" type="button" className="btn btn-ghost" onClick={onNewAttempt}>
              محاولة جديدة
            </button>
          </div>
        </div>

        {/* توزيع العلامات على الدروس */}
        <div className="card p-5 mb-5" id="lesson-breakdown">
          <h3 className="font-black text-[var(--navy)] text-[1.05rem] mb-3">
            توزيع العلامات حسب الدروس
          </h3>
          <div className="overflow-x-auto">
            <table className="ttable">
              <thead>
                <tr>
                  <th>الدرس</th>
                  <th>الصفحات</th>
                  <th>الأسئلة</th>
                  <th>حصرية / مشتركة</th>
                  <th>العلامة</th>
                </tr>
              </thead>
              <tbody>
                {lessons.map((lt) => (
                  <tr key={lt.n}>
                    <td className="font-bold">{lt.fullTitle}</td>
                    <td>
                      <K t={`\\text{${lt.pages.replace('–', '-')}}`} />
                    </td>
                    <td className="text-[0.82rem] text-[var(--ink-2)]">
                      {lt.questionNums.map((qn) => `س${qn}`).join('، ')}
                    </td>
                    <td className="text-[0.8rem] text-[var(--ink-2)]">
                      <K t={lt.exclusiveMax} /> + <K t={lt.sharedMax} />
                    </td>
                    <td className="font-bold text-[var(--navy)]">
                      <K t={lt.awarded} /> / <K t={lt.max} />
                      {lt.pending > 0 && (
                        <span className="text-[0.72rem] text-[var(--amber)] block font-semibold">
                          (بانتظار مراجعة <K t={lt.pending} />)
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {overlaps.length > 0 && (
            <p className="text-[0.78rem] text-[var(--ink-3)] mt-3 leading-relaxed border-t border-dashed border-[var(--line)] pt-2.5">
              {overlapSummaryNote()}
            </p>
          )}
        </div>

        <h3 className="font-black text-[var(--navy)] text-lg mb-3">
          تفاصيل الأسئلة والحلول (بعد التسليم)
        </h3>

        {QUESTIONS.map((q, qi) => {
          const qr = result.questions[qi]
          const qTotal = qMarks(q)
          return (
            <div key={q.id} className="card p-5 mb-4">
              <div className="flex items-center gap-2 flex-wrap mb-2">
                <span className="chip chip-navy">
                  السؤال <K t={qi + 1} />
                </span>
                <span className="chip chip-teal">{q.topic}</span>
                <span className="chip chip-sm">
                  {q.lesson === 1
                    ? 'الدرس الأول'
                    : q.lesson === 2
                      ? 'الدرس الثاني'
                      : 'الدرسان معاً'}
                </span>
                <span className="chip chip-amber">
                  <K t={qr.earned} /> / <K t={qr.knownMax} />
                  {qr.knownMax < qTotal ? ` (من ${qTotal})` : ''}
                </span>
              </div>
              <p className="text-[0.92rem] leading-[2] text-[var(--ink-2)] mb-1">
                <Rich text={q.intro} />
              </p>

              {q.parts.map((p) => {
                const g = result.perPart[p.id]
                const letter = partLetter(q, p)
                let badge = 'badge-skip'
                let badgeNode: React.ReactNode = null
                if (p.manual) {
                  if (g.earned !== null) {
                    badge = 'badge-ok'
                    badgeNode = (
                      <>
                        مُقيَّم: <K t={g.earned} /> / <K t={p.marks} />
                      </>
                    )
                  } else {
                    badge = 'badge-wait'
                    badgeNode = (
                      <>
                        بانتظار مراجعة المعلم (<K t={p.marks} />)
                      </>
                    )
                  }
                } else if (!g.answered) {
                  badge = 'badge-skip'
                  badgeNode = (
                    <>
                      غير مجاب — <K t={0} /> / <K t={p.marks} />
                    </>
                  )
                } else if (g.ok) {
                  badge = 'badge-ok'
                  badgeNode = (
                    <>
                      صحيح — <K t={p.marks} /> / <K t={p.marks} />
                    </>
                  )
                } else {
                  badge = 'badge-no'
                  badgeNode = (
                    <>
                      خطأ — <K t={0} /> / <K t={p.marks} />
                    </>
                  )
                }

                return (
                  <div key={p.id} className="res-part">
                    <div className="flex items-start gap-2.5 flex-wrap">
                      <span className="part-letter part-letter-sm">{letter}</span>
                      <p className="flex-1 min-w-[200px] leading-[2] text-[0.9rem]">
                        <Rich text={p.text} />
                      </p>
                      <span className={`chip chip-sm whitespace-nowrap ${badge}`}>
                        {badgeNode}
                      </span>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-2 mt-2.5 text-[0.86rem]">
                      <div className="border border-[var(--line)] rounded-lg p-2.5 bg-white">
                        <p className="text-[0.7rem] font-bold text-[var(--ink-3)] mb-1">
                          إجابة الطالب
                        </p>
                        <StudentAnswer part={p} answers={attempt.answers} />
                      </div>
                      <div className="border border-[#bfe5cf] rounded-lg p-2.5 bg-[var(--green-soft)]">
                        <p className="text-[0.7rem] font-bold text-[var(--green)] mb-1">
                          {p.manual ? 'الإجابة النموذجية' : 'الإجابة الصحيحة'}
                        </p>
                        <CorrectAnswer part={p} />
                      </div>
                    </div>

                    {p.type === 'text' && p.rubric.length > 0 && (
                      <p className="text-[0.78rem] text-[var(--amber)] font-semibold mt-2">
                        سلم التقييم:{' '}
                        {p.rubric.map((r, ri) => (
                          <span key={ri}>
                            {ri > 0 ? ' · ' : ''}
                            <Rich text={r} />
                          </span>
                        ))}
                      </p>
                    )}

                    <div className="sol-box">
                      <p className="font-bold text-[0.78rem] text-[var(--teal-deep)] mb-1">
                        الحل والتفسير
                      </p>
                      {p.solution.map((s, si) => (
                        <p key={si} className="leading-[2]">
                          <Rich text={s} />
                        </p>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          )
        })}
      </div>
    </section>
  )
}
