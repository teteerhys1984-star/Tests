import { useCallback, useEffect, useRef, useState } from "react";
import { ExamScreen } from "./components/ExamScreen";
import { Results } from "./components/Results";
import { StartScreen } from "./components/StartScreen";
import { Teacher } from "./components/Teacher";
import { QUESTIONS } from "./exam/bank";
import { playStartSound, playSubmitSound } from "./exam/sound";
import { clearAttempt, loadAttempt, loadMuted, newAttempt, saveAttempt, saveMuted } from "./exam/storage";
import {
  buildPayload,
  hasReceipt,
  retryPending,
  sendWithRetry,
  type SendOptions,
  type SendStatus,
  type SubmissionPayload,
} from "./exam/submit";
import { elapsedMs } from "./exam/time";
import type { Answer, Attempt } from "./exam/types";

function scrollTop() {
  try {
    window.scrollTo(0, 0);
  } catch {
    /* ignore in non-scrolling test environments */
  }
}

function useHash() {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const on = () => {
      setHash(window.location.hash);
      scrollTop();
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return hash;
}

export interface AppProps {
  sendOptions?: SendOptions;
}

export default function App({ sendOptions }: AppProps = {}) {
  // The saved attempt is read once. A refresh never creates a second attempt.
  const [attempt, setAttempt] = useState<Attempt | null>(() => loadAttempt());
  const [muted, setMuted] = useState<boolean>(() => loadMuted());
  const [now, setNow] = useState(() => Date.now());
  const [sendStatus, setSendStatus] = useState<SendStatus>(() => {
    const initial = loadAttempt();
    if (!initial || initial.submittedAt === null) return "idle";
    return hasReceipt(initial.attemptId, sendOptions) ? "success" : "idle";
  });
  const hash = useHash();

  const sendOptsRef = useRef<SendOptions | undefined>(sendOptions);
  sendOptsRef.current = sendOptions;
  const activeAttemptIdRef = useRef<string | null>(attempt?.attemptId ?? null);
  activeAttemptIdRef.current = attempt?.attemptId ?? null;
  const sendingIdRef = useRef<string | null>(null);
  const outboxRef = useRef<SubmissionPayload | null>(null);

  const dispatchSubmission = useCallback((targetAttempt: Attempt) => {
    if (targetAttempt.submittedAt === null) return;
    if (sendingIdRef.current === targetAttempt.attemptId) return;
    const payload =
      outboxRef.current && outboxRef.current.attemptId === targetAttempt.attemptId
        ? outboxRef.current
        : buildPayload({ attempt: targetAttempt });
    outboxRef.current = payload;
    sendingIdRef.current = targetAttempt.attemptId;
    setSendStatus("sending");
    void sendWithRetry(payload, sendOptsRef.current).then((ok) => {
      if (sendingIdRef.current === targetAttempt.attemptId) {
        sendingIdRef.current = null;
      }
      if (activeAttemptIdRef.current === targetAttempt.attemptId) {
        setSendStatus(ok ? "success" : "failed");
      }
    });
  }, []);

  // On app open: flush any pending Google Sheets submissions for this EXAM_ID.
  // If the currently restored attempt was submitted but has no receipt yet, send/retry it and track its status.
  useEffect(() => {
    const current = loadAttempt();
    if (current && current.submittedAt !== null && !hasReceipt(current.attemptId, sendOptsRef.current)) {
      void retryPending({ ...sendOptsRef.current, excludeAttemptId: current.attemptId });
      dispatchSubmission(current);
    } else {
      void retryPending(sendOptsRef.current);
    }
  }, [dispatchSubmission]);

  const inProgress = attempt !== null && attempt.submittedAt === null;

  // Timestamp-based stopwatch: the display is recalculated from saved times.
  useEffect(() => {
    if (!inProgress) return;
    setNow(Date.now());
    const tick = () => setNow(Date.now());
    const id = window.setInterval(tick, 250);
    document.addEventListener("visibilitychange", tick);
    window.addEventListener("focus", tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
      window.removeEventListener("focus", tick);
    };
  }, [inProgress]);

  const update = useCallback((fn: (a: Attempt) => Attempt) => {
    setAttempt((prev) => {
      if (!prev || prev.submittedAt !== null) return prev;
      const next = fn(prev);
      saveAttempt(next);
      return next;
    });
  }, []);

  const toggleMute = () => {
    setMuted((m) => {
      saveMuted(!m);
      return !m;
    });
  };

  const start = (name: string) => {
    const a = newAttempt(name, Date.now());
    outboxRef.current = null;
    sendingIdRef.current = null;
    setSendStatus("idle");
    saveAttempt(a);
    setAttempt(a);
    setNow(a.startedAt);
    playStartSound(muted);
    scrollTop();
  };

  const answer = (id: string, value: Answer) => update((a) => ({ ...a, answers: { ...a.answers, [id]: value } }));

  const go = (i: number) => update((a) => ({ ...a, currentQuestion: Math.min(Math.max(0, i), QUESTIONS.length - 1) }));

  const submit = () => {
    if (!attempt || attempt.submittedAt !== null) return;
    const done: Attempt = { ...attempt, submittedAt: Date.now() };
    activeAttemptIdRef.current = done.attemptId;
    saveAttempt(done);
    setAttempt(done);
    playSubmitSound(muted);
    scrollTop();
    dispatchSubmission(done);
  };

  const resend = () => {
    if (!attempt || attempt.submittedAt === null) return;
    dispatchSubmission(attempt);
  };

  const restart = () => {
    outboxRef.current = null;
    sendingIdRef.current = null;
    setSendStatus("idle");
    clearAttempt();
    setAttempt(null);
    scrollTop();
  };

  if (hash === "#teacher") return <Teacher />;

  if (!attempt) return <StartScreen muted={muted} onToggleMute={toggleMute} onStart={start} />;

  if (attempt.submittedAt !== null) {
    return <Results attempt={attempt} sendStatus={sendStatus} onResend={resend} onRestart={restart} />;
  }

  return (
    <ExamScreen
      attempt={attempt}
      elapsed={elapsedMs(attempt.startedAt, attempt.submittedAt, now)}
      muted={muted}
      onToggleMute={toggleMute}
      onAnswer={answer}
      onGo={go}
      onSubmit={submit}
      onRestart={restart}
    />
  );
}
