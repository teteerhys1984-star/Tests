import { useCallback, useEffect, useRef, useState } from "react";
import ResultsScreen from "./components/ResultsScreen";
import StartScreen from "./components/StartScreen";
import TeacherArea from "./components/TeacherArea";
import TestScreen from "./components/TestScreen";
import { QUESTIONS, validateQuiz } from "./data/quiz";
import { playStartSound, playSubmitSound } from "./lib/sound";
import { AnswerMap, PartAnswer, gradeAttempt, keyOf } from "./lib/scoring";
import {
  ExamState,
  clearState,
  loadMuted,
  loadState,
  pushAttempt,
  saveMuted,
  saveState,
} from "./lib/storage";

type View = "start" | "test" | "results" | "teacher";

// Run the programmatic check once (10 questions · 50+50 = 100).
const quizValidation = validateQuiz();
if (!quizValidation.ok) console.warn("[exam] validation issues:", quizValidation.issues);

export default function App() {
  const [view, setView] = useState<View>("start");
  const [examState, setExamState] = useState<ExamState | null>(() => loadState());
  const [muted, setMuted] = useState<boolean>(() => loadMuted());
  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  /* persist every change */
  useEffect(() => {
    if (examState) saveState(examState);
  }, [examState]);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      saveMuted(!m);
      return !m;
    });
  }, []);

  /* ---------- student flow ---------- */
  const startNew = (name: string) => {
    const fresh: ExamState = { studentName: name, currentQ: 0, answers: {} as AnswerMap, submitted: false };
    setExamState(fresh);
    setView("test");
    playStartSound(mutedRef.current);
  };

  const resume = () => {
    if (!examState) return;
    setView(examState.submitted ? "results" : "test");
    if (!examState.submitted) playStartSound(mutedRef.current);
  };

  const onAnswer = useCallback((qid: string, pid: string, answer: PartAnswer) => {
    setExamState((prev) => (prev ? { ...prev, answers: { ...prev.answers, [keyOf(qid, pid)]: answer } } : prev));
  }, []);

  const onGoto = useCallback((index: number) => {
    setExamState((prev) =>
      prev ? { ...prev, currentQ: Math.max(0, Math.min(QUESTIONS.length - 1, index)) } : prev
    );
  }, []);

  const submit = () => {
    setExamState((prev) => {
      if (!prev || prev.submitted) return prev;
      const result = gradeAttempt(prev.studentName, prev.answers);
      pushAttempt({ studentName: prev.studentName, answers: prev.answers, result });
      playSubmitSound(mutedRef.current);
      return { ...prev, submitted: true };
    });
    setView("results"); // instant — no confirmation dialog
  };

  const newAttempt = () => {
    clearState();
    setExamState(null);
    setView("start");
  };

  /* ---------- render ---------- */
  if (view === "teacher") return <TeacherArea onExit={() => setView("start")} />;

  if (view === "test" && examState && !examState.submitted)
    return (
      <TestScreen
        state={examState}
        muted={muted}
        onToggleMute={toggleMute}
        onAnswer={onAnswer}
        onGoto={onGoto}
        onSubmit={submit}
        onExit={() => setView("start")}
      />
    );

  if (view === "results" && examState?.submitted)
    return (
      <ResultsScreen
        result={gradeAttempt(examState.studentName, examState.answers)}
        onNewAttempt={newAttempt}
        onBackToStart={() => setView("start")}
      />
    );

  return (
    <StartScreen
      savedState={examState}
      muted={muted}
      onToggleMute={toggleMute}
      onStart={startNew}
      onResume={resume}
      onTeacher={() => setView("teacher")}
    />
  );
}
