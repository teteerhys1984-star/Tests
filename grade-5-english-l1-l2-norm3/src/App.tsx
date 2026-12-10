import { useCallback, useEffect, useRef, useState } from "react";
import QuizScreen from "./components/QuizScreen";
import ResultsScreen from "./components/ResultsScreen";
import ReviewScreen from "./components/ReviewScreen";
import StartScreen from "./components/StartScreen";
import TeacherArea from "./components/TeacherArea";
import { gradeTest } from "./lib/grading";
import { buildReport } from "./lib/report";
import {
  buildSubmissionPayload,
  createAttemptId,
  loadLastSendStatus,
  resendLastSubmission,
  retryPending,
  sendWithRetry,
  type SendStatus,
} from "./lib/submission";
import {
  clearState,
  loadAttempts,
  loadMuted,
  loadState,
  saveAttempt,
  saveMuted,
  saveState,
  type Phase,
  type PersistedState,
} from "./lib/storage";
import type { Answers } from "./lib/types";

export default function App() {
  const initial = useRef<PersistedState>(loadState());
  const [phase, setPhase] = useState<Phase>(() => initial.current.name ? initial.current.phase : "start");
  const [name, setName] = useState(initial.current.name);
  const [answers, setAnswers] = useState<Answers>(initial.current.answers);
  const [startAt, setStartAt] = useState(initial.current.startAt);
  const [submitAt, setSubmitAt] = useState(initial.current.submitAt);
  const [attemptId, setAttemptId] = useState(initial.current.attemptId);
  const [muted, setMuted] = useState<boolean>(() => loadMuted());
  const [view, setView] = useState<"student" | "teacher">("student");
  const [sendStatus, setSendStatus] = useState<SendStatus>(() => loadLastSendStatus());
  const submittedRef = useRef(false);

  useEffect(() => {
    saveState({ phase, name, answers, startAt, submitAt, attemptId });
  }, [phase, name, answers, startAt, submitAt, attemptId]);

  useEffect(() => {
    let active = true;
    void retryPending().finally(() => {
      if (active) setSendStatus(loadLastSendStatus());
    });
    return () => { active = false; };
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((current) => {
      saveMuted(!current);
      return !current;
    });
  }, []);

  const handleStart = (studentName: string) => {
    const now = new Date().toISOString();
    submittedRef.current = false;
    setName(studentName);
    setAnswers({});
    setStartAt(now);
    setSubmitAt("");
    setAttemptId(createAttemptId());
    setPhase("quiz");
    setSendStatus("idle");
  };

  const handleChange = useCallback((subId: string, value: unknown) => {
    setAnswers((previous) => ({ ...previous, [subId]: value as Answers[string] }));
  }, []);

  const handleSubmit = () => {
    if (submittedRef.current || phase !== "review") return;
    submittedRef.current = true;
    const submitted = new Date();
    const started = new Date(startAt);
    const validStart = Number.isFinite(started.getTime()) ? started : submitted;
    const currentAttemptId = attemptId || createAttemptId();
    const result = gradeTest(answers);
    const reportText = buildReport(name, answers, result, { startAt: validStart, submitAt: submitted });
    const payload = buildSubmissionPayload({
      attemptId: currentAttemptId,
      studentName: name,
      startAt: validStart,
      submitAt: submitted,
      answers,
      result,
      reportText,
    });
    const attempts = loadAttempts();
    const nextLocalId = attempts.reduce((max, entry) => Math.max(max, entry.id), 0) + 1;
    saveAttempt({
      id: nextLocalId,
      attemptId: currentAttemptId,
      name,
      startAt: validStart.toISOString(),
      submitAt: submitted.toISOString(),
      elapsedSec: payload.elapsedSec,
      total: result.total,
      percent: result.percent,
      counts: result.counts,
      questions: result.questions.map((question) => ({
        number: question.number,
        titleEn: question.titleEn,
        points: question.points,
        awarded: question.awarded,
        subs: question.subs.map((sub) => ({
          label: sub.label,
          given: sub.given,
          model: sub.model,
          points: sub.points,
          awarded: sub.awarded,
          status: sub.status,
        })),
      })),
    });
    setAttemptId(currentAttemptId);
    setSubmitAt(submitted.toISOString());
    setPhase("results");
    setSendStatus("sending");
    void sendWithRetry(payload).then((sent) => setSendStatus(sent ? "success" : "failed"));
    window.scrollTo({ top: 0 });
  };

  const handleResend = () => {
    setSendStatus("sending");
    void resendLastSubmission().then((sent) => setSendStatus(sent ? "success" : "failed"));
  };

  const handleNewTest = () => {
    submittedRef.current = false;
    clearState();
    setPhase("start");
    setName("");
    setAnswers({});
    setStartAt("");
    setSubmitAt("");
    setAttemptId("");
    setSendStatus("idle");
    setView("student");
    window.scrollTo({ top: 0 });
  };

  if (view === "teacher") return <TeacherArea onBack={() => setView("student")} />;

  if (phase === "quiz" && name) {
    return (
      <QuizScreen
        name={name}
        answers={answers}
        muted={muted}
        onToggleMute={toggleMute}
        onChange={handleChange}
        onSubmit={() => setPhase("review")}
        onTeacher={() => setView("teacher")}
      />
    );
  }

  if (phase === "review" && name) {
    return (
      <ReviewScreen
        name={name}
        answers={answers}
        onEdit={() => setPhase("quiz")}
        onConfirm={handleSubmit}
      />
    );
  }

  if (phase === "results" && name) {
    return (
      <ResultsScreen
        name={name}
        answers={answers}
        startAt={startAt}
        submitAt={submitAt}
        sendStatus={sendStatus}
        onResend={handleResend}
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
