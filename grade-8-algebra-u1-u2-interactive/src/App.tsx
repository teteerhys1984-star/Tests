import "katex/dist/katex.min.css";
import { useEffect, useRef, useState } from "react";
import { StartScreen } from "@/components/StartScreen";
import { QuizScreen } from "@/components/QuizScreen";
import { ReviewScreen } from "@/components/ReviewScreen";
import { ResultsScreen } from "@/components/ResultsScreen";
import { TeacherArea } from "@/components/TeacherArea";
import { ContactBar } from "@/components/ContactBar";
import { EXAM_TITLE } from "@/config";
import { QUESTIONS, TOTAL_BRANCHES } from "@/data/questions";
import { playStart, playSubmit } from "@/lib/sound";
import {
  buildReport,
  clearState,
  countAnswered,
  freshState,
  grade,
  loadMuted,
  loadState,
  pushAttempt,
  saveMuted,
  saveState,
  type AttemptRecord,
  type QuizState,
  type ReportMeta,
} from "@/lib/grade";
import { buildPayload, hasPendingAttempt, newAttemptId, retryPending, sendWithRetry } from "@/lib/submit";

type Route = "student" | "teacher";

function makeAttemptRecord(state: QuizState, attemptId: string, submittedAt: number): AttemptRecord {
  const startedAt = state.startedAt ?? submittedAt;
  const result = grade(state.answers);
  return {
    attemptId,
    name: state.name.trim() || "طالب",
    answers: state.answers.map((row) => row.slice()),
    score: result.score,
    rawScore: result.rawScore,
    percent: result.percent,
    correct: result.correct,
    wrong: result.wrong,
    skipped: result.skipped,
    startedAt,
    submittedAt,
    elapsedSec: Math.max(0, Math.floor((submittedAt - startedAt) / 1000)),
  };
}

function reportMeta(attempt: AttemptRecord): ReportMeta {
  return {
    startedAt: attempt.startedAt,
    submittedAt: attempt.submittedAt,
    elapsedSec: attempt.elapsedSec,
  };
}

export default function App() {
  const [state, setState] = useState<QuizState>(() => loadState());
  const [muted, setMuted] = useState<boolean>(() => loadMuted());
  const [route, setRoute] = useState<Route>(() =>
    typeof window !== "undefined" && window.location.hash === "#teacher" ? "teacher" : "student",
  );
  const finalizing = useRef(false);

  /* حفظ تلقائي للإجابات والمرحلة ومعرّف المحاولة. */
  useEffect(() => {
    saveState(state);
  }, [state]);

  /* إعادة إرسال المحاولات المعلّقة لهذا الاختبار فقط عند فتح الصفحة. */
  useEffect(() => {
    const attemptId = state.phase === "results" ? state.attemptId : null;
    const wasPending = attemptId ? hasPendingAttempt(attemptId) : false;
    void retryPending().then(() => {
      if (!attemptId || !wasPending || hasPendingAttempt(attemptId)) return;
      setState((current) =>
        current.phase === "results" && current.attemptId === attemptId && current.sendStatus === "failed"
          ? { ...current, sendStatus: "success" }
          : current,
      );
    });
  }, []);

  useEffect(() => {
    const onHash = () => setRoute(window.location.hash === "#teacher" ? "teacher" : "student");
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const result = state.phase === "results" ? grade(state.answers) : null;
  const answered = countAnswered(state.answers);
  const startedAt = state.startedAt ?? state.submittedAt ?? 0;
  const submittedAt = state.submittedAt ?? startedAt;
  const resultMeta: ReportMeta = {
    startedAt,
    submittedAt,
    elapsedSec: Math.max(0, Math.floor((submittedAt - startedAt) / 1000)),
  };
  const pendingSaved = state.attemptId ? hasPendingAttempt(state.attemptId) : false;

  const handleStart = () => {
    const name = state.name.trim();
    if (!name) return;
    setState({
      ...state,
      name,
      phase: "quiz",
      current: Math.min(state.current, QUESTIONS.length - 1),
      startedAt: state.startedAt ?? Date.now(),
      submittedAt: null,
      attemptId: null,
      sendStatus: "idle",
    });
    if (!muted) playStart();
  };

  const handleReview = () => setState((current) => ({ ...current, phase: "review" }));

  const handleSubmit = () => {
    if (finalizing.current || state.phase !== "review") return;
    finalizing.current = true;
    const submittedAtValue = Date.now();
    const attemptId = state.attemptId ?? newAttemptId();
    const attempt = makeAttemptRecord(state, attemptId, submittedAtValue);
    const completed: QuizState = {
      ...state,
      phase: "results",
      startedAt: attempt.startedAt,
      submittedAt: submittedAtValue,
      attemptId,
      sendStatus: "sending",
    };
    pushAttempt(attempt);
    setState(completed);
    if (!muted) playSubmit();

    try {
      const reportText = buildReport(attempt.name, grade(attempt.answers), attempt.answers, reportMeta(attempt));
      const payload = buildPayload(attempt, reportText);
      void sendWithRetry(payload).then((accepted) => {
        setState((current) =>
          current.attemptId === attemptId
            ? { ...current, sendStatus: accepted ? "success" : "failed" }
            : current,
        );
      }).catch(() => {
        setState((current) => current.attemptId === attemptId ? { ...current, sendStatus: "failed" } : current);
      }).finally(() => {
        finalizing.current = false;
      });
    } catch {
      setState((current) => current.attemptId === attemptId ? { ...current, sendStatus: "failed" } : current);
      finalizing.current = false;
    }
  };

  const handleRetrySend = () => {
    if (state.phase !== "results" || !state.attemptId) return;
    const attempt = makeAttemptRecord(state, state.attemptId, state.submittedAt ?? Date.now());
    const stableAttempt = {
      ...attempt,
      startedAt: state.startedAt ?? attempt.startedAt,
      submittedAt: state.submittedAt ?? attempt.submittedAt,
      elapsedSec: Math.max(
        0,
        Math.floor(((state.submittedAt ?? attempt.submittedAt) - (state.startedAt ?? attempt.startedAt)) / 1000),
      ),
    };
    pushAttempt(stableAttempt);
    setState((current) => current.attemptId === stableAttempt.attemptId
      ? { ...current, sendStatus: "sending" }
      : current,
    );
    try {
      const reportText = buildReport(
        stableAttempt.name,
        grade(stableAttempt.answers),
        stableAttempt.answers,
        reportMeta(stableAttempt),
      );
      const payload = buildPayload(stableAttempt, reportText);
      void sendWithRetry(payload).then((accepted) => {
        setState((current) =>
          current.attemptId === stableAttempt.attemptId
            ? { ...current, sendStatus: accepted ? "success" : "failed" }
            : current,
        );
      }).catch(() => {
        setState((current) => current.attemptId === stableAttempt.attemptId
          ? { ...current, sendStatus: "failed" }
          : current,
        );
      });
    } catch {
      setState((current) => current.attemptId === stableAttempt.attemptId
        ? { ...current, sendStatus: "failed" }
        : current,
      );
    }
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
            <span className="truncate text-[15px] font-semibold text-txt">{EXAM_TITLE}</span>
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
          <StartScreen
            name={state.name}
            setName={(value) => setState((current) => ({ ...current, name: value }))}
            onStart={handleStart}
          />
        ) : null}

        {state.phase === "quiz" ? (
          <QuizScreen state={state} setState={setState} onReview={handleReview} />
        ) : null}

        {state.phase === "review" ? (
          <ReviewScreen
            name={state.name.trim() || "طالب"}
            answers={state.answers}
            onBack={() => setState((current) => ({ ...current, phase: "quiz" }))}
            onEditQuestion={(index) => setState((current) => ({ ...current, phase: "quiz", current: index }))}
            onSubmit={handleSubmit}
          />
        ) : null}

        {state.phase === "results" && result ? (
          <ResultsScreen
            name={state.name.trim() || "طالب"}
            result={result}
            answers={state.answers}
            meta={resultMeta}
            sendStatus={state.sendStatus}
            pendingSaved={pendingSaved}
            onRetrySend={handleRetrySend}
            onRestart={handleRestart}
          />
        ) : null}
      </main>

      <ContactBar />
    </div>
  );
}
