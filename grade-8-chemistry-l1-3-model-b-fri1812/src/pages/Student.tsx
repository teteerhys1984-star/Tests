import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ALL_BRANCHES, EXAM_TITLE, QUESTIONS, TOTAL_MARKS } from '../data'
import type { Letter } from '../data/types'
import { BranchView, QuestionStem } from '../components/Question'
import { ContactBar } from '../components/Contact'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  AtomIcon,
  DownloadIcon,
  FlaskIcon,
  PrinterIcon,
  VolumeIcon,
  VolumeOffIcon,
} from '../components/Icons'
import { addAttempt, emptyState, grade, gradeLabel, loadMuted, loadState, saveMuted, saveState, type Saved } from '../lib/store'
import { playStart, playSubmit } from '../lib/sound'
import { buildReport, downloadText, reportFileName } from '../lib/report'
import { buildPayload, newAttemptId, retryPending, sendWithRetry, type SendStatus } from '../lib/submit'

const TOTAL_BRANCHES = ALL_BRANCHES.length

export default function Student() {
  const [state, setState] = useState<Saved>(() => loadState())
  const [muted, setMuted] = useState<boolean>(() => loadMuted())
  const [nameError, setNameError] = useState(false)
  const topRef = useRef<HTMLDivElement>(null)
  const [sendStatus, setSendStatus] = useState<SendStatus>('idle')
  useEffect(() => { void retryPending() }, [])

  // حفظ تلقائي عند كل تغيير
  useEffect(() => {
    saveState(state)
  }, [state])

  const toggleMute = () => {
    setMuted((m) => {
      saveMuted(!m)
      return !m
    })
  }

  const answeredCount = useMemo(() => Object.keys(state.answers).length, [state.answers])

  const scrollTop = () => {
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ block: 'start' }))
  }

  const start = (name: string) => {
    const n = name.trim()
    if (!n) {
      setNameError(true)
      return
    }
    setNameError(false)
    playStart(muted)
    setState((s) => ({ ...s, name: n, phase: 'quiz', qIndex: s.phase === 'quiz' ? s.qIndex : 0, submissionId: s.submissionId || newAttemptId(), startAt: s.startAt || new Date().toISOString() }))
    scrollTop()
  }

  const select = useCallback((id: string, l: Letter | undefined) => {
    setState((s) => {
      const answers = { ...s.answers }
      if (l) answers[id] = l
      else delete answers[id]
      return { ...s, answers }
    })
  }, [])

  const goto = (i: number) => {
    setState((s) => ({ ...s, qIndex: Math.min(Math.max(i, 0), QUESTIONS.length - 1) }))
    scrollTop()
  }

  const submit = () => {
    if (state.phase !== 'review') return
    const att = addAttempt(state.name, state.answers)
    const submitted: Saved = { ...state, phase: 'results', attemptId: att.id, submitAt: new Date().toISOString() }
    saveState(submitted)
    setState(submitted)
    playSubmit(muted)
    setSendStatus('sending')
    void sendWithRetry(buildPayload(submitted)).then(ok => setSendStatus(ok ? 'success' : 'failed'))
    scrollTop()
  }

  const retry = () => {
    setState((s) => ({ ...emptyState(), name: s.name }))
    scrollTop()
  }

  const backToWelcome = () => {
    setState({ ...emptyState() })
    scrollTop()
  }

  return (
    <div className="app" ref={topRef}>
      <TopBar muted={muted} onToggleMute={toggleMute} />
      <main className="main">
        {state.phase === 'welcome' && (
          <Welcome
            initialName={state.name}
            hasProgress={answeredCount > 0}
            answeredCount={answeredCount}
            nameError={nameError}
            onStart={start}
          />
        )}
        {state.phase === 'quiz' && (
          <Quiz
            state={state}
            answeredCount={answeredCount}
            onSelect={select}
            goto={goto}
            onSubmit={() => { setState(s => ({ ...s, phase: 'review' })); scrollTop() }}
          />
        )}
        {state.phase === 'review' && <section className="summary-card">
          <h2 className="section-title">مراجعة الإجابات قبل التسليم</h2>
          <p>راجع إجاباتك، ويمكنك العودة إلى أي سؤال لتعديلها. لا تُعرض الإجابات الصحيحة قبل التسليم.</p>
          <div className="tbl-wrap"><table className="data-table"><thead><tr><th>السؤال</th><th>الإجابات</th><th>تعديل</th></tr></thead><tbody>
          {QUESTIONS.map((q, i) => <tr key={q.no}><td>{q.no}</td><td dir="ltr">{q.branches.map(b => state.answers[b.id] || '—').join(' / ')}</td><td><button className="btn btn-ghost btn-sm" onClick={() => { setState(s => ({...s, phase: 'quiz', qIndex: i})); scrollTop() }}>تعديل</button></td></tr>)}
          </tbody></table></div>
          <div className="score-actions"><button className="btn btn-ghost" onClick={() => setState(s => ({...s, phase:'quiz'}))}>العودة للاختبار</button><button className="btn btn-submit" onClick={submit}>تأكيد التسليم النهائي</button></div>
        </section>}
        {state.phase === 'results' && <Results state={state} onRetry={retry} onHome={backToWelcome} sendStatus={sendStatus} onResend={() => { setSendStatus('sending'); void sendWithRetry(buildPayload(state)).then(ok => setSendStatus(ok ? 'success' : 'failed')) }} />}
      </main>
      <ContactBar />
      <p className="teacher-link-wrap">
        <a className="teacher-link" href="#/teacher">
          منطقة المعلم
        </a>
      </p>
    </div>
  )
}

/* ---------------------------------- الشريط العلوي ---------------------------------- */
function TopBar({ muted, onToggleMute }: { muted: boolean; onToggleMute: () => void }) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <span className="topbar-logo" aria-hidden>
          <FlaskIcon width={22} height={22} />
        </span>
        <h1 className="topbar-title">{EXAM_TITLE}</h1>
        <button
          type="button"
          className="icon-btn"
          onClick={onToggleMute}
          aria-pressed={muted}
          aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
          title={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
        >
          {muted ? <VolumeOffIcon /> : <VolumeIcon />}
        </button>
      </div>
    </header>
  )
}

/* ---------------------------------- الترحيب ---------------------------------- */
function Welcome({
  initialName,
  hasProgress,
  answeredCount,
  nameError,
  onStart,
}: {
  initialName: string
  hasProgress: boolean
  answeredCount: number
  nameError: boolean
  onStart: (n: string) => void
}) {
  const [name, setName] = useState(initialName)
  return (
    <div className="welcome">
      <div className="welcome-card">
        <div className="welcome-art" aria-hidden>
          <AtomIcon width={56} height={56} />
        </div>
        <h2 className="welcome-title">{EXAM_TITLE}</h2>
        <ul className="welcome-facts">
          <li>
            <b>12</b> سؤالاً رئيسياً
          </li>
          <li>
            <b>36</b> فرعاً من نوع اختيار من متعدد
          </li>
          <li>
            العلامة الكلية <b>{TOTAL_MARKS}</b>
          </li>
        </ul>
        <form
          className="name-form"
          onSubmit={(e) => {
            e.preventDefault()
            onStart(name)
          }}
        >
          <label htmlFor="student-name" className="field-label">
            اسم الطالب
          </label>
          <input
            id="student-name"
            className={'field' + (nameError ? ' field--error' : '')}
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="off"
            maxLength={60}
            placeholder="اكتب اسمك الكامل"
            aria-required="true"
            aria-invalid={nameError}
          />
          {nameError && <p className="field-error">اسم الطالب مطلوب للبدء.</p>}
          <button type="submit" className="btn btn-primary btn-lg">
            {hasProgress ? 'متابعة الاختبار' : 'ابدأ الاختبار'}
            <ArrowLeftIcon />
          </button>
          {hasProgress && <p className="resume-note">تم حفظ إجاباتك السابقة تلقائياً ({answeredCount} من {TOTAL_BRANCHES} فرعاً).</p>}
        </form>
        <p className="save-note">تُحفظ إجاباتك تلقائياً في هذا المتصفح، ويمكنك التنقل بين الأسئلة وتعديل إجاباتك قبل التسليم.</p>
      </div>
    </div>
  )
}

/* ---------------------------------- الاختبار ---------------------------------- */
function Quiz({
  state,
  answeredCount,
  onSelect,
  goto,
  onSubmit,
}: {
  state: Saved
  answeredCount: number
  onSelect: (id: string, l: Letter | undefined) => void
  goto: (i: number) => void
  onSubmit: () => void
}) {
  const q = QUESTIONS[state.qIndex]
  const pct = Math.round((answeredCount / TOTAL_BRANCHES) * 100)

  return (
    <div className="quiz">
      <div className="progress-card">
        <div className="progress-line">
          <span>
            الفروع المجابة: <b>{answeredCount}</b> من <b>{TOTAL_BRANCHES}</b>
          </span>
          <span className="student-name-chip">{state.name}</span>
        </div>
        <div className="progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={TOTAL_BRANCHES} aria-valuenow={answeredCount} aria-label="التقدم العام">
          <div className="progress-fill" style={{ width: pct + '%' }} />
        </div>
        <nav className="q-nav" aria-label="التنقل بين الأسئلة">
          {QUESTIONS.map((x, i) => {
            const done = x.branches.filter((b) => state.answers[b.id]).length
            const cur = i === state.qIndex
            return (
              <button
                key={x.no}
                type="button"
                className={'q-chip' + (cur ? ' q-chip--cur' : '') + (done === 3 ? ' q-chip--full' : done > 0 ? ' q-chip--part' : '')}
                onClick={() => goto(i)}
                aria-current={cur ? 'step' : undefined}
                aria-label={`السؤال ${x.no}: ${done} من 3 فروع مجابة`}
              >
                <span className="q-chip-no">{x.no}</span>
                <span className="q-chip-dots" aria-hidden>
                  {x.branches.map((b) => (
                    <i key={b.id} className={state.answers[b.id] ? 'on' : ''} />
                  ))}
                </span>
              </button>
            )
          })}
        </nav>
      </div>

      <article className="q-card" key={q.no}>
        <header className="q-head">
          <h2 className="q-no">
            السؤال <span dir="ltr">{q.no}</span>
          </h2>
          <div className="branch-strip" role="group" aria-label="الانتقال إلى فرع">
            {q.branches.map((b, i) => (
              <a
                key={b.id}
                href={`#branch-${b.id}`}
                className={'branch-link' + (state.answers[b.id] ? ' branch-link--done' : '')}
                onClick={(e) => {
                  e.preventDefault()
                  document.getElementById(`branch-${b.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }}
                aria-label={`الفرع ${q.no}.${i + 1}: ${state.answers[b.id] ? 'تمت الإجابة' : 'لم تتم الإجابة'}`}
              >
                <span dir="ltr">
                  {q.no}.{i + 1}
                </span>
              </a>
            ))}
          </div>
        </header>
        <QuestionStem q={q} />
        <div className="branches">
          {q.branches.map((b, i) => (
            <BranchView key={b.id} q={q} b={b} index={i} mode="take" selected={state.answers[b.id]} onSelect={(l) => onSelect(b.id, l)} />
          ))}
        </div>
      </article>

      <div className="action-bar">
        <div className="action-inner">
          <button type="button" className="btn btn-ghost" onClick={() => goto(state.qIndex - 1)} disabled={state.qIndex === 0}>
            <ArrowRightIcon />
            السابق
          </button>
          <button type="button" className="btn btn-submit" onClick={onSubmit}>
            تسليم الاختبار
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => goto(state.qIndex + 1)} disabled={state.qIndex === QUESTIONS.length - 1}>
            التالي
            <ArrowLeftIcon />
          </button>
        </div>
      </div>
    </div>
  )
}

/* ---------------------------------- النتائج ---------------------------------- */
function Results({ state, onRetry, onHome, sendStatus, onResend }: { state: Saved; onRetry: () => void; onHome: () => void; sendStatus: SendStatus; onResend: () => void }) {
  const g = useMemo(() => grade(state.answers), [state.answers])
  const byId = new Map(g.items.map((i) => [i.id, i]))
  const download = () => downloadText(reportFileName(state.name), buildReport(state.name, state.answers))

  return (
    <div className="results">
      <section className="score-card">
        <p className="score-name">
          الطالب: <b>{state.name}</b>
        </p>
        <div className="score-main">
          <div className="score-big">
            <span dir="ltr">
              {g.score}
              <small> / {TOTAL_MARKS}</small>
            </span>
          </div>
          <div className="score-pct">
            <span dir="ltr">{g.percent}%</span>
            <small>النسبة المئوية</small>
          </div>
        </div>
        <p>التقدير: <b>{gradeLabel(g.percent)}</b></p>
        <p role="status">{sendStatus === 'sending' ? 'جارٍ إرسال النتيجة...' : sendStatus === 'success' ? 'أكد الخادم استلام النتيجة.' : sendStatus === 'failed' ? 'لم يتأكد الإرسال؛ ستُعاد المحاولة لاحقاً.' : 'يمكن إعادة إرسال النتيجة عند الحاجة.'}</p>
        <button className="btn btn-ghost" disabled={sendStatus === 'sending'} onClick={onResend}>إعادة إرسال النتيجة</button>
        <div className="score-counts">
          <div className="count count--ok">
            <b>{g.correct}</b>
            <span>إجابة صحيحة</span>
          </div>
          <div className="count count--bad">
            <b>{g.wrong}</b>
            <span>إجابة خاطئة</span>
          </div>
          <div className="count count--blank">
            <b>{g.blank}</b>
            <span>غير مجابة</span>
          </div>
        </div>
        <div className="score-actions">
          <button type="button" className="btn btn-primary" onClick={download}>
            <DownloadIcon /> تنزيل التقرير (TXT)
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => window.print()}>
            <PrinterIcon /> طباعة
          </button>
          <button type="button" className="btn btn-ghost" onClick={onRetry}>
            إعادة الاختبار
          </button>
          <button type="button" className="btn btn-ghost" onClick={onHome}>
            الصفحة الرئيسية
          </button>
        </div>
      </section>

      <section className="summary-card">
        <h2 className="section-title">نتيجة كل سؤال وكل فرع</h2>
        <div className="tbl-wrap">
          <table className="data-table summary-table">
            <thead>
              <tr>
                <th>السؤال</th>
                <th>الفرع 1</th>
                <th>الفرع 2</th>
                <th>الفرع 3</th>
                <th>المجموع</th>
              </tr>
            </thead>
            <tbody>
              {QUESTIONS.map((q) => {
                const earned = q.branches.reduce((s, b) => s + (byId.get(b.id)?.earned ?? 0), 0)
                const max = q.branches.reduce((s, b) => s + b.marks, 0)
                return (
                  <tr key={q.no}>
                    <td dir="ltr">{q.no}</td>
                    {q.branches.map((b) => {
                      const it = byId.get(b.id)!
                      const sel = state.answers[b.id]
                      return (
                        <td key={b.id}>
                          <a
                            href={`#res-${b.id}`}
                            className={'cell-res cell-res--' + it.status}
                            onClick={(e) => {
                              e.preventDefault()
                              document.getElementById(`branch-${b.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                            }}
                          >
                            <span dir="ltr">{sel ?? '—'}</span>
                            <small dir="ltr">
                              {it.earned}/{it.marks}
                            </small>
                          </a>
                        </td>
                      )
                    })}
                    <td dir="ltr">
                      <b>
                        {earned}/{max}
                      </b>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className="legend-note">
          الحرف داخل كل خانة هو إجابتك، والعلامة أسفله هي ما حصلت عليه من علامة الفرع.
        </p>
      </section>

      <section className="review">
        <h2 className="section-title">مراجعة الإجابات والتفسيرات</h2>
        {QUESTIONS.map((q) => (
          <article className="q-card q-card--review" key={q.no}>
            <header className="q-head">
              <h3 className="q-no">
                السؤال <span dir="ltr">{q.no}</span>
              </h3>
            </header>
            <QuestionStem q={q} />
            <div className="branches">
              {q.branches.map((b, i) => (
                <BranchView key={b.id} q={q} b={b} index={i} mode="review" selected={state.answers[b.id]} />
              ))}
            </div>
          </article>
        ))}
      </section>
    </div>
  )
}
