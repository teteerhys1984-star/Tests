import { useCallback, useEffect, useRef, useState } from "react";
import QuizScreen from "./components/QuizScreen";
import ResultsScreen from "./components/ResultsScreen";
import StartScreen from "./components/StartScreen";
import TeacherArea from "./components/TeacherArea";
import { gradeTest } from "./lib/grading";
import { playStart, playSubmit } from "./lib/sound";
import {
  clearState, loadAttempts, loadMuted, loadState, saveAttempt, saveMuted, saveState,
  type Phase,
} from "./lib/storage";
import type { Answers } from "./lib/types";

export default function App() {
  const initial = useRef(loadState());
  const [phase, setPhase] = useState<Phase>(initial.current.phase);
  const [name, setName] = useState(initial.current.name);
  const [answers, setAnswers] = useState<Answers>(initial.current.answers);
  const [muted, setMuted] = useState<boolean>(() => loadMuted());
  const [view, setView] = useState<"student" | "teacher">("student");

  /* ── Persist on every meaningful change (no time data is stored) ── */
  useEffect(() => {
    saveState({ phase, name, answers });
  }, [phase, name, answers]);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      saveMuted(!m);
      return !m;
    });
  }, []);

  /* ── Student flow ── */
  const handleStart = (studentName: string) => {
    setName(studentName);
    setAnswers({});
    setPhase("quiz");
    playStart(muted);
  };

  const handleChange = useCallback((subId: string, value: unknown) => {
    setAnswers((prev) => ({
      ...prev,
      [subId]: value as Answers[string],
    }));
  }, []);

  const handleSubmit = () => {
    // Immediate submission: no confirmation dialog, no extra step.
    const result = gradeTest(answers);
    const attempts = loadAttempts();
    const nextId = attempts.reduce((m, a) => Math.max(m, a.id), 0) + 1;
    saveAttempt({
      id: nextId,
      name,
      total: result.total,
      percent: result.percent,
      counts: result.counts,
      questions: result.questions.map((q) => ({
        number: q.number,
        titleAr: q.titleAr,
        points: q.points,
        awarded: q.awarded,
        subs: q.subs.map((s) => ({
          label: s.label,
          given: s.given,
          model: s.model,
          points: s.points,
          awarded: s.awarded,
          status: s.status,
        })),
      })),
    });
    setPhase("results");
    playSubmit(muted);
    window.scrollTo({ top: 0 });
  };

  const handleNewTest = () => {
    clearState();
    setAnswers({});
    setPhase("quiz");
    playStart(muted);
    window.scrollTo({ top: 0 });
  };

  /* ── Render ── */
  if (view === "teacher") {
    return <TeacherArea onBack={() => setView("student")} />;
  }

  if (phase === "quiz" && name) {
    return (
      <QuizScreen
        name={name}
        answers={answers}
        muted={muted}
        onToggleMute={toggleMute}
        onChange={handleChange}
        onSubmit={handleSubmit}
        onTeacher={() => setView("teacher")}
      />
    );
  }

  if (phase === "results" && name) {
    return (
      <ResultsScreen
        name={name}
        answers={answers}
        onNewTest={handleNewTest}
        onTeacher={() => setView("teacher")}
      />
    );
  }

  return (
    <StartScreen
      initialName={name}
      muted={muted}
      onToggleMute={toggleMute}
      onStart={handleStart}
      onTeacher={() => setView("teacher")}
    />
  );
}
