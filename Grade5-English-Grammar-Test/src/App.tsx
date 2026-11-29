import { useCallback, useEffect, useState } from "react";
import { ExamScreen } from "./components/ExamScreen";
import { Results } from "./components/Results";
import { StartScreen } from "./components/StartScreen";
import { Teacher } from "./components/Teacher";
import { QUESTIONS } from "./exam/bank";
import { canSubmit } from "./exam/grading";
import { playStartSound, playSubmitSound } from "./exam/sound";
import { clearAttempt, loadAttempt, loadMuted, newAttempt, saveAttempt, saveMuted } from "./exam/storage";
import { elapsedMs } from "./exam/time";
import type { Answer, Attempt } from "./exam/types";

function useHash() {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const on = () => {
      setHash(window.location.hash);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return hash;
}

export default function App() {
  // The saved attempt is read once. A refresh never creates a second attempt.
  const [attempt, setAttempt] = useState<Attempt | null>(() => loadAttempt());
  const [muted, setMuted] = useState<boolean>(() => loadMuted());
  const [now, setNow] = useState(() => Date.now());
  const hash = useHash();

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
    saveAttempt(a);
    setAttempt(a);
    setNow(a.startedAt);
    playStartSound(muted);
    window.scrollTo(0, 0);
  };

  const answer = (id: string, value: Answer) => update((a) => ({ ...a, answers: { ...a.answers, [id]: value } }));

  const go = (i: number) => update((a) => ({ ...a, currentQuestion: Math.min(Math.max(0, i), QUESTIONS.length - 1) }));

  const submit = () => {
    if (!attempt || attempt.submittedAt !== null || !canSubmit(attempt.answers)) return;
    const done: Attempt = { ...attempt, submittedAt: Date.now() };
    saveAttempt(done);
    setAttempt(done);
    playSubmitSound(muted);
    window.scrollTo(0, 0);
  };

  const restart = () => {
    clearAttempt();
    setAttempt(null);
    window.scrollTo(0, 0);
  };

  if (hash === "#teacher") return <Teacher />;

  if (!attempt) return <StartScreen muted={muted} onToggleMute={toggleMute} onStart={start} />;

  if (attempt.submittedAt !== null) return <Results attempt={attempt} onRestart={restart} />;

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
