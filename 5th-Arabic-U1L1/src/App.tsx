import { useEffect, useState } from "react";
import { FooterBar } from "./components/FooterBar";
import { IntroScreen } from "./components/IntroScreen";
import { PrintSheet } from "./components/PrintSheet";
import { ResultsScreen } from "./components/ResultsScreen";
import { TeacherScreen } from "./components/TeacherScreen";
import { TestScreen } from "./components/TestScreen";
import { QUESTIONS } from "./data/quiz";
import { defaultAnswer, gradeAttempt, type AnswerValue } from "./lib/grading";
import { downloadTxtReport } from "./lib/report";
import * as sound from "./lib/sound";
import * as store from "./lib/storage";
import type { AttemptRecord, StoredAttempt } from "./lib/storage";

type Screen = "intro" | "test" | "results" | "teacher";

function freshAttempt(name: string): StoredAttempt {
  const answers: Record<string, AnswerValue> = {};
  const touched: Record<string, boolean> = {};
  for (const q of QUESTIONS) {
    for (const s of q.subParts) {
      answers[s.id] = defaultAnswer(s);
    }
  }
  return { studentName: name.trim(), answers, touched, current: 0, submitted: false };
}

export default function App() {
  const [attempt, setAttempt] = useState<StoredAttempt | null>(() => store.loadAttempt());
  const [attempts, setAttempts] = useState<AttemptRecord[]>(() => store.loadAttempts());
  const [muted, setMuted] = useState<boolean>(() => {
    const m = store.loadMuted();
    sound.setMuted(m);
    return m;
  });
  const [printAnswers, setPrintAnswers] = useState(false);
  const [screen, setScreen] = useState<Screen>(() => {
    if (window.location.hash === "#teacher") return "teacher";
    const a = store.loadAttempt();
    return a?.submitted ? "results" : "intro";
  });

  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === "#teacher") setScreen("teacher");
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  /* ───────────── الصوت ───────────── */
  const toggleMute = () => {
    setMuted((m) => {
      const next = !m;
      sound.setMuted(next);
      store.saveMuted(next);
      return next;
    });
  };

  /* ───────────── سير الاختبار ───────────── */
  const startTest = (name: string) => {
    const a = freshAttempt(name);
    store.saveAttempt(a);
    setAttempt(a);
    setScreen("test");
    sound.playStart();
  };

  const resumeTest = () => {
    setScreen("test");
    sound.playStart();
  };

  const discardSaved = () => {
    store.clearAttempt();
    setAttempt(null);
  };

  const onAnswer = (subId: string, value: AnswerValue, touch?: boolean) => {
    setAttempt((prev) => {
      if (!prev || prev.submitted) return prev;
      const next: StoredAttempt = {
        ...prev,
        answers: { ...prev.answers, [subId]: value },
        touched: touch ? { ...prev.touched, [subId]: true } : prev.touched,
      };
      store.saveAttempt(next);
      return next;
    });
  };

  const onNavigate = (index: number) => {
    setAttempt((prev) => {
      if (!prev || prev.submitted || prev.current === index) return prev;
      const next = { ...prev, current: index };
      store.saveAttempt(next);
      return next;
    });
  };

  const submit = () => {
    if (!attempt || attempt.submitted) return;
    const result = gradeAttempt(attempt.answers, attempt.touched);
    const done: StoredAttempt = { ...attempt, submitted: true, result };
    store.saveAttempt(done);
    setAttempt(done);
    setAttempts(
      store.pushAttempt({
        name: attempt.studentName,
        answers: attempt.answers,
        touched: attempt.touched,
        result,
      })
    );
    sound.playSubmit();
    setScreen("results");
  };

  const newAttempt = () => {
    store.clearAttempt();
    setAttempt(null);
    setScreen("intro");
  };

  /* ───────────── منطقة المعلم ───────────── */
  const goTeacher = () => {
    window.location.hash = "teacher";
    setScreen("teacher");
  };

  const leaveTeacher = () => {
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    setScreen(attempt?.submitted ? "results" : "intro");
  };

  const deleteAttemptAt = (index: number) => setAttempts(store.deleteAttemptAt(index));
  const clearAllAttempts = () => setAttempts(store.clearAttempts());

  const handlePrint = (withAnswers: boolean) => {
    setPrintAnswers(withAnswers);
    setTimeout(() => window.print(), 150);
  };

  return (
    <div className="flex min-h-screen flex-col font-body text-ink">
      <div className="ambient-bg" aria-hidden="true" />

      <div className="flex min-h-screen flex-1 flex-col print:hidden">
        {screen === "intro" && (
          <IntroScreen saved={attempt} onStart={startTest} onResume={resumeTest} onDiscardSaved={discardSaved} />
        )}

        {screen === "test" && attempt && !attempt.submitted && (
          <TestScreen
            attempt={attempt}
            muted={muted}
            onToggleMute={toggleMute}
            onAnswer={onAnswer}
            onNavigate={onNavigate}
            onSubmit={submit}
            onExit={() => setScreen("intro")}
          />
        )}

        {screen === "results" && attempt?.submitted && attempt.result && (
          <ResultsScreen
            name={attempt.studentName}
            result={attempt.result}
            onDownload={() => downloadTxtReport(attempt.studentName, attempt.result!, attempt.answers)}
            onNewAttempt={newAttempt}
            onTeacher={goTeacher}
          />
        )}

        {screen === "teacher" && (
          <TeacherScreen
            attempts={attempts}
            onDeleteAttempt={deleteAttemptAt}
            onClearAttempts={clearAllAttempts}
            onPrint={handlePrint}
            onBack={leaveTeacher}
          />
        )}

        {screen !== "test" && <FooterBar onTeacher={goTeacher} />}
      </div>

      {/* ورقة الطباعة — تظهر عند الطباعة من منطقة المعلم فقط */}
      {screen === "teacher" && (
        <div className="hidden print:block">
          <PrintSheet withAnswers={printAnswers} />
        </div>
      )}
    </div>
  );
}
