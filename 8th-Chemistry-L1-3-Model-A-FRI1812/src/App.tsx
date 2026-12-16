import { useEffect, useRef, useState } from "react";
import Welcome from "./components/Welcome";
import Quiz from "./components/Quiz";
import Results from "./components/Results";
import Teacher from "./components/Teacher";
import { getAuditSummary } from "./data/audit";
import { calculateScore } from "./lib/quiz";
import { playLocalCue } from "./lib/sound";
import { appendAttempt, clearSession, loadMuted, loadSession, saveMuted, saveSession } from "./lib/storage";
import type { AnswerMap, OptionId, QuizPhase } from "./types";

type StudentPhase = "welcome" | QuizPhase;

function teacherRoute(): boolean {
  return window.location.hash.replace(/^#\/?/, "") === "teacher";
}

export default function App() {
  const [restored] = useState(loadSession);
  const [isTeacher, setIsTeacher] = useState(teacherRoute);
  const [phase, setPhase] = useState<StudentPhase>(restored?.phase ?? "welcome");
  const [studentName, setStudentName] = useState(restored?.studentName ?? "");
  const [answers, setAnswers] = useState<AnswerMap>(restored?.answers ?? {});
  const [currentQuestion, setCurrentQuestion] = useState(restored?.currentQuestion ?? 0);
  const [muted, setMuted] = useState(loadMuted);
  const submitted = useRef(restored?.phase === "results");

  useEffect(() => {
    const onHashChange = () => setIsTeacher(teacherRoute());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    if (phase !== "welcome" && studentName) {
      saveSession({ version: 1, studentName, answers, currentQuestion, phase });
    }
  }, [phase, studentName, answers, currentQuestion]);

  useEffect(() => {
    const audit = getAuditSummary();
    if (audit.failed > 0) {
      console.error("Quiz integrity audit failed", audit.checks.filter((item) => !item.passed));
    }
  }, []);

  const goTeacher = () => {
    window.location.hash = "teacher";
    setIsTeacher(true);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const exitTeacher = () => {
    window.location.hash = "";
    setIsTeacher(false);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const toggleMute = () => {
    setMuted((value) => {
      const next = !value;
      saveMuted(next);
      return next;
    });
  };

  const start = (name: string) => {
    submitted.current = false;
    setStudentName(name);
    setAnswers({});
    setCurrentQuestion(0);
    setPhase("quiz");
    playLocalCue("start", muted);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const answer = (partId: string, option: OptionId) => {
    setAnswers((current) => ({ ...current, [partId]: option }));
  };

  const submit = () => {
    if (submitted.current) return;
    submitted.current = true;
    const result = calculateScore(answers);
    appendAttempt({
      studentName,
      score: result.score,
      correct: result.correct,
      wrong: result.wrong,
      unanswered: result.unanswered,
      answers,
    });
    setPhase("results");
    playLocalCue("submit", muted);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const restart = () => {
    submitted.current = false;
    setAnswers({});
    setCurrentQuestion(0);
    setPhase("quiz");
    playLocalCue("start", muted);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const newStudent = () => {
    submitted.current = false;
    clearSession();
    setStudentName("");
    setAnswers({});
    setCurrentQuestion(0);
    setPhase("welcome");
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  if (isTeacher) return <Teacher onExit={exitTeacher} />;

  if (phase === "welcome") {
    return <Welcome initialName={studentName} muted={muted} onToggleMute={toggleMute} onTeacher={goTeacher} onStart={start} />;
  }

  if (phase === "results") {
    return <Results studentName={studentName} answers={answers} muted={muted} onToggleMute={toggleMute} onTeacher={goTeacher} onRestart={restart} onNewStudent={newStudent} />;
  }

  return (
    <Quiz
      studentName={studentName}
      answers={answers}
      currentQuestion={currentQuestion}
      muted={muted}
      onAnswer={answer}
      onNavigate={setCurrentQuestion}
      onSubmit={submit}
      onToggleMute={toggleMute}
      onTeacher={goTeacher}
    />
  );
}
