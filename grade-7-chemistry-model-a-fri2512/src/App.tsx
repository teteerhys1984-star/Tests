import { useCallback, useEffect, useRef, useState } from "react";
import { loadState, saveState, saveTab, type AttemptMeta, type Persisted } from "./lib/store";
import { playStart, playSubmit } from "./lib/sound";
import { buildPayload, hasPending, newAttemptId, retryPending, sendSubmission, type SendStatus } from "./lib/submit";
import { Welcome } from "./screens/Welcome";
import { QuizScreen } from "./screens/QuizScreen";
import { Review } from "./screens/Review";
import { Results } from "./screens/Results";
import { Teacher } from "./screens/Teacher";

export default function App() {
  const [state, setState] = useState<Persisted>(() => loadState());

  const [sendStatus, setSendStatus] = useState<SendStatus>(state.submitted && state.sent ? "success" : "idle");
  const booted = useRef(false);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const settle = useCallback((ok: boolean) => {
    setSendStatus(ok ? "success" : "failed");
    if (ok) setState((s) => ({ ...s, sent: true }));
  }, []);

  /* عند فتح الاختبار: إعادة إرسال النتائج المعلّقة لهذا الاختبار وحده */
  useEffect(() => {
    if (booted.current) return;
    booted.current = true;
    const { meta, submitted, sent } = state;
    const mine = submitted && !sent && meta ? meta.attemptId : null;
    const wasPending = mine !== null && hasPending(mine);
    if (mine) setSendStatus(wasPending ? "sending" : "failed");
    void retryPending().then(() => {
      if (mine && wasPending) settle(!hasPending(mine));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setAnswer = useCallback((branchId: string, value: unknown) => {
    setState((s) => ({ ...s, answers: { ...s.answers, [branchId]: value } }));
  }, []);

  const start = useCallback(() => {
    playStart(state.muted);
    setState((s) => ({ ...s, screen: "quiz", startedAt: s.startedAt ?? Date.now() }));
  }, [state.muted]);

  const toggleMute = useCallback(() => setState((s) => ({ ...s, muted: !s.muted })), []);

  /* «تسليم الاختبار» يفتح المراجعة أولاً، والتسليم النهائي منها */
  const goReview = useCallback(() => {
    setState((s) => ({ ...s, screen: "review" }));
    window.scrollTo({ top: 0 });
  }, []);

  const goQuestion = useCallback((index?: number) => {
    if (index !== undefined) saveTab(index);
    setState((s) => ({ ...s, screen: "quiz" }));
    window.scrollTo({ top: 0 });
  }, []);

  const submit = () => {
    if (state.submitted) return;
    playSubmit(state.muted);
    const now = Date.now();
    const started = state.startedAt ?? now;
    const meta: AttemptMeta = {
      attemptId: newAttemptId(),
      startAt: new Date(started).toISOString(),
      submitAt: new Date(now).toISOString(),
      elapsedSec: Math.max(0, Math.round((now - started) / 1000)),
    };
    setState((s) => ({ ...s, submitted: true, screen: "results", meta, sent: false }));
    setSendStatus("sending");
    void sendSubmission(buildPayload(state.name, state.answers, meta)).then((r) => settle(r === "success"));
    window.scrollTo({ top: 0 });
  };

  /* إعادة الإرسال بالمعرّف attemptId نفسه */
  const resend = () => {
    if (!state.meta || sendStatus === "sending") return;
    setSendStatus("sending");
    void sendSubmission(buildPayload(state.name, state.answers, state.meta)).then((r) => settle(r === "success"));
  };

  const goTeacher = useCallback(() => {
    setState((s) => ({ ...s, screen: "teacher" }));
    window.scrollTo({ top: 0 });
  }, []);

  const goStudent = useCallback(() => {
    setState((s) => ({ ...s, screen: s.submitted ? "results" : s.startedAt ? "quiz" : "welcome" }));
    window.scrollTo({ top: 0 });
  }, []);

  const screen: Persisted["screen"] =
    state.screen === "results" && !state.submitted ? (state.name ? "quiz" : "welcome") : state.screen;

  return (
    <div className="min-h-[100svh] overflow-x-clip">
      {screen === "welcome" && (
        <Welcome
          name={state.name}
          setName={(n) => setState((s) => ({ ...s, name: n }))}
          muted={state.muted}
          onToggleMute={toggleMute}
          onStart={start}
          onTeacher={goTeacher}
        />
      )}

      {screen === "quiz" && (
        <QuizScreen
          name={state.name}
          answers={state.answers}
          setAnswer={setAnswer}
          muted={state.muted}
          onToggleMute={toggleMute}
          onSubmit={goReview}
        />
      )}

      {screen === "review" && (
        <Review name={state.name} answers={state.answers} onQuestion={goQuestion} onSubmit={submit} />
      )}

      {screen === "results" && (
        <Results name={state.name} answers={state.answers} onTeacher={goTeacher} sendStatus={sendStatus} onResend={resend} />
      )}

      {screen === "teacher" && (
        <Teacher name={state.name} answers={state.answers} onBack={goStudent} />
      )}
    </div>
  );
}
