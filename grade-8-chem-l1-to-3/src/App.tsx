import { useCallback, useEffect, useRef, useState } from 'react'
import { Start } from './screens/Start'
import { Exam } from './screens/Exam'
import { Review } from './screens/Review'
import { Results } from './screens/Results'
import { Teacher } from './screens/Teacher'
import { AmbientBg } from './components/ui'
import { EXAM } from './data/questions'
import {
  loadProgress,
  saveProgress,
  clearProgress,
  loadAttempts,
  saveAttempt,
  loadPrefs,
  savePrefs,
  remainingSec,
  grade,
  playStart,
  playSubmit,
  type Progress,
  type Attempt,
} from './lib/engine'
import {
  buildPayload,
  hasReceipt,
  isPending,
  newAttemptId,
  retryPending,
  sendWithRetry,
  type SendStatus,
  type SubmissionPayload,
} from './lib/submit'

type Route = 'home' | 'exam' | 'review' | 'result' | 'teacher'

function routeFromHash(): Route {
  const h = window.location.hash.replace(/^#\/?/, '')
  if (h === 'teacher') return 'teacher'
  if (h === 'exam') return 'exam'
  if (h === 'review') return 'review'
  if (h === 'result') return 'result'
  return 'home'
}

function initialSendStatus(att: Attempt | null): SendStatus {
  if (!att) return 'idle'
  if (hasReceipt(att.id)) return 'success'
  if (isPending(att.id)) return 'failed'
  return 'idle'
}

export default function App() {
  const [route, setRoute] = useState<Route>(() => routeFromHash())
  const [progress, setProgress] = useState<Progress | null>(() => loadProgress())
  const [attempt, setAttempt] = useState<Attempt | null>(() => loadAttempts()[0] ?? null)
  const [muted, setMuted] = useState(() => loadPrefs().muted)
  const [sendStatus, setSendStatus] = useState<SendStatus>(() => initialSendStatus(loadAttempts()[0] ?? null))

  const progressRef = useRef(progress)
  progressRef.current = progress
  const attemptRef = useRef(attempt)
  attemptRef.current = attempt
  const submittingRef = useRef(false)
  const outboxRef = useRef<SubmissionPayload | null>(null)
  const sendingRef = useRef<string | null>(null)

  const dispatchSend = useCallback((payload: SubmissionPayload) => {
    if (sendingRef.current === payload.attemptId) return
    sendingRef.current = payload.attemptId
    outboxRef.current = payload
    setSendStatus('sending')
    void sendWithRetry(payload).then((ok) => {
      if (sendingRef.current === payload.attemptId) sendingRef.current = null
      if (attemptRef.current?.id === payload.attemptId) {
        setSendStatus(ok ? 'success' : 'failed')
      }
    })
  }, [])

  const resendCurrent = useCallback(() => {
    const att = attemptRef.current
    if (!att) return
    const payload = outboxRef.current?.attemptId === att.id ? outboxRef.current : buildPayload({ attempt: att })
    dispatchSend(payload)
  }, [dispatchSend])

  /* تسليم المحاولة وحفظها وإرسالها إلى Google Sheets */
  const finalize = useCallback(
    (p: Progress, withSound: boolean) => {
      if (submittingRef.current) return
      submittingRef.current = true
      const submittedAt = Date.now()
      const elapsed = Math.max(0, Math.min(EXAM.durationSec, Math.floor((submittedAt - p.startedAt) / 1000)))
      const res = grade(p.answers)
      const att: Attempt = {
        id: newAttemptId(),
        name: p.name,
        startedAt: p.startedAt,
        submittedAt,
        elapsedSec: elapsed,
        answers: p.answers,
        total: res.total,
        pct: res.pct,
      }
      saveAttempt(att)
      clearProgress()
      attemptRef.current = att
      setAttempt(att)
      setProgress(null)
      if (withSound) playSubmit(loadPrefs().muted)
      window.location.hash = '#result'
      setRoute('result')
      window.scrollTo({ top: 0 })
      try {
        const payload = buildPayload({ attempt: att, result: res })
        dispatchSend(payload)
      } catch {
        setSendStatus('failed')
      }
      setTimeout(() => {
        submittingRef.current = false
      }, 400)
    },
    [dispatchSend],
  )

  /* عند فتح الصفحة: إعادة إرسال المعلّقات بصمت، وتسليم أي محاولة محفوظة انتهى وقتها */
  useEffect(() => {
    const p = loadProgress()
    if (p && remainingSec(p.startedAt) <= 0) {
      finalize(p, false)
    } else {
      void retryPending({ excludeAttemptId: sendingRef.current ?? undefined }).then((sent) => {
        if (sent > 0 && attemptRef.current && hasReceipt(attemptRef.current.id)) {
          setSendStatus('success')
        }
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const onHash = () => {
      const r = routeFromHash()
      setRoute(r)
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  /* حراسة المسارات */
  useEffect(() => {
    if ((route === 'exam' || route === 'review') && !progress) {
      window.location.hash = '#home'
      setRoute('home')
    }
    if (route === 'result' && !attempt) {
      window.location.hash = '#home'
      setRoute('home')
    }
  }, [route, progress, attempt])

  const toggleMute = () => {
    setMuted((m) => {
      savePrefs({ muted: !m })
      return !m
    })
  }

  const start = (name: string) => {
    const p: Progress = { name, startedAt: Date.now(), answers: {}, index: 0 }
    saveProgress(p)
    setProgress(p)
    outboxRef.current = null
    setSendStatus('idle')
    playStart(muted)
    window.location.hash = '#exam'
    setRoute('exam')
    window.scrollTo({ top: 0 })
  }

  const resume = () => {
    const p = progressRef.current
    if (!p) return
    if (remainingSec(p.startedAt) <= 0) {
      finalize(p, false)
      return
    }
    window.location.hash = '#exam'
    setRoute('exam')
  }

  const discard = () => {
    clearProgress()
    setProgress(null)
  }

  const answer = (key: string, value: string) => {
    setProgress((prev) => {
      if (!prev) return prev
      const next = { ...prev, answers: { ...prev.answers, [key]: value } }
      saveProgress(next)
      return next
    })
  }

  const nav = (i: number) => {
    setProgress((prev) => {
      if (!prev) return prev
      const next = { ...prev, index: i }
      saveProgress(next)
      return next
    })
  }

  const openReview = () => {
    const p = progressRef.current
    if (!p) return
    if (remainingSec(p.startedAt) <= 0) {
      finalize(p, false)
      return
    }
    window.location.hash = '#review'
    setRoute('review')
    window.scrollTo({ top: 0 })
  }

  const backToExam = () => {
    window.location.hash = '#exam'
    setRoute('exam')
    window.scrollTo({ top: 0 })
  }

  const editFromReview = (i: number) => {
    nav(i)
    window.location.hash = '#exam'
    setRoute('exam')
    window.scrollTo({ top: 0 })
  }

  const submit = () => {
    const p = progressRef.current
    if (!p) return
    finalize(p, true)
  }

  const expire = () => {
    const p = progressRef.current
    if (!p) return
    finalize(p, false)
  }

  const newExam = () => {
    window.location.hash = '#home'
    setRoute('home')
  }

  return (
    <>
      <AmbientBg />
      {route === 'teacher' && <Teacher />}
      {route === 'exam' && progress && (
        <Exam
          name={progress.name}
          startedAt={progress.startedAt}
          answers={progress.answers}
          index={progress.index}
          muted={muted}
          onToggleMute={toggleMute}
          onAnswer={answer}
          onNav={nav}
          onReview={openReview}
          onExpire={expire}
        />
      )}
      {route === 'review' && progress && (
        <Review
          name={progress.name}
          startedAt={progress.startedAt}
          answers={progress.answers}
          muted={muted}
          onToggleMute={toggleMute}
          onEditQuestion={editFromReview}
          onBack={backToExam}
          onConfirmSubmit={submit}
        />
      )}
      {route === 'result' && attempt && (
        <Results
          attempt={attempt}
          result={grade(attempt.answers)}
          sendStatus={sendStatus}
          onResend={resendCurrent}
          onNewExam={newExam}
        />
      )}
      {route === 'home' && (
        <Start
          progress={progress}
          muted={muted}
          onToggleMute={toggleMute}
          onStart={start}
          onResume={resume}
          onDiscard={discard}
          hasResult={!!attempt}
          onViewResult={() => {
            if (attempt) setSendStatus(initialSendStatus(attempt))
            window.location.hash = '#result'
            setRoute('result')
          }}
        />
      )}
    </>
  )
}
