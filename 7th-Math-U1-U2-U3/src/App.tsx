import { useCallback, useEffect, useState } from "react";
import type { Attempt, AnswerValue } from "./lib/types";
import { EXAM_DURATION_SEC } from "./lib/types";
import { loadAttempt, saveAttempt, clearAttempt, pushHistory, loadMuted, saveMuted } from "./lib/storage";
import { playStart, playSubmit } from "./lib/sound";
import { StartScreen } from "./screens/StartScreen";
import { ExamScreen } from "./screens/ExamScreen";
import { ResultsScreen } from "./screens/ResultsScreen";
import { TeacherScreen } from "./screens/TeacherScreen";

type Screen = "start" | "exam" | "results" | "teacher";

function finalize(a: Attempt, auto: boolean): Attempt {
  const now = Date.now();
  const elapsed = auto
    ? EXAM_DURATION_SEC
    : Math.min(EXAM_DURATION_SEC, Math.max(0, Math.round((now - a.startedAt) / 1000)));
  return { ...a, submitted: true, submittedAt: now, elapsedSec: elapsed, auto };
}

export default function App() {
  const [attempt, setAttempt] = useState<Attempt | null>(() => loadAttempt());
  const [muted, setMuted] = useState<boolean>(() => loadMuted());
  const [screen, setScreen] = useState<Screen>(() => {
    if (window.location.hash === "#teacher") return "teacher";
    const a = loadAttempt();
    if (a?.submitted) return "results";
    return "start";
  });

  // If an active attempt expired while the page was closed, finalize it immediately.
  useEffect(() => {
    const a = loadAttempt();
    if (a && !a.submitted && Date.now() >= a.endsAt) {
      const f = finalize(a, true);
      saveAttempt(f);
      pushHistory(f);
      setAttempt(f);
      if (window.location.hash !== "#teacher") setScreen("results");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      saveMuted(!m);
      return !m;
    });
  }, []);

  const start = useCallback((name: string) => {
    const now = Date.now();
    const a: Attempt = {
      name,
      startedAt: now,
      endsAt: now + EXAM_DURATION_SEC * 1000,
      answers: {},
      current: 0,
      submitted: false,
    };
    saveAttempt(a);
    setAttempt(a);
    playStart(muted);
    setScreen("exam");
    window.scrollTo(0, 0);
  }, [muted]);

  const resume = useCallback(() => {
    setScreen("exam");
    window.scrollTo(0, 0);
  }, []);

  const discard = useCallback(() => {
    clearAttempt();
    setAttempt(null);
    setScreen("start");
  }, []);

  const answer = useCallback((id: string, v: AnswerValue) => {
    setAttempt((prev) => {
      if (!prev || prev.submitted) return prev;
      const next = { ...prev, answers: { ...prev.answers, [id]: v } };
      saveAttempt(next);
      return next;
    });
  }, []);

  const nav = useCallback((i: number) => {
    setAttempt((prev) => {
      if (!prev || prev.submitted) return prev;
      const next = { ...prev, current: i };
      saveAttempt(next);
      return next;
    });
  }, []);

  const submit = useCallback((auto: boolean) => {
    setAttempt((prev) => {
      if (!prev || prev.submitted) return prev;
      const f = finalize(prev, auto);
      saveAttempt(f);
      pushHistory(f);
      playSubmit(muted);
      return f;
    });
    setScreen((s) => (s === "exam" ? "results" : s));
    window.scrollTo(0, 0);
  }, [muted]);

  const newAttempt = useCallback(() => {
    clearAttempt();
    setAttempt(null);
    setScreen("start");
    window.scrollTo(0, 0);
  }, []);

  const openTeacher = useCallback(() => {
    setScreen("teacher");
    window.scrollTo(0, 0);
  }, []);

  const exitTeacher = useCallback(() => {
    setScreen(attempt?.submitted ? "results" : "start");
    window.scrollTo(0, 0);
  }, [attempt]);

  if (screen === "teacher") return <TeacherScreen onExit={exitTeacher} />;

  if (screen === "exam" && attempt && !attempt.submitted) {
    return (
      <ExamScreen
        attempt={attempt}
        muted={muted}
        onToggleMute={toggleMute}
        onAnswer={answer}
        onNav={nav}
        onSubmit={submit}
      />
    );
  }

  if (screen === "results" && attempt?.submitted) {
    return <ResultsScreen attempt={attempt} onNew={newAttempt} onTeacher={openTeacher} />;
  }

  return (
    <StartScreen
      attempt={attempt}
      muted={muted}
      onToggleMute={toggleMute}
      onStart={start}
      onResume={resume}
      onDiscard={discard}
      onTeacher={openTeacher}
    />
  );
}
