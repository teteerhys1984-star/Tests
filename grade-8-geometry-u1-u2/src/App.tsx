import { useCallback, useEffect, useRef, useState } from "react";
import { store, type AnswersMap, type SendStatus } from "./lib/storage";
import { buildAttempt } from "./data/grading";
import { playClick, playStart, playSubmit } from "./lib/sound";
import { buildReportText } from "./lib/report";
import { buildPayload, retryPending, sendWithRetry, type SubmissionPayload } from "./lib/submit";
import { Header } from "./components/Header";
import { StartScreen } from "./components/StartScreen";
import { QuizScreen } from "./components/QuizScreen";
import { ResultsScreen } from "./components/ResultsScreen";
import { TeacherArea } from "./components/TeacherArea";
import { ContactBar } from "./components/ContactBar";

type View = "start" | "quiz" | "results" | "teacher";

export default function App() {
  const [name, setName] = useState(() => store.getName());
  const [answers, setAnswers] = useState<AnswersMap>(() => store.getAnswers());
  const [submitted, setSubmitted] = useState<AnswersMap | null>(() => store.getSubmitted());
  const [muted, setMuted] = useState(() => store.getMuted());
  const [current, setCurrent] = useState(() => store.getCurrent());
  const [startedAt, setStartedAt] = useState<number | null>(() => store.getStartedAt());
  const [sendStatus, setSendStatus] = useState<SendStatus>(() => {
    const saved = store.getLastSendStatus();
    return saved === "sending" ? "idle" : saved;
  });
  const [view, setView] = useState<View>(() =>
    store.getSubmitted() ? "results" : store.getName() ? "quiz" : "start"
  );
  const [returnView, setReturnView] = useState<View>("start");
  const outbox = useRef<SubmissionPayload | null>(null);
  const sending = useRef<SubmissionPayload | null>(null);

  useEffect(() => {
    store.setAnswers(answers);
  }, [answers]);

  useEffect(() => {
    store.setMuted(muted);
  }, [muted]);

  useEffect(() => {
    store.setCurrent(current);
  }, [current]);

  useEffect(() => {
    void retryPending();
  }, []);

  const sendResult = useCallback((payload: SubmissionPayload) => {
    if (sending.current === payload) return;
    sending.current = payload;
    setSendStatus("sending");
    store.setLastSendStatus("sending");
    void sendWithRetry(payload).then((ok) => {
      if (sending.current === payload) sending.current = null;
      if (outbox.current === payload) {
        const status: SendStatus = ok ? "success" : "failed";
        setSendStatus(status);
        store.setLastSendStatus(status);
      }
    });
  }, []);

  const start = (n: string) => {
    const began = startedAt ?? Date.now();
    setName(n);
    store.setName(n);
    setStartedAt(began);
    store.setStartedAt(began);
    playStart(muted);
    setView("quiz");
  };

  const answer = useCallback(
    (itemId: string, idx: number) => {
      playClick(muted);
      setAnswers((prev) => ({ ...prev, [itemId]: idx }));
    },
    [muted]
  );

  const submit = () => {
    const snapshot = { ...answers };
    const submittedAt = Date.now();
    const attempt = buildAttempt(name, snapshot, {
      startedAt: startedAt ?? submittedAt,
      submittedAt,
    });
    setSubmitted(snapshot);
    store.setSubmitted(snapshot);
    store.addAttempt(attempt);
    store.setLastAttempt(attempt);
    playSubmit(muted);
    setView("results");
    window.scrollTo({ top: 0 });

    try {
      const payload = buildPayload(attempt, buildReportText(name, snapshot));
      outbox.current = payload;
      sendResult(payload);
    } catch {
      outbox.current = null;
      setSendStatus("failed");
      store.setLastSendStatus("failed");
    }
  };

  const resend = () => {
    const attempt = outbox.current ? null : store.getLastAttempt();
    const payload = outbox.current ?? (attempt ? buildPayload(attempt, buildReportText(attempt.name, attempt.answers)) : null);
    if (!payload) return;
    outbox.current = payload;
    sendResult(payload);
  };

  const newAttempt = () => {
    store.resetAttempt();
    const began = Date.now();
    setAnswers({});
    setSubmitted(null);
    setCurrent(0);
    setStartedAt(began);
    store.setStartedAt(began);
    outbox.current = null;
    sending.current = null;
    setSendStatus("idle");
    store.setLastSendStatus("idle");
    playStart(muted);
    setView("quiz");
    window.scrollTo({ top: 0 });
  };

  const openTeacher = () => {
    setReturnView(view);
    setView("teacher");
  };

  const closeTeacher = () => {
    setView(submitted ? "results" : returnView === "teacher" || returnView === "start" ? (name ? "quiz" : "start") : returnView);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <div className="ambient-bg" aria-hidden="true" />
      <Header
        muted={muted}
        onToggleMute={() => setMuted((m) => !m)}
        onTeacher={openTeacher}
        teacherMode={view === "teacher"}
      />

      <div className="flex-1">
        {view === "start" && (
          <StartScreen
            initialName={name}
            hasSavedProgress={Object.keys(answers).length > 0 && !submitted}
            onStart={start}
          />
        )}

        {view === "quiz" && (
          <QuizScreen
            answers={answers}
            onAnswer={answer}
            onSubmit={submit}
            current={current}
            onNavigate={setCurrent}
            name={name}
          />
        )}

        {view === "results" && submitted && (
          <ResultsScreen
            name={name}
            answers={submitted}
            onNewAttempt={newAttempt}
            sendStatus={sendStatus}
            onResend={resend}
          />
        )}

        {view === "teacher" && <TeacherArea onBack={closeTeacher} />}
      </div>

      <ContactBar />
    </div>
  );
}
