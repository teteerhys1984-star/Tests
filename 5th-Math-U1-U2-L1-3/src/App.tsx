import { useCallback, useEffect, useRef, useState } from "react";
import type { AnswerValue, AttemptRecord, ExamState } from "./data/types";
import { buildReport, gradeExam } from "./lib/grade";
import { clearState, emptyState, loadAttempts, loadMuted, loadState, saveAttempts, saveMuted, saveState } from "./lib/store";
import { playStart, playSubmit } from "./lib/audio";
import { Home } from "./screens/Home";
import { Exam } from "./screens/Exam";
import { Results } from "./screens/Results";
import { Teacher } from "./screens/Teacher";

type Screen = "home" | "exam" | "results" | "teacher";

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

  const stateRef = useRef(state);
  stateRef.current = state;

  /* حفظ تلقائي لكل تغيير */
  useEffect(() => {
    saveState(state);
  }, [state]);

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

  /* المؤقت: يعمل فقط أثناء شاشة الاختبار وبعد البدء وقبل التسليم */
  useEffect(() => {
    if (screen !== "exam" || !state.started || state.submitted) return;
    const id = window.setInterval(() => {
      setState((s) => ({ ...s, elapsed: s.elapsed + 1 }));
    }, 1000);
    return () => window.clearInterval(id);
  }, [screen, state.started, state.submitted]);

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
    setState((s) => ({ ...s, name, started: true, submitted: false, result: undefined, elapsed: 0, idx: 0, answers: {} }));
    setScreen("exam");
    window.scrollTo(0, 0);
  };

  /* التسليم فوري — بلا رسالة تأكيد وبلا خطوة إضافية */
  const onSubmit = () => {
    const result = gradeExam(state.answers, state.elapsed);
    const attempt: AttemptRecord = {
      id: `att-${Date.now()}`,
      name: state.name,
      date: result.date,
      elapsed: state.elapsed,
      answers: state.answers,
      result,
    };
    const next = [attempt, ...attempts].slice(0, 100);
    setAttempts(next);
    saveAttempts(next);
    playSubmit(muted);
    setState((s) => ({ ...s, submitted: true, result }));
    setScreen("results");
    window.scrollTo(0, 0);
  };

  const onNewAttempt = () => {
    const nm = state.name;
    clearState();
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
        onSubmit={onSubmit}
        muted={muted}
        onToggleSound={toggleSound}
      />
    );
  }
  if (screen === "results" && state.result) {
    return <Results name={state.name} result={state.result} onNewAttempt={onNewAttempt} onDownload={onDownload} onPrint={() => window.print()} />;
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
