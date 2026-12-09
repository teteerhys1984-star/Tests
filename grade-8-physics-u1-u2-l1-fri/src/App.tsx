import { useCallback, useEffect, useRef, useState } from 'react'
import { CONTACT_NAME, CONTACT_PHONE, CONTACT_WHATSAPP, MUTE_KEY } from './config'
import { sound } from './lib/sound'
import { retryPending, type SendOutcome } from './lib/submit'
import { Start } from './screens/Start'
import { Exam, type SendStatus, type Submission } from './screens/Exam'
import { Results } from './screens/Results'
import { Teacher } from './screens/Teacher'
import type { AttemptState } from './lib/engine'

type Screen = 'start' | 'exam' | 'results'

export function ContactBar() {
  return (
    <footer className="contact-bar" data-contact-bar="">
      <strong className="contact-name">{CONTACT_NAME}</strong>
      <span className="contact-pills">
        <a className="contact-pill contact-pill-phone" href={`tel:${CONTACT_PHONE}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M6.6 10.8c1.2 2.4 3.2 4.4 5.6 5.6l1.9-1.9c.3-.3.7-.4 1.1-.2 1 .3 2 .5 3.1.5.6 0 1 .4 1 1V19c0 .6-.4 1-1 1C9.6 20 4 14.4 4 6.7c0-.6.4-1 1-1h3.2c.6 0 1 .4 1 1 0 1.1.2 2.1.5 3.1.1.4 0 .8-.2 1.1z"
              fill="currentColor"
            />
          </svg>
          <span dir="ltr" style={{ unicodeBidi: 'isolate' }}>
            {CONTACT_PHONE}
          </span>
        </a>
        <a
          className="contact-pill contact-pill-wa"
          href={CONTACT_WHATSAPP}
          target="_blank"
          rel="noreferrer"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3zm4.3 12.2c-.2.5-1 1-1.4 1-.4.1-.8.1-1.3-.1-.3-.1-.7-.2-1.2-.4-2.1-.9-3.5-3-3.6-3.2-.1-.2-.9-1.2-.9-2.3s.6-1.6.8-1.8c.2-.2.4-.3.6-.3h.4c.1 0 .3 0 .5.4l.7 1.7c.1.1.1.3 0 .5l-.3.4-.3.3c-.1.1-.2.3-.1.5.1.2.6 1 1.3 1.6.9.8 1.6 1 1.8 1.1.2.1.4.1.5-.1l.7-.8c.2-.2.3-.1.5-.1l1.6.8c.2.1.4.2.4.3.1.2.1.7-.1 1.2z"
              fill="currentColor"
            />
          </svg>
          WhatsApp
        </a>
      </span>
    </footer>
  )
}

export function App() {
  const [screen, setScreen] = useState<Screen>('start')
  const [attempt, setAttempt] = useState<AttemptState | null>(null)
  const [submitted, setSubmitted] = useState<Submission | null>(null)
  const [sendStatus, setSendStatus] = useState<SendStatus>('sending')
  const sendRef = useRef<(() => Promise<SendOutcome>) | null>(null)
  const [muted, setMuted] = useState<boolean>(() => {
    try {
      return localStorage.getItem(MUTE_KEY) === '1'
    } catch {
      return false
    }
  })
  const [toast, setToast] = useState<string | null>(null)
  const toastTimer = useRef<number | null>(null)

  const showToast = useCallback((message: string) => {
    setToast(message)
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 3200)
  }, [])

  useEffect(() => {
    sound.muted = muted
    try {
      localStorage.setItem(MUTE_KEY, muted ? '1' : '0')
    } catch {
      /* تجاهل */
    }
  }, [muted])

  /* إعادة إرسال المعلّق بصمت عند التحميل (بنفس attemptId) */
  useEffect(() => {
    void retryPending().catch(() => {})
  }, [])

  const toggleMute = useCallback(() => {
    setMuted((m) => !m)
  }, [])

  const runSend = useCallback((send: () => Promise<SendOutcome>) => {
    sendRef.current = send
    setSendStatus('sending')
    void send()
      .then((outcome) => setSendStatus(outcome.delivered ? 'delivered' : 'failed'))
      .catch(() => setSendStatus('failed'))
  }, [])

  return (
    <div className="app-shell">
      <main id="main" className="app-main">
        {screen === 'start' && (
          <Start
            onStarted={(state) => {
              setAttempt(state)
              setScreen('exam')
            }}
            showToast={showToast}
          />
        )}
        {screen === 'exam' && attempt && (
          <Exam
            attempt={attempt}
            setAttempt={(updater) => setAttempt((prev) => (prev ? updater(prev) : prev))}
            muted={muted}
            onToggleMute={toggleMute}
            onSubmit={(submission, send) => {
              setSubmitted(submission)
              setAttempt(null)
              setScreen('results')
              runSend(send)
            }}
            showToast={showToast}
          />
        )}
        {screen === 'results' && submitted && (
          <Results
            submission={submitted}
            sendStatus={sendStatus}
            onResend={async () => {
              const send = sendRef.current
              if (!send) return { delivered: false, storedPending: true }
              setSendStatus('sending')
              const outcome = await send()
              setSendStatus(outcome.delivered ? 'delivered' : 'failed')
              return outcome
            }}
            onNewAttempt={() => {
              setSubmitted(null)
              setScreen('start')
            }}
          />
        )}
      </main>

      <Teacher showToast={showToast} />

      <div className="toast" id="toast" role="status" aria-live="polite" hidden={toast === null}>
        {toast}
      </div>
    </div>
  )
}
