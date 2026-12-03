import { useCallback, useEffect, useState } from "react";
import { STORAGE_KEY } from "./config";
import { StartScreen } from "./components/StartScreen";
import { ExamScreen } from "./components/ExamScreen";
import { ReviewScreen } from "./components/ReviewScreen";
import { Results } from "./components/Results";
import { TeacherArea } from "./components/TeacherArea";
import { gradeExam, type Answers, isComplete } from "./lib/grade";
import { buildReport } from "./lib/report";
import {
  buildPayload,
  newAttemptId,
  retryPending,
  sendWithRetry,
  type SendStatus,
} from "./lib/submit";
import { playStart, playSubmit } from "./lib/sounds";

type Screen = "start" | "exam" | "review" | "results";

interface Saved {
  name: string;
  answers: Answers;
  startTs: number | null;
  submittedAt: number | null;
  /** معرّف المحاولة — يثبت عند إعادة الإرسال ليعتبر الخادم التكرار آمناً. */
  attemptId: string | null;
  muted: boolean;
  screen: Screen;
}

const KEY = STORAGE_KEY; // `grade-8-algebra-u1-u2:attempt-v1` — مستقل عن أي اختبار آخر

const EMPTY: Saved = {
  name: "",
  answers: {},
  startTs: null,
  submittedAt: null,
  attemptId: null,
  muted: false,
  screen: "start",
};

function load(): Saved {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<Saved>;
    if (!parsed || typeof parsed !== "object") return EMPTY;
    return {
      name: typeof parsed.name === "string" ? parsed.name : "",
      answers:
        parsed.answers && typeof parsed.answers === "object"
          ? (parsed.answers as Answers)
          : {},
      startTs: typeof parsed.startTs === "number" ? parsed.startTs : null,
      submittedAt:
        typeof parsed.submittedAt === "number" ? parsed.submittedAt : null,
      attemptId:
        typeof parsed.attemptId === "string" && parsed.attemptId
          ? parsed.attemptId
          : null,
      muted: !!parsed.muted,
      screen:
        parsed.screen === "exam" ||
        parsed.screen === "review" ||
        parsed.screen === "results"
          ? parsed.screen
          : "start",
    };
  } catch {
    return EMPTY;
  }
}

export default function App() {
  const [state, setState] = useState<Saved>(() => load());
  const [teacherOpen, setTeacherOpen] = useState(false);
  const [sendStatus, setSendStatus] = useState<SendStatus>("idle");

  // restore an interrupted attempt: the clock keeps running from the stored start
  useEffect(() => {
    setState((s) =>
      s.screen === "exam" && s.startTs === null
        ? { ...s, startTs: Date.now() }
        : s,
    );
  }, []);

  // إعادة بصمت إرسال أي نتيجة معلّقة من جلسة سابقة لهذا الاختبار فقط
  useEffect(() => {
    void retryPending();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage unavailable — keep the exam usable */
    }
  }, [state]);

  const setAnswer = useCallback((id: string, value: Answers[string]) => {
    setState((s) => ({ ...s, answers: { ...s.answers, [id]: value } }));
  }, []);

  const start = useCallback(() => {
    if (!state.name.trim()) return;
    if (!state.muted) playStart();
    setState((s) => ({
      ...s,
      screen: "exam",
      startTs: s.startTs ?? Date.now(),
      submittedAt: null,
      attemptId: null,
    }));
  }, [state.name, state.muted]);

  /** إرسال (أو إعادة إرسال) نتيجة محفوظة بنفس معرّف المحاولة. */
  const sendResult = useCallback(
    (saved: Saved, attemptId: string) => {
      if (saved.submittedAt === null) return;
      const startTs = saved.startTs ?? saved.submittedAt;
      const result = gradeExam(saved.answers);
      const reportText = buildReport({
        name: saved.name || "طالب",
        startTs,
        submittedAt: saved.submittedAt,
        answers: saved.answers,
        result,
      });
      const payload = buildPayload({
        attemptId,
        meta: {
          studentName: saved.name || "طالب",
          startedAt: startTs,
          submittedAt: saved.submittedAt,
          elapsedMs: saved.submittedAt - startTs,
        },
        answers: saved.answers,
        result,
        reportText,
      });
      setSendStatus("sending");
      void sendWithRetry(payload).then((ok) => setSendStatus(ok ? "success" : "failed"));
    },
    [],
  );

  const openReview = useCallback(() => {
    setState((s) => (s.screen === "exam" ? { ...s, screen: "review" } : s));
  }, []);

  const backToExam = useCallback(() => {
    setState((s) => (s.screen === "review" ? { ...s, screen: "exam" } : s));
  }, []);

  /** تأكيد التسليم من شاشة المراجعة: نتيجة فورية + إرسال إلى Google Sheets. */
  const confirmSubmit = useCallback(() => {
    if (state.screen !== "review") return;
    if (!isComplete(state.answers)) return;
    if (!state.muted) playSubmit();
    const submittedAt = Date.now();
    const attemptId = state.attemptId ?? newAttemptId();
    const next: Saved = { ...state, screen: "results", submittedAt, attemptId };
    setState(next);
    sendResult(next, attemptId);
  }, [state, sendResult]);

  /** زر إعادة الإرسال المستقل في صفحة النتيجة — نفس المعرّف والحمولة الحتمية. */
  const resend = useCallback(() => {
    if (state.screen !== "results" || state.submittedAt === null) return;
    const attemptId = state.attemptId ?? newAttemptId();
    const next: Saved = { ...state, attemptId };
    setState(next);
    sendResult(next, attemptId);
  }, [state, sendResult]);

  const toggleMute = useCallback(() => setState((s) => ({ ...s, muted: !s.muted })), []);

  const screen: Screen =
    state.screen === "exam" && state.startTs === null ? "start" : state.screen;

  return (
    <>
      {screen === "start" && (
        <StartScreen
          name={state.name}
          muted={state.muted}
          onName={(v) => setState((s) => ({ ...s, name: v }))}
          onStart={start}
          onToggleMute={toggleMute}
          onOpenTeacher={() => setTeacherOpen(true)}
        />
      )}

      {screen === "exam" && state.startTs !== null && (
        <ExamScreen
          name={state.name}
          answers={state.answers}
          startTs={state.startTs}
          muted={state.muted}
          onAnswer={setAnswer}
          onToggleMute={toggleMute}
          onSubmit={openReview}
        />
      )}

      {screen === "review" && state.startTs !== null && (
        <ReviewScreen
          name={state.name}
          answers={state.answers}
          startTs={state.startTs}
          onBack={backToExam}
          onConfirm={confirmSubmit}
        />
      )}

      {screen === "results" && state.submittedAt !== null && (
        <Results
          name={state.name || "طالب"}
          answers={state.answers}
          startTs={state.startTs ?? state.submittedAt}
          submittedAt={state.submittedAt}
          muted={state.muted}
          sendStatus={sendStatus}
          onResend={resend}
          onToggleMute={toggleMute}
          onOpenTeacher={() => setTeacherOpen(true)}
        />
      )}

      <TeacherArea open={teacherOpen} onClose={() => setTeacherOpen(false)} />
    </>
  );
}
