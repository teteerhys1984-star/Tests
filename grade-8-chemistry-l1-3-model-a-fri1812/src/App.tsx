import { useEffect, useMemo, useRef, useState } from "react";
import Welcome from "./components/Welcome";
import Quiz from "./components/Quiz";
import Review from "./components/Review";
import Results from "./components/Results";
import Teacher from "./components/Teacher";
import { getAuditSummary } from "./data/audit";
import { calculateScore } from "./lib/quiz";
import { buildTextReport } from "./lib/report";
import { playLocalCue } from "./lib/sound";
import { appendAttempt, clearSession, loadMuted, loadSession, saveMuted, saveSession } from "./lib/storage";
import {
  buildPayload,
  hasPending,
  hasReceipt,
  newAttemptId,
  resendPending,
  retryPending,
  sendWithRetry,
  type SendStatus,
} from "./lib/submit";
import type { AnswerMap, AttemptMeta, OptionId, QuizPhase } from "./types";

type StudentPhase = "welcome" | QuizPhase;

function teacherRoute(): boolean {
  return window.location.hash.replace(/^#\/?/, "") === "teacher";
}

function parseDate(iso?: string): Date | null {
  if (!iso) return null;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? new Date(ms) : null;
}

export default function App() {
  const [restored] = useState(loadSession);
  const [isTeacher, setIsTeacher] = useState(teacherRoute);
  const [phase, setPhase] = useState<StudentPhase>(restored?.phase ?? "welcome");
  const [studentName, setStudentName] = useState(restored?.studentName ?? "");
  const [answers, setAnswers] = useState<AnswerMap>(restored?.answers ?? {});
  const [currentQuestion, setCurrentQuestion] = useState(restored?.currentQuestion ?? 0);
  const [startAtIso, setStartAtIso] = useState<string | undefined>(restored?.startAt);
  const [submitAtIso, setSubmitAtIso] = useState<string | undefined>(restored?.submitAt);
  const [elapsedMs, setElapsedMs] = useState<number>(restored?.elapsedMs ?? 0);
  const [attemptId, setAttemptId] = useState<string | undefined>(restored?.attemptId);
  const [sendStatus, setSendStatus] = useState<SendStatus>(() => {
    if (restored?.phase !== "results" || !restored.attemptId) return "idle";
    if (hasReceipt(restored.attemptId)) return "success";
    if (hasPending(restored.attemptId)) return "failed";
    return "idle";
  });
  const [muted, setMuted] = useState(loadMuted);
  const submitted = useRef(restored?.phase === "results");
  const sendingLock = useRef(false);

  useEffect(() => {
    const onHashChange = () => setIsTeacher(teacherRoute());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    if (phase !== "welcome" && studentName) {
      saveSession({
        version: 1,
        studentName,
        answers,
        currentQuestion,
        phase,
        startAt: startAtIso,
        submitAt: submitAtIso,
        elapsedMs,
        attemptId,
      });
    }
  }, [phase, studentName, answers, currentQuestion, startAtIso, submitAtIso, elapsedMs, attemptId]);

  useEffect(() => {
    let active = true;
    void retryPending().then(() => {
      if (!active || !attemptId) return;
      if (hasReceipt(attemptId)) {
        setSendStatus("success");
      } else if (hasPending(attemptId)) {
        setSendStatus("failed");
      }
    });
    return () => {
      active = false;
    };
  }, [attemptId]);

  useEffect(() => {
    const audit = getAuditSummary();
    if (audit.failed > 0) {
      console.error("Quiz integrity audit failed", audit.checks.filter((item) => !item.passed));
    }
  }, []);

  const attemptMeta: AttemptMeta = useMemo(() => {
    const submitDate = parseDate(submitAtIso) ?? new Date();
    const startDate = parseDate(startAtIso) ?? submitDate;
    return { attemptId, startAt: startDate, submitAt: submitDate, elapsedMs };
  }, [attemptId, startAtIso, submitAtIso, elapsedMs]);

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
    sendingLock.current = false;
    setStudentName(name);
    setAnswers({});
    setCurrentQuestion(0);
    setStartAtIso(new Date().toISOString());
    setSubmitAtIso(undefined);
    setElapsedMs(0);
    setAttemptId(undefined);
    setSendStatus("idle");
    setPhase("quiz");
    playLocalCue("start", muted);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const answer = (partId: string, option: OptionId) => {
    setAnswers((current) => ({ ...current, [partId]: option }));
  };

  const openReview = () => {
    setPhase("review");
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const editFromReview = (index: number) => {
    setCurrentQuestion(index);
    setPhase("quiz");
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const confirmSubmit = () => {
    if (submitted.current) return;
    submitted.current = true;
    const frozenAnswers: AnswerMap = { ...answers };
    const submitDate = new Date();
    const startDate = parseDate(startAtIso) ?? submitDate;
    const elapsed = Math.max(0, submitDate.getTime() - startDate.getTime());
    const id = newAttemptId();
    const meta: AttemptMeta = { attemptId: id, startAt: startDate, submitAt: submitDate, elapsedMs: elapsed };
    const result = calculateScore(frozenAnswers);
    const reportText = buildTextReport(studentName, frozenAnswers, meta);
    const payload = buildPayload({
      attemptId: id,
      studentName,
      meta,
      answers: frozenAnswers,
      reportText,
    });

    setStartAtIso(startDate.toISOString());
    setSubmitAtIso(submitDate.toISOString());
    setElapsedMs(elapsed);
    setAttemptId(id);

    appendAttempt({
      attemptId: id,
      studentName,
      score: result.score,
      max: result.max,
      percentage: result.percentage,
      gradeLabel: result.gradeLabel,
      startAt: startDate.toISOString(),
      submitAt: submitDate.toISOString(),
      elapsedMs: elapsed,
      correct: result.correct,
      wrong: result.wrong,
      unanswered: result.unanswered,
      answers: frozenAnswers,
    });

    setPhase("results");
    setSendStatus("sending");
    sendingLock.current = true;
    playLocalCue("submit", muted);
    window.scrollTo({ top: 0, behavior: "auto" });

    void sendWithRetry(payload).then((ok) => {
      sendingLock.current = false;
      setSendStatus(ok ? "success" : "failed");
    });
  };

  const handleResend = () => {
    if (!attemptId || sendingLock.current) return;
    sendingLock.current = true;
    setSendStatus("sending");
    const reportText = buildTextReport(studentName, answers, attemptMeta);
    const fallback = buildPayload({
      attemptId,
      studentName,
      meta: attemptMeta,
      answers,
      reportText,
    });
    void resendPending(attemptId, {}, fallback).then((ok) => {
      sendingLock.current = false;
      setSendStatus(ok ? "success" : "failed");
    });
  };

  const restart = () => {
    submitted.current = false;
    sendingLock.current = false;
    setAnswers({});
    setCurrentQuestion(0);
    setStartAtIso(new Date().toISOString());
    setSubmitAtIso(undefined);
    setElapsedMs(0);
    setAttemptId(undefined);
    setSendStatus("idle");
    setPhase("quiz");
    playLocalCue("start", muted);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const newStudent = () => {
    submitted.current = false;
    sendingLock.current = false;
    clearSession();
    setStudentName("");
    setAnswers({});
    setCurrentQuestion(0);
    setStartAtIso(undefined);
    setSubmitAtIso(undefined);
    setElapsedMs(0);
    setAttemptId(undefined);
    setSendStatus("idle");
    setPhase("welcome");
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  if (isTeacher) return <Teacher onExit={exitTeacher} />;

  if (phase === "welcome") {
    return <Welcome initialName={studentName} muted={muted} onToggleMute={toggleMute} onTeacher={goTeacher} onStart={start} />;
  }

  if (phase === "review") {
    return (
      <Review
        studentName={studentName}
        answers={answers}
        muted={muted}
        onToggleMute={toggleMute}
        onTeacher={goTeacher}
        onBackToQuiz={() => { setPhase("quiz"); window.scrollTo({ top: 0, behavior: "auto" }); }}
        onEditQuestion={editFromReview}
        onConfirmSubmit={confirmSubmit}
      />
    );
  }

  if (phase === "results") {
    return (
      <Results
        studentName={studentName}
        answers={answers}
        meta={attemptMeta}
        sendStatus={sendStatus}
        muted={muted}
        onToggleMute={toggleMute}
        onTeacher={goTeacher}
        onResend={handleResend}
        onRestart={restart}
        onNewStudent={newStudent}
      />
    );
  }

  return (
    <Quiz
      studentName={studentName}
      answers={answers}
      currentQuestion={currentQuestion}
      muted={muted}
      onAnswer={answer}
      onNavigate={setCurrentQuestion}
      onReview={openReview}
      onToggleMute={toggleMute}
      onTeacher={goTeacher}
    />
  );
}
