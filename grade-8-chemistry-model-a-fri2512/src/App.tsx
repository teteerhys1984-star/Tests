import { useCallback, useEffect, useState } from 'react'
import { gradeExam } from './exam/grade'
import { addAttempt, emptySession, loadAttempts, loadSession, saveSession } from './exam/store'
import { buildPayload, isPending, newAttemptId, retryPending, sendSubmission } from './exam/submit'
import type { SendStatus } from './exam/submit'
import type { Answer, Attempt, Session } from './exam/types'
import { openKey } from './exam/unseal'
import { playStart, playSubmit } from './lib/sound'
import { ExamPage } from './pages/ExamPage'
import { ResultPage } from './pages/ResultPage'
import { ReviewPage } from './pages/ReviewPage'
import { StartPage } from './pages/StartPage'
import { TeacherApp } from './pages/teacher/TeacherApp'

function useHash(): string {
  const [hash, setHash] = useState(() => window.location.hash)
  useEffect(() => {
    const update = () => {
      setHash(window.location.hash)
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  return hash
}

function StudentApp() {
  const [session, setSession] = useState<Session>(loadSession)
  const [latest, setLatest] = useState<Attempt | null>(null)
  const [reviewing, setReviewing] = useState(false)
  const [sent, setSent] = useState<{ id: string; status: SendStatus } | null>(null)
  useEffect(() => saveSession(session), [session])

  const answer = useCallback((id: string, value: Answer) => setSession((s) => ({ ...s, answers: { ...s.answers, [id]: value } })), [])
  const go = useCallback((current: number) => setSession((s) => ({ ...s, current })), [])

  /* الإرسال إلى سجلّ المعلم في الخلفية؛ إعادة الإرسال تستعمل معرّف المحاولة نفسه */
  const send = useCallback((attempt: Attempt) => {
    if (!attempt.meta) return
    const id = attempt.meta.attemptId
    setSent({ id, status: 'sending' })
    void sendSubmission(buildPayload(attempt)).then((status) => setSent((now) => (now?.id === id ? { id, status } : now)))
  }, [])
  /* عند فتح الاختبار: يُعاد إرسال ما بقي معلّقاً، وتظهر حالته إن كانت نتيجته معروضة */
  useEffect(() => {
    const saved = loadSession()
    const shown = saved.phase === 'result' ? loadAttempts().find((entry) => entry.id === saved.attemptId) : undefined
    if (shown?.meta && isPending(shown.meta.attemptId)) send(shown)
    void retryPending()
  }, [send])

  if (session.phase === 'exam') {
    /* التسليم مباشر: يُصحَّح الاختبار وتظهر النتيجة دون رسالة تأكيد */
    const submit = () => {
      const { score } = gradeExam(session.answers, openKey())
      const submitAt = new Date().toISOString()
      const startAt = session.startedAt ?? submitAt
      const elapsedSec = Math.max(0, Math.floor((Date.parse(submitAt) - Date.parse(startAt)) / 1000))
      const attempt = addAttempt(session.name, session.answers, score, { attemptId: newAttemptId(), startAt, submitAt, elapsedSec })
      setLatest(attempt)
      setSession({ ...session, phase: 'result', attemptId: attempt.id })
      setReviewing(false)
      playSubmit()
      send(attempt)
    }
    if (reviewing)
      return (
        <ReviewPage
          name={session.name}
          answers={session.answers}
          onEdit={(index) => {
            go(index)
            setReviewing(false)
            window.scrollTo({ top: 0, behavior: 'instant' })
          }}
          onBack={() => {
            setReviewing(false)
            window.scrollTo({ top: 0, behavior: 'instant' })
          }}
          onSubmit={submit}
        />
      )
    return <ExamPage name={session.name} answers={session.answers} current={session.current} onAnswer={answer} onGo={go} onReview={() => setReviewing(true)} onSubmit={submit} />
  }

  const attempt = session.phase === 'result' ? (latest ?? loadAttempts().find((entry) => entry.id === session.attemptId)) : undefined
  if (attempt) return <ResultPage attempt={attempt} sendStatus={sent && sent.id === attempt.meta?.attemptId ? sent.status : null} onResend={() => send(attempt)} onRestart={() => {
          setLatest(null)
          setSession(emptySession())
        }} />

  return (
    <StartPage
      onStart={(name) => {
        setSession({ ...emptySession(), phase: 'exam', name, startedAt: new Date().toISOString() })
        window.scrollTo({ top: 0, behavior: 'instant' })
        playStart()
      }}
    />
  )
}

export default function App() {
  return useHash().startsWith('#/teacher') ? <TeacherApp /> : <StudentApp />
}
