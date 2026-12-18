import { useCallback, useEffect, useState } from "react";
import { EXAM } from "./data/exam";
import { playStart, playSubmit, playTap } from "./lib/sound";
import { addAttempt, emptySession, loadSession, saveSession, type Session } from "./lib/storage";
import type { Answer } from "./lib/scoring";
import { resendLastSubmission, retryPending, sendExamSubmission, type SendStatus } from "./lib/submission";
import ExamScreen from "./screens/ExamScreen";
import Results from "./screens/Results";
import Review from "./screens/Review";
import Start from "./screens/Start";
import Teacher from "./screens/Teacher";

const isTeacherHash = () => window.location.hash.startsWith("#/teacher");

function makeAttemptId(): string {
  try {
    const c = globalThis.crypto as { randomUUID?: () => string } | undefined;
    if (c && typeof c.randomUUID === "function") return c.randomUUID();
  } catch {
    /* insecure context: fall back below */
  }
  const rand = () => Math.random().toString(36).slice(2, 10);
  return `${Date.now()}-${rand()}${rand()}`;
}

export default function App() {
  const [session, setSession] = useState<Session>(() => loadSession());
  const [teacher, setTeacher] = useState(isTeacherHash());
  const [sheetsStatus, setSheetsStatus] = useState<SendStatus>(session.submitted ? "sending" : "idle");

  useEffect(() => {
    const onHash = () => setTeacher(isTeacherHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // Automatic saving after every change
  useEffect(() => {
    saveSession(session);
  }, [session]);

  // Retry any locally saved (failed) delivery for this exam when the app opens.
  useEffect(() => {
    void retryPending().then((status) => {
      if (status === true) setSheetsStatus("success");
      else if (status === false) setSheetsStatus("failed");
      else setSheetsStatus("idle");
    });
  }, []);

  useEffect(() => {
    document.title = teacher ? "Teacher Area – Grade 3 English Exam" : "Grade 3 English Exam";
  }, [teacher]);

  const toggleMute = useCallback(() => {
    setSession((s) => {
      if (s.muted) playTap(false); // confirm that sound is back on
      return { ...s, muted: !s.muted };
    });
  }, []);

  const start = (name: string) => {
    playStart(session.muted);
    setSession((s) => ({
      ...s,
      name,
      started: true,
      review: false,
      submitted: false,
      current: 0,
      startedAt: new Date().toISOString(),
      submittedAt: undefined,
      attemptId: undefined,
      attemptNo: undefined,
    }));
  };

  const go = (i: number) => {
    if (i < 0 || i >= EXAM.length) return;
    playTap(session.muted);
    setSession((s) => ({ ...s, current: i, review: false }));
  };

  const answer = (id: string, v: Answer) => setSession((s) => ({ ...s, answers: { ...s.answers, [id]: v } }));

  // Step 1: open the answer-review screen (no grading yet, no answers revealed).
  const openReview = () => {
    playTap(session.muted);
    window.scrollTo({ top: 0 });
    setSession((s) => ({ ...s, review: true }));
  };

  // Step 2: confirmed submission — grade locally, save the attempt and deliver to Sheets.
  const confirmSubmit = () => {
    const submitAt = new Date().toISOString();
    const attemptId = makeAttemptId();
    const startAt = session.startedAt ?? submitAt;
    const answers = { ...session.answers };
    const name = session.name;
    const attemptNo = addAttempt(name, answers, { id: attemptId, startAt, submitAt });
    playSubmit(session.muted);
    window.scrollTo({ top: 0 });
    setSession((s) => ({
      ...s,
      started: true,
      review: false,
      submitted: true,
      attemptNo,
      attemptId,
      submittedAt: submitAt,
      startedAt: startAt,
    }));
    setSheetsStatus("sending");
    void sendExamSubmission({ attemptId, studentName: name, startAt, submitAt, answers }).then((ok) =>
      setSheetsStatus(ok ? "success" : "failed"),
    );
  };

  const resend = () => {
    setSheetsStatus("sending");
    void resendLastSubmission(session.attemptId).then((ok) => setSheetsStatus(ok ? "success" : "failed"));
  };

  const restart = () => {
    window.scrollTo({ top: 0 });
    setSession(emptySession(session.muted));
    setSheetsStatus("idle");
  };

  if (teacher) return <Teacher />;

  if (!session.started)
    return <Start name={session.name} muted={session.muted} onToggleMute={toggleMute} onStart={start} />;

  if (session.submitted)
    return (
      <Results
        name={session.name}
        answers={session.answers}
        muted={session.muted}
        onToggleMute={toggleMute}
        onRestart={restart}
        sheetsStatus={sheetsStatus}
        onResend={resend}
      />
    );

  if (session.review)
    return (
      <Review
        name={session.name}
        answers={session.answers}
        onBack={() => setSession((s) => ({ ...s, review: false }))}
        onGo={go}
        onConfirm={confirmSubmit}
      />
    );

  return (
    <ExamScreen
      name={session.name}
      answers={session.answers}
      current={session.current}
      muted={session.muted}
      onToggleMute={toggleMute}
      onGo={go}
      onAnswer={answer}
      onSubmit={openReview}
    />
  );
}
