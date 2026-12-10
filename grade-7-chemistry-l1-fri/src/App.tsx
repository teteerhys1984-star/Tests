import { useCallback, useEffect, useState } from "react";
import { Exam } from "./components/Exam";
import { Results } from "./components/Results";
import { Teacher } from "./components/Teacher";
import { Welcome } from "./components/Welcome";
import { buildSubmission } from "./lib/grading";
import { QUESTIONS } from "./data/quiz";
import {
  clearAttempt,
  emptyAttempt,
  loadAttempt,
  loadSoundPreference,
  loadSubmissions,
  nextAttemptNumber,
  saveAttempt,
  saveSoundPreference,
  saveSubmission,
  type AttemptState,
} from "./lib/storage";
import { playStartSound, playSubmitSound } from "./lib/sound";
import { buildPayload, newAttemptId, retryPending, sendWithRetry, type SendStatus } from "./lib/submit";
import { buildReportText } from "./lib/report";
import type { AnswerValue, Submission } from "./types";

type Route = "student" | "teacher";

function routeFromHash(): Route {
  return window.location.hash.includes("teacher") ? "teacher" : "student";
}

export default function App() {
  const [attempt, setAttempt] = useState<AttemptState>(() => loadAttempt());
  const [route, setRoute] = useState<Route>(() => routeFromHash());
  const [soundEnabled, setSoundEnabled] = useState(() => loadSoundPreference());
  const [attempts, setAttempts] = useState<Submission[]>(() => loadSubmissions());
  const [sendStatus, setSendStatus] = useState<SendStatus>("idle");
  const [lastPayload, setLastPayload] = useState<import("./lib/submit").SubmissionPayload | null>(null);

  // إعادة إرسال أي محاولات معلّقة من محاولات سابقة عند فتح الاختبار.
  useEffect(() => {
    void retryPending();
  }, []);

  useEffect(() => {
    const onHash = () => setRoute(routeFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    saveAttempt(attempt);
  }, [attempt]);

  const toggleSound = useCallback(() => {
    setSoundEnabled((current) => {
      saveSoundPreference(!current);
      return !current;
    });
  }, []);

  const goTeacher = useCallback(() => {
    if (!window.location.hash.includes("teacher")) {
      window.location.hash = "/teacher";
    }
    setAttempts(loadSubmissions());
    setRoute("teacher");
    window.scrollTo({ top: 0 });
  }, []);

  const goStudent = useCallback(() => {
    const clean = `${window.location.pathname}${window.location.search}`;
    window.history.replaceState(null, "", clean);
    setRoute("student");
    window.scrollTo({ top: 0 });
  }, []);

  const startExam = useCallback(
    (studentName: string) => {
      setAttempt({
        studentName: studentName.trim(),
        answers: {},
        currentIndex: 0,
        started: true,
        submitted: false,
        submission: null,
        startedAt: new Date().toISOString(),
        attemptId: newAttemptId(),
      });
      setSendStatus("idle");
      setLastPayload(null);
      if (soundEnabled) playStartSound();
      window.scrollTo({ top: 0 });
    },
    [soundEnabled],
  );

  const answerPart = useCallback((partId: string, value: AnswerValue) => {
    setAttempt((current) => ({
      ...current,
      answers: { ...current.answers, [partId]: value },
    }));
  }, []);

  const navigateTo = useCallback((index: number) => {
    setAttempt((current) => ({ ...current, currentIndex: Math.max(0, Math.min(index, QUESTIONS.length - 1)) }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const submitExam = useCallback(() => {
    const submission = buildSubmission(
      attempt.studentName,
      attempt.answers,
      nextAttemptNumber(),
    );
    saveSubmission(submission);
    setAttempts(loadSubmissions());
    const startAt = attempt.startedAt ? new Date(attempt.startedAt) : new Date();
    const submitAt = new Date();
    const payload = buildPayload({
      attemptId: attempt.attemptId ?? newAttemptId(),
      meta: {
        studentName: attempt.studentName,
        startAt,
        submitAt,
        elapsedMs: Math.max(0, submitAt.getTime() - startAt.getTime()),
      },
      answers: attempt.answers,
      reportText: buildReportText(submission),
    });
    setLastPayload(payload);
    setSendStatus("sending");
    void sendWithRetry(payload).then((ok) => setSendStatus(ok ? "success" : "failed"));
    setAttempt((current) => ({
      ...current,
      submitted: true,
      submission,
    }));
    if (soundEnabled) playSubmitSound();
    window.scrollTo({ top: 0 });
  }, [attempt.answers, attempt.studentName, attempt.startedAt, attempt.attemptId, soundEnabled]);

  const resend = useCallback(() => {
    if (!lastPayload) return;
    setSendStatus("sending");
    void sendWithRetry(lastPayload).then((ok) => setSendStatus(ok ? "success" : "failed"));
  }, [lastPayload]);

  const retry = useCallback(() => {
    clearAttempt();
    setAttempt({ ...emptyAttempt(), studentName: attempt.studentName });
    window.scrollTo({ top: 0 });
  }, [attempt.studentName]);

  const refreshAttempts = useCallback(() => {
    setAttempts(loadSubmissions());
  }, []);

  if (route === "teacher") {
    return <Teacher attempts={attempts} onBack={goStudent} onRefresh={refreshAttempts} />;
  }

  if (attempt.submitted && attempt.submission) {
    return (
      <Results
        submission={attempt.submission}
        onRetry={retry}
        onTeacher={goTeacher}
        sendStatus={sendStatus}
        onResend={resend}
      />
    );
  }

  if (attempt.started) {
    return (
      <Exam
        studentName={attempt.studentName}
        answers={attempt.answers}
        currentIndex={attempt.currentIndex}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        onAnswer={answerPart}
        onNavigate={navigateTo}
        onSubmit={submitExam}
        onTeacher={goTeacher}
      />
    );
  }

  return (
    <Welcome
      initialName={attempt.studentName}
      soundEnabled={soundEnabled}
      onToggleSound={toggleSound}
      onStart={startExam}
      onTeacher={goTeacher}
    />
  );
}

