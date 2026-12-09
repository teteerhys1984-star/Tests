import { useEffect, useState, type FormEvent } from 'react'
import { TEACHER_PASSWORD, TEACHER_SESSION_KEY } from '../config'
import { LETTERS, QUESTIONS, lessonTotals } from '../data/questions'
import { clearHistory, loadHistory } from '../lib/engine'
import { Rich } from '../lib/tex'
import { Figure } from './Exam'

interface Props {
  showToast: (message: string) => void
}

function sessionActive(): boolean {
  try {
    return sessionStorage.getItem(TEACHER_SESSION_KEY) === '1'
  } catch {
    return false
  }
}

export function Teacher({ showToast }: Props) {
  const [open, setOpen] = useState(false)
  const [authed, setAuthed] = useState<boolean>(() => sessionActive())
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [tab, setTab] = useState<'questions' | 'attempts'>('questions')
  const [historyVersion, setHistoryVersion] = useState(0)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const login = (e: FormEvent) => {
    e.preventDefault()
    if (password === TEACHER_PASSWORD) {
      setAuthed(true)
      setError(null)
      setPassword('')
      try {
        sessionStorage.setItem(TEACHER_SESSION_KEY, '1')
      } catch {
        /* تجاهل */
      }
    } else {
      setError('كلمة المرور غير صحيحة.')
    }
  }

  const logout = () => {
    setAuthed(false)
    try {
      sessionStorage.removeItem(TEACHER_SESSION_KEY)
    } catch {
      /* تجاهل */
    }
  }

  const attempts = loadHistory()
  void historyVersion

  return (
    <>
      <button
        className="teacher-fab"
        type="button"
        id="teacher-fab"
        title="منطقة المعلم"
        aria-label="منطقة المعلم"
        onClick={() => setOpen(true)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12 3 3 7.5 12 12l9-4.5z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M6 10v4.5c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V10"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
          />
        </svg>
      </button>

      <div className="modal" id="teacher-modal" hidden={!open}>
        <div className="modal-backdrop" data-close-teacher="" onClick={() => setOpen(false)} />
        <div
          className="modal-panel"
          role="dialog"
          aria-modal="true"
          aria-labelledby="teacher-title"
        >
          <div className="modal-head">
            <h2 id="teacher-title">منطقة المعلم</h2>
            <button
              className="icon-btn"
              type="button"
              data-close-teacher=""
              aria-label="إغلاق"
              onClick={() => setOpen(false)}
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

          {!authed && (
            <form className="teacher-login" id="teacher-login" noValidate onSubmit={login}>
              <label className="field-label" htmlFor="teacher-password">
                كلمة المرور
              </label>
              <input
                className="field-input"
                id="teacher-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <p className="field-error" id="teacher-error" role="alert" hidden={error === null}>
                {error}
              </p>
              <button className="btn btn-primary btn-block" type="submit">
                دخول
              </button>
              <p className="teacher-hint">
                تنبيه: كلمة المرور حاجز واجهة في هذه الصفحة المحلية، وليست حماية خادمية مشفّرة.
              </p>
            </form>
          )}

          <div className="teacher-area" id="teacher-area" hidden={!authed}>
            <nav className="teacher-tabs" role="tablist">
              <button
                className={'teacher-tab' + (tab === 'questions' ? ' is-active' : '')}
                type="button"
                role="tab"
                aria-selected={tab === 'questions'}
                data-teacher-tab="questions"
                onClick={() => setTab('questions')}
              >
                الأسئلة والحلول
              </button>
              <button
                className={'teacher-tab' + (tab === 'attempts' ? ' is-active' : '')}
                type="button"
                role="tab"
                aria-selected={tab === 'attempts'}
                data-teacher-tab="attempts"
                onClick={() => setTab('attempts')}
              >
                محاولات الطلاب
              </button>
            </nav>
            <div className="teacher-toolbar">
              <button
                className="btn btn-ghost btn-small"
                type="button"
                id="teacher-print"
                onClick={() => window.print()}
              >
                طباعة
              </button>
              <button
                className="btn btn-ghost btn-small"
                type="button"
                id="teacher-clear"
                onClick={() => {
                  clearHistory()
                  setHistoryVersion((v) => v + 1)
                  showToast('حُذفت محاولات هذه الصفحة.')
                }}
              >
                حذف محاولات هذه الصفحة
              </button>
              <button
                className="btn btn-ghost btn-small"
                type="button"
                id="teacher-logout"
                onClick={logout}
              >
                خروج
              </button>
            </div>

            <div className="teacher-panel" id="teacher-questions" role="tabpanel" hidden={tab !== 'questions'}>
              <p className="teacher-meta">
                10 أسئلة (4 نظرية + 6 مسائل) · 100 علامة · 10 علامات لكل سؤال
              </p>
              <ul className="teacher-lessons">
                {lessonTotals().map((row) => (
                  <li key={row.lesson.id}>
                    {row.lesson.unit} / {row.lesson.title} ({row.lesson.pages}): {row.awardedMax} علامة
                    — الأسئلة {row.questions.join('، ')}
                  </li>
                ))}
              </ul>
              {QUESTIONS.map((q, i) => (
                <article className="review-card" key={q.id}>
                  <div className="review-card-head">
                    <span className="q-chip">السؤال {i + 1}</span>
                    <span className="status-chip status-chip-key">
                      الإجابة الصحيحة: {LETTERS[q.key]}
                    </span>
                    <span className="mark-chip">{q.marks} علامات</span>
                  </div>
                  <p className="teacher-meta">
                    {q.kind === 'theory' ? 'نظري' : 'مسألة'} · {q.lesson}
                  </p>
                  <p className="question-prompt">
                    <Rich text={q.prompt} />
                  </p>
                  {q.figure && <Figure figure={q.figure} />}
                  <ul className="teacher-options">
                    {q.options.map((opt, oi) => (
                      <li key={oi} className={oi === q.key ? 'teacher-option-key' : ''}>
                        <bdi dir="ltr">{LETTERS[oi]}</bdi> <Rich text={opt} />
                      </li>
                    ))}
                  </ul>
                  <div className="review-solution">
                    <h3>الحل والتفسير</h3>
                    {q.solution.map((line, li) => (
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
            </div>

            <div className="teacher-panel" id="teacher-attempts" role="tabpanel" hidden={tab !== 'attempts'}>
              {attempts.length === 0 ? (
                <p className="teacher-meta">لا محاولات محفوظة في هذا المتصفح بعد.</p>
              ) : (
                <table className="attempts-table">
                  <thead>
                    <tr>
                      <th>الطالب</th>
                      <th>العلامة</th>
                      <th>النسبة</th>
                      <th>الإجابات (س1…س10)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attempts.map((a) => (
                      <tr key={a.attemptId}>
                        <td>{a.studentName}</td>
                        <td>
                          {a.total} / {a.max}
                        </td>
                        <td>{a.percentage}%</td>
                        <td dir="ltr">
                          {a.answers.map((ans) => (ans === null ? '–' : LETTERS[ans])).join(' ')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
