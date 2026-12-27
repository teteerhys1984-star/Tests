import { useCallback, useEffect, useMemo, useState } from "react";
import { ContactTop, Footer, Header, type Screen } from "./components/Chrome";
import { Cover } from "./pages/Cover";
import { Exam } from "./pages/Exam";
import { Review } from "./pages/Review";
import { Results } from "./pages/Results";
import { Teacher } from "./pages/Teacher";
import { items, partId, type Item } from "./data/exam";
import { gradeExam, makeResult, type Answers } from "./lib/grade";
import { buildReport, downloadText, safeFileName } from "./lib/report";
import {
  isMuted,
  loadAttempts,
  loadState,
  saveState,
  setMuted,
  upsertAttempt,
  emptyState,
  type Attempt,
  type ExamState,
} from "./lib/storage";
import { playStart, playSubmit } from "./lib/sound";
import {
  buildPayload,
  newAttemptId,
  pendingPayloads,
  resendPending,
  retryPending,
  sendWithRetry,
  type SendStatus,
  type SubmissionPayload,
} from "./lib/submit";

const scrollTop = () => window.scrollTo({ top: 0, behavior: "auto" });

export default function App() {
  const [state, setState] = useState<ExamState>(loadState);
  const [screen, setScreen] = useState<Screen>(() => {
    if (state.phase === "review") return "review";
    if (state.phase === "exam") return "exam";
    if (state.phase === "done" && state.lastAttemptId) return "result";
    return "home";
  });
  const [mute, setMute] = useState(isMuted);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [attempts, setAttempts] = useState<Attempt[]>(loadAttempts);
  const [teacherAttempt, setTeacherAttempt] = useState<Attempt | null>(null);
  const [draft, setDraft] = useState<number[][] | null>(null);
  const [saved, setSaved] = useState(false);
  const [sendStatus, setSendStatus] = useState<SendStatus>("idle");
  const [pending, setPending] = useState<SubmissionPayload[]>(() =>
    pendingPayloads().map((p) => p.payload),
  );
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);

  useEffect(() => {
    saveState(state);
  }, [state]);

  // إعادة الإرسال التلقائي للحمولات المعلّقة عند فتح الاختبار (بالـ attemptId نفسه)
  useEffect(() => {
    void retryPending().then(() => {
      setPending(pendingPayloads().map((p) => p.payload));
    });
  }, []);

  const studentAttempt = useMemo(
    () => attempts.find((a) => a.id === state.lastAttemptId) ?? null,
    [attempts, state.lastAttemptId],
  );

  const studentResult = useMemo(
    () => (studentAttempt ? makeResult(studentAttempt.criteria, studentAttempt.answers) : null),
    [studentAttempt],
  );

  const teacherResult = useMemo(
    () => (teacherAttempt && draft ? makeResult(draft, teacherAttempt.answers) : null),
    [teacherAttempt, draft],
  );

  const go = useCallback((i: number) => {
    setState((s) => ({ ...s, idx: i, phase: "exam" }));
    setScreen("exam");
    scrollTop();
  }, []);

  const answer = useCallback((item: Item, value: string[]) => {
    setState((s) => {
      const answers: Answers = { ...s.answers };
      item.fields.forEach((_, j) => {
        const id = partId(item.n, j);
        if (value[j]) answers[id] = value[j].slice(0, 500);
        else delete answers[id];
      });
      return { ...s, answers };
    });
  }, []);

  const start = () => {
    if (!state.name.trim()) {
      setError("أدخل اسم الطالب");
      return;
    }
    setError("");
    playStart();
    setState((s) => ({
      ...s,
      name: s.name.trim(),
      phase: "exam",
      idx: 0,
      startAt: s.startAt || new Date().toISOString(),
      attemptId: undefined,
      submittedAt: undefined,
      lastAttemptId: undefined,
    }));
    setScreen("exam");
    scrollTop();
  };

  const toReview = () => {
    setState((s) => ({ ...s, phase: "review" }));
    setScreen("review");
    scrollTop();
  };

  const home = () => {
    setState((s) => ({ ...emptyState(), lastAttemptId: s.lastAttemptId }));
    setScreen("home");
    setTeacherAttempt(null);
    setDraft(null);
    setSendStatus("idle");
    scrollTop();
  };

  const submit = async () => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const submitAt = new Date();
      const startAt = new Date(state.startAt ?? submitAt.toISOString());
      const result = gradeExam(state.answers);
      const attemptId = state.attemptId ?? newAttemptId();
      const attempt: Attempt = {
        id: attemptId,
        name: state.name || "طالب",
        answers: state.answers,
        criteria: result.items.map((r) => r.criteria.slice()),
        startAt: startAt.toISOString(),
        submittedAt: submitAt.toISOString(),
      };
      upsertAttempt(attempt);
      setAttempts(loadAttempts());
      setState((s) => ({
        ...s,
        phase: "done",
        attemptId,
        submittedAt: submitAt.toISOString(),
        lastAttemptId: attemptId,
      }));
      playSubmit();
      setScreen("result");
      scrollTop();
      setSendStatus("sending");

      const reportText = buildReport(attempt.name, attempt.answers, result);
      const payload = buildPayload({
        attemptId,
        studentName: attempt.name,
        startAt,
        submitAt,
        answers: attempt.answers,
        result,
        reportText,
      });
      void sendWithRetry(payload).then((ok) => {
        setSendStatus(ok ? "success" : "failed");
        setPending(pendingPayloads().map((p) => p.payload));
      });
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setResending(true);
    setResent(false);
    let ok = true;
    for (const { payload } of pendingPayloads()) {
      const done = await resendPending(payload);
      ok = done && ok;
    }
    setPending(pendingPayloads().map((p) => p.payload));
    setResending(false);
    setResent(ok);
    setSendStatus(ok ? "success" : "failed");
  };

  const toggleMute = () => {
    setMuted(!mute);
    setMute(!mute);
  };

  const download = (name: string, answers: Answers, result: ReturnType<typeof gradeExam>) => {
    downloadText(`نتيجة-${safeFileName(name)}.txt`, buildReport(name, answers, result));
  };

  const openTeacherAttempt = (a: Attempt) => {
    setTeacherAttempt(a);
    setDraft(a.criteria.map((r) => r.slice()));
    setSaved(false);
    setScreen("result");
    scrollTop();
  };

  const saveTeacher = () => {
    if (!teacherAttempt || !draft) return;
    const updated: Attempt = { ...teacherAttempt, criteria: draft.map((r) => r.slice()) };
    upsertAttempt(updated);
    setAttempts(loadAttempts());
    setTeacherAttempt(updated);
    setSaved(true);
  };

  const score = (itemIndex: number, criterion: number, value: number) => {
    setDraft((d) => {
      if (!d) return d;
      const next = d.map((r) => r.slice());
      next[itemIndex][criterion] = value;
      return next;
    });
  };

  return (
    <>
      <ContactTop />
      <Header
        screen={screen}
        muted={mute}
        onMute={toggleMute}
        onHome={home}
        onTeacher={() => {
          setScreen("teacher");
          scrollTop();
        }}
      />

      {screen === "home" && (
        <Cover
          value={state.name}
          onValue={(v) => setState((s) => ({ ...s, name: v.slice(0, 90) }))}
          onSubmit={start}
          error={error}
          busy={busy}
          pending={pending}
          onResend={resend}
          sending={resending}
          sent={resent}
        />
      )}

      {screen === "exam" && (
        <Exam
          name={state.name}
          answers={state.answers}
          idx={Math.min(state.idx, items.length - 1)}
          onAnswer={answer}
          onGo={go}
          onReview={toReview}
        />
      )}

      {screen === "review" && (
        <Review
          name={state.name}
          answers={state.answers}
          busy={busy}
          onGo={go}
          onBack={() => go(Math.min(state.idx, items.length - 1))}
          onSubmit={submit}
        />
      )}

      {screen === "result" && teacherAttempt && teacherResult && draft && (
        <Results
          name={teacherAttempt.name}
          answers={teacherAttempt.answers}
          result={teacherResult}
          teacherMode
          onScore={score}
          onSave={saveTeacher}
          onDownload={() => download(teacherAttempt.name, teacherAttempt.answers, teacherResult)}
          onHome={home}
          saved={saved}
          onBackToTeacher={() => {
            setTeacherAttempt(null);
            setDraft(null);
            setScreen("teacher");
            scrollTop();
          }}
          busy={busy}
        />
      )}

      {screen === "result" && !teacherAttempt && studentAttempt && studentResult && (
        <Results
          name={studentAttempt.name}
          answers={studentAttempt.answers}
          result={studentResult}
          onDownload={() => download(studentAttempt.name, studentAttempt.answers, studentResult)}
          onHome={home}
          sendStatus={sendStatus}
          onResend={resend}
          busy={busy || resending}
        />
      )}

      {screen === "result" && !teacherAttempt && !studentAttempt && (
        <main className="workspace">
          <div className="paper">
            <h2>لا توجد نتيجة محفوظة على هذا الجهاز</h2>
            <p style={{ color: "var(--muted)" }}>ابدأ الاختبار أو افتح منطقة المعلم لعرض المحاولات.</p>
          </div>
        </main>
      )}

      {screen === "teacher" && (
        <Teacher attempts={attempts} onSelect={openTeacherAttempt} onBackHome={home} />
      )}

      <Footer />
    </>
  );
}
