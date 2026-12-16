import { useCallback, useEffect, useRef, useState } from "react";
import Home from "./pages/Home";
import Exam from "./pages/Exam";
import Results from "./pages/Results";
import Teacher from "./pages/Teacher";
import ReviewSubmit from "./pages/ReviewSubmit";
import { BrandHeader } from "./components/Chrome";
import ContactBar from "./components/ContactBar";
import { emptyState, loadState, newId, saveState, upsertAttempt, type ExamState } from "./lib/storage";
import { playStart, playSubmit } from "./lib/sound";
import { buildPayload, retryPending, sendWithRetry, type SendStatus, type SubmissionPayload } from "./lib/submit";
import { gradeExam } from "./lib/grade";
import { buildReport } from "./lib/report";

function useHash() {
  const [h, setH] = useState(window.location.hash);
  useEffect(() => {
    const f = () => setH(window.location.hash);
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  return h;
}

function Student() {
  const [st, setSt] = useState<ExamState>(() => loadState());
  const [sendStatus, setSendStatus] = useState<SendStatus>("idle");
  const stRef = useRef(st);
  stRef.current = st;

  useEffect(() => {
    saveState(st);
  }, [st]);

  // إعادة الإرسال التلقائي للحمولات المعلّقة عند فتح الاختبار (بالـ attemptId نفسه)
  useEffect(() => {
    void retryPending();
  }, []);

  const start = useCallback(() => {
    playStart();
    setSt((s) => ({
      ...s,
      name: s.name.trim(),
      phase: "exam",
      q: s.phase === "exam" ? s.q : 0,
      startAt: s.startAt || new Date().toISOString(),
      attemptId: undefined,
      submittedAt: undefined,
      payload: undefined,
    }));
    setSendStatus("idle");
  }, []);

  /** زر «تسليم الاختبار» في شاشة الأسئلة ينقل إلى المراجعة قبل التسليم. */
  const toReview = useCallback(() => {
    setSt((s) => ({ ...s, phase: "review" }));
    window.scrollTo({ top: 0 });
  }, []);

  const backToExam = useCallback(() => {
    setSt((s) => ({ ...s, phase: "exam" }));
    window.scrollTo({ top: 0 });
  }, []);

  const editQuestion = useCallback((index: number) => {
    setSt((s) => ({ ...s, phase: "exam", q: index }));
    window.scrollTo({ top: 0 });
  }, []);

  const submit = useCallback(async () => {
    playSubmit();
    const s = stRef.current;
    const submitAt = new Date();
    const startAt = s.startAt ? new Date(s.startAt) : submitAt;
    const id = s.attemptId ?? newId();
    upsertAttempt({ id, name: s.name, answers: s.answers, submittedAt: submitAt.toISOString() });
    setSt({ ...s, phase: "done", attemptId: id, submittedAt: submitAt.toISOString() });
    window.scrollTo({ top: 0 });
    try {
      const mod = await import("./data/key");
      const result = gradeExam(s.answers, mod.PART_KEY);
      const reportText = buildReport(s.name, s.answers, result, mod.PART_KEY, mod.BRANCH_KEY);
      const payload: SubmissionPayload = buildPayload({
        attemptId: id,
        studentName: s.name,
        startAt,
        submitAt,
        answers: s.answers,
        result,
        reportText,
        meta: mod.META,
        keys: mod.PART_KEY,
      });
      setSt((prev) => ({ ...prev, payload }));
      setSendStatus("sending");
      const ok = await sendWithRetry(payload);
      setSendStatus(ok ? "success" : "failed");
    } catch {
      setSendStatus("failed");
    }
  }, []);

  const resend = useCallback(() => {
    const p = stRef.current.payload;
    if (!p) return;
    setSendStatus("sending");
    void sendWithRetry(p).then((ok) => setSendStatus(ok ? "success" : "failed"));
  }, []);

  const fresh = useCallback(() => {
    setSt({ ...emptyState() });
    setSendStatus("idle");
    window.scrollTo({ top: 0 });
  }, []);

  if (st.phase === "home") {
    return <Home name={st.name} setName={(name) => setSt((s) => ({ ...s, name }))} onStart={start} />;
  }

  if (st.phase === "exam") {
    return (
      <Exam
        name={st.name}
        answers={st.answers}
        q={st.q}
        setQ={(q) => setSt((s) => ({ ...s, q }))}
        setAnswer={(id, v) => setSt((s) => ({ ...s, answers: { ...s.answers, [id]: v } }))}
        onSubmit={toReview}
      />
    );
  }

  if (st.phase === "review") {
    return (
      <ReviewSubmit
        name={st.name}
        answers={st.answers}
        onEdit={editQuestion}
        back={backToExam}
        onConfirm={() => void submit()}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <BrandHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-3 py-5 sm:px-4">
        <Results
          name={st.name}
          answers={st.answers}
          onNew={fresh}
          sendStatus={sendStatus}
          onResend={resend}
          canResend={!!st.payload}
        />
      </main>
      <ContactBar />
    </div>
  );
}

export default function App() {
  const hash = useHash();
  if (hash.startsWith("#/teacher")) return <Teacher />;
  return <Student />;
}
