import { useCallback, useEffect, useRef, useState } from "react";
import { ContactBar } from "./components/ContactBar";
import { Quiz } from "./components/Quiz";
import { Results } from "./components/Results";
import { SubmitReview } from "./components/SubmitReview";
import { Teacher } from "./components/Teacher";
import { Welcome } from "./components/Welcome";
import { QUESTIONS } from "./data";
import type { AnswerValue } from "./data/types";
import { buildReport } from "./lib/report";
import { playStart, playSubmit } from "./lib/sound";
import {
  addAttempt,
  clearLastSendStatus,
  clearState,
  isMuted,
  loadLastSendStatus,
  loadState,
  saveLastSendStatus,
  saveState,
  setMuted,
  type QuizState,
} from "./lib/store";
import {
  buildPayload,
  newAttemptId,
  retryPending,
  sendWithRetry,
  type SendStatus,
  type SubmissionPayload,
} from "./lib/submit";

function useHash() {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const on = () => {
      setHash(window.location.hash);
      window.scrollTo({ top: 0 });
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return hash;
}

function Student() {
  const [state, setState] = useState<QuizState | null>(() => {
    const s = loadState();
    return s && s.name ? s : null;
  });
  const [muted, setMutedState] = useState(isMuted());
  const [sendStatus, setSendStatus] = useState<SendStatus>("idle");
  const sending = useRef<SubmissionPayload | null>(null);
  const outbox = useRef<SubmissionPayload | null>(null);

  // الحفظ التلقائي
  useEffect(() => {
    if (state) saveState(state);
  }, [state]);

  const dispatch = useCallback((payload: SubmissionPayload) => {
    if (sending.current === payload) return;
    sending.current = payload;
    setSendStatus("sending");
    void sendWithRetry(payload).then((ok) => {
      if (sending.current === payload) sending.current = null;
      saveLastSendStatus(ok ? "success" : "failed");
      setSendStatus(ok ? "success" : "failed");
    });
  }, []);

  // عند فتح الاختبار: إعادة إرسال أي محاولة معلّقة لهذا الاختبار فقط
  useEffect(() => {
    const last = loadLastSendStatus();
    if (last) setSendStatus(last);
    void retryPending().then((sent) => {
      if (sent > 0) {
        saveLastSendStatus("success");
        setSendStatus("success");
      } else if (!loadLastSendStatus()) {
        setSendStatus((s) => (s === "sending" ? "failed" : s));
      }
    });
  }, []);

  const start = (name: string) => {
    playStart();
    clearLastSendStatus();
    outbox.current = null;
    setSendStatus("idle");
    setState({
      name,
      answers: {},
      qi: 0,
      reviewing: false,
      submitted: false,
      startAt: new Date().toISOString(),
    });
    window.scrollTo({ top: 0 });
  };

  const answer = useCallback((id: string, v: AnswerValue) => {
    setState((s) => (s ? { ...s, answers: { ...s.answers, [id]: v } } : s));
  }, []);

  const goto = useCallback((qi: number) => {
    setState((s) => (s ? { ...s, qi: Math.max(0, Math.min(QUESTIONS.length - 1, qi)) } : s));
  }, []);

  const openReview = () => {
    setState((s) => (s ? { ...s, reviewing: true } : s));
    window.scrollTo({ top: 0 });
  };

  const closeReview = () => {
    setState((s) => (s ? { ...s, reviewing: false } : s));
    window.scrollTo({ top: 0 });
  };

  const submit = () => {
    if (!state) return;
    const submitAt = new Date().toISOString();
    const startAt = state.startAt ?? submitAt;
    const sheetAttemptId = newAttemptId();
    const att = addAttempt(state.name, state.answers);
    const reportText = buildReport(state.name, state.answers);
    const payload = buildPayload({
      attemptId: sheetAttemptId,
      studentName: state.name,
      startAt: new Date(startAt),
      submitAt: new Date(submitAt),
      answers: state.answers,
      reportText,
    });
    outbox.current = payload;
    playSubmit();
    setState({
      ...state,
      reviewing: false,
      submitted: true,
      attemptId: att.id,
      startAt,
      submitAt,
      sheetAttemptId,
    });
    window.scrollTo({ top: 0 });
    dispatch(payload);
  };

  const resend = () => {
    if (sending.current || !state) return;
    if (outbox.current) {
      dispatch(outbox.current);
      return;
    }
    if (!state.sheetAttemptId || !state.submitAt) return;
    const payload = buildPayload({
      attemptId: state.sheetAttemptId,
      studentName: state.name,
      startAt: new Date(state.startAt ?? state.submitAt),
      submitAt: new Date(state.submitAt),
      answers: state.answers,
      reportText: buildReport(state.name, state.answers),
    });
    outbox.current = payload;
    dispatch(payload);
  };

  const restart = () => {
    clearState();
    clearLastSendStatus();
    outbox.current = null;
    setSendStatus("idle");
    setState(null);
    window.scrollTo({ top: 0 });
  };

  const toggleMute = () => {
    const m = !muted;
    setMuted(m);
    setMutedState(m);
  };

  if (!state) {
    return (
      <div className="flex min-h-screen flex-col">
        <Welcome onStart={start} />
        <ContactBar />
      </div>
    );
  }

  if (state.submitted) {
    return (
      <div className="flex min-h-screen flex-col">
        <main className="mx-auto w-full max-w-3xl flex-1 px-3 py-5 sm:px-4">
          <Results
            name={state.name}
            answers={state.answers}
            onRestart={restart}
            sendStatus={sendStatus}
            onResend={resend}
          />
        </main>
        <ContactBar />
      </div>
    );
  }

  if (state.reviewing) {
    return (
      <SubmitReview
        name={state.name}
        answers={state.answers}
        onEdit={(qi) => {
          goto(qi);
          closeReview();
        }}
        onBack={closeReview}
        onConfirm={submit}
      />
    );
  }

  return (
    <Quiz
      name={state.name}
      answers={state.answers}
      qi={state.qi}
      muted={muted}
      onToggleMute={toggleMute}
      onAnswer={answer}
      onGoto={goto}
      onSubmit={openReview}
    />
  );
}

export default function App() {
  const hash = useHash();
  if (hash.startsWith("#/teacher")) return <Teacher />;
  return <Student />;
}
