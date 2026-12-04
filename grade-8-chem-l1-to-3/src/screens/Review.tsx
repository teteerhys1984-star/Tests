/* شاشة مراجعة الإجابات قبل التسليم — بلا أي تغذية راجعة أو علامات أو حلول */
import { useEffect, useRef, useState } from 'react'
import { K, R } from '../lib/tex'
import { EXAM, QUESTIONS } from '../data/questions'
import { ContactBar, Logo, SoundIcon } from '../components/ui'
import {
  answeredCount,
  fmtTime,
  LEAVES,
  normalizeNum,
  questionProgress,
  remainingSec,
  TOTAL_LEAVES,
  type Answers,
  type Leaf,
} from '../lib/engine'
import { LESSON_NAMES } from '../lib/lessons'

const LETTERS = ['أ', 'ب', 'ج', 'د', 'هـ', 'و']

function CurrentAnswer({ leaf, raw }: { leaf: Leaf; raw: string | undefined }) {
  if (raw === undefined || raw === '') return <span className="ans-none">بدون إجابة</span>
  if (leaf.kind === 'tf') return <span>{raw === 'true' ? 'صواب' : 'خطأ'}</span>
  if (leaf.kind === 'pick') return <R s={leaf.choices?.[Number(raw)] ?? ''} />
  return <K t={normalizeNum(raw)} />
}

export function Review({
  name,
  startedAt,
  answers,
  muted,
  onToggleMute,
  onEditQuestion,
  onBack,
  onConfirmSubmit,
}: {
  name: string
  startedAt: number
  answers: Answers
  muted: boolean
  onToggleMute: () => void
  onEditQuestion: (i: number) => void
  onBack: () => void
  onConfirmSubmit: () => void
}) {
  const [remaining, setRemaining] = useState(() => remainingSec(startedAt))
  const expiredRef = useRef(false)
  const submitRef = useRef(onConfirmSubmit)
  submitRef.current = onConfirmSubmit

  useEffect(() => {
    const t = setInterval(() => {
      const r = remainingSec(startedAt)
      setRemaining(r)
      if (r <= 0 && !expiredRef.current) {
        expiredRef.current = true
        submitRef.current()
      }
    }, 500)
    return () => clearInterval(t)
  }, [startedAt])

  const done = answeredCount(answers)
  const missingLeaves = TOTAL_LEAVES - done
  const pct = (done / TOTAL_LEAVES) * 100
  const incompleteQuestions = QUESTIONS.map((q, idx) => ({
    q,
    idx,
    st: questionProgress(q, answers),
  })).filter((x) => x.st !== 'full')

  return (
    <div className="page review-page">
      <header className="exam-top">
        <div className="exam-top-inner">
          <span className="brand brand-sm">
            <Logo size={28} />
            <span className="brand-text">
              <strong>{EXAM.title}</strong>
              <small dir="auto">{name}</small>
            </span>
          </span>
          <span className="exam-top-stats">
            <span className="answered-chip">
              أجبت عن <K t={String(done)} /> من <K t={String(TOTAL_LEAVES)} />
            </span>
            <span
              className={'timer-chip' + (remaining < 60 ? ' danger' : remaining < 300 ? ' warn' : '')}
              role="timer"
              aria-label="الوقت المتبقي"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="13" r="8" />
                <path d="M12 9v4l2.5 2.5M9 2h6" />
              </svg>
              <K t={`\\mathrm{${fmtTime(remaining)}}`} />
            </span>
            <button type="button" className="icon-btn" onClick={onToggleMute} aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'}>
              <SoundIcon muted={muted} />
            </button>
          </span>
        </div>
        <div className="progress-track" aria-hidden="true">
          <div className="progress-fill" style={{ width: pct + '%' }} />
        </div>
      </header>

      <main className="results-main">
        <section className="q-card review-summary">
          <span className="kicker">
            <i className="kicker-dot" />
            مراجعة الإجابات قبل التسليم النهائي
          </span>
          <h1 className="q-title" style={{ marginTop: 12 }}>
            تحقّق من إجاباتك قبل تسليم الاختبار
          </h1>
          <p className="q-stem" style={{ marginTop: 10 }}>
            أجبت حتى الآن عن <K t={String(done)} /> من <K t={String(TOTAL_LEAVES)} /> وحدة إجابة.
            {missingLeaves > 0 ? (
              <>
                {' '}تبقّت <K t={String(missingLeaves)} /> وحدة غير مجابة — يمكنك العودة لتعديل أي سؤال أو التسليم الآن، وتُحتسب الوحدات الفارغة صفراً.
              </>
            ) : (
              ' اكتملت جميع وحدات الإجابة في الأسئلة العشرة.'
            )}
          </p>

          {incompleteQuestions.length > 0 && (
            <div className="review-gaps">
              <span className="review-gaps-label">أسئلة تحتاج استكمالاً:</span>
              <div className="cell-opts">
                {incompleteQuestions.map(({ q, idx, st }) => (
                  <button
                    key={q.n}
                    type="button"
                    className="chip"
                    onClick={() => onEditQuestion(idx)}
                  >
                    السؤال <K t={String(q.n)} /> ({st === 'none' ? 'غير مجاب' : 'جزئي'})
                  </button>
                ))}
              </div>
            </div>
          )}

          <p className="field-note" style={{ marginTop: 12 }}>
            لا تظهر العلامة ولا الحلول العلمية إلا بعد الضغط على «تسليم الاختبار».
          </p>

          <div className="results-actions" style={{ marginBottom: 0 }}>
            <button type="button" className="btn btn-submit" onClick={onConfirmSubmit}>
              تسليم الاختبار
            </button>
            <button type="button" className="btn btn-ghost" onClick={onBack}>
              العودة إلى الأسئلة
            </button>
          </div>
        </section>

        <h2 className="section-title">ملخص إجاباتك الحالية</h2>

        {QUESTIONS.map((q, idx) => {
          const st = questionProgress(q, answers)
          return (
            <article className="result-q" key={q.n}>
              <header className="result-q-head">
                <div className="q-tile" aria-hidden="true">
                  <span className="q-tile-n"><K t={String(q.n)} /></span>
                  <span className="q-tile-m"><K t={String(q.marks)} /></span>
                </div>
                <div className="result-q-title">
                  <div className="q-chips" style={{ marginBottom: 4 }}>
                    {q.lessons.map((l) => (
                      <span key={l} className="q-chip">{LESSON_NAMES[l - 1]}</span>
                    ))}
                    <span className="q-chip q-marks">
                      {st === 'full' ? 'مكتمل' : st === 'partial' ? 'جزئي' : 'غير مجاب'}
                    </span>
                  </div>
                  <h3>{q.title}</h3>
                </div>
                <button type="button" className="btn btn-ghost" onClick={() => onEditQuestion(idx)}>
                  تعديل السؤال
                </button>
              </header>

              {q.branches.map((b) => {
                const branchLeaves = LEAVES.filter((l) => l.qn === q.n && l.branchId === b.id)
                const letter = LETTERS[['a', 'b', 'c', 'd', 'e', 'f'].indexOf(b.id)] ?? b.id
                return (
                  <section className="result-branch" key={b.id}>
                    <header className="result-branch-head">
                      <strong>الفرع ({letter})</strong>
                      <span className="rb-prompt"><R s={b.prompt} /></span>
                      <span className="marks-chip"><K t={String(b.marks)} /> علامة</span>
                    </header>
                    <div className="leaf-rows">
                      {branchLeaves.map((leaf) => {
                        const raw = answers[leaf.key]
                        const hasAns = raw !== undefined && raw !== ''
                        return (
                          <div className={'leaf-row ' + (hasAns ? 'review-answered' : 'st-unanswered')} key={leaf.key}>
                            <span className="leaf-status" aria-hidden="true">
                              {hasAns ? '•' : '—'}
                            </span>
                            <div className="leaf-body">
                              {branchLeaves.length > 1 && (
                                <p className="leaf-label"><R s={leaf.label} /></p>
                              )}
                              <p className="leaf-answers">
                                <span className="ans-block">
                                  <em>إجابتك المسجّلة:</em> <CurrentAnswer leaf={leaf} raw={raw} />
                                </span>
                              </p>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </section>
                )
              })}
            </article>
          )
        })}

        <div className="results-actions">
          <button type="button" className="btn btn-submit" onClick={onConfirmSubmit}>
            تسليم الاختبار
          </button>
          <button type="button" className="btn btn-ghost" onClick={onBack}>
            العودة إلى الأسئلة
          </button>
        </div>
      </main>

      <ContactBar />
    </div>
  )
}
