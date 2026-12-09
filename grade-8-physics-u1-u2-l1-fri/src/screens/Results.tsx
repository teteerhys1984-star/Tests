import { useMemo, useState } from 'react'
import { ContactBar } from '../App'
import { LETTERS, QUESTIONS, TOTAL_MARKS } from '../data/questions'
import { buildReport, computeResult } from '../lib/engine'
import type { SendOutcome } from '../lib/submit'
import { Rich } from '../lib/tex'
import { Figure, type SendStatus, type Submission } from './Exam'

interface Props {
  submission: Submission
  sendStatus: SendStatus
  onResend: () => Promise<SendOutcome>
  onNewAttempt: () => void
}

export function Results({ submission, sendStatus, onResend, onNewAttempt }: Props) {
  const [reviewOpen, setReviewOpen] = useState(false)
  const [resending, setResending] = useState(false)
  const result = useMemo(() => computeResult(submission.answers), [submission])
  const reportText = useMemo(
    () => buildReport(submission.studentName, result),
    [submission, result],
  )

  const downloadTxt = () => {
    const blob = new Blob(['﻿' + reportText], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `تقرير-${submission.studentName}.txt`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 4000)
  }

  const resend = async () => {
    setResending(true)
    try {
      await onResend()
    } finally {
      setResending(false)
    }
  }

  return (
    <section className="screen" data-screen="results">
      <header className="result-hero">
        <p className="result-kicker">النتيجة النهائية</p>
        <h1 className="result-name" id="result-name">
          {submission.studentName}
        </h1>
        <div className="result-score">
          <span className="result-mark" id="result-mark">
            {result.total}
          </span>
          <span className="result-out">/ {TOTAL_MARKS}</span>
        </div>
        <p className="result-percent" id="result-percent">
          {result.percentage}% — {result.gradeLabel}
        </p>
      </header>

      <div className="result-stats" id="result-stats">
        <div className="stat-card">
          <strong>{result.correctCount}</strong>
          <span>إجابة صحيحة</span>
        </div>
        <div className="stat-card">
          <strong>{result.wrongCount}</strong>
          <span>إجابة خاطئة</span>
        </div>
        <div className="stat-card">
          <strong>{result.unansweredCount}</strong>
          <span>دون إجابة</span>
        </div>
        <div className="stat-card">
          <strong>{QUESTIONS.length}</strong>
          <span>أسئلة</span>
        </div>
      </div>

      <p
        className="send-bar"
        data-send-status={sendStatus}
        hidden={sendStatus === 'delivered'}
        role="status"
      >
        {sendStatus === 'sending'
          ? 'جارٍ إرسال النتيجة إلى سجل المعلم…'
          : 'تعذّر إرسال النتيجة إلى سجل المعلم الآن؛ حُفظت محلياً وستُعاد محاولة إرسالها تلقائياً.'}
        {sendStatus === 'failed' && (
          <button className="btn btn-ghost btn-small" type="button" onClick={resend} disabled={resending}>
            {resending ? 'جارٍ الإعادة…' : 'إعادة إرسال النتيجة'}
          </button>
        )}
      </p>

      <div className="result-actions">
        <button className="btn btn-primary" type="button" id="download-txt" onClick={downloadTxt}>
          تنزيل التقرير <span dir="ltr" style={{ unicodeBidi: 'isolate' }}>(TXT)</span>
        </button>
        <button
          className="btn btn-ghost"
          type="button"
          id="review-btn"
          onClick={() => setReviewOpen((v) => !v)}
        >
          {reviewOpen ? 'إخفاء المراجعة' : 'مراجعة الأسئلة والحلول'}
        </button>
        <button className="btn btn-ghost" type="button" id="new-attempt-btn" onClick={onNewAttempt}>
          محاولة جديدة
        </button>
      </div>

      <section className="review" id="review" hidden={!reviewOpen}>
        {result.perQuestion.map((g) => (
          <article className="review-card" key={g.q.id}>
            <div className="review-card-head">
              <span className="q-chip">السؤال {g.number}</span>
              <span
                className={
                  'status-chip ' +
                  (g.chosen === null
                    ? 'status-chip-empty'
                    : g.correct
                      ? 'status-chip-ok'
                      : 'status-chip-wrong')
                }
              >
                {g.chosen === null ? 'دون إجابة' : g.correct ? 'إجابة صحيحة' : 'إجابة خاطئة'}
              </span>
              <span className="mark-chip">
                {g.awarded} / {g.q.marks}
              </span>
            </div>
            <p className="question-prompt">
              <Rich text={g.q.prompt} />
            </p>
            {g.q.figure && <Figure figure={g.q.figure} />}
            <p className="review-answers">
              <span>
                إجابتك: <bdi dir="ltr">({g.chosen === null ? '—' : LETTERS[g.chosen]})</bdi>{' '}
                {g.chosen !== null && <Rich text={g.q.options[g.chosen]} />}
              </span>
              <span>
                الإجابة الصحيحة: <bdi dir="ltr">({LETTERS[g.q.key]})</bdi>{' '}
                <Rich text={g.q.options[g.q.key]} />
              </span>
            </p>
            <div className="review-solution">
              <h3>الحل والتفسير</h3>
              {g.q.solution.map((line, li) => (
                <div className="solution-line" key={li}>
                  {line.label && <span className="solution-label">{line.label}</span>}
                  <span className="solution-text">
                    <Rich text={line.text} />
                  </span>
                </div>
              ))}
            </div>
          </article>
        ))}
      </section>

      <ContactBar />
    </section>
  )
}
