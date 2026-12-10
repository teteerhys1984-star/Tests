import { useCallback, useEffect, useRef, useState } from "react";
import { BackgroundDecor } from "./components/decor";
import { ContactBar } from "./components/ContactBar";
import { QuizScreen } from "./components/QuizScreen";
import { ResultsScreen } from "./components/ResultsScreen";
import { StartScreen } from "./components/StartScreen";
import { TeacherArea } from "./components/TeacherArea";
import { IconLock } from "./components/icons";
import { buildReport, gradeQuiz } from "./lib/grading";
import { buildSubmissionPayload, createAttemptId, loadLastPayload, loadLastSendStatus, pendingKey, retryPending, sendWithRetry, type SendStatus } from "./lib/submission";
import { EXAM_ID } from "./config";
import { playStart, playSubmit } from "./lib/sound";
import {
  addAttempt,
  emptyState,
  loadAttempts,
  loadState,
  saveState,
} from "./lib/storage";
import type { AttemptRecord, PersistState } from "./lib/storage";

type View = "start" | "quiz" | "results" | "teacher";

export default function App() {
  const [state, setState] = useState<PersistState>(() => loadState());
  const [view, setView] = useState<View>(() => {
    const s = loadState();
    if (s.submitted) return "results";
    if (s.started) return "quiz";
    return "start";
  });
  const [attempts, setAttempts] = useState<AttemptRecord[]>(() => loadAttempts());
  const [sendStatus, setSendStatus] = useState<SendStatus>(() => loadLastSendStatus());
  const submittedRef = useRef(false);

  /* حفظ تلقائي عند كل تغيير */
  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    const last = loadLastPayload();
    let hasPending = false;
    try { hasPending = !!last && localStorage.getItem(pendingKey(last.attemptId)) !== null; } catch { /* storage may be disabled */ }
    if (hasPending) {
      setSendStatus("sending");
      void retryPending().then(() => setSendStatus(loadLastSendStatus()));
    } else {
      void retryPending();
    }
  }, []);

  const sendPayload = useCallback((payload: ReturnType<typeof buildSubmissionPayload>) => {
    setSendStatus("sending");
    void sendWithRetry(payload).then((ok) => setSendStatus(ok ? "success" : "failed"));
  }, []);

  const resend = useCallback(() => {
    const payload = loadLastPayload();
    if (payload?.examId === EXAM_ID) sendPayload(payload);
    else setSendStatus("failed");
  }, [sendPayload]);

  const setAnswer = useCallback((subId: string, value: string) => {
    setState((prev) => ({ ...prev, answers: { ...prev.answers, [subId]: value } }));
  }, []);

  const navigate = useCallback((index: number) => {
    setState((prev) => ({ ...prev, current: index }));
  }, []);

  const toggleMute = useCallback(() => {
    setState((prev) => ({ ...prev, muted: !prev.muted }));
  }, []);

  const start = (name: string) => {
    playStart(state.muted);
    setState((prev) => ({ ...prev, name, started: true, startedAt: new Date().toISOString() }));
    setView("quiz");
    window.scrollTo({ top: 0 });
  };

  /** التسليم فوري: بلا رسالة تأكيد وبلا نوافذ منبثقة */
  const submit = () => {
    if (state.submitted || submittedRef.current) return;
    submittedRef.current = true;
    playSubmit(state.muted);
    const result = gradeQuiz(state.answers);
    const next: PersistState = { ...state, submitted: true, result };
    setState(next);
    const attempt: AttemptRecord = {
      name: next.name,
      score: result.total,
      max: result.max,
      percent: result.percent,
      correct: result.counts.correct,
      partial: result.counts.partial,
      wrong: result.counts.wrong,
      unanswered: result.counts.unanswered,
      perQuestion: result.questions.map((qg) => ({ qId: qg.qId, earned: qg.earned, max: qg.max })),
      answers: next.answers,
    };
    addAttempt(attempt);
    setAttempts(loadAttempts());
    setView("results");
    const submitAt = new Date();
    const startAt = state.startedAt ? new Date(state.startedAt) : submitAt;
    const reportText = buildReport(next.name, result);
    const payload = buildSubmissionPayload({
      attemptId: createAttemptId(),
      studentName: next.name,
      startAt,
      submitAt,
      answers: next.answers,
      result,
      reportText,
    });
    sendPayload(payload);
    window.scrollTo({ top: 0 });
  };

  const newAttempt = () => {
    const muted = state.muted;
    submittedRef.current = false;
    setState({ ...emptyState, muted });
    setSendStatus("idle");
    setView("start");
    window.scrollTo({ top: 0 });
  };

  const teacherView = view === "teacher";

  return (
    <div className="relative min-h-screen">
      <BackgroundDecor />

      {teacherView ? (
        <>
          <TeacherArea
            attempts={attempts}
            onAttemptsCleared={() => setAttempts([])}
            onExit={() => {
              setView(state.submitted ? "results" : state.started ? "quiz" : "start");
            }}
          />
          <div className="no-print">
            <ContactBar />
          </div>
        </>
      ) : (
        <>
          {view === "start" && (
            <StartScreen
              initialName={state.name}
              muted={state.muted}
              onToggleMute={toggleMute}
              onStart={start}
            />
          )}
          {view === "quiz" && (
            <QuizScreen
              studentName={state.name}
              answers={state.answers}
              current={Math.min(state.current, 9)}
              muted={state.muted}
              onAnswer={setAnswer}
              onNavigate={navigate}
              onSubmit={submit}
              onToggleMute={toggleMute}
            />
          )}
          {view === "results" && state.result && (
            <ResultsScreen studentName={state.name} result={state.result} onNewAttempt={newAttempt} sendStatus={sendStatus} onResend={resend} />
          )}

          {/* مدخل منطقة المعلم — منفصل عن واجهة الطالبة */}
          <div className="no-print relative z-10 mx-auto mt-6 w-full max-w-3xl px-4 text-center">
            <button
              onClick={() => setView("teacher")}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card/80 px-4 py-1.5 text-[11px] font-extrabold text-soft transition hover:border-lilac hover:text-deep"
            >
              <IconLock className="h-3.5 w-3.5" />
              منطقة المعلم
            </button>
          </div>
          <ContactBar />
        </>
      )}
    </div>
  );
}
