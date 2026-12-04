import { useCallback, useEffect, useRef, useState } from "react";
import type { AnswerValue, AttemptRecord, ExamState } from "./data/types";
import { buildReport, gradeExam } from "./lib/grade";
import { clearState, emptyState, loadAttempts, loadMuted, loadState, saveAttempts, saveMuted, saveState } from "./lib/store";
import { playStart, playSubmit } from "./lib/audio";
import { Home } from "./screens/Home";
import { Exam } from "./screens/Exam";
import { Review } from "./screens/Review";
import { Results } from "./screens/Results";
import { Teacher } from "./screens/Teacher";
import { buildPayload, newAttemptId, retryPending, sendWithRetry, type SendStatus, type SubmissionPayload } from "./exam/submit";

type Screen = "home" | "exam" | "review" | "results" | "teacher";

function studentScreen(s: ExamState): Screen {
  if (s.submitted && s.result) return "results";
  if (s.started) return "exam";
  return "home";
}

export default function App() {
  const [state, setState] = useState<ExamState>(() => loadState());
  const [muted, setMuted] = useState<boolean>(() => loadMuted());
  const [attempts, setAttempts] = useState<AttemptRecord[]>(() => loadAttempts());
  const [screen, setScreen] = useState<Screen>(() => {
    if (window.location.hash === "#teacher") return "teacher";
    return studentScreen(loadState());
  });
  const [sendStatus, setSendStatus] = useState<SendStatus>("idle");
  const outbox = useRef<SubmissionPayload | null>(null);
  const sending = useRef<SubmissionPayload | null>(null);

  const stateRef = useRef(state);
  stateRef.current = state;

  /* حفظ تلقائي لكل تغيير */
  useEffect(() => {
    saveState(state);
  }, [state]);

  /* إعادة إرسال النتائج المعلّقة من محاولات سابقة، بصمت */
  useEffect(() => {
    void retryPending();
  }, []);

  /* التوجيه عبر hash لمنطقة المعلم (مدخل مستقل) */
  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === "#teacher") {
        setScreen("teacher");
      } else {
        setScreen(studentScreen(stateRef.current));
      }
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  /* المؤقت: يعمل أثناء الاختبار والمراجعة وبعد البدء وقبل التسليم */
  useEffect(() => {
    if ((screen !== "exam" && screen !== "review") || !state.started || state.submitted) return;
    const id = window.setInterval(() => {
      setState((s) => ({ ...s, elapsed: s.elapsed + 1 }));
    }, 1000);
    return () => window.clearInterval(id);
  }, [screen, state.started, state.submitted]);

  const sendResult = useCallback((payload: SubmissionPayload) => {
    if (sending.current === payload) return;
    sending.current = payload;
    setSendStatus("sending");
    void sendWithRetry(payload).then((ok) => {
      if (sending.current === payload) sending.current = null;
      if (outbox.current === payload) setSendStatus(ok ? "success" : "failed");
    });
  }, []);

  const onResend = useCallback(() => {
    if (outbox.current) sendResult(outbox.current);
  }, [sendResult]);

  const onAnswer = useCallback((id: string, v: AnswerValue) => {
    setState((s) => ({ ...s, answers: { ...s.answers, [id]: v } }));
  }, []);

  const onNav = useCallback((i: number) => {
    setState((s) => ({ ...s, idx: Math.max(0, Math.min(9, i)) }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const onStart = () => {
    const name = state.name.trim();
    if (!name) return;
    playStart(muted);
    const now = Date.now();
    outbox.current = null;
    setSendStatus("idle");
    setState((s) => ({ ...s, name, started: true, submitted: false, result: undefined, elapsed: 0, idx: 0, answers: {}, startAt: now, submitAt: undefined, attemptId: undefined }));
    setScreen("exam");
    window.scrollTo(0, 0);
  };

  const onReview = () => {
    setScreen("review");
    window.scrollTo(0, 0);
  };

  const onBackToExam = () => {
    setScreen("exam");
    window.scrollTo(0, 0);
  };

  const onSubmit = () => {
    const submitAt = Date.now();
    const startAt = state.startAt ?? submitAt - state.elapsed * 1000;
    const attemptId = state.attemptId ?? newAttemptId();
    const result = gradeExam(state.answers, state.elapsed);
    const attempt: AttemptRecord = {
      id: attemptId,
      name: state.name,
      date: result.date,
      elapsed: state.elapsed,
      answers: state.answers,
      result,
      startAt,
      submitAt,
    };
    const next = [attempt, ...attempts].slice(0, 100);
    setAttempts(next);
    saveAttempts(next);
    playSubmit(muted);
    setState((s) => ({ ...s, submitted: true, result, submitAt, attemptId }));
    setScreen("results");
    window.scrollTo(0, 0);
    try {
      const payload = buildPayload({
        attemptId,
        studentName: state.name,
        startAt: new Date(startAt),
        submitAt: new Date(submitAt),
        elapsedSec: state.elapsed,
        result,
        answers: state.answers,
      });
      outbox.current = payload;
      sendResult(payload);
    } catch {
      outbox.current = null;
      setSendStatus("failed");
    }
  };

  const onNewAttempt = () => {
    const nm = state.name;
    clearState();
    outbox.current = null;
    setSendStatus("idle");
    setState({ ...emptyState(), name: nm });
    setScreen("home");
    window.scrollTo(0, 0);
  };

  const onDownload = () => {
    if (!state.result) return;
    const text = buildReport(state.name, state.result);
    const blob = new Blob(["" + text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "math-exam-report.txt";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const toggleSound = () => {
    setMuted((m) => {
      const n = !m;
      saveMuted(n);
      return n;
    });
  };

  const goTeacher = () => {
    window.location.hash = "#teacher";
  };
  const exitTeacher = () => {
    window.location.hash = "";
    setScreen(studentScreen(stateRef.current));
  };

  const deleteAttempt = (id: string) => {
    const next = attempts.filter((a) => a.id !== id);
    setAttempts(next);
    saveAttempts(next);
  };
  const clearAttempts = () => {
    setAttempts([]);
    saveAttempts([]);
  };

  if (screen === "teacher") {
    return <Teacher attempts={attempts} onDeleteAttempt={deleteAttempt} onClearAttempts={clearAttempts} onExit={exitTeacher} />;
  }
  if (screen === "exam" && state.started && !state.submitted) {
    return (
      <Exam
        name={state.name}
        elapsed={state.elapsed}
        idx={state.idx}
        answers={state.answers}
        onAnswer={onAnswer}
        onNav={onNav}
        onSubmit={onReview}
        muted={muted}
        onToggleSound={toggleSound}
      />
    );
  }
  if (screen === "review" && state.started && !state.submitted) {
    return <Review name={state.name} elapsed={state.elapsed} answers={state.answers} onBack={onBackToExam} onConfirm={onSubmit} />;
  }
  if (screen === "results" && state.result) {
    return <Results name={state.name} result={state.result} sendStatus={sendStatus} onResend={onResend} onNewAttempt={onNewAttempt} onDownload={onDownload} onPrint={() => window.print()} />;
  }
  return (
    <Home
      name={state.name}
      setName={(v) => setState((s) => ({ ...s, name: v }))}
      onStart={onStart}
      muted={muted}
      onToggleSound={toggleSound}
      onTeacher={goTeacher}
    />
  );
}
