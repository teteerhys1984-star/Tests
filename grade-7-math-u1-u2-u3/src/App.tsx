import { useCallback, useEffect, useRef, useState } from "react";
import type { Attempt, AnswerValue } from "./lib/types";
import { EXAM_DURATION_SEC } from "./lib/types";
import { loadAttempt, saveAttempt, clearAttempt, pushHistory, loadMuted, saveMuted } from "./lib/storage";
import { newAttemptId, retryPending } from "./lib/submit";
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
  const attemptRef = useRef(attempt);
  const [muted, setMuted] = useState<boolean>(() => loadMuted());
  const [screen, setScreen] = useState<Screen>(() => {
    if (window.location.hash === "#teacher") return "teacher";
    return attempt?.submitted ? "results" : "start";
  });
  const retried = useRef(false);

  const commit = useCallback((next: Attempt | null) => {
    attemptRef.current = next;
    setAttempt(next);
  }, []);

  // إعادة إرسال النتائج المعلّقة عند فتح الاختبار، مرة واحدة فقط.
  useEffect(() => {
    if (retried.current) return;
    retried.current = true;
    void retryPending();
  }, []);

  // إذا انتهت محاولة محفوظة والصفحة كانت مغلقة تُسلّم تلقائياً.
  useEffect(() => {
    const a = loadAttempt();
    if (a && !a.submitted && Date.now() >= a.endsAt) {
      const f = finalize(a, true);
      saveAttempt(f);
      pushHistory(f);
      commit(f);
      if (window.location.hash !== "#teacher") setScreen("results");
    }
  }, [commit]);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      saveMuted(!m);
      return !m;
    });
  }, []);

  const start = useCallback((name: string) => {
    const now = Date.now();
    const a: Attempt = {
      attemptId: newAttemptId(),
      name,
      startedAt: now,
      endsAt: now + EXAM_DURATION_SEC * 1000,
      answers: {},
      current: 0,
      submitted: false,
    };
    saveAttempt(a);
    commit(a);
    playStart(muted);
    setScreen("exam");
    window.scrollTo(0, 0);
  }, [commit, muted]);

  const resume = useCallback(() => {
    setScreen("exam");
    window.scrollTo(0, 0);
  }, []);

  const discard = useCallback(() => {
    clearAttempt();
    commit(null);
    setScreen("start");
  }, [commit]);

  const answer = useCallback((id: string, v: AnswerValue) => {
    const prev = attemptRef.current;
    if (!prev || prev.submitted) return;
    const next = { ...prev, answers: { ...prev.answers, [id]: v } };
    saveAttempt(next);
    commit(next);
  }, [commit]);

  const nav = useCallback((i: number) => {
    const prev = attemptRef.current;
    if (!prev || prev.submitted) return;
    const next = { ...prev, current: i };
    saveAttempt(next);
    commit(next);
  }, [commit]);

  const submit = useCallback((auto: boolean) => {
    const prev = attemptRef.current;
    if (!prev || prev.submitted) return;
    const f = finalize(prev, auto);
    saveAttempt(f);
    pushHistory(f);
    commit(f);
    playSubmit(muted);
    setScreen("results");
    window.scrollTo(0, 0);
  }, [commit, muted]);

  const newAttempt = useCallback(() => {
    clearAttempt();
    commit(null);
    setScreen("start");
    window.scrollTo(0, 0);
  }, [commit]);

  const openTeacher = useCallback(() => {
    setScreen("teacher");
    window.scrollTo(0, 0);
  }, []);

  const exitTeacher = useCallback(() => {
    setScreen(attemptRef.current?.submitted ? "results" : "start");
    window.scrollTo(0, 0);
  }, []);

  if (screen === "teacher") return <TeacherScreen onExit={exitTeacher} />;
  if (screen === "exam" && attempt && !attempt.submitted) {
    return <ExamScreen attempt={attempt} muted={muted} onToggleMute={toggleMute} onAnswer={answer} onNav={nav} onSubmit={submit} />;
  }
  if (screen === "results" && attempt?.submitted) {
    return <ResultsScreen attempt={attempt} onNew={newAttempt} onTeacher={openTeacher} />;
  }
  return <StartScreen attempt={attempt} muted={muted} onToggleMute={toggleMute} onStart={start} onResume={resume} onDiscard={discard} onTeacher={openTeacher} />;
}
