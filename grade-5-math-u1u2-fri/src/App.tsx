import { useEffect, useMemo, useState } from "react";
import { QUESTIONS } from "./data/questions";
import { gradeAll } from "./lib/grading";
import { clearState, loadMuted, loadState, pushAttempt, saveMuted, saveState, type Answers, type AnswerValue } from "./lib/store";
import { playStartChime, playSubmitChime } from "./lib/sound";
import { StartScreen } from "./components/StartScreen";
import { QuizScreen } from "./components/QuizScreen";
import { ReviewScreen } from "./components/ReviewScreen";
import { ResultsScreen } from "./components/ResultsScreen";
import { TeacherArea } from "./components/TeacherArea";
import { buildPayload, makeAttemptId, retryPending, sendPayload, type Payload } from "./lib/submission";
import { buildTxtReport } from "./components/ResultsScreen";

export default function App() {
  const [route, setRoute] = useState(() => window.location.hash);
  useEffect(() => { const fn = () => setRoute(window.location.hash); window.addEventListener("hashchange", fn); return () => window.removeEventListener("hashchange", fn); }, []);
  useEffect(() => { void retryPending(); }, []);
  const [muted, setMuted] = useState(loadMuted);
  const toggleMute = () => setMuted((m) => { saveMuted(!m); return !m; });
  const initial = useMemo(() => loadState(), []);
  const [name, setName] = useState(initial?.name ?? "");
  const [answers, setAnswers] = useState<Answers>(initial?.answers ?? {});
  const [submitted, setSubmitted] = useState(initial?.submitted ?? false);
  const [reviewing, setReviewing] = useState(false);
  const [startAt, setStartAt] = useState(initial?.startAt ?? "");
  const [attemptId, setAttemptId] = useState(initial?.attemptId ?? "");
  const [submitAt, setSubmitAt] = useState(initial?.submitAt ?? "");
  const [sendState, setSendState] = useState<"idle" | "sending" | "sent" | "failed">("idle");

  useEffect(() => {
    if (name) saveState({ name, answers, submitted, startAt, attemptId, submitAt });
  }, [name, answers, submitted, startAt, attemptId, submitAt]);

  const handleStart = (studentName: string) => {
    const when = new Date().toISOString(), id = makeAttemptId();
    setName(studentName); setAnswers({}); setSubmitted(false); setReviewing(false); setStartAt(when); setAttemptId(id); setSubmitAt(""); setSendState("idle");
    saveState({ name: studentName, answers: {}, submitted: false, startAt: when, attemptId: id, submitAt: "" });
    playStartChime(muted); window.scrollTo({ top: 0 });
  };
  const handleAnswer = (partId: string, value: AnswerValue) => setAnswers((prev) => ({ ...prev, [partId]: value }));
  const makeCurrentPayload = (submittedAt: string) => {
    const whenStarted = startAt || new Date().toISOString();
    const meta = { name, startAt: whenStarted, submitAt: submittedAt };
    const reportText = buildTxtReport(name, answers);
    return buildPayload({ attemptId: attemptId || makeAttemptId(), meta, answers, reportText });
  };
  const transmit = async (payload: Payload) => {
    setSendState("sending");
    setSendState(await sendPayload(payload) ? "sent" : "failed");
  };
  const handleSubmit = () => {
    const when = submitAt || new Date().toISOString();
    const summary = gradeAll(QUESTIONS, answers);
    pushAttempt({ name, score: summary.total, totalParts: QUESTIONS.reduce((a, q) => a + q.parts.length, 0), correct: summary.counts.correct, partial: summary.counts.partial, wrong: summary.counts.wrong, blank: summary.counts.blank, perQuestion: summary.perQuestion });
    setSubmitAt(when); setSubmitted(true); setReviewing(false); playSubmitChime(muted); window.scrollTo({ top: 0 });
    void transmit(makeCurrentPayload(when));
  };
  const resend = () => void transmit(makeCurrentPayload(submitAt || new Date().toISOString()));
  const handleRetry = () => {
    const when = new Date().toISOString();
    setAnswers({}); setSubmitted(false); setReviewing(false); setStartAt(when); setAttemptId(makeAttemptId()); setSubmitAt(""); setSendState("idle"); window.scrollTo({ top: 0 });
  };
  const handleHome = () => { clearState(); setName(""); setAnswers({}); setSubmitted(false); setReviewing(false); setStartAt(""); setAttemptId(""); setSubmitAt(""); setSendState("idle"); window.scrollTo({ top: 0 }); };

  if (route === "#/teacher") return <TeacherArea onExit={() => { window.location.hash = ""; }} />;
  if (!name) return <StartScreen onStart={handleStart} />;
  if (reviewing && !submitted) return <ReviewScreen studentName={name} answers={answers} onBack={() => setReviewing(false)} onConfirm={handleSubmit} />;
  if (!submitted) return <QuizScreen studentName={name} answers={answers} onAnswer={handleAnswer} onReview={() => setReviewing(true)} muted={muted} onToggleMute={toggleMute} />;
  return <ResultsScreen studentName={name} answers={answers} onRetry={handleRetry} onHome={handleHome} sendState={sendState} onResend={resend} />;
}
