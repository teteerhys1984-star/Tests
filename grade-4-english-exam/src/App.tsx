import { useCallback, useEffect, useMemo, useState } from "react";
import { Welcome } from "./components/Welcome";
import { ExamScreen } from "./components/ExamScreen";
import { ResultsPage } from "./components/ResultsPage";
import { TeacherArea } from "./components/TeacherArea";
import { ContactFooter, TopBar } from "./components/chrome";
import { scoreExam, type ExamScore } from "./utils/marking";
import {
  loadAnswers,
  loadAttemptId,
  loadMuted,
  loadName,
  loadQuestion,
  loadStartAt,
  loadSubmitAt,
  loadSubmitted,
  resetExam,
  saveAnswers,
  saveAttempt,
  saveAttemptId,
  saveMuted,
  saveName,
  saveQuestion,
  saveResult,
  saveStartAt,
  saveSubmitAt,
  saveSubmitted,
  type AnswerState,
} from "./utils/storage";
import { playStartSound, playSubmitSound } from "./utils/sound";
import {
  buildSubmissionPayload,
  generateAttemptId,
  retryPendingSubmissions,
  submitToSheets,
  type SubmitStatus,
} from "./utils/submit";

type View = "welcome" | "exam" | "results" | "teacher";

export default function App() {
  const [view, setView] = useState<View>("welcome");
  const [returnTo, setReturnTo] = useState<View>("welcome");
  const [name, setName] = useState("");
  const [answers, setAnswers] = useState<AnswerState>({});
  const [current, setCurrent] = useState(1);
  const [muted, setMuted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [attemptId, setAttemptId] = useState("");
  const [startAt, setStartAt] = useState("");
  const [submitAt, setSubmitAt] = useState("");
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus>("idle");

  // initial load — restore saved answers and state
  useEffect(() => {
    const n = loadName();
    const a = loadAnswers();
    const s = loadSubmitted();
    const q = loadQuestion();
    const m = loadMuted();
    setName(n);
    setAnswers(a);
    setSubmitted(s);
    setCurrent(q);
    setMuted(m);
    setAttemptId(loadAttemptId());
    setStartAt(loadStartAt());
    setSubmitAt(loadSubmitAt());
    if (s) setView("results");
    else setView("welcome");
    // automatically retry any submissions that failed on a previous attempt
    void retryPendingSubmissions();
  }, []);

  const score: ExamScore | null = useMemo(() => {
    if (!submitted) return null;
    return scoreExam(answers);
  }, [submitted, answers]);

  const hasProgress = useMemo(() => Object.keys(answers).length > 0, [answers]);

  const goTeacher = useCallback(() => {
    setReturnTo(view === "teacher" ? "welcome" : view);
    setView("teacher");
    window.scrollTo({ top: 0 });
  }, [view]);

  const backFromTeacher = useCallback(() => {
    setView(returnTo === "teacher" ? "welcome" : returnTo);
    window.scrollTo({ top: 0 });
  }, [returnTo]);

  const goHome = useCallback(() => {
    if (submitted) setView("results");
    else setView("welcome");
    window.scrollTo({ top: 0 });
  }, [submitted]);

  const handleStart = useCallback(
    (studentName: string) => {
      // If a different student starts on this device, begin with empty answers.
      // The same student keeps restored answers.
      if (
        name.trim() !== "" &&
        name.trim().toLowerCase() !== studentName.trim().toLowerCase()
      ) {
        setAnswers({});
        saveAnswers({});
        setCurrent(1);
        saveQuestion(1);
      }
      // Begin a fresh attempt for this start.
      const aid = generateAttemptId();
      const sa = new Date().toISOString();
      setAttemptId(aid);
      saveAttemptId(aid);
      setStartAt(sa);
      saveStartAt(sa);
      setSubmitAt("");
      saveSubmitAt("");
      setSubmitStatus("idle");
      setName(studentName);
      saveName(studentName);
      playStartSound(muted);
      setView("exam");
      window.scrollTo({ top: 0 });
    },
    [muted, name]
  );

  const handleUpdate = useCallback(
    (subId: string, itemId: string, v: any, field?: string) => {
      setAnswers((prev) => {
        const next: AnswerState = { ...prev };
        const sub = { ...(next[subId] || {}) };
        if (field) {
          const cur = (sub[itemId] as { be?: string; verb?: string }) || {};
          sub[itemId] = { ...cur, [field]: v };
        } else {
          sub[itemId] = v;
        }
        next[subId] = sub;
        saveAnswers(next);
        return next;
      });
    },
    []
  );

  const handleCurrent = useCallback((q: number) => {
    setCurrent(q);
    saveQuestion(q);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const sendPayload = useCallback(
    async (
      aid: string,
      studentName: string,
      sa: string,
      su: string,
      ans: AnswerState
    ) => {
      setSubmitStatus("sending");
      const payload = buildSubmissionPayload({
        attemptId: aid,
        studentName,
        startAt: sa,
        submitAt: su,
        answers: ans,
      });
      const res = await submitToSheets(payload);
      setSubmitStatus(res.ok ? "sent" : "failed");
    },
    []
  );

  const handleSubmit = useCallback(() => {
    // Immediate submission — no confirmation dialog.
    const sc = scoreExam(answers);
    const aid = attemptId || generateAttemptId();
    const sa = startAt || new Date().toISOString();
    const su = new Date().toISOString();
    setAttemptId(aid);
    saveAttemptId(aid);
    setStartAt(sa);
    saveStartAt(sa);
    setSubmitAt(su);
    saveSubmitAt(su);
    setSubmitted(true);
    saveSubmitted(true);
    saveResult({
      name,
      total: sc.total,
      percentage: sc.percentage,
      correct: sc.correct,
      incorrect: sc.incorrect,
      unanswered: sc.unanswered,
    });
    saveAttempt({
      name,
      answers,
      total: sc.total,
      percentage: sc.percentage,
      correct: sc.correct,
      incorrect: sc.incorrect,
      unanswered: sc.unanswered,
    });
    playSubmitSound(muted);
    // Deliver to Google Sheets in the background; results show immediately.
    void sendPayload(aid, name, sa, su, answers);
    setView("results");
    window.scrollTo({ top: 0 });
  }, [answers, name, muted, attemptId, startAt, sendPayload]);

  const handleResend = useCallback(() => {
    const aid = attemptId || generateAttemptId();
    const sa = startAt || new Date().toISOString();
    const su = submitAt || new Date().toISOString();
    setAttemptId(aid);
    saveAttemptId(aid);
    setStartAt(sa);
    saveStartAt(sa);
    setSubmitAt(su);
    saveSubmitAt(su);
    void sendPayload(aid, name, sa, su, answers);
  }, [attemptId, startAt, submitAt, name, answers, sendPayload]);

  const handleRestart = useCallback(() => {
    resetExam();
    setAnswers({});
    setSubmitted(false);
    setAttemptId("");
    setStartAt("");
    setSubmitAt("");
    setSubmitStatus("idle");
    setCurrent(1);
    saveQuestion(1);
    setView("exam");
    window.scrollTo({ top: 0 });
  }, []);

  const handleNewStudent = useCallback(() => {
    resetExam();
    setAnswers({});
    setSubmitted(false);
    setAttemptId("");
    setStartAt("");
    setSubmitAt("");
    setSubmitStatus("idle");
    setCurrent(1);
    saveQuestion(1);
    setName("");
    saveName("");
    setView("welcome");
    window.scrollTo({ top: 0 });
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      saveMuted(!m);
      return !m;
    });
  }, []);

  return (
    <div className="min-h-screen bg-[#f5f2ec]">
      <TopBar
        name={name}
        muted={muted}
        onToggleMute={toggleMute}
        onTeacher={goTeacher}
        onHome={goHome}
      />

      {view === "welcome" && (
        <>
          <Welcome savedName={name} hasProgress={hasProgress} onStart={handleStart} />
          <ContactFooter onTeacher={goTeacher} />
        </>
      )}

      {view === "exam" && (
        <>
          <ExamScreen
            answers={answers}
            current={current}
            onCurrent={handleCurrent}
            update={handleUpdate}
            onSubmit={handleSubmit}
          />
          <ContactFooter onTeacher={goTeacher} />
        </>
      )}

      {view === "results" && score && (
        <>
          <ResultsPage
            name={name}
            score={score}
            submitStatus={submitStatus}
            onResend={handleResend}
            onRestart={handleRestart}
            onNewStudent={handleNewStudent}
          />
          <ContactFooter onTeacher={goTeacher} />
        </>
      )}

      {view === "teacher" && <TeacherArea onBack={backFromTeacher} />}

      {/* print-only contact line for results */}
      <div className="hidden print-block mx-auto max-w-5xl px-5 pb-6 text-center text-[12px] text-slate-500">
        Engineer Somer Shaheen · Phone: 0930215022 · WhatsApp: https://wa.me/963930215022
      </div>
    </div>
  );
}
