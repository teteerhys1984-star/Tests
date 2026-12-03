import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ExamScreen } from "./screens/ExamScreen";
import { Intro } from "./screens/Intro";
import { Results } from "./screens/Results";
import { Review } from "./screens/Review";
import { TeacherKey } from "./screens/TeacherKey";
import { EXAM_ID } from "./config";
import { QUESTIONS } from "./data/exam";
import { answeredSubCount, gradeExam, totalSubCount } from "./lib/grading";
import { buildReport, downloadReport } from "./lib/report";
import { playStartSound, playSubmitSound } from "./lib/sound";
import {
  buildPayload,
  newAttemptId,
  retryPending,
  sendWithRetry,
  type SendStatus,
  type SubmissionPayload,
} from "./lib/submit";
import {
  clearState,
  emptyState,
  elapsedMs,
  loadState,
  saveState,
  type PersistedState,
} from "./lib/storage";

const MUTE_KEY = `${EXAM_ID}.muted`;

function loadMuted(): boolean {
  try {
    return window.localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

export default function App() {
  const initial = useMemo(() => loadState() ?? emptyState(), []);
  const [state, setState] = useState<PersistedState>(initial);
  const [muted, setMuted] = useState<boolean>(() => loadMuted());
  const [teacherOpen, setTeacherOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [sendStatus, setSendStatus] = useState<SendStatus>("idle");
  const outbox = useRef<SubmissionPayload | null>(null);
  const sending = useRef<SubmissionPayload | null>(null);

  /* — عند تحميل التطبيق: إعادة إرسال النتائج المعلّقة من محاولات سابقة، بصمت — */
  useEffect(() => {
    void retryPending();
  }, []);

  /* — الحفظ التلقائي بعد كل تغيير (استعادة بعد التجديد) — */
  useEffect(() => {
    saveState(state);
  }, [state]);

  /* — استعادة الجلسة: إن كانت المحاولة جارية دون وقت مسجّل فنبدأ العدّ من الآن — */
  useEffect(() => {
    if ((state.phase === "exam" || state.phase === "review") && state.startEpoch === null) {
      setState((s) => ({ ...s, startEpoch: Date.now() }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* — نبض المؤقّت (يستمر في المراجعة أيضًا) — */
  useEffect(() => {
    if (state.phase !== "exam" && state.phase !== "review") return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [state.phase]);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      const next = !m;
      try {
        window.localStorage.setItem(MUTE_KEY, next ? "1" : "0");
      } catch {
        /* تجاهل */
      }
      return next;
    });
  }, []);

  const setAnswer = useCallback((subId: string, value: unknown) => {
    setState((s) => ({ ...s, answers: { ...s.answers, [subId]: value } }));
  }, []);

  const startExam = useCallback(
    (name: string) => {
      if (!muted) playStartSound();
      outbox.current = null;
      sending.current = null;
      setSendStatus("idle");
      setState((s) => ({
        ...s,
        phase: "exam",
        name,
        startEpoch: Date.now(),
        answers: {},
        submittedAt: null,
        result: null,
        currentQuestion: 0,
      }));
      setNow(Date.now());
      window.scrollTo({ top: 0, behavior: "auto" });
    },
    [muted]
  );

  const answered = useMemo(
    () => answeredSubCount(QUESTIONS, state.answers),
    [state.answers]
  );
  const total = useMemo(() => totalSubCount(QUESTIONS), []);

  /* — إرسال النتيجة إلى المعلّم في الخلفية (لا ينتظره شيء في الواجهة) — */
  const sendResult = useCallback((payload: SubmissionPayload) => {
    if (sending.current === payload) return;
    sending.current = payload;
    setSendStatus("sending");
    void sendWithRetry(payload).then((ok) => {
      if (sending.current === payload) sending.current = null;
      // تُهمل النتيجة إن بدأ الطالب محاولة جديدة في هذه الأثناء
      if (outbox.current === payload) setSendStatus(ok ? "success" : "failed");
    });
  }, []);

  const handleResend = useCallback(() => {
    if (outbox.current) sendResult(outbox.current);
  }, [sendResult]);

  /* — فتح شاشة المراجعة (زر «مراجعة وتسليم» في شاشة الاختبار) — */
  const openReview = useCallback(() => {
    setState((s) => ({ ...s, phase: "review" }));
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  /* — التسليم النهائي من شاشة المراجعة: تصحيح + تقرير + إرسال + صفحة النتيجة — */
  const submit = useCallback(() => {
    const submittedAt = Date.now();
    const frozen = { ...state.answers };
    const elapsed = elapsedMs(state, submittedAt);
    const result = gradeExam(state.name, QUESTIONS, frozen, elapsed, submittedAt);
    if (!muted) playSubmitSound();
    setState((s) => ({ ...s, phase: "results", result, submittedAt, answers: frozen }));
    window.scrollTo({ top: 0, behavior: "auto" });

    try {
      const startAt = new Date(state.startEpoch ?? submittedAt);
      const reportText = buildReport(result);
      const payload = buildPayload({
        attemptId: newAttemptId(),
        meta: {
          studentName: state.name,
          startAt,
          submitAt: new Date(submittedAt),
          elapsedMs: elapsed,
        },
        order: QUESTIONS,
        answers: frozen,
        reportText,
      });
      outbox.current = payload;
      sendResult(payload);
    } catch {
      outbox.current = null;
      setSendStatus("failed");
    }
  }, [state, muted, sendResult]);

  const retake = useCallback(() => {
    clearState();
    outbox.current = null;
    sending.current = null;
    setSendStatus("idle");
    setState(emptyState());
    setNow(Date.now());
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  const current = Math.min(Math.max(0, state.currentQuestion), QUESTIONS.length - 1);

  return (
    <>
      {state.phase === "intro" && (
        <Intro
          initialName={state.name}
          muted={muted}
          onToggleMute={toggleMute}
          onStart={startExam}
          onOpenTeacher={() => setTeacherOpen(true)}
        />
      )}

      {state.phase === "exam" && (
        <ExamScreen
          name={state.name}
          questions={QUESTIONS}
          answers={state.answers}
          setAnswer={setAnswer}
          current={current}
          setCurrent={(index) => {
            setState((s) => ({ ...s, currentQuestion: index }));
            window.scrollTo({ top: 0, behavior: "auto" });
          }}
          elapsed={elapsedMs(state, now)}
          answered={answered}
          total={total}
          canSubmit
          muted={muted}
          onToggleMute={toggleMute}
          onSubmit={openReview}
        />
      )}

      {state.phase === "review" && (
        <Review
          name={state.name}
          answers={state.answers}
          elapsed={elapsedMs(state, now)}
          onBack={() => {
            setState((s) => ({ ...s, phase: "exam" }));
            window.scrollTo({ top: 0, behavior: "auto" });
          }}
          onJump={(questionIndex) => {
            setState((s) => ({ ...s, phase: "exam", currentQuestion: questionIndex }));
            window.scrollTo({ top: 0, behavior: "auto" });
          }}
          onConfirm={submit}
        />
      )}

      {state.phase === "results" && state.result && (
        <Results
          result={state.result}
          sendStatus={sendStatus}
          onResend={handleResend}
          onDownload={() => downloadReport(state.result!)}
          onRetake={retake}
          onOpenTeacher={() => setTeacherOpen(true)}
        />
      )}

      {state.phase === "results" && !state.result && (
        <div className="mx-auto max-w-xl px-4 py-16 text-center">
          <p className="text-[#C3B5D0]">تعذّر عرض النتيجة المحفوظة.</p>
          <button
            type="button"
            onClick={retake}
            className="mt-4 min-h-12 rounded-xl bg-[#A879D8] px-5 py-3 font-semibold text-[#171024]"
          >
            بدء محاولة جديدة
          </button>
        </div>
      )}

      {teacherOpen && <TeacherKey onClose={() => setTeacherOpen(false)} />}
    </>
  );
}
