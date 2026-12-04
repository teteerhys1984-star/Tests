import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ContactBar } from './components/AnswerDisplay'
import { EXAM_DURATION_SEC, EXAM_ID, TEACHER_SESSION_KEY } from './config'
import { QUESTIONS } from './data/questions'
import {
  clearCurrentAttempt,
  clearHistory,
  computeResult,
  downloadReport,
  loadCurrentAttempt,
  loadHistory,
  loadMuted,
  newAttemptId,
  remainingSecOf,
  saveCurrentAttempt,
  saveMuted,
  upsertHistory,
  type Attempt,
  type ManualScoresMap,
} from './lib/engine'
import { sound } from './lib/sound'
import {
  buildPayload,
  hasReceipt,
  isPending,
  retryPending,
  sendWithRetry,
  type SendOptions,
  type SendStatus,
} from './lib/submit'
import { Exam } from './screens/Exam'
import { Results } from './screens/Results'
import { Review } from './screens/Review'
import { Start } from './screens/Start'
import { TeacherDashboard, TeacherGate } from './screens/Teacher'

type Screen = 'start' | 'quiz' | 'review' | 'results' | 'gate' | 'teacher'

export interface AppProps {
  /** لاختبارات الواجهة فقط (حقن Mock Fetch / sleep) */
  sendOptions?: SendOptions
}

function loadTeacherSession(): boolean {
  try {
    return window.sessionStorage.getItem(TEACHER_SESSION_KEY) === '1'
  } catch {
    return false
  }
}

function saveTeacherSession(authed: boolean): void {
  try {
    if (authed) window.sessionStorage.setItem(TEACHER_SESSION_KEY, '1')
    else window.sessionStorage.removeItem(TEACHER_SESSION_KEY)
  } catch {
    /* sessionStorage غير متاح */
  }
}

export function App({ sendOptions }: AppProps = {}) {
  const initialSaved = useMemo(() => loadCurrentAttempt(), [])
  const [attempt, setAttempt] = useState<Attempt | null>(initialSaved)
  const [history, setHistory] = useState<Attempt[]>(() => loadHistory())
  const [curIndex, setCurIndex] = useState<number>(() =>
    initialSaved ? Math.min(Math.max(0, initialSaved.curIndex), QUESTIONS.length - 1) : 0,
  )
  const [screen, setScreen] = useState<Screen>(() => {
    if (typeof window !== 'undefined' && window.location.hash === '#teacher') {
      return loadTeacherSession() ? 'teacher' : 'gate'
    }
    if (initialSaved?.submitted) return 'results'
    return 'start'
  })
  const [remainingSec, setRemainingSec] = useState<number>(() => remainingSecOf(initialSaved))
  const [muted, setMuted] = useState<boolean>(() => {
    const m = loadMuted()
    sound.muted = m
    return m
  })
  const [sendStatus, setSendStatus] = useState<SendStatus>(() => {
    if (!initialSaved?.submitted) return 'idle'
    if (hasReceipt(initialSaved.id, sendOptions)) return 'success'
    if (isPending(initialSaved.id, sendOptions)) return 'failed'
    return 'idle'
  })
  const [toastMsg, setToastMsg] = useState<string | null>(null)
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const activeSendRef = useRef<boolean>(false)

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg)
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 3400)
  }, [])

  const transmitAttempt = useCallback(
    async (att: Attempt) => {
      if (activeSendRef.current) return
      activeSendRef.current = true
      setSendStatus('sending')
      const res = computeResult(att.answers, att.manual)
      const payload = buildPayload({ attempt: att, result: res })
      const ok = await sendWithRetry(payload, sendOptions)
      activeSendRef.current = false
      setSendStatus(ok ? 'success' : 'failed')
    },
    [sendOptions],
  )

  const finalizeSubmit = useCallback(
    (base: Attempt, byTimer: boolean) => {
      if (base.submitted) return
      const rem = remainingSecOf(base)
      const finished: Attempt = {
        ...base,
        submitted: true,
        submittedAt: Date.now(),
        timeTaken: Math.max(0, EXAM_DURATION_SEC - rem),
      }
      setAttempt(finished)
      saveCurrentAttempt(finished)
      setHistory(upsertHistory(finished))
      sound.submit()
      setScreen('results')
      if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
        window.scrollTo({ top: 0 })
      }
      if (byTimer) showToast('انتهى الوقت — تم تسليم الاختبار تلقائياً.')
      void transmitAttempt(finished)
    },
    [showToast, transmitAttempt],
  )

  /* إعادة إرسال المحاولات المعلَّقة في الخلفية عند الفتح */
  useEffect(() => {
    void retryPending(sendOptions).then((count) => {
      if (count > 0 && attempt?.submitted && hasReceipt(attempt.id, sendOptions)) {
        setSendStatus('success')
      }
    })
  }, [sendOptions]) // eslint-disable-line react-hooks/exhaustive-deps

  /* إن انتهت مهلة محاولة محفوظة قبل الفتح تُسلَّم تلقائياً عند استئنافها أو تفعيلها */
  useEffect(() => {
    if (!attempt || attempt.submitted) return
    if (screen !== 'quiz' && screen !== 'review') return

    const tick = () => {
      const rem = remainingSecOf(attempt)
      setRemainingSec(rem)
      if (rem <= 0) {
        finalizeSubmit(attempt, true)
      }
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [attempt, screen, finalizeSubmit])

  const handleStart = (name: string) => {
    const now = Date.now()
    const fresh: Attempt = {
      id: newAttemptId(),
      examId: EXAM_ID,
      name,
      startedAt: now,
      deadline: now + EXAM_DURATION_SEC * 1000,
      answers: {},
      manual: {},
      curIndex: 0,
      submitted: false,
    }
    setAttempt(fresh)
    setCurIndex(0)
    setRemainingSec(EXAM_DURATION_SEC)
    setSendStatus('idle')
    saveCurrentAttempt(fresh)
    sound.start()
    setScreen('quiz')
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0 })
    }
  }

  const handleResume = () => {
    if (!attempt || attempt.submitted) return
    const rem = remainingSecOf(attempt)
    if (rem <= 0) {
      finalizeSubmit(attempt, true)
      return
    }
    setRemainingSec(rem)
    setCurIndex(Math.min(Math.max(0, attempt.curIndex), QUESTIONS.length - 1))
    setScreen('quiz')
    showToast('تم استئناف محاولتك المحفوظة — المؤقت مستمر.')
  }

  const handleDiscard = () => {
    clearCurrentAttempt()
    setAttempt(null)
    setCurIndex(0)
    setSendStatus('idle')
    showToast('تم حذف المحاولة المحفوظة.')
  }

  const handleSelectQuestion = (idx: number) => {
    const safeIdx = Math.min(Math.max(0, idx), QUESTIONS.length - 1)
    setCurIndex(safeIdx)
    setAttempt((prev) => {
      if (!prev || prev.submitted) return prev
      const next = { ...prev, curIndex: safeIdx }
      saveCurrentAttempt(next)
      return next
    })
  }

  const handleAnswer = (partId: string, value: string) => {
    setAttempt((prev) => {
      if (!prev || prev.submitted) return prev
      const next: Attempt = {
        ...prev,
        answers: { ...prev.answers, [partId]: value },
      }
      saveCurrentAttempt(next)
      return next
    })
  }

  const handleToggleMute = () => {
    setMuted((prev) => {
      const next = !prev
      sound.muted = next
      saveMuted(next)
      if (!next) sound.tick()
      showToast(next ? 'تم كتم الصوت.' : 'تم تشغيل الصوت.')
      return next
    })
  }

  const handleSaveManual = (attemptId: string, manual: ManualScoresMap) => {
    const existing = history.find((a) => a.id === attemptId)
    if (!existing) return
    const updated: Attempt = { ...existing, manual }
    setHistory(upsertHistory(updated))
    if (attempt && attempt.id === attemptId) {
      setAttempt(updated)
      saveCurrentAttempt(updated)
    }
    showToast('تم حفظ التقييم اليدوي وتحديث النتيجة.')
  }

  const handleClearHistory = () => {
    clearHistory()
    setHistory([])
    showToast('تم مسح سجل المحاولات (لا يمس المحاولة الجارية).')
  }

  const handleNewAttempt = () => {
    clearCurrentAttempt()
    setAttempt(null)
    setCurIndex(0)
    setSendStatus('idle')
    setScreen('start')
  }

  const returnFromTeacher = () => {
    if (attempt?.submitted) setScreen('results')
    else if (attempt) setScreen('quiz')
    else setScreen('start')
  }

  const result = useMemo(
    () => (attempt?.submitted ? computeResult(attempt.answers, attempt.manual) : null),
    [attempt],
  )

  const hideContact = screen === 'gate' || screen === 'teacher'

  return (
    <>
      <div id="app">
        {screen === 'start' && (
          <Start
            savedAttempt={attempt && !attempt.submitted ? attempt : null}
            onStart={handleStart}
            onResume={handleResume}
            onDiscard={handleDiscard}
          />
        )}

        {screen === 'quiz' && attempt && !attempt.submitted && (
          <Exam
            attempt={attempt}
            curIndex={curIndex}
            remainingSec={remainingSec}
            muted={muted}
            onSelectQuestion={handleSelectQuestion}
            onAnswer={handleAnswer}
            onToggleMute={handleToggleMute}
            onGoReview={() => {
              setScreen('review')
              if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
                window.scrollTo({ top: 0 })
              }
            }}
          />
        )}

        {screen === 'review' && attempt && !attempt.submitted && (
          <Review
            attempt={attempt}
            remainingSec={remainingSec}
            onJumpToQuestion={(idx) => {
              handleSelectQuestion(idx)
              setScreen('quiz')
              if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
                window.scrollTo({ top: 0 })
              }
            }}
            onBackToExam={() => setScreen('quiz')}
            onConfirmSubmit={() => finalizeSubmit(attempt, false)}
          />
        )}

        {screen === 'results' && attempt && attempt.submitted && result && (
          <Results
            attempt={attempt}
            result={result}
            sendStatus={sendStatus}
            onResend={() => void transmitAttempt(attempt)}
            onDownloadReport={() => {
              downloadReport(attempt, result)
              showToast('تم تنزيل التقرير بصيغة TXT (UTF-8).')
            }}
            onNewAttempt={handleNewAttempt}
          />
        )}

        {screen === 'gate' && (
          <TeacherGate
            onSuccess={() => {
              saveTeacherSession(true)
              setHistory(loadHistory())
              setScreen('teacher')
            }}
            onBack={returnFromTeacher}
          />
        )}

        {screen === 'teacher' && (
          <TeacherDashboard
            history={history}
            onSaveManual={handleSaveManual}
            onClearHistory={handleClearHistory}
            onLogout={() => {
              saveTeacherSession(false)
              returnFromTeacher()
            }}
          />
        )}
      </div>

      {!hideContact && (
        <ContactBar
          onOpenTeacher={() => {
            setScreen(loadTeacherSession() ? 'teacher' : 'gate')
          }}
        />
      )}

      <div id="toast" role="status" aria-live="polite" className={toastMsg ? 'show' : ''}>
        {toastMsg ?? ''}
      </div>
      <div id="print-root" aria-hidden="true" />
    </>
  )
}
