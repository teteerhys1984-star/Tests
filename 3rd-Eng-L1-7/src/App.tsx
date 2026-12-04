import { useCallback, useEffect, useRef, useState } from "react";
import { EXAM_META } from "./exam/data";
import {
  type Attempt, type AttemptRecord, gradeAttempt, storage,
  playStartSound, playSubmitSound,
} from "./exam/engine";
import { Welcome } from "./exam/Welcome";
import { ExamView } from "./exam/ExamView";
import { Results } from "./exam/Results";
import { Teacher } from "./exam/Teacher";
import { Toast } from "./exam/ui";

type View = "welcome" | "exam" | "results" | "teacher";

export default function App() {
  const [view, setView] = useState<View>("welcome");
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [history, setHistory] = useState<AttemptRecord[]>(() => storage.loadHistory());
  const [muted, setMuted] = useState<boolean>(() => storage.loadPrefs().muted);
  const [qIndex, setQIndex] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [toast, setToast] = useState<string | null>(null);

  const attemptRef = useRef(attempt);
  attemptRef.current = attempt;
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const toastTimer = useRef<number | null>(null);
  const warnedRef = useRef(false);
  const bootedRef = useRef(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3600);
  }, []);

  /* ---------- finalize + record an attempt ---------- */
  const finalize = useCallback((a: Attempt, auto: boolean): AttemptRecord => {
    const submittedAt = Date.now();
    const elapsed = Math.floor((submittedAt - a.startedAt) / 1000);
    const durationSec = Math.max(0, Math.min(elapsed, EXAM_META.durationSec));
    const g = gradeAttempt(a.answers);
    const rec: AttemptRecord = {
      ...a,
      id: `${submittedAt}-${Math.random().toString(36).slice(2, 8)}`,
      submittedAt,
      autoSubmitted: auto,
      durationSec,
      score: g.score,
      percent: g.percent,
      correct: g.correct,
      incorrect: g.incorrect,
      unanswered: g.unanswered,
    };
    const done: Attempt = { ...a, submittedAt, autoSubmitted: auto };
    storage.saveCurrent(done);
    setAttempt(done);
    setHistory((prev) => {
      const next = [rec, ...prev];
      storage.saveHistory(next);
      return next;
    });
    setView("results");
    playSubmitSound(mutedRef.current);
    if (auto) showToast("Time is up — your exam was submitted.");
    window.scrollTo({ top: 0 });
    return rec;
  }, [showToast]);

  const finalizeRef = useRef(finalize);
  finalizeRef.current = finalize;

  /* ---------- boot: restore saved progress ---------- */
  useEffect(() => {
    if (bootedRef.current) return;
    bootedRef.current = true;
    const saved = storage.loadCurrent();
    if (!saved || !saved.name || !saved.startedAt) return;
    if (saved.submittedAt) {
      setAttempt(saved);
      setView("results");
      return;
    }
    const elapsed = Math.floor((Date.now() - saved.startedAt) / 1000);
    if (elapsed >= EXAM_META.durationSec) {
      finalizeRef.current(saved, true);
      return;
    }
    setAttempt(saved);
    setView("exam");
    showToast(`Welcome back, ${saved.name}! Your answers were restored.`);
  }, [showToast]);

  /* ---------- timer ---------- */
  const inExam = view === "exam" && !!attempt && !attempt.submittedAt;
  useEffect(() => {
    if (!inExam) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [inExam]);

  const remaining = attempt && !attempt.submittedAt
    ? EXAM_META.durationSec - Math.floor((now - attempt.startedAt) / 1000)
    : EXAM_META.durationSec;

  useEffect(() => {
    if (!inExam || !attempt) return;
    if (remaining <= 0) {
      finalizeRef.current(attemptRef.current ?? attempt, true);
    } else if (remaining <= 300 && !warnedRef.current) {
      warnedRef.current = true;
      showToast("5 minutes left!");
    }
  }, [remaining, inExam, attempt, showToast]);

  /* ---------- actions ---------- */

  const startExam = (name: string) => {
    const a: Attempt = { name, startedAt: Date.now(), answers: {} };
    warnedRef.current = false;
    storage.saveCurrent(a);
    setAttempt(a);
    setNow(Date.now());
    setQIndex(0);
    setView("exam");
    playStartSound(mutedRef.current);
    window.scrollTo({ top: 0 });
  };

  const answer = useCallback((id: string, value: string) => {
    setAttempt((prev) => {
      if (!prev || prev.submittedAt) return prev;
      const next = { ...prev, answers: { ...prev.answers, [id]: value } };
      storage.saveCurrent(next);
      return next;
    });
  }, []);

  const submit = useCallback(() => {
    const a = attemptRef.current;
    if (!a || a.submittedAt) return;
    finalizeRef.current(a, false); // immediate — no confirmation
  }, []);

  const toggleMute = () => {
    setMuted((m) => {
      const next = !m;
      storage.savePrefs({ muted: next });
      return next;
    });
  };

  const newAttempt = () => {
    storage.saveCurrent(null);
    setAttempt(null);
    setQIndex(0);
    warnedRef.current = false;
    setView("welcome");
    window.scrollTo({ top: 0 });
  };

  const changeHistory = (h: AttemptRecord[]) => {
    setHistory(h);
    storage.saveHistory(h);
  };

  const exitTeacher = () => {
    setView(attempt?.submittedAt ? "results" : "welcome");
    window.scrollTo({ top: 0 });
  };

  /* ---------- render ---------- */

  const record: AttemptRecord | null = attempt?.submittedAt
    ? {
        ...attempt,
        id: "current",
        submittedAt: attempt.submittedAt,
        durationSec: Math.max(0, Math.min(
          Math.floor((attempt.submittedAt - attempt.startedAt) / 1000),
          EXAM_META.durationSec
        )),
        ...(() => {
          const g = gradeAttempt(attempt.answers);
          return { score: g.score, percent: g.percent, correct: g.correct, incorrect: g.incorrect, unanswered: g.unanswered };
        })(),
      }
    : null;

  return (
    <div className="relative min-h-dvh font-body text-paper">
      <div className="bg-scene" aria-hidden="true" />
      <div className="relative z-10">
        {view === "welcome" && (
          <Welcome muted={muted} onToggleMute={toggleMute} onStart={startExam} onTeacher={() => setView("teacher")} />
        )}
        {view === "exam" && attempt && (
          <ExamView
            name={attempt.name}
            answers={attempt.answers}
            remaining={Math.max(0, remaining)}
            qIndex={qIndex}
            onGo={(i) => setQIndex(Math.max(0, Math.min(9, i)))}
            onAnswer={answer}
            onSubmit={submit}
            muted={muted}
            onToggleMute={toggleMute}
          />
        )}
        {view === "results" && record && (
          <Results
            rec={record}
            onNewAttempt={newAttempt}
            onTeacher={() => setView("teacher")}
            onToast={showToast}
          />
        )}
        {view === "teacher" && (
          <Teacher
            history={history}
            onHistoryChange={changeHistory}
            onExit={exitTeacher}
            onToast={showToast}
          />
        )}
      </div>
      <Toast msg={toast} />
    </div>
  );
}
