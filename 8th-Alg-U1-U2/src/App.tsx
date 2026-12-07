import "katex/dist/katex.min.css";
import { useEffect, useState } from "react";
import { StartScreen } from "@/components/StartScreen";
import { QuizScreen } from "@/components/QuizScreen";
import { ResultsScreen } from "@/components/ResultsScreen";
import { TeacherArea } from "@/components/TeacherArea";
import { ContactBar } from "@/components/ContactBar";
import { playStart, playSubmit } from "@/lib/sound";
import {
  clearState,
  countAnswered,
  freshState,
  grade,
  loadMuted,
  loadState,
  pushAttempt,
  saveMuted,
  saveState,
  type QuizState,
} from "@/lib/grade";
import { TOTAL_BRANCHES } from "@/data/questions";

type Route = "student" | "teacher";

export default function App() {
  const [state, setState] = useState<QuizState>(() => loadState());
  const [muted, setMuted] = useState<boolean>(() => loadMuted());
  const [route, setRoute] = useState<Route>(() =>
    typeof window !== "undefined" && window.location.hash === "#teacher" ? "teacher" : "student"
  );

  /* حفظ تلقائي للإجابات والتقدم */
  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    const onHash = () => setRoute(window.location.hash === "#teacher" ? "teacher" : "student");
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const result = state.phase === "results" ? grade(state.answers) : null;
  const answered = countAnswered(state.answers);

  const handleStart = () => {
    const name = state.name.trim();
    if (!name) return;
    setState({ ...state, name, phase: "quiz", current: 0 });
    if (!muted) playStart();
  };

  const handleSubmit = () => {
    const g = grade(state.answers);
    pushAttempt({
      name: state.name.trim() || "طالب",
      answers: state.answers,
      score: g.score,
      correct: g.correct,
      wrong: g.wrong,
      skipped: g.skipped,
    });
    setState({ ...state, phase: "results" });
    if (!muted) playSubmit();
  };

  const handleRestart = () => {
    clearState();
    setState({ ...freshState(), name: state.name });
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    saveMuted(next);
  };

  if (route === "teacher") {
    return (
      <div className="min-h-screen bg-paper">
        <div className="border-b border-hair bg-sheet no-print">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
            <span className="smallcaps text-muted">Restricted · Teacher</span>
            <button
              type="button"
              onClick={() => {
                window.location.hash = "";
                setRoute("student");
              }}
              className="rounded-md border border-hair px-3 py-1.5 text-[13.5px] text-muted transition-colors hover:border-ink2 hover:text-ink"
            >
              رجوع إلى واجهة الاختبار
            </button>
          </div>
        </div>
        <TeacherArea onExit={() => setRoute("student")} />
        <div className="h-14" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="sticky top-0 z-20 border-b border-hair bg-paper/92 backdrop-blur-sm no-print">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex min-w-0 items-baseline gap-3">
            <span className="smallcaps text-ink2">Algebra</span>
            <span className="truncate text-[15px] font-semibold text-txt">
              اختبار الجبر — الصف الثامن
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {state.phase === "quiz" ? (
              <span className="hidden rounded-full border border-hair bg-sheet px-3 py-1 text-[12.5px] text-muted sm:inline-block">
                التقدّم: <span className="num font-semibold text-ink">{answered}</span> من{" "}
                <span className="num font-semibold text-ink">{TOTAL_BRANCHES}</span>
              </span>
            ) : null}

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
              title={muted ? "تشغيل الصوت" : "كتم الصوت"}
              className="flex h-9 w-9 items-center justify-center rounded-md border border-hair bg-sheet text-ink2 transition-colors hover:border-ink2 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
            >
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M11 5 6 9H3v6h3l5 4V5z" />
                {muted ? (
                  <>
                    <path d="M16 9.5l4.5 5" />
                    <path d="M20.5 9.5l-4.5 5" />
                  </>
                ) : (
                  <>
                    <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                    <path d="M18.5 6a8.5 8.5 0 0 1 0 12" />
                  </>
                )}
              </svg>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 pb-6">
        {state.phase === "start" ? (
          <StartScreen name={state.name} setName={(v) => setState({ ...state, name: v })} onStart={handleStart} />
        ) : null}

        {state.phase === "quiz" ? (
          <QuizScreen state={state} setState={setState} onSubmit={handleSubmit} />
        ) : null}

        {state.phase === "results" && result ? (
          <ResultsScreen
            name={state.name.trim() || "طالب"}
            result={result}
            onRestart={handleRestart}
          />
        ) : null}
      </main>

      <ContactBar />
    </div>
  );
}
