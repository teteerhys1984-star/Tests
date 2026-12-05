/**
 * هيكل التطبيق: الترحيب ← الاختبار ← المراجعة ← النتيجة، مع بوابة المعلم.
 *
 * كل السلوك المطلوب في عقد المنصة موجود هنا، اعتمادًا على منطق المصدر نفسه:
 *  · حفظ واستعادة تقدم الطالب (localStorage بمفاتيح EXAM_ID).
 *  · مراجعة الإجابات قبل التسليم (بلا كشف مفاتيح).
 *  · تصحيح آلي دقيق وقابل للتصحيح اليدوي للفرع الحرّ.
 *  · صفحة نتائج مفصّلة + تقرير TXT.
 *  · إرسال النتيجة إلى Google Sheets مع 3 محاولات ومهل 30s وحفظ المعلّق وإعادة
 *    الإرسال تلقائيًا عند فتح الاختبار وبزر إعادة إرسال بـ attemptId نفسه.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DURATION_SEC } from "./config";
import { QUESTIONS } from "./exam/questions";
import { computeResults, mmss } from "./exam/grading";
import { createAttempt, normalizeAttempt, remainingSec, type Attempt } from "./exam/session";
import { storage } from "./exam/storage";
import {
  buildPayload,
  isPending,
  newAttemptId,
  resendPending,
  retryPending,
  sendWithRetry,
  type SubmissionPayload,
} from "./exam/submit";
import { buildReport } from "./exam/report";
import type { AnswerValue, Answers } from "./exam/types";
import type { ManualScores as Scores } from "./exam/grading";
import { Welcome } from "./screens/Welcome";
import { Exam } from "./screens/Exam";
import { Review } from "./screens/Review";
import { Results, downloadTxt, syncHistory, type SendStatus } from "./screens/Results";
import { Teacher, TeacherGate } from "./screens/Teacher";
import { PageShell, useChime } from "./components/common";
import { printAttemptDoc } from "./exam/print";

type View = "welcome" | "exam" | "results" | "teacher";

/* إعادة الإرسال التلقائي عند فتح الاختبار — بلا أي إرسال مزدوج */
let autoFlushOnce = false;

export default function App() {
  const [view, setView] = useState<View>("welcome");
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [archived, setArchived] = useState<Attempt[]>(() => storage.loadArchive<Attempt>());
  const [muted, setMuted] = useState<boolean>(() => storage.loadSettings<{ muted: boolean }>({ muted: false }).muted);
  const [qIndex, setQIndex] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [toast, setToast] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [teacherOpen, setTeacherOpen] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);
  const [sendStatus, setSendStatus] = useState<SendStatus>("idle");
  const [sendPending, setSendPending] = useState(false);

  const toastTimer = useRef<number | null>(null);
  const attemptRef = useRef<Attempt | null>(attempt);
  attemptRef.current = attempt;
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const warnedRef = useRef(false);
  const outboxRef = useRef<SubmissionPayload | null>(null);
  const sendingRef = useRef<SubmissionPayload | null>(null);

  const chime = useChime(muted);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  /* ---------- الإرسال إلى Google Sheets ---------- */
  const sendResolved = useCallback((payload: SubmissionPayload) => {
    if (sendingRef.current === payload) return;
    sendingRef.current = payload;
    setSendStatus("sending");
    void sendWithRetry(payload).then((ok) => {
      if (sendingRef.current === payload) sendingRef.current = null;
      if (outboxRef.current === payload) {
        setSendPending(!ok);
        setSendStatus(ok ? "success" : "failed");
      }
    });
  }, []);

  /* ---------- إنشاء الحمولة من المحاولة ---------- */
  const payloadOf = useCallback((a: Attempt): SubmissionPayload => {
    const res = computeResults(QUESTIONS, a.answers, a.manualScores);
    const submitAt = new Date(a.submittedAt ?? Date.now());
    const meta = {
      studentName: a.name,
      startAt: new Date(a.startedAt),
      submitAt,
      elapsedMs: submitAt.getTime() - a.startedAt,
    };
    return buildPayload({
      attemptId: a.attemptId,
      studentName: a.name,
      startAt: meta.startAt,
      submitAt,
      order: QUESTIONS,
      answers: a.answers,
      manualScores: a.manualScores,
      reportText: buildReport(a.answers, res, meta),
    });
  }, []);

  /* ---------- تسليم المحاولة ---------- */
  const finalize = useCallback(
    (a: Attempt, reason: "manual" | "time") => {
      const submittedAt = Date.now();
      const timeUsed = Math.min(DURATION_SEC, Math.round((submittedAt - a.startedAt) / 1000));
      const res = computeResults(QUESTIONS, a.answers, a.manualScores);
      const done: Attempt = {
        ...a,
        attemptId: a.attemptId || newAttemptId(),
        submitted: true,
        submittedAt,
        submitReason: reason,
        timeUsed,
        finalized: res.finalized,
      };
      setAttempt(done);
      setShowReview(false);
      storage.saveCurrent(done);
      const list = storage.loadArchive<Attempt>();
      const i = list.findIndex((x) => x.id === done.id);
      if (i >= 0) list[i] = done;
      else list.unshift(done);
      storage.saveArchive(list.slice(0, 40));
      setArchived(list.slice(0, 40));
      setView("results");
      chime([
        [659.25, 0.3, 0],
        [523.25, 0.3, 0.16],
        [880, 0.55, 0.32],
      ]);
      window.scrollTo({ top: 0 });
      if (reason === "time") showToast("انتهى الوقت — تم تسليم الاختبار تلقائيًا");

      try {
        const payload = payloadOf(done);
        outboxRef.current = payload;
        sendResolved(payload);
      } catch {
        outboxRef.current = null;
        setSendStatus("failed");
      }
    },
    [chime, payloadOf, sendResolved, showToast],
  );
  const finalizeRef = useRef(finalize);
  finalizeRef.current = finalize;

  /* ---------- الاستعادة عند الفتح + إعادة الإرسال المعلّق ---------- */
  useEffect(() => {
    const saved = normalizeAttempt(storage.loadCurrent<Attempt>());

    if (!autoFlushOnce) {
      autoFlushOnce = true;
      // إعادة إرسال أي محاولة معلّقة لهذا الاختبار (في الخلفية، بلا حجب الواجهة)
      void retryPending().then((n) => {
        if (n > 0) showToast("أُعيد إرسال " + n + " نتيجة معلّقة إلى المعلّم");
      });
    }

    if (saved && saved.name && saved.startedAt) {
      if (saved.submitted) {
        setAttempt(saved);
        setView("results");
        // يضمن ظهور المحاولة المستعادة في أرشيف المعلم (مثلًا بعد مسح قائمة الأرشيف)
        const list = storage.loadArchive<Attempt>();
        if (!list.some((x) => x.id === saved.id)) {
          const next = [saved, ...list].slice(0, 40);
          storage.saveArchive(next);
          setArchived(next);
        }
        try {
          outboxRef.current = payloadOf(saved);
          const pend = isPending(saved.attemptId);
          setSendPending(pend);
          setSendStatus(pend ? "idle" : "success");
          if (pend) {
            void retryPending().then(() => {
              const stillPending = isPending(saved.attemptId);
              setSendPending(stillPending);
              setSendStatus(stillPending ? "failed" : "success");
            });
          }
        } catch {
          setSendStatus("failed");
        }
        return;
      }
      const left = remainingSec(saved);
      if (left <= 0) {
        finalizeRef.current(saved, "time");
        return;
      }
      setAttempt(saved);
      setQIndex(saved.idx ?? 0);
      setView("exam");
      return;
    }
    // لا محاولة محفوظة: نبقى في شاشة البداية
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- المؤقت ---------- */
  const inExam = view === "exam" && !!attempt && !attempt.submitted;
  useEffect(() => {
    if (!inExam) return;
    const t = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(t);
  }, [inExam]);

  const remain = attempt && !attempt.submitted ? remainingSec(attempt, now) : DURATION_SEC;

  useEffect(() => {
    if (!inExam || !attempt) return;
    if (remain <= 0) {
      finalizeRef.current(attempt, "time");
    } else if (remain <= 300 && !warnedRef.current) {
      warnedRef.current = true;
      showToast("تبقّى 5 دقائق على انتهاء وقت الاختبار");
    }
  }, [remain, inExam, attempt, showToast]);

  /* ---------- تغيير كتم الصوت ---------- */
  const toggleMute = () => {
    setMuted((m) => {
      const next = !m;
      storage.saveSettings({ muted: next });
      showToast(next ? "تم كتم الصوت" : "تم تشغيل الصوت");
      if (!next) chime([[659.25, 0.25, 0]]);
      return next;
    });
  };
  void mutedRef;

  /* ---------- بدء محاولة ---------- */
  const startExam = (name: string) => {
    const a = createAttempt(name);
    warnedRef.current = false;
    outboxRef.current = null;
    sendingRef.current = null;
    setSendStatus("idle");
    setSendPending(false);
    storage.saveCurrent(a);
    setAttempt(a);
    setNow(Date.now());
    setQIndex(0);
    setView("exam");
    chime([
      [523.25, 0.4, 0],
      [783.99, 0.5, 0.18],
    ]);
    window.scrollTo({ top: 0 });
  };

  const resumeExam = () => {
    if (!attempt) return;
    setQIndex(attempt.idx ?? 0);
    setView("exam");
  };

  const discardSaved = () => {
    storage.clearCurrent();
    setAttempt(null);
  };

  const goQuestion = useCallback((i: number) => {
    const bounded = Math.max(0, Math.min(QUESTIONS.length - 1, i));
    setQIndex(bounded);
    setAttempt((prev) => {
      if (!prev || prev.submitted) return prev;
      const next = { ...prev, idx: bounded };
      storage.saveCurrent(next);
      return next;
    });
  }, []);

  const saveCurrent = useCallback((next: Attempt) => {
    storage.saveCurrent(next);
    setSaving(true);
    window.setTimeout(() => setSaving(false), 500);
  }, []);

  const answer = useCallback(
    (id: string, value: AnswerValue) => {
      setAttempt((prev) => {
        if (!prev || prev.submitted) return prev;
        const next: Attempt = { ...prev, answers: { ...prev.answers, [id]: value } };
        saveCurrent(next);
        return next;
      });
    },
    [saveCurrent],
  );

  const requestSubmit = useCallback(() => {
    const a = attemptRef.current;
    if (!a || a.submitted) return;
    setShowReview(true);
  }, []);

  const confirmSubmit = useCallback(() => {
    const a = attemptRef.current;
    if (!a || a.submitted) return;
    finalizeRef.current(a, "manual");
  }, []);

  const newAttempt = () => {
    storage.clearCurrent();
    setAttempt(null);
    setQIndex(0);
    outboxRef.current = null;
    setSendStatus("idle");
    setSendPending(false);
    warnedRef.current = false;
    setView("welcome");
    window.scrollTo({ top: 0 });
  };

  const resend = () => {
    const payload = outboxRef.current;
    if (!payload) return;
    setSendStatus("sending");
    void sendWithRetry(payload).then((ok) => {
      setSendPending(!ok);
      setSendStatus(ok ? "success" : "failed");
      if (!ok) {
        // إن لم يكن في الذاكرة، نجرب المخزن المعلّق نفسه بـ attemptId نفسه
        void resendPending(payload.attemptId).then((ok2) => {
          if (ok2) {
            setSendPending(false);
            setSendStatus("success");
          }
        });
      }
    });
  };

  const manualScores: Scores = useMemo(() => attempt?.manualScores ?? {}, [attempt]);
  const answers: Answers = useMemo(() => attempt?.answers ?? {}, [attempt]);
  const remainLabel = mmss(Math.max(0, remain));

  const openTeacherGate = () => {
    if (teacherOpen) {
      setView("teacher");
      return;
    }
    setGateOpen(true);
  };

  const exitTeacher = () => {
    setView(attempt?.submitted ? "results" : attempt ? "exam" : "welcome");
    window.scrollTo({ top: 0 });
  };

  return (
    <PageShell muted={muted} onToggleMute={toggleMute} onTeacher={openTeacherGate} toast={toast}>
      {view === "welcome" && (
        <Welcome
          resumed={attempt && !attempt.submitted ? attempt : null}
          onStart={startExam}
          onResume={resumeExam}
          onDiscard={discardSaved}
          toast={showToast}
        />
      )}

      {view === "exam" && attempt && (
        <Exam
          answers={answers}
          qIndex={qIndex}
          remain={Math.max(0, remain)}
          saving={saving}
          onGo={goQuestion}
          onAnswer={answer}
          onSubmit={requestSubmit}
        />
      )}

      {view === "results" && attempt && (
        <Results
          attempt={attempt}
          answers={answers}
          manualScores={manualScores}
          sendStatus={sendStatus}
          sendPending={sendPending}
          onResend={resend}
          onNewAttempt={newAttempt}
          onDownload={() => downloadTxt(attempt, answers, manualScores)}
          onPrint={() =>
            printAttemptDoc(QUESTIONS, answers, manualScores, {
              studentName: attempt.name,
              startAt: new Date(attempt.startedAt),
              submitAt: new Date(attempt.submittedAt ?? Date.now()),
              elapsedMs: (attempt.timeUsed || 0) * 1000,
            })
          }
        />
      )}

      {view === "teacher" && (
        <Teacher
          history={archived}
          onHistoryChange={(list) => {
            setArchived(list);
            const cur = attemptRef.current;
            const updated = cur ? list.find((a) => a.id === cur.id) : undefined;
            if (updated) {
              setAttempt(updated);
              if (cur?.submitted) {
                // التصحيح اليدوي يغيّر النتيجة: نعيد بناء الحمولة والنتيجة النهائية
                try {
                  const payload = payloadOf(updated);
                  outboxRef.current = payload;
                  if (updated.finalized) sendResolved(payload);
                } catch {
                  /* يبقى الإرسال السابق */
                }
              }
            }
            if (updated) syncHistory(updated);
          }}
          onExit={exitTeacher}
          onToast={showToast}
        />
      )}

      {showReview && attempt && (
        <Review
          answers={answers}
          remain={remainLabel}
          onClose={() => setShowReview(false)}
          onGo={(i) => {
            setShowReview(false);
            goQuestion(i);
          }}
          onConfirm={confirmSubmit}
        />
      )}

      {gateOpen && (
        <TeacherGate
          onUnlock={() => {
            setTeacherOpen(true);
            setGateOpen(false);
            setView("teacher");
          }}
          onCancel={() => setGateOpen(false)}
        />
      )}
    </PageShell>
  );
}
