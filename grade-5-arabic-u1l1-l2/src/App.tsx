/**
 * هيكل التطبيق: البداية ← الاختبار ← مراجعة الإجابات ← النتيجة، مع بوابة المعلم.
 *
 * الواجهة كلها (الشاشات والأنماط والخطوط والألوان والرسومات) هي واجهة المصدر
 * `5th-Arabic-new-U1-L1L2` نفسها؛ ولم يُضف إليها إلا ما يطلبه عقد المنصة:
 *  · حفظ واستعادة تقدم الطالب (localStorage بمفاتيح EXAM_ID).
 *  · مراجعة الإجابات قبل التسليم (بلا كشف مفاتيح).
 *  · تصحيح آلي + نتائج تفصيلية لكل فرع وكل كلمة في الإعراب.
 *  · تقرير TXT عربي (UTF-8 مع BOM).
 *  · إرسال النتيجة إلى Google Sheets بعقد grade5-math-unit1 (3 محاولات، مهلة 30s،
 *    حفظ المعلّق، وإعادة الإرسال بـ attemptId نفسه).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ContactBar from "./components/ContactBar";
import QuizScreen from "./components/QuizScreen";
import ResultsScreen from "./components/ResultsScreen";
import ReviewScreen from "./components/ReviewScreen";
import StartScreen from "./components/StartScreen";
import TeacherArea from "./components/TeacherArea";
import { EXAM_TITLE } from "./config";
import { DISPLAY_ORDER } from "./data/questions";
import { gradeTest } from "./lib/grade";
import { buildReportText, downloadTxtReport } from "./lib/report";
import * as sound from "./lib/sound";
import * as store from "./lib/storage";
import type { StoredAttempt } from "./lib/storage";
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

type View = "start" | "quiz" | "review" | "results" | "teacher";

function freshAttempt(name: string): StoredAttempt {
  return {
    attemptId: newAttemptId(),
    studentName: name.trim(),
    order: [...DISPLAY_ORDER],
    answers: {},
    current: 0,
    submitted: false,
    startedAt: Date.now(),
    submittedAt: null,
  };
}

/** إعادة الإرسال التلقائي عند الفتح مرة واحدة فقط لكل تحميل — بلا إرسال مزدوج. */
let autoFlushOnce = false;

export default function App() {
  const [view, setView] = useState<View>("start");
  const [returnTo, setReturnTo] = useState<View>("start");

  const [attempt, setAttempt] = useState<StoredAttempt | null>(() =>
    store.storage.loadCurrent()
  );
  const [attempts, setAttempts] = useState<StoredAttempt[]>(() =>
    store.storage.loadArchive()
  );
  const [nameDraft, setNameDraft] = useState<string>("");
  const [muted, setMuted] = useState<boolean>(
    () =>
      store.storage.loadSettings<{ muted: boolean }>({ muted: false }).muted
  );
  const [sendStatus, setSendStatus] = useState<SendStatus>("idle");
  const [sendPending, setSendPending] = useState(false);
  const restored = useRef(false);

  const questions = useMemo(
    () => store.questionsFor(attempt?.order ?? DISPLAY_ORDER),
    [attempt?.order]
  );

  /* ---------- استعادة المحاولة المحفوظة ---------- */
  useEffect(() => {
    const a = store.storage.loadCurrent();
    if (!a || restored.current) return;
    restored.current = true;
    setAttempt(a);
    setNameDraft(a.studentName);
    if (a.submitted) setView("results");
  }, []);

  /* ---------- إعادة إرسال ما بقي معلّقًا من زيارة سابقة (بصمت) ---------- */
  useEffect(() => {
    if (autoFlushOnce) return;
    autoFlushOnce = true;
    void retryPending();
  }, []);

  /* ---------- رابط مباشر لمنطقة المعلم (#teacher) ---------- */
  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === "#teacher") setView("teacher");
    };
    onHash();
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  /* ---------- الصوت ---------- */
  const toggleMute = () => {
    setMuted((m) => {
      const next = !m;
      store.storage.saveSettings({ muted: next });
      return next;
    });
  };

  /* ---------- إرسال النتيجة ---------- */
  const sendPayload = useCallback((payload: SubmissionPayload) => {
    store.storage.saveLastPayload(payload);
    // حفظ مسبق تحت pending:<EXAM_ID>:<attemptId> فلا تضيع النتيجة لو أُغلق التبويب
    queuePendingPayload(payload);
    setSendStatus("sending");
    void sendWithRetry(payload).then((ok) => {
      setSendPending(!ok);
      setSendStatus(ok ? "success" : "failed");
    });
  }, []);

  /** حمولة المحاولة من دوالّ التصحيح والتقرير نفسها. */
  const payloadOf = useCallback(
    (a: StoredAttempt, sendState: "success" | "failed" | "pending" | "unknown") => {
      const qs = store.questionsFor(a.order);
      const result = a.result ?? gradeTest(qs, a.answers);
      const startAt = new Date(a.startedAt);
      const submitAt = new Date(a.submittedAt ?? Date.now());
      return buildPayload({
        attemptId: a.attemptId,
        studentName: a.studentName,
        startAt,
        submitAt,
        order: a.order,
        answers: a.answers,
        reportText: buildReportText(
          result,
          {
            studentName: a.studentName,
            startAt,
            submitAt,
            attemptId: a.attemptId,
            sendState,
          },
          qs
        ),
      });
    },
    []
  );

  /* ---------- سير الاختبار ---------- */
  const start = (name: string) => {
    const a = freshAttempt(name);
    store.storage.saveCurrent(a);
    setAttempt(a);
    setSendStatus("idle");
    setSendPending(false);
    setView("quiz");
    sound.safePlay("start", muted);
    window.scrollTo({ top: 0 });
  };

  const resume = () => {
    setView(attempt?.submitted ? "results" : "quiz");
    sound.safePlay("start", muted);
    window.scrollTo({ top: 0 });
  };

  const answer = (qid: string, value: any) => {
    setAttempt((prev) => {
      if (!prev || prev.submitted) return prev;
      const next: StoredAttempt = {
        ...prev,
        answers: { ...prev.answers, [qid]: value },
      };
      store.storage.saveCurrent(next);
      return next;
    });
  };

  const goCurrent = (i: number) => {
    const clamped = Math.min(Math.max(i, 0), questions.length - 1);
    setAttempt((prev) => {
      if (!prev || prev.submitted || prev.current === clamped) return prev;
      const next = { ...prev, current: clamped };
      store.storage.saveCurrent(next);
      return next;
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submit = () => {
    if (!attempt || attempt.submitted) return;
    const result = gradeTest(questions, attempt.answers);
    const done: StoredAttempt = {
      ...attempt,
      submitted: true,
      submittedAt: Date.now(),
      result,
    };
    store.storage.saveCurrent(done);
    setAttempt(done);
    setAttempts(store.storage.pushArchive(done));
    sound.safePlay("submit", muted);
    setView("results");
    window.scrollTo({ top: 0 });
    sendPayload(payloadOf(done, "unknown"));
  };

  const restart = () => {
    store.storage.clearCurrent();
    setAttempt(null);
    setSendStatus("idle");
    setSendPending(false);
    setView("start");
    window.scrollTo({ top: 0 });
  };

  /* ---------- تقرير TXT ---------- */
  const download = () => {
    if (!attempt || !attempt.result) return;
    const qs = store.questionsFor(attempt.order);
    downloadTxtReport(
      attempt.studentName,
      attempt.result,
      {
        studentName: attempt.studentName,
        startAt: new Date(attempt.startedAt),
        submitAt: new Date(attempt.submittedAt ?? Date.now()),
        attemptId: attempt.attemptId,
        sendState:
          sendStatus === "success"
            ? "success"
            : sendStatus === "failed"
              ? "failed"
              : sendPending
                ? "pending"
                : "unknown",
      },
      qs
    );
  };

  const resend = () => {
    if (!attempt) return;
    void resendPending(attempt.attemptId).then((ok) => {
      setSendPending(!ok);
      setSendStatus(ok ? "success" : "failed");
    });
  };

  /* ---------- منطقة المعلم ---------- */
  const openTeacher = () => {
    setReturnTo(view === "teacher" ? "start" : view);
    window.location.hash = "teacher";
    setView("teacher");
    window.scrollTo({ top: 0 });
  };

  const leaveTeacher = () => {
    window.history.replaceState(
      null,
      "",
      window.location.pathname + window.location.search
    );
    setView(returnTo === "teacher" ? "start" : returnTo);
  };

  /** هل للمحاولة الحالية حمولة معلّقة محفوظة؟ (لزر الإرسال عند فتح النتيجة من جديد) */
  useEffect(() => {
    if (view === "results" && attempt?.submitted) {
      setSendPending(isPending(attempt.attemptId));
    }
  }, [view, attempt?.submitted, attempt?.attemptId]);

  const elapsedMs = useMemo(
    () =>
      attempt?.submittedAt
        ? attempt.submittedAt - attempt.startedAt
        : Date.now() - (attempt?.startedAt ?? Date.now()),
    [attempt?.submittedAt, attempt?.startedAt]
  );

  useEffect(() => {
    document.title =
      view === "teacher"
        ? "منطقة المعلم – اختبار اللغة العربية"
        : view === "results"
          ? `النتائج – ${EXAM_TITLE}`
          : "اختبار اللغة العربية – الصف الخامس";
  }, [view]);

  const saved = attempt && !attempt.submitted ? attempt : null;

  return (
    <div className="flex min-h-screen flex-col bg-paper paper-grid">
      {view === "teacher" ? (
        <>
          <TeacherArea
            attempts={attempts}
            onDeleteAttempt={(i) => setAttempts(store.storage.deleteArchiveAt(i))}
            onRefresh={() => setAttempts(store.storage.loadArchive())}
            onPrint={() => window.print()}
            onExit={leaveTeacher}
          />
          <div className="flex-1" />
          <ContactBar />
        </>
      ) : view === "results" && attempt?.submitted && attempt.result ? (
        <>
          <ResultsScreen
            name={attempt.studentName || "طالبة"}
            questions={questions}
            result={attempt.result}
            attemptId={attempt.attemptId}
            elapsedMs={elapsedMs}
            sendStatus={sendStatus}
            sendPending={sendPending}
            onResend={resend}
            onDownload={download}
            onRestart={restart}
            onTeacher={openTeacher}
            muted={muted}
            onToggleMute={toggleMute}
          />
          <div className="flex-1" />
          <ContactBar />
        </>
      ) : view === "review" && attempt && !attempt.submitted ? (
        <>
          <ReviewScreen
            studentName={attempt.studentName || "طالبة"}
            questions={questions}
            answers={attempt.answers}
            current={attempt.current}
            onBackToExam={(i) => {
              goCurrent(i);
              setView("quiz");
            }}
            onConfirmSubmit={submit}
          />
          <div className="flex-1" />
          <ContactBar />
        </>
      ) : view === "quiz" && attempt && !attempt.submitted ? (
        <>
          <QuizScreen
            studentName={attempt.studentName || "طالبة"}
            questions={questions}
            answers={attempt.answers}
            current={attempt.current}
            onCurrent={goCurrent}
            onAnswer={answer}
            onReview={() => setView("review")}
            muted={muted}
            onToggleMute={toggleMute}
          />
          <div className="flex-1" />
          <ContactBar />
        </>
      ) : (
        <>
          <StartScreen
            name={nameDraft}
            onName={setNameDraft}
            onStart={() => start(nameDraft)}
            onResume={saved ? resume : null}
            muted={muted}
            onToggleMute={toggleMute}
            onOpenTeacher={openTeacher}
          />
          <div className="flex-1" />
          <ContactBar />
        </>
      )}
    </div>
  );
}
