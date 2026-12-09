import { useCallback, useEffect, useState } from "react";
import type { ExamState, ExamSummary, PartAnswer } from "./lib/types";
import { QUESTIONS } from "./data/questions";
import { buildPayload, newAttemptId } from "./lib/payload";
import { sendWithRetry, retryPending } from "./lib/submit";
import { gradeAll } from "./lib/grading";
import { addAttempt, buildPersistedSummary, clearState, isMuted, loadState, saveState, setMuted } from "./lib/persist";
import { playStart, playSubmit } from "./lib/sound";
import StartScreen from "./screens/StartScreen";
import ExamScreen from "./screens/ExamScreen";
import ResultsScreen from "./screens/ResultsScreen";
import TeacherArea from "./screens/TeacherArea";
import MathText from "./components/MathText";
import { PART_LABELS } from "./components/PartWidgets";
import ContactBar from "./components/ContactBar";

type View = "start" | "exam" | "results" | "teacher" | "review";

export default function App() {
  const [view, setView] = useState<View>("start");
  const [state, setState] = useState<ExamState | null>(null);
  const [summary, setSummary] = useState<ExamSummary | null>(null);
  const [muted, setMutedState] = useState<boolean>(() => isMuted());

  /* استعادة الحالة المحفوظة عند الفتح */
  useEffect(() => {
    void retryPending();
    const saved = loadState();
    if (window.location.hash === "#teacher") {
      setView("teacher");
      if (saved) setState(saved);
      return;
    }
    if (saved && saved.started) {
      setState(saved);
      if (saved.submitted) {
        setSummary(gradeAll(saved.answers));
        setView("results");
      } else {
        setView("exam");
      }
    }
  }, []);

  const toggleMute = useCallback(() => {
    setMutedState((m) => {
      setMuted(!m);
      return !m;
    });
  }, []);

  /* بدء اختبار جديد */
  const handleStart = useCallback((name: string) => {
    const fresh: ExamState = {
      name,
      startAt: new Date().toISOString(),
      started: true,
      submitted: false,
      current: 0,
      answers: {},
    };
    saveState(fresh);
    setState(fresh);
    setSummary(null);
    setView("exam");
    playStart(isMuted());
    window.scrollTo({ top: 0 });
  }, []);

  /* تسجيل إجابة فقرة */
  const handleAnswer = useCallback((partId: string, ans: PartAnswer) => {
    setState((prev) => {
      if (!prev) return prev;
      const next: ExamState = {
        ...prev,
        answers: { ...prev.answers, [partId]: ans },
      };
      saveState(next);
      return next;
    });
  }, []);

  /* التنقل بين الأسئلة */
  const handleNavigate = useCallback((i: number) => {
    setState((prev) => {
      if (!prev) return prev;
      const clamped = Math.max(0, Math.min(QUESTIONS.length - 1, i));
      const next = { ...prev, current: clamped };
      saveState(next);
      return next;
    });
  }, []);

  /* التسليم الفوري — دون أي رسالة تأكيد أو خطوة وسيطة */
  const handleSubmit = useCallback(() => {
    if (!state || state.submitted) return;
    const result = gradeAll(state.answers);
    const done: ExamState = { ...state, submitted: true };
    saveState(done);
    setState(done);
    addAttempt(buildPersistedSummary(state.name, result));
    void sendWithRetry(buildPayload(state, result, newAttemptId()));
    setSummary(result);
    setView("results");
    playSubmit(isMuted());
    window.scrollTo({ top: 0 });
  }, [state]);

  /* محاولة جديدة */
  const handleRetry = useCallback(() => {
    clearState();
    setState(null);
    setSummary(null);
    setView("start");
    window.scrollTo({ top: 0 });
  }, []);

  const openTeacher = useCallback(() => {
    window.location.hash = "teacher";
    setView("teacher");
  }, []);

  const exitTeacher = useCallback(() => {
    history.replaceState(null, "", window.location.pathname + window.location.search);
    setView(state?.submitted ? "results" : state?.started ? "exam" : "start");
  }, [state]);

  return (
    <>
      {view === "start" && (
        <StartScreen
          onStart={handleStart}
          muted={muted}
          onToggleMute={toggleMute}
          onTeacher={openTeacher}
          resumedName={state && !state.submitted ? state.name : undefined}
        />
      )}

      {view === "exam" && state && (
        <ExamScreen
          state={state}
          onAnswer={handleAnswer}
          onNavigate={handleNavigate}
          onSubmit={() => setView("review")}
          muted={muted}
          onToggleMute={toggleMute}
        />
      )}

      {view === "review" && state && (
        <main className="mx-auto max-w-3xl px-4 py-8 pb-32" dir="rtl">
          <div className="rounded-2xl border border-line bg-card p-6 shadow-(--shadow-card)">
            <h1 className="font-display text-2xl font-bold text-ink">مراجعة الإجابات قبل التسليم</h1>
            <p className="mt-2 text-muted">يمكنك العودة لأي سؤال لتعديل إجابتك قبل التسليم.</p>
            {gradeAll(state.answers).questions.map((q, qi) => <section key={q.qid} className="mt-4 rounded-xl bg-canvas p-4">
              <button className="font-bold text-primary" onClick={() => { handleNavigate(qi); setView("exam"); }}>السؤال {q.qid} — تعديل</button>
              {q.parts.map((p, pi) => <div className="mt-3 text-ink" key={p.partId}><b>الفقرة {PART_LABELS[pi]}</b><MathText text={QUESTIONS[qi].parts[pi].prompt} /><p>{p.studentPlain || "لم تُجب"}</p></div>)}
            </section>)}
            <div className="mt-6 flex gap-3"><button className="rounded-xl bg-primary px-5 py-3 font-bold text-white" onClick={() => setView("exam")}>العودة للاختبار</button><button className="rounded-xl bg-accent px-5 py-3 font-bold text-white" onClick={handleSubmit}>تأكيد التسليم</button></div>
          </div>
        </main>
      )}

      {view === "results" && state && summary && (
        <ResultsScreen
          name={state.name}
          answers={state.answers}
          summary={summary}
          onRetry={handleRetry}
          muted={muted}
          onToggleMute={toggleMute}
        />
      )}

      {view === "teacher" && <TeacherArea onExit={exitTeacher} />}

      <ContactBar />
    </>
  );
}
