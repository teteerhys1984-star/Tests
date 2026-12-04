import { useCallback, useEffect, useRef, useState } from 'react'
import { Start } from './screens/Start'
import { Exam } from './screens/Exam'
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

type Route = 'home' | 'exam' | 'result' | 'teacher'

function routeFromHash(): Route {
  const h = window.location.hash.replace(/^#\/?/, '')
  if (h === 'teacher') return 'teacher'
  if (h === 'exam') return 'exam'
  if (h === 'result') return 'result'
  return 'home'
}

export default function App() {
  const [route, setRoute] = useState<Route>(() => routeFromHash())
  const [progress, setProgress] = useState<Progress | null>(() => loadProgress())
  const [attempt, setAttempt] = useState<Attempt | null>(() => loadAttempts()[0] ?? null)
  const [muted, setMuted] = useState(() => loadPrefs().muted)
  const progressRef = useRef(progress)
  progressRef.current = progress
  const submittingRef = useRef(false)

  /* تسليم محاولة منتهية الوقت عند الاستعادة */
  const finalize = useCallback((p: Progress, withSound: boolean) => {
    if (submittingRef.current) return
    submittingRef.current = true
    const elapsed = Math.min(EXAM.durationSec, Math.floor((Date.now() - p.startedAt) / 1000))
    const res = grade(p.answers)
    const att: Attempt = {
      id: `${p.startedAt}-${Math.random().toString(36).slice(2, 8)}`,
      name: p.name,
      startedAt: p.startedAt,
      submittedAt: Date.now(),
      elapsedSec: elapsed,
      answers: p.answers,
      total: res.total,
      pct: res.pct,
    }
    saveAttempt(att)
    clearProgress()
    setAttempt(att)
    setProgress(null)
    if (withSound) playSubmit(loadPrefs().muted)
    window.location.hash = '#result'
    setRoute('result')
    window.scrollTo({ top: 0 })
    setTimeout(() => {
      submittingRef.current = false
    }, 400)
  }, [])

  /* عند فتح الصفحة: محاولة محفوظة انتهى وقتها تُسلَّم فوراً */
  useEffect(() => {
    const p = loadProgress()
    if (p && remainingSec(p.startedAt) <= 0) finalize(p, false)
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
    if (route === 'exam' && !progress) {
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

  const submit = () => {
    const p = progressRef.current
    if (!p) return
    finalize(p, true)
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
          onSubmit={submit}
        />
      )}
      {route === 'result' && attempt && (
        <Results attempt={attempt} result={grade(attempt.answers)} onNewExam={newExam} />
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
            window.location.hash = '#result'
            setRoute('result')
          }}
        />
      )}
    </>
  )
}
