import { useCallback, useEffect, useMemo, useState } from "react";
import {
  gradeExam,
  clearState,
  downloadReport,
  loadMuted,
  loadState,
  loadAttempts,
  saveAttempt,
  saveMuted,
  saveState,
  type Answer,
  type AnswerMap,
  type ExamResult,
} from "./lib/core";
import { playStart, playSubmit } from "./lib/sound";
import { QUESTIONS } from "./data/exam";
import { StartScreen } from "./components/StartScreen";
import { QuizScreen } from "./components/QuizScreen";
import { ResultsScreen } from "./components/ResultsScreen";
import { TeacherArea } from "./components/TeacherArea";

type Screen = "start" | "quiz" | "results" | "teacher";

function buildEmptyAnswers(): AnswerMap {
  const map: AnswerMap = {};
  QUESTIONS.forEach((q) =>
    q.parts.forEach((p) => {
      switch (p.kind) {
        case "mcq":
          map[p.id] = { kind: "mcq", value: null };
          break;
        case "tf":
          map[p.id] = { kind: "tf", judgment: null, correction: null };
          break;
        case "fill":
          map[p.id] = {
            kind: "fill",
            values: p.blanks!.map(() => ""),
          };
          break;
        case "match":
          map[p.id] = {
            kind: "match",
            values: p.rows!.map(() => ""),
          };
          break;
      }
    }),
  );
  return map;
}

export default function App() {
  const restored = useMemo(() => loadState(), []);
  const [screen, setScreen] = useState<Screen>(
    restored ? (restored.submitted ? "results" : "quiz") : "start",
  );
  const [name, setName] = useState(restored?.name ?? "");
  const [answers, setAnswers] = useState<AnswerMap>(
    restored?.answers ?? buildEmptyAnswers(),
  );
  const [submitted, setSubmitted] = useState<boolean>(
    restored?.submitted ?? false,
  );
  const [muted, setMuted] = useState<boolean>(() => loadMuted());
  const [result, setResult] = useState<ExamResult | null>(
    restored && restored.submitted
      ? gradeExam(restored.name, restored.answers)
      : null,
  );

  /* autosave — answers and progress only, never any timing data */
  useEffect(() => {
    if (screen === "quiz" || screen === "results") {
      saveState({ name, answers, submitted });
    }
  }, [screen, name, answers, submitted]);

  const setAnswer = useCallback((partId: string, a: Answer) => {
    setAnswers((prev) => ({ ...prev, [partId]: a }));
  }, []);

  const handleStart = useCallback(
    (studentName: string) => {
      const fresh = buildEmptyAnswers();
      setName(studentName);
      setAnswers(fresh);
      setSubmitted(false);
      setResult(null);
      saveState({ name: studentName, answers: fresh, submitted: false });
      setScreen("quiz");
      playStart(muted);
    },
    [muted],
  );

  const handleSubmit = useCallback(() => {
    const r = gradeExam(name, answers);
    setResult(r);
    setSubmitted(true);
    saveState({ name, answers, submitted: true });
    saveAttempt({
      name: r.name,
      earned: r.earned,
      max: r.max,
      percent: r.percent,
      correctCount: r.correctCount,
      wrongCount: r.wrongCount,
      blankCount: r.blankCount,
      perQuestion: r.questions.map((q) => ({
        id: q.question.id,
        earned: q.earned,
        max: q.max,
      })),
    });
    setScreen("results");
    playSubmit(muted);
    window.scrollTo({ top: 0 });
  }, [name, answers, muted]);

  const handleRestart = useCallback(() => {
    clearState();
    const fresh = buildEmptyAnswers();
    setAnswers(fresh);
    setSubmitted(false);
    setResult(null);
    setName("");
    setScreen("start");
    window.scrollTo({ top: 0 });
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      saveMuted(!m);
      return !m;
    });
  }, []);

  useEffect(() => {
    if (screen === "results" || screen === "teacher") window.scrollTo({ top: 0 });
  }, [screen]);

  // keep the teacher attempts list fresh when entering the area
  useEffect(() => {
    if (screen === "teacher") loadAttempts();
  }, [screen]);

  if (screen === "teacher") {
    return <TeacherArea onBack={() => setScreen(submitted ? "results" : "quiz")} />;
  }

  if (screen === "results" && result) {
    return (
      <ResultsScreen
        result={result}
        onDownload={() => downloadReport(result)}
        onRestart={handleRestart}
        onOpenTeacher={() => setScreen("teacher")}
        muted={muted}
        onToggleMute={toggleMute}
      />
    );
  }

  if (screen === "quiz" && name) {
    return (
      <QuizScreen
        name={name}
        answers={answers}
        setAnswer={setAnswer}
        onSubmit={handleSubmit}
        onRestart={handleRestart}
        muted={muted}
        onToggleMute={toggleMute}
      />
    );
  }

  return (
    <StartScreen
      onStart={handleStart}
      onOpenTeacher={() => setScreen("teacher")}
      onToggleMute={toggleMute}
      muted={muted}
    />
  );
}
