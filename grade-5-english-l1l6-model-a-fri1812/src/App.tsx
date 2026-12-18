import { useCallback, useEffect, useRef, useState } from "react";
import ContactBar from "./components/ContactBar";
import { BackgroundDecor } from "./components/Decor";
import Exam from "./components/Exam";
import Results from "./components/Results";
import SubmissionReview from "./components/SubmissionReview";
import { sendExamSubmission, resendLastSubmission, retryPending } from "./lib/submission";
import Teacher from "./components/Teacher";
import Welcome from "./components/Welcome";
import { QUESTIONS } from "./data/exam";
import { playStart, playSubmit } from "./lib/sound";
import { EMPTY_STATE, addAttempt, clearState, loadState, saveState, type ExamState } from "./lib/storage";

function useIsTeacher() {
  const get = () => window.location.hash.replace(/^#\/?/, "").startsWith("teacher");
  const [isTeacher, setIsTeacher] = useState(get);
  useEffect(() => {
    const on = () => setIsTeacher(get());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return isTeacher;
}

function StudentApp() {
  const [state, setState] = useState<ExamState>(loadState);
  const [sheetsStatus, setSheetsStatus] = useState<"idle"|"sending"|"success"|"failed">("idle");
  useEffect(() => { void retryPending(); }, []);
  const latest = useRef(state);

  useEffect(() => {
    latest.current = state;
    saveState(state);
  }, [state]);

  const start = useCallback((name: string) => {
    playStart();
    setState((s) => ({ ...s, name, phase: "exam", current: 0, startAt: new Date().toISOString() }));
    window.scrollTo({ top: 0 });
  }, []);

  const answer = useCallback((id: string, value: string) => {
    setState((s) => ({ ...s, answers: { ...s.answers, [id]: value } }));
  }, []);

  const go = useCallback((index: number) => {
    setState((s) => ({ ...s, current: Math.max(0, Math.min(QUESTIONS.length - 1, index)) }));
  }, []);

  const submit = useCallback(() => {
    const s = latest.current;
    if (s.phase === "submitted") return;
    const attempt = addAttempt(s.name, s.answers);
    const submitAt = new Date().toISOString();
    const next: ExamState = { ...s, phase: "submitted", attemptId: attempt.id, submitAt };
    latest.current = next;
    saveState(next);
    setState(next);
    setSheetsStatus("sending");
    void sendExamSubmission({ attemptId: String(attempt.id), studentName: s.name, startAt: s.startAt || submitAt, submitAt, answers: s.answers }).then(ok => setSheetsStatus(ok ? "success" : "failed"));
    playSubmit();
    window.scrollTo({ top: 0 });
  }, []);

  const restart = useCallback(() => {
    clearState();
    setState({ ...EMPTY_STATE });
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <BackgroundDecor />
      <div className="flex-1">
        {state.phase === "welcome" && <Welcome initialName={state.name} onStart={start} />}
        {state.phase === "review" && <SubmissionReview name={state.name} answers={state.answers} onEdit={() => setState((s) => ({ ...s, phase: "exam" }))} onConfirm={submit} />}
        {state.phase === "exam" && (
          <Exam name={state.name} answers={state.answers} current={state.current} onAnswer={answer} onGo={go} onSubmit={() => setState((s) => ({ ...s, phase: "review" }))} />
        )}
        {state.phase === "submitted" && <Results name={state.name} answers={state.answers} sheetsStatus={sheetsStatus} onResend={() => { setSheetsStatus("sending"); void resendLastSubmission().then(ok => setSheetsStatus(ok ? "success" : "failed")); }} onRestart={restart} />}
      </div>
      <ContactBar />
      <div className="no-print relative z-10 bg-violet-900 py-2 text-center text-xs font-bold text-violet-200">
        <a href="#/teacher" className="underline-offset-2 hover:underline" data-testid="teacher-link">
          Teacher Area
        </a>
      </div>
    </div>
  );
}

export default function App() {
  const isTeacher = useIsTeacher();
  if (isTeacher) {
    return (
      <div className="min-h-screen">
        <BackgroundDecor />
        <Teacher />
      </div>
    );
  }
  return <StudentApp />;
}
