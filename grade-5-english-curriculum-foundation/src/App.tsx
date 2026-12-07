import { useCallback, useEffect, useRef, useState } from "react";
import ResultsScreen from "./components/ResultsScreen";
import ReviewScreen from "./components/ReviewScreen";
import StartScreen from "./components/StartScreen";
import TeacherArea from "./components/TeacherArea";
import TestScreen from "./components/TestScreen";
import { QUESTIONS, validateQuiz } from "./data/quiz";
import { AnswerMap, PartAnswer, gradeAttempt, keyOf } from "./lib/scoring";
import { playStartSound, playSubmitSound } from "./lib/sound";
import {
  ExamState,
  clearState,
  loadMuted,
  loadState,
  pushAttempt,
  saveMuted,
  saveState,
} from "./lib/storage";
import { newAttemptId, retryPending } from "./lib/submit";

type View = "start" | "test" | "review" | "results" | "teacher";

// Run the programmatic check once (10 questions · 50+50 = 100).
const quizValidation = validateQuiz();
if (!quizValidation.ok) console.warn("[exam] validation issues:", quizValidation.issues);

export default function App() {
  const [examState, setExamState] = useState<ExamState | null>(() => loadState());
  const [view, setView] = useState<View>(() => {
    if (typeof window !== "undefined" && window.location.hash === "#teacher") return "teacher";
    return examState?.submitted ? "results" : "start";
  });
  const [muted, setMuted] = useState<boolean>(() => loadMuted());
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const retriedRef = useRef(false);

  /* Retry any pending Google Sheets submissions on open */
  useEffect(() => {
    if (retriedRef.current) return;
    retriedRef.current = true;
    void retryPending();
  }, []);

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
    const fresh: ExamState = {
      attemptId: newAttemptId(),
      studentName: name,
      startAt: new Date().toISOString(),
      currentQ: 0,
      answers: {} as AnswerMap,
      submitted: false,
    };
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
    setExamState((prev) =>
      prev ? { ...prev, answers: { ...prev.answers, [keyOf(qid, pid)]: answer } } : prev
    );
  }, []);

  const onGoto = useCallback((index: number) => {
    setExamState((prev) =>
      prev ? { ...prev, currentQ: Math.max(0, Math.min(QUESTIONS.length - 1, index)) } : prev
    );
  }, []);

  const openReview = () => {
    setView("review");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const confirmSubmit = () => {
    setExamState((prev) => {
      if (!prev || prev.submitted) return prev;
      const submitAt = new Date().toISOString();
      const startAt = prev.startAt || submitAt;
      const elapsedSec = Math.max(
        0,
        Math.floor((new Date(submitAt).getTime() - new Date(startAt).getTime()) / 1000)
      );
      const attemptId = prev.attemptId || newAttemptId();
      const result = gradeAttempt(prev.studentName, prev.answers);
      pushAttempt({
        attemptId,
        studentName: prev.studentName,
        startAt,
        submitAt,
        elapsedSec,
        answers: prev.answers,
        result,
      });
      playSubmitSound(mutedRef.current);
      return { ...prev, attemptId, startAt, submitAt, elapsedSec, submitted: true };
    });
    setView("results");
    window.scrollTo({ top: 0, behavior: "smooth" });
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
        onSubmit={openReview}
        onExit={() => setView("start")}
      />
    );

  if (view === "review" && examState && !examState.submitted)
    return (
      <ReviewScreen
        state={examState}
        muted={muted}
        onToggleMute={toggleMute}
        onEditQuestion={(idx) => {
          onGoto(idx);
          setView("test");
        }}
        onBackToTest={() => setView("test")}
        onConfirmSubmit={confirmSubmit}
      />
    );

  if (view === "results" && examState?.submitted)
    return (
      <ResultsScreen
        state={examState}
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
