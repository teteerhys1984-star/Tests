/**
 * هيكل التطبيق: الترحيب ← الاختبار ← المراجعة ← النتيجة، مع بوابة المعلم.
 *
 * الواجهة كلها (الشاشات والأنماط والخطوط والألوان والرسومات) هي واجهة المصدر
 * `5th-Arabic-U1L1` نفسها؛ ولم يُضف إليها إلا ما يطلبه عقد المنصة:
 *  · حفظ واستعادة تقدم الطالب (localStorage بمفاتيح EXAM_ID).
 *  · مراجعة الإجابات قبل التسليم (بلا كشف مفاتيح).
 *  · تصحيح آلي + تصحيح يدوي من المعلم.
 *  · صفحة نتائج مفصّلة + تقرير TXT.
 *  · إرسال النتيجة إلى Google Sheets بعقد grade5-math-unit1 (3 محاولات، مهلة 30s،
 *    حفظ المعلّق، وإعادة الإرسال بـ attemptId نفسه).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FooterBar } from "./components/FooterBar";
import { IntroScreen } from "./components/IntroScreen";
import { PrintSheet } from "./components/PrintSheet";
import { ResultsScreen } from "./components/ResultsScreen";
import { ReviewScreen } from "./components/ReviewScreen";
import { TeacherScreen } from "./components/TeacherScreen";
import { TestScreen } from "./components/TestScreen";
import { QUESTIONS } from "./data/quiz";
import { defaultAnswer, gradeAttempt, type AnswerValue } from "./lib/grading";
import { downloadTxtReport, buildReportText } from "./lib/report";
import * as sound from "./lib/sound";
import * as store from "./lib/storage";
import {
  buildPayload,
  isPending,
  newAttemptId,
  queuePendingPayload,
  resendPending,
  retryPending,
  sendWithRetry,
  type SendStatus,
  type SubmissionPayload,
} from "./lib/submit";
import type { AttemptRecord, StoredAttempt } from "./lib/storage";

type Screen = "intro" | "test" | "review" | "results" | "teacher";

function freshAttempt(name: string): StoredAttempt {
  const answers: Record<string, AnswerValue> = {};
  const touched: Record<string, boolean> = {};
  for (const q of QUESTIONS) {
    for (const s of q.subParts) {
      answers[s.id] = defaultAnswer(s);
    }
  }
  return {
    attemptId: newAttemptId(),
    studentName: name.trim(),
    answers,
    touched,
    manualScores: {},
    current: 0,
    submitted: false,
    startedAt: Date.now(),
    submittedAt: null,
  };
}

/** إعادة الإرسال التلقائي عند الفتح مرة واحدة فقط لكل تحميل — بلا إرسال مزدوج. */
let autoFlushOnce = false;

export default function App() {
  const [attempt, setAttempt] = useState<StoredAttempt | null>(() => store.storage.loadCurrent());
  const [attempts, setAttempts] = useState<AttemptRecord[]>(() => store.storage.loadArchive());
  const [muted, setMuted] = useState<boolean>(() => {
    const m = store.storage.loadSettings<{ muted: boolean }>({ muted: false }).muted;
    sound.setMuted(m);
    return m;
  });
  const [printAnswers, setPrintAnswers] = useState(false);
  const [sendStatus, setSendStatus] = useState<SendStatus>("idle");
  const [sendPending, setSendPending] = useState(false);
  const outboxRef = useRef<SubmissionPayload | null>(null);
  const sendingRef = useRef<SubmissionPayload | null>(null);

  const [screen, setScreen] = useState<Screen>(() => {
    if (window.location.hash === "#teacher") return "teacher";
    const a = store.storage.loadCurrent();
    return a?.submitted ? "results" : "intro";
  });

  /* ---------- إعادة إرسال ما بقي معلّقًا من زيارة سابقة (بصمت) ---------- */
  useEffect(() => {
    if (autoFlushOnce) return;
    autoFlushOnce = true;
    void retryPending().then((n) => {
      if (n > 0 && attempt?.submitted) setSendPending(false);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === "#teacher") setScreen("teacher");
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  /* ---------- الصوت ---------- */
  const toggleMute = () => {
    setMuted((m) => {
      const next = !m;
      sound.setMuted(next);
      store.storage.saveSettings({ muted: next });
      return next;
    });
  };

  /* ---------- إرسال النتيجة ---------- */
  const sendPayload = useCallback((payload: SubmissionPayload) => {
    if (sendingRef.current === payload) return;
    sendingRef.current = payload;
    outboxRef.current = payload;
    store.storage.saveLastPayload(payload);
    // حفظ مسبق تحت pending:<EXAM_ID>:<attemptId> فلا تضيع النتيجة لو أُغلق التبويب
    queuePendingPayload(payload);
    setSendStatus("sending");
    void sendWithRetry(payload).then((ok) => {
      if (sendingRef.current === payload) sendingRef.current = null;
      if (outboxRef.current === payload) {
        setSendPending(!ok);
        setSendStatus(ok ? "success" : "failed");
      }
    });
  }, []);

  /** حمولة المحاولة من دوالّ التصحيح والتقرير نفسها. */
  const payloadOf = useCallback((a: StoredAttempt, sendState: "success" | "failed" | "pending" | "unknown") => {
    const submitAt = new Date(a.submittedAt ?? Date.now());
    const res = a.result ?? gradeAttempt(a.answers, a.touched, a.manualScores);
    const meta = {
      studentName: a.studentName,
      startAt: new Date(a.startedAt),
      submitAt,
      attemptId: a.attemptId,
      sendState,
    };
    return buildPayload({
      attemptId: a.attemptId,
      studentName: a.studentName,
      startAt: meta.startAt,
      submitAt,
      answers: a.answers,
      touched: a.touched,
      manualScores: a.manualScores,
      reportText: buildReportText(res, meta),
    });
  }, []);

  /* ---------- سير الاختبار ---------- */
  const startTest = (name: string) => {
    const a = freshAttempt(name);
    store.storage.saveCurrent(a);
    setAttempt(a);
    setSendStatus("idle");
    setSendPending(false);
    outboxRef.current = null;
    setScreen("test");
    sound.playStart();
  };

  const resumeTest = () => {
    setScreen(attempt?.submitted ? "results" : "test");
    sound.playStart();
  };

  const discardSaved = () => {
    store.storage.clearCurrent();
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
      store.storage.saveCurrent(next);
      return next;
    });
  };

  const onNavigate = (index: number) => {
    setAttempt((prev) => {
      if (!prev || prev.submitted || prev.current === index) return prev;
      const next = { ...prev, current: index };
      store.storage.saveCurrent(next);
      return next;
    });
  };

  const submit = () => {
    if (!attempt || attempt.submitted) return;
    const result = gradeAttempt(attempt.answers, attempt.touched, attempt.manualScores);
    const done: StoredAttempt = {
      ...attempt,
      submitted: true,
      submittedAt: Date.now(),
      result,
    };
    store.storage.saveCurrent(done);
    setAttempt(done);
    setAttempts(
      store.storage.pushArchive({
        ...done,
      })
    );
    sound.playSubmit();
    setScreen("results");
    sendPayload(payloadOf(done, "unknown"));
  };

  const newAttempt = () => {
    store.storage.clearCurrent();
    setAttempt(null);
    setSendStatus("idle");
    setSendPending(false);
    outboxRef.current = null;
    setScreen("intro");
  };

  /* ---------- منطقة المعلم ---------- */
  const goTeacher = () => {
    window.location.hash = "teacher";
    setScreen("teacher");
  };

  const leaveTeacher = () => {
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    setScreen(attempt?.submitted ? "results" : "intro");
  };

  const deleteAttemptAt = (index: number) => setAttempts(store.storage.deleteArchiveAt(index));
  const clearAllAttempts = () => setAttempts(store.storage.clearArchive());

  const handlePrint = (withAnswers: boolean) => {
    setPrintAnswers(withAnswers);
    setTimeout(() => window.print(), 150);
  };

  /* ---------- تقرير TXT ---------- */
  const onDownload = () => {
    if (!attempt || !attempt.result) return;
    downloadTxtReport(attempt.studentName, attempt.result, {
      studentName: attempt.studentName,
      startAt: new Date(attempt.startedAt),
      submitAt: new Date(attempt.submittedAt ?? Date.now()),
      attemptId: attempt.attemptId,
      sendState: sendStatus === "success" ? "success" : sendStatus === "failed" ? "failed" : sendPending ? "pending" : "unknown",
    });
  };

  const onResend = () => {
    if (!attempt) return;
    void resendPending(attempt.attemptId).then((ok) => {
      if (ok) {
        setSendPending(false);
        setSendStatus("success");
      } else {
        setSendPending(true);
        setSendStatus("failed");
      }
    });
  };

  /** هل للمحاولة الحالية حمولة معلّقة محفوظة؟ (لزر الإرسال عند فتح النتيجة من جديد) */
  useEffect(() => {
    if (screen === "results" && attempt?.submitted) {
      setSendPending(isPending(attempt.attemptId));
    }
  }, [screen, attempt?.submitted, attempt?.attemptId]);

  const elapsedMs = useMemo(
    () =>
      attempt?.submittedAt
        ? attempt.submittedAt - attempt.startedAt
        : Date.now() - (attempt?.startedAt ?? Date.now()),
    [attempt?.submittedAt, attempt?.startedAt]
  );

  return (
    <div className="flex min-h-screen flex-col font-body text-ink">
      <div className="ambient-bg" aria-hidden="true" />

      <div className="flex min-h-screen flex-1 flex-col print:hidden">
        {screen === "intro" && (
          <IntroScreen
            saved={attempt?.submitted ? null : attempt}
            onStart={startTest}
            onResume={resumeTest}
            onDiscardSaved={discardSaved}
          />
        )}

        {screen === "test" && attempt && !attempt.submitted && (
          <TestScreen
            attempt={attempt}
            muted={muted}
            onToggleMute={toggleMute}
            onAnswer={onAnswer}
            onNavigate={onNavigate}
            onReview={() => setScreen("review")}
            onExit={() => setScreen("intro")}
          />
        )}

        {screen === "review" && attempt && !attempt.submitted && (
          <ReviewScreen
            attempt={attempt}
            onBackToExam={(index) => {
              onNavigate(index);
              setScreen("test");
            }}
            onConfirmSubmit={submit}
          />
        )}

        {screen === "results" && attempt?.submitted && attempt.result && (
          <ResultsScreen
            name={attempt.studentName}
            result={attempt.result}
            attemptId={attempt.attemptId}
            elapsedMs={elapsedMs}
            sendStatus={sendStatus}
            sendPending={sendPending}
            onResend={onResend}
            onDownload={onDownload}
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

        {screen !== "test" && screen !== "review" && <FooterBar onTeacher={goTeacher} />}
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
