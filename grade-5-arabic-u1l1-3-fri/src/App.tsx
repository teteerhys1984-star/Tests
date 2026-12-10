import { useEffect, useState } from "react";
import { ExamScreen } from "./screens/Exam";
import { ResultsScreen } from "./screens/Results";
import { ReviewScreen } from "./screens/Review";
import { StartScreen } from "./screens/Start";
import { TeacherScreen } from "./screens/Teacher";
import { gradeExam } from "./lib/exam/grade";
import { buildReport } from "./lib/exam/report";
import { playChime } from "./lib/exam/sound";
import {
  appendAttempt,
  clearResult,
  clearState,
  isMuted,
  loadLastPayload,
  loadResult,
  loadState,
  saveLastPayload,
  saveResult,
  saveState,
  setMuted,
  updateAttemptSendStatus,
  type ExamState,
} from "./lib/exam/storage";
import {
  buildPayload,
  newAttemptId,
  resendPending,
  retryPending,
  sendWithRetry,
  type SendStatus,
  type SubmissionPayload,
} from "./lib/exam/submit";
import type { Answer, ExamResult } from "./lib/exam/types";

type Screen = "start" | "exam" | "review" | "results" | "teacher";
const SCREENS: Screen[] = ["start", "exam", "review", "results", "teacher"];

function screenFromHash(): Screen {
  const value = window.location.hash.replace(/^#\/?/, "") as Screen;
  return SCREENS.includes(value) ? value : "start";
}

export default function App() {
  const [screen, setScreen] = useState<Screen>(() => screenFromHash());
  const [session, setSession] = useState<ExamState | null>(null);
  const [result, setResult] = useState<ExamResult | null>(null);
  const [payload, setPayload] = useState<SubmissionPayload | null>(null);
  const [sendStatus, setSendStatus] = useState<SendStatus>("idle");
  const [muted, setMutedState] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSession(loadState());
    setResult(loadResult());
    setPayload(loadLastPayload());
    setMutedState(isMuted());
    setReady(true);
    void retryPending();
    const onHash = () => setScreen(screenFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (screen === "exam" && !session) navigate("start");
    if (screen === "review" && !session) navigate("start");
    if (screen === "results" && !result) navigate("start");
  }, [ready, screen, session, result]);

  useEffect(() => {
    if (session) saveState(session);
  }, [session]);

  const navigate = (next: Screen) => {
    if (window.location.hash !== `#${next}`) window.location.hash = next;
    setScreen(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const begin = (fresh: boolean, name: string) => {
    const existing = loadState();
    const next: ExamState = fresh || !existing
      ? { name, answers: {}, current: 0, attemptId: newAttemptId(), startAt: new Date().toISOString() }
      : { ...existing, name, attemptId: existing.attemptId || newAttemptId(), startAt: existing.startAt || new Date().toISOString() };
    if (fresh) clearResult();
    saveState(next);
    setSession(next);
    navigate("exam");
  };

  const changeAnswer = (id: string, value: Answer) => {
    setSession((prev) => prev ? { ...prev, answers: { ...prev.answers, [id]: value } } : prev);
  };

  const submit = () => {
    if (!session) return;
    const submitAt = new Date();
    const startAt = new Date(session.startAt);
    const graded = gradeExam(session.name, session.answers);
    const reportText = buildReport(graded, { attemptId: session.attemptId, startAt: session.startAt, submitAt: submitAt.toISOString() });
    const nextPayload = buildPayload({
      attemptId: session.attemptId,
      result: graded,
      answers: session.answers,
      startAt,
      submitAt,
      reportText,
    });
    saveResult(graded);
    saveLastPayload(nextPayload);
    appendAttempt(graded, nextPayload, "sending");
    clearState();
    setSession(null);
    setResult(graded);
    setPayload(nextPayload);
    setSendStatus("sending");
    playChime("submit");
    navigate("results");
    void sendWithRetry(nextPayload).then((ok) => {
      setSendStatus(ok ? "success" : "failed");
      updateAttemptSendStatus(nextPayload.attemptId, ok ? "success" : "failed");
    });
  };

  const resend = () => {
    if (!payload) return;
    setSendStatus("sending");
    void resendPending(payload.attemptId).then((ok) => {
      setSendStatus(ok ? "success" : "failed");
      updateAttemptSendStatus(payload.attemptId, ok ? "success" : "failed");
    });
  };

  const newAttempt = () => {
    clearResult();
    setResult(null);
    setPayload(null);
    setSendStatus("idle");
    navigate("start");
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setMutedState(next);
  };

  if (!ready) return <div className="grid min-h-screen place-items-center text-muted">جارٍ تحميل الاختبار…</div>;

  if (screen === "exam" && session) {
    return (
      <ExamScreen
        session={session}
        muted={muted}
        onChange={changeAnswer}
        onCurrent={(current) => setSession((prev) => prev ? { ...prev, current } : prev)}
        onReview={() => navigate("review")}
        onMute={toggleMute}
      />
    );
  }

  if (screen === "review" && session) {
    return (
      <ReviewScreen
        session={session}
        onBack={() => navigate("exam")}
        onEdit={(current) => { setSession((prev) => prev ? { ...prev, current } : prev); navigate("exam"); }}
        onSubmit={submit}
      />
    );
  }

  if (screen === "results" && result) {
    return (
      <ResultsScreen
        result={result}
        payload={payload}
        sendStatus={sendStatus}
        onResend={resend}
        onNew={newAttempt}
        onTeacher={() => navigate("teacher")}
      />
    );
  }

  if (screen === "teacher") return <TeacherScreen onBack={() => navigate("start")} />;

  return <StartScreen onBegin={begin} onTeacher={() => navigate("teacher")} />;
}
