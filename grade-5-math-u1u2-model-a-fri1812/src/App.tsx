import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Exam } from './components/Exam'
import { Results } from './components/Results'
import { Review } from './components/Review'
import { Teacher } from './components/Teacher'
import { Rich } from './components/Tex'
import { TOTAL_MARKS, TOTAL_QUESTIONS } from './data'
import { addAttempt, isMuted, loadSession, playStart, playSubmit, saveSession, setMuted, type Attempt, type Session } from './lib/store'
import { buildPayload, isPending, newAttemptId, retryPending, sendWithRetry, type SendStatus, type SubmissionPayload } from './lib/submit'
import { buildReport } from './components/report'

function Contact() {
  return (
    <footer className="contact no-print">
      <div className="contact-in">
        <div className="who">
          <span className="who-n">المهندس سومر شاهين</span>
          <a className="tel" href="tel:0930215022">
            الهاتف: <span dir="ltr">0930215022</span>
          </a>
        </div>
        <a className="wa" href="https://wa.me/963930215022" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
          <svg viewBox="0 0 24 24" width="26" height="26" role="img" aria-hidden="true" fill="currentColor">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
          </svg>
          <span>واتساب</span>
        </a>
      </div>
    </footer>
  )
}

function Mute({ muted, toggle }: { muted: boolean; toggle: () => void }) {
  return (
    <button className="iconbtn" onClick={toggle} aria-pressed={muted} aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'} title={muted ? 'تشغيل الصوت' : 'كتم الصوت'}>
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M11 5 6 9H2v6h4l5 4V5z" />
        {muted ? <path d="m23 9-6 6M17 9l6 6" /> : <path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" />}
      </svg>
    </button>
  )
}

function Deco() {
  return (
    <svg className="deco" viewBox="0 0 220 90" aria-hidden="true">
      <rect x="6" y="30" width="52" height="40" rx="6" fill="#c7d2fe" />
      <polygon points="82,70 112,30 160,30 130,70" fill="#fde68a" />
      <polygon points="150,66 168,26 206,26 188,66" fill="#fbcfe8" opacity="0.0" />
      <circle cx="190" cy="48" r="22" fill="#bbf7d0" />
      <path d="M20 22 l5 -10 l5 10 z" fill="#a78bfa" />
      <text x="26" y="58" fontSize="22" fontWeight="700" fill="#4338ca" textAnchor="middle">+</text>
      <text x="190" y="57" fontSize="22" fontWeight="700" fill="#047857" textAnchor="middle">÷</text>
    </svg>
  )
}

function Student() {
  const [s, setS] = useState<Session>(loadSession)
  const [muted, setM] = useState(isMuted)
  const [nameInput, setNameInput] = useState(s.name)
  const [touched, setTouched] = useState(false)
  const [sendStatus, setSendStatus] = useState<SendStatus>('idle')
  const outbox = useRef<SubmissionPayload | null>(null)
  const sending = useRef<SubmissionPayload | null>(null)
  const attemptIdRef = useRef(s.attemptId)
  attemptIdRef.current = s.attemptId
  useEffect(() => saveSession(s), [s])
  useEffect(() => {
    const attemptId = s.attemptId
    const pending = !!s.submitAt && !!attemptId && isPending(attemptId)
    if (pending) setSendStatus('sending')
    void retryPending().then(() => {
      if (pending && attemptId && attemptIdRef.current === attemptId) {
        setSendStatus(isPending(attemptId) ? 'failed' : 'success')
      }
    })
  }, [])

  const sendResult = useCallback((payload: SubmissionPayload) => {
    if (sending.current === payload) return
    sending.current = payload
    setSendStatus('sending')
    void sendWithRetry(payload).then((ok) => {
      if (sending.current === payload) sending.current = null
      if (outbox.current === payload) setSendStatus(ok ? 'success' : 'failed')
    })
  }, [])

  const start = () => {
    setTouched(true)
    const name = nameInput.trim()
    if (!name) return
    playStart()
    outbox.current = null
    setSendStatus('idle')
    setS({
      ...s, name, started: true, answers: {}, q: 0, reviewing: false,
      startAt: new Date().toISOString(), attemptId: newAttemptId(), submitAt: null,
    })
  }
  const review = () => setS((previous) => ({ ...previous, reviewing: true }))
  const submit = () => {
    if (!s.startAt || !s.attemptId) return
    const attempt: Attempt = {
      id: s.attemptId, name: s.name, answers: s.answers,
      startAt: s.startAt, submitAt: new Date().toISOString(),
    }
    addAttempt(attempt)
    const payload = buildPayload({ attempt, reportText: buildReport(attempt) })
    outbox.current = payload
    setS({ ...s, submitAt: attempt.submitAt, reviewing: false })
    playSubmit()
    window.scrollTo(0, 0)
    sendResult(payload)
  }
  const fresh = () => {
    setS({ name: s.name, started: false, answers: {}, q: 0, reviewing: false, startAt: null, attemptId: null, submitAt: null })
    setNameInput(s.name)
    outbox.current = null
    setSendStatus('idle')
    window.scrollTo(0, 0)
  }
  const setAnswer = (id: string, value: unknown) => setS((previous) => ({ ...previous, answers: { ...previous.answers, [id]: value } }))
  const currentAttempt = useMemo<Attempt | null>(() => s.submitAt && s.attemptId && s.startAt ? {
    id: s.attemptId, name: s.name, answers: s.answers, startAt: s.startAt, submitAt: s.submitAt,
  } : null, [s.submitAt, s.attemptId, s.startAt, s.name, s.answers])

  return (
    <div className="app">
      <header className="top no-print">
        <div className="top-in">
          <h1 className="title">اختبار الرياضيات – الصف الخامس</h1>
          <div className="top-act">
            <Mute muted={muted} toggle={() => { setMuted(!muted); setM(!muted) }} />
            {s.started && !s.submitAt && !s.reviewing && (
              <button className="btn submit" onClick={review}>مراجعة التسليم</button>
            )}
          </div>
        </div>
      </header>
      <main className="main">
        {!s.started && (
          <section className="card start">
            <Deco />
            <h2>أهلاً بكِ في الاختبار</h2>
            <p className="lead"><Rich t={`يتكون الاختبار من ${TOTAL_QUESTIONS} سؤالاً رئيسياً، ولكل سؤال 3 فروع مستقلة، والمجموع ${TOTAL_MARKS} علامة. تُحفظ إجاباتك تلقائياً على هذا الجهاز.`} /></p>
            <label htmlFor="stname" className="lbl">اسم الطالبة</label>
            <input
              id="stname"
              className="textin"
              value={nameInput}
              onChange={(event) => setNameInput(event.target.value)}
              onKeyDown={(event) => event.key === 'Enter' && start()}
              placeholder="اكتبي اسمك هنا"
              autoComplete="off"
              aria-required="true"
              aria-invalid={touched && !nameInput.trim()}
            />
            {touched && !nameInput.trim() && <p className="err">يرجى كتابة اسم الطالبة قبل البدء.</p>}
            <button className="btn big" onClick={start}>ابدأ الاختبار</button>
            <a className="tlink" href="#/teacher">منطقة المعلم</a>
          </section>
        )}
        {s.started && !s.submitAt && s.reviewing && (
          <Review
            answers={s.answers}
            onBack={() => setS((previous) => ({ ...previous, reviewing: false }))}
            onConfirm={submit}
            onEdit={(question) => {
              setS((previous) => ({ ...previous, q: question, reviewing: false }))
              window.scrollTo(0, 0)
            }}
          />
        )}
        {s.started && !s.submitAt && !s.reviewing && (
          <Exam answers={s.answers} q={s.q} setQ={(n) => setS((previous) => ({ ...previous, q: n }))} setAnswer={setAnswer} submit={review} />
        )}
        {currentAttempt && (
          <Results
            attempt={currentAttempt}
            sendStatus={sendStatus}
            onResend={(payload) => { outbox.current = payload; sendResult(payload) }}
            onNew={fresh}
          />
        )}
      </main>
      <Contact />
    </div>
  )
}

export default function App() {
  const [hash, setHash] = useState(window.location.hash)
  useEffect(() => {
    if (hash.startsWith('#/teacher')) void retryPending()
  }, [hash])
  useEffect(() => {
    const f = () => setHash(window.location.hash)
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  if (hash.startsWith('#/teacher'))
    return (
      <div className="app teacher-app">
        <header className="top no-print">
          <div className="top-in">
            <h1 className="title">منطقة المعلم</h1>
            <a className="btn ghost sm" href="#/">واجهة الطالبة</a>
          </div>
        </header>
        <main className="main wide"><Teacher /></main>
      </div>
    )
  return <Student />
}
