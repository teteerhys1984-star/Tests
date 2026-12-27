import { useCallback, useEffect, useState } from "react";
import { RotateCcw, Volume2, VolumeX } from "lucide-react";
import { ExamView } from "./components/ExamView";
import { Footer } from "./components/Footer";
import { Results } from "./components/Results";
import { Teacher } from "./components/Teacher";
import { Welcome } from "./components/Welcome";
import { addAttempt, clearState, loadState, playStart, playSubmit, saveState, useHashRoute, useMuted, type ExamState } from "./lib/store";
import {
  buildSubmissionPayload,
  generateAttemptId,
  retryPendingSubmissions,
  submitToSheets,
  type SubmitStatus,
} from "./lib/submit";

function Student() {
  const [state, setState] = useState<ExamState>(loadState);
  const [muted, setMuted] = useMuted();
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus>("idle");
  useEffect(() => saveState(state), [state]);

  useEffect(() => {
    void retryPendingSubmissions();
  }, []);

  const start = (name: string) => {
    playStart(muted);
    setSubmitStatus("idle");
    setState((s) => ({
      ...s,
      name,
      started: true,
      submitted: false,
      page: 0,
      attemptId: generateAttemptId(),
      startAt: new Date().toISOString(),
      submitAt: undefined,
    }));
    window.scrollTo({ top: 0 });
  };

  const sendPayload = useCallback(async (attemptId: string, name: string, startAt: string, submitAt: string, answers: ExamState["answers"]) => {
    setSubmitStatus("sending");
    const payload = buildSubmissionPayload({ attemptId, studentName: name, startAt, submitAt, answers });
    const res = await submitToSheets(payload);
    setSubmitStatus(res.ok ? "sent" : "failed");
  }, []);

  const submit = () => {
    playSubmit(muted);
    const attemptId = state.attemptId ?? generateAttemptId();
    const startAt = state.startAt ?? new Date().toISOString();
    const submitAt = new Date().toISOString();
    addAttempt(state.name, state.answers);
    setState((s) => ({ ...s, submitted: true, attemptId, startAt, submitAt }));
    void sendPayload(attemptId, state.name, startAt, submitAt, state.answers);
    window.scrollTo({ top: 0 });
  };

  const resend = () => {
    const attemptId = state.attemptId ?? generateAttemptId();
    const startAt = state.startAt ?? new Date().toISOString();
    const submitAt = state.submitAt ?? new Date().toISOString();
    void sendPayload(attemptId, state.name, startAt, submitAt, state.answers);
  };

  const restart = () => {
    clearState();
    setSubmitStatus("idle");
    setState({ name: "", started: false, submitted: false, answers: {}, page: 0 });
    window.scrollTo({ top: 0 });
  };

  if (!state.started) {
    return (
      <>
        <div className="mx-auto mb-3 flex max-w-5xl justify-end">
          <button type="button" onClick={() => setMuted(!muted)} aria-label={muted ? "Unmute sounds" : "Mute sounds"} className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-sm font-bold text-lav-700 ring-1 ring-lav-200 hover:bg-lav-50">
            {muted ? <VolumeX size={17} /> : <Volume2 size={17} />} {muted ? "Sound off" : "Sound on"}
          </button>
        </div>
        <Welcome initialName={state.name} onStart={start} />
      </>
    );
  }
  if (state.submitted) {
    return (
      <Results
        name={state.name}
        answers={state.answers}
        submitStatus={submitStatus}
        onResend={resend}
        actions={
          <button type="button" onClick={restart} className="inline-flex items-center gap-2 rounded-full bg-blush-100 px-5 py-2.5 font-bold text-blush-600 transition hover:bg-blush-200 active:scale-95">
            <RotateCcw size={18} /> Start a new exam
          </button>
        }
      />
    );
  }
  return (
    <ExamView
      name={state.name}
      answers={state.answers}
      page={Math.min(Math.max(state.page, 0), 6)}
      setPage={(page) => setState((s) => ({ ...s, page }))}
      setAnswer={(id, v) => setState((s) => ({ ...s, answers: { ...s.answers, [id]: v } }))}
      onSubmit={submit}
      muted={muted}
      setMuted={setMuted}
    />
  );
}

export default function App() {
  const route = useHashRoute();
  const teacher = route.startsWith("#/teacher");
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden">
      <div className="print-bg pointer-events-none fixed inset-0 -z-10" aria-hidden="true">
        <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-lav-100/80" />
        <div className="absolute -right-20 top-1/3 h-64 w-64 rounded-full bg-aqua-100/70" />
        <div className="absolute -bottom-32 -left-16 h-72 w-72 rounded-full bg-blush-100/60" />
      </div>
      <main className="flex-1 px-3 py-4 sm:px-6 sm:py-6">{teacher ? <Teacher /> : <Student />}</main>
      <Footer />
    </div>
  );
}
