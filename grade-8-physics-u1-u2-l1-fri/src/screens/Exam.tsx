import { useMemo, useState } from 'react'
import { ContactBar } from '../App'
import {
  LETTERS,
  QUESTIONS,
  QUESTION_COUNT,
  TOTAL_MARKS,
} from '../data/questions'
import {
  buildReport,
  clearAttempt,
  computeResult,
  pushHistory,
  saveAttempt,
  type AttemptState,
} from '../lib/engine'
import { sound } from '../lib/sound'
import { buildPayload, sendWithRetry, type SendOutcome } from '../lib/submit'
import { Rich } from '../lib/tex'

export interface Submission {
  attemptId: string
  studentName: string
  answers: (number | null)[]
  startAt: string
}

export type SendStatus = 'sending' | 'delivered' | 'failed'

interface Props {
  attempt: AttemptState
  setAttempt: (updater: (prev: AttemptState) => AttemptState) => void
  muted: boolean
  onToggleMute: () => void
  onSubmit: (submission: Submission, send: () => Promise<SendOutcome>) => void
  showToast: (message: string) => void
}

export function Figure({ figure }: { figure: NonNullable<(typeof QUESTIONS)[number]['figure']> }) {
  return (
    <div className="figure-box">
      <div className="figure-svg" dir="ltr" dangerouslySetInnerHTML={{ __html: figure.svg }} />
      <p className="figure-caption">{figure.caption}</p>
    </div>
  )
}

export function Exam({ attempt, setAttempt, muted, onToggleMute, onSubmit, showToast }: Props) {
  const [index, setIndex] = useState<number>(() =>
    Math.min(Math.max(0, attempt.index), QUESTION_COUNT - 1),
  )
  const [reviewOpen, setReviewOpen] = useState(false)

  const answers = attempt.answers
  const answeredCount = useMemo(() => answers.filter((a) => a !== null).length, [answers])
  const question = QUESTIONS[index]

  const update = (next: Partial<AttemptState> & { index?: number }) => {
    setAttempt((prev) => {
      const merged = { ...prev, ...next }
      saveAttempt(merged)
      return merged
    })
  }

  const choose = (optionIndex: number) => {
    sound.tick()
    const nextAnswers = answers.slice()
    nextAnswers[index] = optionIndex
    update({ answers: nextAnswers })
  }

  const goto = (i: number) => {
    const safe = Math.min(Math.max(0, i), QUESTION_COUNT - 1)
    setIndex(safe)
    update({ index: safe })
  }

  const restart = () => {
    clearAttempt()
    showToast('بدأت محاولة جديدة؛ حُذفت الإجابات المحفوظة لهذه الصفحة.')
    window.location.reload()
  }

  const doSubmit = () => {
    setReviewOpen(false)
    sound.submit()
    const result = computeResult(answers)
    const reportText = buildReport(attempt.studentName, result)
    pushHistory({
      attemptId: attempt.attemptId,
      studentName: attempt.studentName,
      answers,
      total: result.total,
      max: TOTAL_MARKS,
      percentage: result.percentage,
    })
    clearAttempt()
    const startAt = new Date(attempt.startAt)
    const payload = buildPayload({
      attemptId: attempt.attemptId,
      studentName: attempt.studentName,
      answers,
      startAt,
      submitAt: new Date(),
      reportText,
    })
    const send = () => sendWithRetry(payload)
    onSubmit(
      {
        attemptId: attempt.attemptId,
        studentName: attempt.studentName,
        answers,
        startAt: attempt.startAt,
      },
      send,
    )
  }

  return (
    <section className="screen" data-screen="exam">
      <header className="exam-bar">
        <div className="exam-bar-info">
          <span className="exam-bar-name" id="exam-student-name">
            {attempt.studentName}
          </span>
          <span className="exam-bar-progress" id="exam-progress-text">
            {answeredCount} من {QUESTION_COUNT} سؤالاً مجاب
          </span>
        </div>
        <div className="exam-bar-actions">
          <button
            className="icon-btn"
            type="button"
            id="sound-toggle"
            aria-pressed={!muted}
            title={muted ? 'تشغيل الأصوات' : 'كتم الأصوات'}
            onClick={onToggleMute}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="icon-sound-on" style={muted ? { display: 'none' } : undefined}>
              <path d="M4 9h3l4-3.5v13L7 15H4z" fill="currentColor" />
              <path
                d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
            <svg viewBox="0 0 24 24" aria-hidden="true" className="icon-sound-off" style={!muted ? { display: 'none' } : undefined}>
              <path d="M4 9h3l4-3.5v13L7 15H4z" fill="currentColor" />
              <path
                d="M16 9l5 6M21 9l-5 6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
            <span className="sr-only">كتم الصوت</span>
          </button>
          <button className="btn btn-ghost btn-small" type="button" id="restart-btn" onClick={restart}>
            بدء محاولة جديدة
          </button>
        </div>
      </header>

      <div className="progress-track" aria-hidden="true">
        <div
          className="progress-fill"
          id="progress-fill"
          style={{ width: `${(answeredCount / QUESTION_COUNT) * 100}%` }}
        />
      </div>

      <div className="exam-layout">
        <div className="question-panel">
          <article className="question-card" id="question-card" aria-live="polite">
            <div className="question-head">
              <span className="q-chip">السؤال {index + 1}</span>
            </div>
            <p className="question-prompt">
              <Rich text={question.prompt} />
            </p>
            {question.figure && <Figure figure={question.figure} />}
            <div className="options" role="radiogroup" aria-label={`خيارات السؤال ${index + 1}`}>
              {question.options.map((opt, oi) => (
                <button
                  key={oi}
                  type="button"
                  role="radio"
                  aria-checked={answers[index] === oi}
                  className={
                    'option' + (answers[index] === oi ? ' option-selected' : '')
                  }
                  onClick={() => choose(oi)}
                >
                  <span className="option-letter">{LETTERS[oi]}</span>
                  <span className="option-text">
                    <Rich text={opt} />
                  </span>
                </button>
              ))}
            </div>
          </article>

          <div className="exam-nav">
            <button
              className="btn btn-ghost"
              type="button"
              id="prev-btn"
              disabled={index === 0}
              onClick={() => goto(index - 1)}
            >
              السؤال السابق
            </button>
            <button
              className="btn btn-primary"
              type="button"
              id="next-btn"
              disabled={index === QUESTION_COUNT - 1}
              onClick={() => goto(index + 1)}
            >
              السؤال التالي
            </button>
            <button
              className="btn btn-accent"
              type="button"
              id="submit-btn"
              onClick={() => setReviewOpen(true)}
            >
              تسليم الاختبار
            </button>
          </div>
        </div>

        <aside className="navigator" aria-label="حالة الأسئلة">
          <h2 className="navigator-title">الأسئلة</h2>
          <div className="navigator-grid" id="navigator-grid">
            {QUESTIONS.map((_, i) => (
              <button
                key={i}
                type="button"
                className={
                  'nav-cell' +
                  (i === index ? ' nav-cell-current' : '') +
                  (answers[i] !== null ? ' nav-cell-answered' : '')
                }
                aria-label={`الانتقال إلى السؤال ${i + 1}`}
                onClick={() => goto(i)}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <div className="navigator-legend">
            <span>
              <i className="dot dot-answered" />
              مجاب
            </span>
            <span>
              <i className="dot dot-unanswered" />
              غير مجاب
            </span>
          </div>
        </aside>
      </div>

      <ContactBar />

      <div className="modal" id="review-modal" hidden={!reviewOpen}>
        <div className="modal-backdrop" onClick={() => setReviewOpen(false)} />
        <div className="modal-panel modal-panel-narrow" role="dialog" aria-modal="true" aria-labelledby="review-title">
          <div className="modal-head">
            <h2 id="review-title">مراجعة الإجابات قبل التسليم</h2>
            <button
              className="icon-btn"
              type="button"
              aria-label="إغلاق"
              onClick={() => setReviewOpen(false)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M6 6l12 12M18 6L6 18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
          <p className="review-note">
            أجبت عن {answeredCount} من {QUESTION_COUNT} سؤالاً. بعد التسليم تظهر الحلول والتفسيرات
            ولا يمكن تعديل الإجابات.
          </p>
          <div className="review-grid">
            {QUESTIONS.map((q, i) => (
              <button
                key={q.id}
                type="button"
                className={
                  'review-cell' +
                  (answers[i] !== null ? ' review-cell-answered' : ' review-cell-empty')
                }
                onClick={() => {
                  setReviewOpen(false)
                  goto(i)
                }}
              >
                <span className="review-cell-num">{i + 1}</span>
                <span className="review-cell-letter">
                  {answers[i] === null ? '—' : LETTERS[answers[i] as number]}
                </span>
              </button>
            ))}
          </div>
          <div className="review-actions">
            <button className="btn btn-ghost" type="button" onClick={() => setReviewOpen(false)}>
              متابعة الحل
            </button>
            <button className="btn btn-accent" type="button" id="confirm-submit-btn" onClick={doSubmit}>
              تأكيد التسليم
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
