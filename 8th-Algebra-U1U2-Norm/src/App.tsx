import { useCallback, useEffect, useState } from "react";
import type { ExamState, ExamSummary, PartAnswer } from "./lib/types";
import { QUESTIONS } from "./data/questions";
import { gradeAll } from "./lib/grading";
import { addAttempt, buildPersistedSummary, clearState, isMuted, loadState, saveState, setMuted } from "./lib/persist";
import { playStart, playSubmit } from "./lib/sound";
import StartScreen from "./screens/StartScreen";
import ExamScreen from "./screens/ExamScreen";
import ResultsScreen from "./screens/ResultsScreen";
import TeacherArea from "./screens/TeacherArea";
import ContactBar from "./components/ContactBar";

type View = "start" | "exam" | "results" | "teacher";

export default function App() {
  const [view, setView] = useState<View>("start");
  const [state, setState] = useState<ExamState | null>(null);
  const [summary, setSummary] = useState<ExamSummary | null>(null);
  const [muted, setMutedState] = useState<boolean>(() => isMuted());

  /* استعادة الحالة المحفوظة عند الفتح */
  useEffect(() => {
    const saved = loadState();
    if (window.location.hash === "#teacher") {
      setView("teacher");
      if (saved) setState(saved);
      return;
    }
    if (saved && saved.started) {
      setState(saved);
      if (saved.submitted) {
        setSummary(gradeAll(saved.answers));
        setView("results");
      } else {
        setView("exam");
      }
    }
  }, []);

  const toggleMute = useCallback(() => {
    setMutedState((m) => {
      setMuted(!m);
      return !m;
    });
  }, []);

  /* بدء اختبار جديد */
  const handleStart = useCallback((name: string) => {
    const fresh: ExamState = {
      name,
      started: true,
      submitted: false,
      current: 0,
      answers: {},
    };
    saveState(fresh);
    setState(fresh);
    setSummary(null);
    setView("exam");
    playStart(isMuted());
    window.scrollTo({ top: 0 });
  }, []);

  /* تسجيل إجابة فقرة */
  const handleAnswer = useCallback((partId: string, ans: PartAnswer) => {
    setState((prev) => {
      if (!prev) return prev;
      const next: ExamState = {
        ...prev,
        answers: { ...prev.answers, [partId]: ans },
      };
      saveState(next);
      return next;
    });
  }, []);

  /* التنقل بين الأسئلة */
  const handleNavigate = useCallback((i: number) => {
    setState((prev) => {
      if (!prev) return prev;
      const clamped = Math.max(0, Math.min(QUESTIONS.length - 1, i));
      const next = { ...prev, current: clamped };
      saveState(next);
      return next;
    });
  }, []);

  /* التسليم الفوري — دون أي رسالة تأكيد أو خطوة وسيطة */
  const handleSubmit = useCallback(() => {
    if (!state || state.submitted) return;
    const result = gradeAll(state.answers);
    const done: ExamState = { ...state, submitted: true };
    saveState(done);
    setState(done);
    addAttempt(buildPersistedSummary(state.name, result));
    setSummary(result);
    setView("results");
    playSubmit(isMuted());
    window.scrollTo({ top: 0 });
  }, [state]);

  /* محاولة جديدة */
  const handleRetry = useCallback(() => {
    clearState();
    setState(null);
    setSummary(null);
    setView("start");
    window.scrollTo({ top: 0 });
  }, []);

  const openTeacher = useCallback(() => {
    window.location.hash = "teacher";
    setView("teacher");
  }, []);

  const exitTeacher = useCallback(() => {
    history.replaceState(null, "", window.location.pathname + window.location.search);
    setView(state?.submitted ? "results" : state?.started ? "exam" : "start");
  }, [state]);

  return (
    <>
      {view === "start" && (
        <StartScreen
          onStart={handleStart}
          muted={muted}
          onToggleMute={toggleMute}
          onTeacher={openTeacher}
          resumedName={state && !state.submitted ? state.name : undefined}
        />
      )}

      {view === "exam" && state && (
        <ExamScreen
          state={state}
          onAnswer={handleAnswer}
          onNavigate={handleNavigate}
          onSubmit={handleSubmit}
          muted={muted}
          onToggleMute={toggleMute}
        />
      )}

      {view === "results" && state && summary && (
        <ResultsScreen
          name={state.name}
          answers={state.answers}
          summary={summary}
          onRetry={handleRetry}
          muted={muted}
          onToggleMute={toggleMute}
        />
      )}

      {view === "teacher" && <TeacherArea onExit={exitTeacher} />}

      <ContactBar />
    </>
  );
}
