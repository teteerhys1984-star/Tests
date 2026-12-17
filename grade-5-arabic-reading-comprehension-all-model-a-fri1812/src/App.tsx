import { useCallback, useEffect, useRef, useState } from "react";
import { Exam } from "./components/Exam";
import { Results } from "./components/Results";
import { Start } from "./components/Start";
import { SubmitReview } from "./components/SubmitReview";
import { Teacher } from "./components/Teacher";
import { QUESTIONS } from "./data/questions";
import { gradeExam } from "./lib/grade";
import { playStart, playSubmit } from "./lib/sound";
import {
  addAttempt,
  clearLastSendStatus,
  emptyState,
  isMuted,
  loadLastSendStatus,
  loadState,
  saveLastSendStatus,
  saveState,
  setMuted,
  type ExamState,
} from "./lib/store";
import { buildReport } from "./lib/render";
import {
  buildPayload,
  newAttemptId,
  retryPending,
  sendWithRetry,
  type SendStatus,
  type SubmissionPayload,
} from "./lib/submit";

function useHash() {
  const [h, setH] = useState(() => window.location.hash);
  useEffect(() => {
    const f = () => setH(window.location.hash);
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  return h;
}

function Student() {
  const [st, setSt] = useState<ExamState>(() => loadState());
  const [muted, setMute] = useState(() => isMuted());
  const [sendStatus, setSendStatus] = useState<SendStatus>("idle");
  const sending = useRef<SubmissionPayload | null>(null);
  const outbox = useRef<SubmissionPayload | null>(null);

  useEffect(() => saveState(st), [st]);

  /* ---------- إرسال النتيجة إلى المعلّم (لا يمسّ صفحة النتيجة ولا ملف التقرير) ---------- */
  const dispatch = useCallback((payload: SubmissionPayload) => {
    if (sending.current === payload) return;
    sending.current = payload;
    setSendStatus("sending");
    void sendWithRetry(payload).then((ok) => {
      if (sending.current === payload) sending.current = null;
      saveLastSendStatus(ok ? "success" : "failed");
      setSendStatus(ok ? "success" : "failed");
    });
  }, []);

  /* عند فتح الصفحة: إعادة إرسال ما تبقّى معلّقاً لهذا الاختبار بصمت،
     وإظهار آخر حالة مؤكَّدة إن وُجدت. */
  useEffect(() => {
    const last = loadLastSendStatus();
    if (last) setSendStatus(last);
    void retryPending().then((n) => {
      if (n > 0) setSendStatus("success");
      else if (!loadLastSendStatus()) setSendStatus((s) => (s === "sending" ? "failed" : s));
    });
  }, []);

  const toggleMute = () => {
    const m = !muted;
    setMuted(m);
    setMute(m);
  };

  const start = (name: string) => {
    setSt((s) => ({
      ...s,
      name,
      phase: "exam",
      startAt: s.startAt && s.answers && Object.keys(s.answers).length > 0 ? s.startAt : new Date().toISOString(),
    }));
    playStart();
    window.scrollTo(0, 0);
  };

  const answer = useCallback((branchId: number, idx: number, v: string) => {
    setSt((s) => {
      const br = QUESTIONS.flatMap((q) => q.branches).find((b) => b.id === branchId)!;
      const cur = [...(s.answers[String(branchId)] ?? [])];
      while (cur.length < br.blanks.length) cur.push("");
      cur[idx] = v;
      return { ...s, answers: { ...s.answers, [String(branchId)]: cur } };
    });
  }, []);

  const go = (q: number) => setSt((s) => ({ ...s, q: Math.max(0, Math.min(QUESTIONS.length - 1, q)) }));

  /* ---------- التسليم: مراجعة أولاً ثم تصحيح وتقرير وإرسال ---------- */
  const openReview = () => {
    setSt((s) => ({ ...s, phase: "review" }));
    window.scrollTo(0, 0);
  };
  const closeReview = () => {
    setSt((s) => ({ ...s, phase: "exam" }));
    window.scrollTo(0, 0);
  };

  const submit = () => {
    const submitAt = new Date().toISOString();
    const attemptId = newAttemptId();
    const res = gradeExam(QUESTIONS, st.answers);
    const att = addAttempt({ name: st.name, answers: st.answers, total: res.total, percent: res.percent, counts: res.counts });
    const reportText = buildReport(st.name, st.answers, res);
    const payload = buildPayload({
      attemptId,
      studentName: st.name,
      startAt: new Date(st.startAt ?? submitAt),
      submitAt: new Date(submitAt),
      answers: st.answers,
      reportText,
    });
    outbox.current = payload;
    // حفظ حالة التسليم قبل أي شبكة: الصفحة تُعاد لتجدها
    setSt((s) => ({ ...s, phase: "result", submitAt, sheetAttemptId: attemptId, attemptId: att.id }));
    playSubmit();
    window.scrollTo(0, 0);
    dispatch(payload);
  };

  /* إعادة الإرسال بالحمولة نفسها والمعرّف نفسه (لا محاولة جديدة) */
  const resend = () => {
    if (sending.current) return;
    if (outbox.current) {
      dispatch(outbox.current);
      return;
    }
    // بعد إعادة تحميل الصفحة: تُعاد بناء الحمولة من الحالة المحفوظة بالمعرّف نفسه
    if (!st.sheetAttemptId || !st.submitAt) return;
    const payload = buildPayload({
      attemptId: st.sheetAttemptId,
      studentName: st.name,
      startAt: new Date(st.startAt ?? st.submitAt),
      submitAt: new Date(st.submitAt),
      answers: st.answers,
      reportText: buildReport(st.name, st.answers, gradeExam(QUESTIONS, st.answers)),
    });
    outbox.current = payload;
    dispatch(payload);
  };

  const restart = () => {
    clearLastSendStatus();
    outbox.current = null;
    setSendStatus("idle");
    setSt(emptyState());
    window.scrollTo(0, 0);
  };

  if (st.phase === "result")
    return <Results name={st.name} answers={st.answers} onRestart={restart} sendStatus={sendStatus} onResend={resend} />;
  if (st.phase === "review")
    return <SubmitReview answers={st.answers} onEdit={(i) => { go(i); closeReview(); }} onBack={closeReview} onSubmit={submit} />;
  if (st.phase === "exam")
    return (
      <Exam answers={st.answers} q={st.q} muted={muted} onMute={toggleMute} onAnswer={answer} onGo={go} onSubmit={openReview} />
    );
  return <Start name={st.name} hasProgress={Object.keys(st.answers).length > 0} muted={muted} onMute={toggleMute} onStart={start} />;
}

export default function App() {
  const hash = useHash();
  if (hash.startsWith("#/teacher")) return <Teacher />;
  return <Student />;
}
