import { buildPayload, sendWithRetry } from "./lib/submit";
import { useEffect, useState } from "react";
import examJson from "./content/exam.json";
import { ExamScreen } from "./components/ExamScreen";
import { ResultsScreen } from "./components/ResultsScreen";
import { StudentStart } from "./components/StudentStart";
import { TeacherLogin, TeacherPanel } from "./components/TeacherScreens";
import { playLocalCue } from "./lib/audio";
import { gradeAttempt } from "./lib/grading";
import { clearActiveAttempt, createAttemptId, readActiveAttempt, saveActiveAttempt, saveSubmission } from "./lib/storage";
import type { ExamAttempt, ExamData, PartAnswer } from "./lib/exam-types";

type Screen = "start" | "exam" | "results" | "teacher-login" | "teacher-panel";

const EXAM = examJson as ExamData;

function initialScreen(): Screen {
  if (typeof window !== "undefined" && (window.location.pathname.startsWith("/teacher") || new URLSearchParams(window.location.search).has("teacher"))) {
    return "teacher-login";
  }
  const saved = readActiveAttempt();
  if (saved?.submitted) return "results";
  if (saved) return "exam";
  return "start";
}

function removeTeacherRoute() {
  if (typeof window === "undefined") return;
  window.history.replaceState(null, "", window.location.pathname === "/teacher" ? "/" : window.location.pathname);
}

export default function App() {
  const [attempt, setAttempt] = useState<ExamAttempt | null>(() => readActiveAttempt());
  const [screen, setScreen] = useState<Screen>(initialScreen);
  const [teacherUnlocked, setTeacherUnlocked] = useState(false);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    if (attempt) saveActiveAttempt(attempt);
  }, [attempt]);

  useEffect(() => {
    const handlePopState = () => {
      const teacherRoute = window.location.pathname.startsWith("/teacher") || new URLSearchParams(window.location.search).has("teacher");
      if (teacherRoute) {
        setTeacherUnlocked(false);
        setScreen("teacher-login");
        return;
      }
      if (attempt?.submitted) setScreen("results");
      else if (attempt) setScreen("exam");
      else setScreen("start");
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [attempt]);

  const start = (studentName: string) => {
    const next: ExamAttempt = {
      id: createAttemptId(),
      startAt: new Date().toISOString(),
      studentName,
      currentQuestion: 0,
      answers: {},
      submitted: false,
    };
    setAttempt(next);
    saveActiveAttempt(next);
    setScreen("exam");
    removeTeacherRoute();
    void playLocalCue("start", muted);
  };

  const updateAnswer = (partId: string, answer: PartAnswer) => {
    setAttempt((current) => {
      if (!current || current.submitted) return current;
      return { ...current, answers: { ...current.answers, [partId]: answer } };
    });
  };

  const changeQuestion = (index: number) => {
    setAttempt((current) => current && !current.submitted
      ? { ...current, currentQuestion: Math.max(0, Math.min(EXAM.questions.length - 1, index)) }
      : current,
    );
  };

  const submit = () => {
    if (!attempt || attempt.submitted) return;
    const result = gradeAttempt(EXAM.questions, attempt);
    const submittedAttempt: ExamAttempt = { ...attempt, submitAt: new Date().toISOString(), submitted: true, result };
    setAttempt(submittedAttempt);
    saveActiveAttempt(submittedAttempt);
    saveSubmission(submittedAttempt);
    void sendWithRetry(buildPayload(submittedAttempt));
    setScreen("results");
    void playLocalCue("submit", muted);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openTeacher = () => {
    setTeacherUnlocked(false);
    setScreen("teacher-login");
    window.history.pushState(null, "", "?teacher=1");
  };

  const exitTeacher = () => {
    setTeacherUnlocked(false);
    removeTeacherRoute();
    setScreen(attempt?.submitted ? "results" : attempt ? "exam" : "start");
  };

  const restart = () => {
    clearActiveAttempt();
    setAttempt(null);
    setScreen("start");
    removeTeacherRoute();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const result = attempt?.result ?? (attempt?.submitted ? gradeAttempt(EXAM.questions, attempt) : undefined);

  if (screen === "teacher-login") {
    return (
      <TeacherLogin
        onBack={exitTeacher}
        onUnlock={() => { setTeacherUnlocked(true); setScreen("teacher-panel"); }}
      />
    );
  }

  if (screen === "teacher-panel" && teacherUnlocked) {
    return <TeacherPanel exam={EXAM} onExit={exitTeacher} />;
  }

  if (screen === "exam" && attempt && !attempt.submitted) {
    return (
      <ExamScreen
        questions={EXAM.questions}
        attempt={attempt}
        onAnswer={updateAnswer}
        onQuestionChange={changeQuestion}
        onSubmit={submit}
        onTeacher={openTeacher}
        muted={muted}
        onToggleSound={() => setMuted((current) => !current)}
      />
    );
  }

  if (screen === "results" && attempt?.submitted && result) {
    return (
      <ResultsScreen
        attempt={attempt}
        questions={EXAM.questions}
        summary={result}
        onRestart={restart}
        onTeacher={openTeacher}
        muted={muted}
        onToggleSound={() => setMuted((current) => !current)}
      />
    );
  }

  return (
    <StudentStart
      onStart={start}
      onTeacher={openTeacher}
      muted={muted}
      onToggleSound={() => setMuted((current) => !current)}
    />
  );
}