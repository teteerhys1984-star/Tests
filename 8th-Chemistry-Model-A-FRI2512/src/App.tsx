import { useCallback, useEffect, useState } from 'react'
import { gradeExam } from './exam/grade'
import { addAttempt, emptySession, loadAttempts, loadSession, saveSession } from './exam/store'
import type { Answer, Attempt, Session } from './exam/types'
import { openKey } from './exam/unseal'
import { playStart, playSubmit } from './lib/sound'
import { ExamPage } from './pages/ExamPage'
import { ResultPage } from './pages/ResultPage'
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
  useEffect(() => saveSession(session), [session])

  const answer = useCallback((id: string, value: Answer) => setSession((s) => ({ ...s, answers: { ...s.answers, [id]: value } })), [])
  const go = useCallback((current: number) => setSession((s) => ({ ...s, current })), [])

  if (session.phase === 'exam') {
    /* التسليم مباشر: يُصحَّح الاختبار وتظهر النتيجة دون رسالة تأكيد */
    const submit = () => {
      const { score } = gradeExam(session.answers, openKey())
      const attempt = addAttempt(session.name, session.answers, score)
      setLatest(attempt)
      setSession({ ...session, phase: 'result', attemptId: attempt.id })
      playSubmit()
    }
    return <ExamPage name={session.name} answers={session.answers} current={session.current} onAnswer={answer} onGo={go} onSubmit={submit} />
  }

  const attempt = session.phase === 'result' ? (latest ?? loadAttempts().find((entry) => entry.id === session.attemptId)) : undefined
  if (attempt) return <ResultPage attempt={attempt} onRestart={() => {
          setLatest(null)
          setSession(emptySession())
        }} />

  return (
    <StartPage
      onStart={(name) => {
        setSession({ ...emptySession(), phase: 'exam', name })
        window.scrollTo({ top: 0, behavior: 'instant' })
        playStart()
      }}
    />
  )
}

export default function App() {
  return useHash().startsWith('#/teacher') ? <TeacherApp /> : <StudentApp />
}
