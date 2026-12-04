/* شاشة الاختبار — تنقل واضح، مؤقت، حفظ تلقائي، بلا تغذية راجعة */
import { useEffect, useRef, useState } from 'react'
import { K, R } from '../lib/tex'
import { QUESTIONS, EXAM } from '../data/questions'
import { QuestionDiagram } from '../components/diagrams'
import { BranchView } from '../components/BranchView'
import { ContactBar, Logo, SoundIcon } from '../components/ui'
import {
  answeredCount,
  questionProgress,
  remainingSec,
  fmtTime,
  TOTAL_LEAVES,
  TOTAL_MARKS,
  type Answers,
} from '../lib/engine'
import { LESSON_NAMES } from '../lib/lessons'

export function Exam({
  name,
  startedAt,
  answers,
  index,
  muted,
  onToggleMute,
  onAnswer,
  onNav,
  onReview,
  onExpire,
}: {
  name: string
  startedAt: number
  answers: Answers
  index: number
  muted: boolean
  onToggleMute: () => void
  onAnswer: (key: string, value: string) => void
  onNav: (i: number) => void
  onReview: () => void
  onExpire: () => void
}) {
  const [remaining, setRemaining] = useState(() => remainingSec(startedAt))
  const expiredRef = useRef(false)
  const expireRef = useRef(onExpire)
  expireRef.current = onExpire

  useEffect(() => {
    const t = setInterval(() => {
      const r = remainingSec(startedAt)
      setRemaining(r)
      if (r <= 0 && !expiredRef.current) {
        expiredRef.current = true
        expireRef.current()
      }
    }, 500)
    return () => clearInterval(t)
  }, [startedAt])

  const q = QUESTIONS[index]
  const done = answeredCount(answers)
  const pct = (done / TOTAL_LEAVES) * 100

  const nav = (i: number) => {
    onNav(Math.max(0, Math.min(QUESTIONS.length - 1, i)))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="page exam-page">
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
            <span className={'timer-chip' + (remaining < 60 ? ' danger' : remaining < 300 ? ' warn' : '')} role="timer" aria-label="الوقت المتبقي">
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

      <div className="exam-body">
        <aside className="navigator" aria-label="خريطة الأسئلة">
          <h2 className="nav-title">خريطة الأسئلة</h2>
          <div className="nav-grid">
            {QUESTIONS.map((qq, i) => {
              const st = questionProgress(qq, answers)
              return (
                <button
                  key={qq.n}
                  type="button"
                  className={'nav-tile' + (i === index ? ' current' : '') + (st === 'full' ? ' full' : st === 'partial' ? ' partial' : '')}
                  onClick={() => nav(i)}
                  aria-label={`السؤال ${qq.n}${st === 'full' ? ' — مكتمل' : st === 'partial' ? ' — جزئي' : ' — غير مجاب'}`}
                  aria-current={i === index ? 'step' : undefined}
                >
                  <K t={String(qq.n)} />
                </button>
              )
            })}
          </div>
          <div className="nav-legend">
            <span><i className="lg-dot lg-full" /> مكتمل</span>
            <span><i className="lg-dot lg-partial" /> جزئي</span>
            <span><i className="lg-dot lg-none" /> غير مجاب</span>
          </div>
          <p className="nav-note">لا تكشف الألوان صحة الإجابات — تُظهر حالة الإجابة فقط.</p>
          <button type="button" className="btn btn-submit" onClick={onReview}>
            مراجعة الإجابات والتسليم
          </button>
          <p className="nav-total">
            العلامة الكلية <K t={String(TOTAL_MARKS)} /> — لا تظهر العلامة قبل التسليم
          </p>
        </aside>

        <main className="q-col">
          <article className="q-card" key={q.n}>
            <header className="q-head">
              <div className="q-tile" aria-hidden="true">
                <span className="q-tile-n"><K t={String(q.n)} /></span>
                <span className="q-tile-m"><K t={String(q.marks)} /></span>
              </div>
              <div className="q-head-text">
                <div className="q-chips">
                  {q.lessons.map((l) => (
                    <span key={l} className="q-chip">{LESSON_NAMES[l - 1]}</span>
                  ))}
                  <span className="q-chip q-diff">{q.difficulty}</span>
                  <span className="q-chip q-marks"><K t={String(q.marks)} /> علامات</span>
                </div>
                <h2 className="q-title">{q.title}</h2>
              </div>
            </header>

            <p className="q-stem">
              <R s={q.stem} />
            </p>

            {q.diagram && (
              <div className="q-diagram">
                <QuestionDiagram spec={q.diagram} />
              </div>
            )}

            <div className="q-branches">
              {q.branches.map((b) => (
                <BranchView key={b.id} qn={q.n} b={b} answers={answers} onChange={onAnswer} />
              ))}
            </div>

            <footer className="q-nav">
              <button type="button" className="btn btn-ghost" onClick={() => nav(index - 1)} disabled={index === 0}>
                السؤال السابق
              </button>
              <span className="q-pos">
                السؤال <K t={String(index + 1)} /> من <K t={String(QUESTIONS.length)} />
              </span>
              {index < QUESTIONS.length - 1 ? (
                <button type="button" className="btn btn-primary" onClick={() => nav(index + 1)}>
                  السؤال التالي
                </button>
              ) : (
                <button type="button" className="btn btn-submit" onClick={onReview}>
                  مراجعة الإجابات والتسليم
                </button>
              )}
            </footer>
          </article>
        </main>
      </div>

      <ContactBar />
    </div>
  )
}
