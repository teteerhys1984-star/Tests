import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AnswerValue, StoredAttempt } from "./types";
import { TOTAL_PARTS, getOrderedQuestions } from "./data/questions";
import { gradeExam } from "./lib/math";
import { downloadTextReport } from "./lib/report";
import {
  type AttemptState,
  emptyAttempt,
  loadAttempt,
  loadAttempts,
  loadSoundEnabled,
  saveAttempt,
  saveAttempts,
  saveSoundEnabled,
} from "./lib/storage";
import {
  type SendStatus,
  buildPayload,
  newAttemptId,
  pendingKey,
  retryPending,
  sendWithRetry,
} from "./lib/submit";
import { StartScreen, TeacherLogin } from "./components/StartScreen";
import { QuestionView } from "./components/QuestionView";
import { ReviewScreen } from "./components/ReviewScreen";
import { ResultDetails, ResultSummary } from "./components/ResultDetails";
import { MarksBreakdown } from "./components/MarksBreakdown";
import { TeacherArea } from "./components/TeacherArea";
import { ContactBar, SoundToggle, playChime } from "./components/ContactBar";
import { Icons } from "./components/Icons";
import { M } from "./components/MathText";

type Screen = "start" | "exam" | "review" | "results" | "teacherLogin" | "teacher";

function answerExists(answer: AnswerValue | undefined): boolean {
  if (!answer) return false;
  if (answer.kind === "mcq") return answer.value !== null;
  if (answer.kind === "numeric") return answer.value.trim() !== "";
  if (answer.kind === "point") return answer.x.trim() !== "" || answer.y.trim() !== "";
  return answer.value.length > 0;
}

function initialSendStatus(saved: AttemptState): SendStatus {
  if (!saved.submitted || !saved.attemptId) return "idle";
  try {
    if (localStorage.getItem(pendingKey(saved.attemptId))) return "failed";
  } catch {
    return "failed";
  }
  // لا نستنتج نجاحًا من غياب مفتاح pending وحده: إن أُغلقت الصفحة والسجل «sending»
  // أو بلا تأكيد مسجّل، تُعرض حالة غير مؤكدة وتُعاد المحاولة مرة واحدة بالمعرّف نفسه.
  const archived = loadAttempts().find((item) => item.id === saved.attemptId);
  return archived?.sheetsStatus === "success" ? "success" : "failed";
}

export function attemptPayloadInput(saved: AttemptState) {
  const attemptId = saved.attemptId ?? newAttemptId();
  const submittedAt = saved.submittedAt ?? new Date().toISOString();
  const startedAt = saved.startedAt ?? submittedAt;
  const elapsedMs = Math.max(0, Date.parse(submittedAt) - Date.parse(startedAt));
  return {
    attemptId,
    meta: {
      studentName: saved.name,
      startAt: new Date(startedAt),
      submitAt: new Date(submittedAt),
      elapsedMs: Number.isFinite(elapsedMs) ? elapsedMs : 0,
    },
    answers: saved.answers,
    order: saved.order,
  };
}

export default function App() {
  const [initial] = useState<AttemptState>(() => loadAttempt());
  const [attempt, setAttempt] = useState<AttemptState>(initial);
  const [attempts, setAttempts] = useState<StoredAttempt[]>(() => loadAttempts());
  const [screen, setScreen] = useState<Screen>(() =>
    initial.started && initial.submitted && initial.name ? "results" : "start",
  );
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => loadSoundEnabled());
  const [currentPartId, setCurrentPartId] = useState<string | null>(null);
  const [sendStatus, setSendStatus] = useState<SendStatus>(() => initialSendStatus(initial));
  const sendSeq = useRef(0);
  const autoRetried = useRef<string | null>(null);

  useEffect(() => {
    saveAttempt(attempt);
  }, [attempt]);

  useEffect(() => {
    saveSoundEnabled(soundEnabled);
  }, [soundEnabled]);

  // إعادة صامتة لمحاولات هذا الاختبار المعلقة عند فتح الصفحة، وعند العودة للاتصال.
  useEffect(() => {
    void retryPending();
    const onOnline = () => void retryPending();
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
  }, []);

  const markAttemptDelivery = useCallback((attemptId: string, status: "sending" | "success" | "failed") => {
    setAttempts((prev) => {
      if (!prev.some((item) => item.id === attemptId)) return prev;
      const next = prev.map((item) => (item.id === attemptId ? { ...item, sheetsStatus: status } : item));
      saveAttempts(next);
      return next;
    });
  }, []);

  const deliverAttempt = useCallback(
    async (target: AttemptState) => {
      const input = attemptPayloadInput(target);
      const seq = ++sendSeq.current;
      if (target.attemptId === input.attemptId) {
        setSendStatus("sending");
        markAttemptDelivery(input.attemptId, "sending");
      }
      const ok = await sendWithRetry(buildPayload(input));
      if (seq === sendSeq.current && target.attemptId === input.attemptId) {
        setSendStatus(ok ? "success" : "failed");
      }
      markAttemptDelivery(input.attemptId, ok ? "success" : "failed");
      return ok;
    },
    [markAttemptDelivery],
  );

  // إذا أُعيد تحميل النتائج قبل تأكيد الخادم، تُعاد محاولة المحاولة نفسها بـ attemptId نفسه.
  useEffect(() => {
    if (
      attempt.submitted &&
      attempt.attemptId &&
      sendStatus === "failed" &&
      autoRetried.current !== attempt.attemptId
    ) {
      autoRetried.current = attempt.attemptId;
      void deliverAttempt(attempt);
    }
    // يُنفَّذ مرة واحدة لكل attemptId عند الاسترجاع فقط، لا بعد كل فشل يدوي.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ordered = useMemo(() => getOrderedQuestions(attempt.order), [attempt.order]);
  const result = useMemo(() => gradeExam(attempt.answers, attempt.order), [attempt.answers, attempt.order]);
  const answeredParts = useMemo(
    () => ordered.flatMap((q) => q.parts).filter((p) => answerExists(attempt.answers[p.id])).length,
    [ordered, attempt.answers],
  );

  const startNew = (name: string) => {
    sendSeq.current++;
    setAttempt({
      ...emptyAttempt(),
      attemptId: newAttemptId(),
      name,
      started: true,
      startedAt: new Date().toISOString(),
    });
    setSendStatus("idle");
    setCurrentPartId(null);
    setScreen("exam");
    playChime("start", soundEnabled);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetToStart = () => {
    sendSeq.current++;
    setAttempt(emptyAttempt());
    setSendStatus("idle");
    setCurrentPartId(null);
    setScreen("start");
  };

  const openReview = () => {
    setCurrentPartId(null);
    setScreen("review");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const confirmSubmit = () => {
    if (attempt.submitted) {
      setScreen("results");
      return;
    }
    const now = new Date().toISOString();
    const attemptId = attempt.attemptId ?? newAttemptId();
    const startedAt = attempt.startedAt ?? now;
    const finalResult = gradeExam(attempt.answers, attempt.order);
    const submittedAttempt: AttemptState = {
      ...attempt,
      attemptId,
      startedAt,
      submittedAt: now,
      submitted: true,
      started: true,
    };
    const record: StoredAttempt = {
      id: attemptId,
      name: submittedAttempt.name,
      answers: submittedAttempt.answers,
      order: submittedAttempt.order,
      result: finalResult,
      startedAt,
      submittedAt: now,
      sheetsStatus: "sending",
    };
    setAttempt(submittedAttempt);
    setAttempts((prev) => {
      const next = [...prev.filter((item) => item.id !== attemptId), record];
      saveAttempts(next);
      return next;
    });
    setScreen("results");
    playChime("submit", soundEnabled);
    window.scrollTo({ top: 0, behavior: "smooth" });
    void deliverAttempt(submittedAttempt);
  };

  const updateAnswer = (partId: string, value: AnswerValue) => {
    setAttempt((prev) => ({
      ...prev,
      answers: { ...prev.answers, [partId]: value },
    }));
  };

  const selectQuestion = (index: number) => {
    setAttempt((prev) => ({ ...prev, currentQuestion: index }));
    setCurrentPartId(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const focusPart = (partId: string) => {
    setCurrentPartId(partId);
    window.setTimeout(() => {
      document.getElementById(`part-${partId}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 0);
  };

  const editFromReview = (index: number, partId?: string) => {
    setAttempt((prev) => ({ ...prev, currentQuestion: index }));
    setScreen("exam");
    if (partId) focusPart(partId);
    else {
      setCurrentPartId(null);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const questionStatus = (index: number): "none" | "partial" | "all" => {
    const q = ordered[index];
    if (!q) return "none";
    const answered = q.parts.filter((p) => answerExists(attempt.answers[p.id])).length;
    if (answered === 0) return "none";
    return answered === q.parts.length ? "all" : "partial";
  };

  const toggleSound = () => setSoundEnabled((v) => !v);
  const downloadCurrentReport = () =>
    downloadTextReport(attempt.name, result, attempt.answers, attempt.order, {
      attemptId: attempt.attemptId ?? undefined,
      startAt: attempt.startedAt ?? undefined,
      submitAt: attempt.submittedAt ?? undefined,
    });

  const downloadStoredReport = (record: StoredAttempt) =>
    downloadTextReport(record.name, record.result, record.answers, record.order, {
      attemptId: record.id,
      startAt: record.startedAt,
      submitAt: record.submittedAt,
    });

  const resendStoredAttempt = async (record: StoredAttempt): Promise<boolean> => {
    const now = record.submittedAt ?? new Date().toISOString();
    const start = record.startedAt ?? now;
    const elapsedMs = Math.max(0, Date.parse(now) - Date.parse(start));
    markAttemptDelivery(record.id, "sending");
    const ok = await sendWithRetry(
      buildPayload({
        attemptId: record.id,
        meta: {
          studentName: record.name,
          startAt: new Date(start),
          submitAt: new Date(now),
          elapsedMs: Number.isFinite(elapsedMs) ? elapsedMs : 0,
        },
        answers: record.answers,
        order: record.order,
      }),
    );
    markAttemptDelivery(record.id, ok ? "success" : "failed");
    if (attempt.submitted && attempt.attemptId === record.id) {
      setSendStatus(ok ? "success" : "failed");
    }
    return ok;
  };

  if (screen === "teacherLogin") {
    return <TeacherLogin onSuccess={() => setScreen("teacher")} onBack={() => setScreen("start")} />;
  }

  if (screen === "teacher") {
    return (
      <TeacherArea
        attempts={attempts}
        onLogout={() => setScreen("start")}
        onBack={() => setScreen(attempt.started && !attempt.submitted ? "exam" : "start")}
        onDownloadAttempt={downloadStoredReport}
        onResendAttempt={resendStoredAttempt}
      />
    );
  }

  if (screen === "results" && attempt.name) {
    return (
      <div className="min-h-screen bg-[#F8F7FC]">
        <header className="no-print border-b border-[#E5E0EE] bg-white">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
            <div className="flex items-center gap-2 font-bold text-[#302D40]">
              <Icons.book size={21} className="text-[#7664A8]" /> رياضيات الصف السابع
            </div>
            <SoundToggle enabled={soundEnabled} onToggle={toggleSound} />
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-6">
          <ResultSummary
            name={attempt.name}
            result={result}
            onDownload={downloadCurrentReport}
            onPrint={() => window.print()}
            onHome={() => setScreen("start")}
            sendStatus={sendStatus}
            onResend={() => void deliverAttempt(attempt)}
          />
          <MarksBreakdown result={result} order={attempt.order} />
          <div className="mb-4 mt-8 flex items-center gap-2">
            <Icons.file size={20} className="text-[#7664A8]" />
            <h2 className="text-xl font-bold text-[#302D40]">الحلول والتصحيح التفصيلي</h2>
          </div>
          <ResultDetails result={result} answers={attempt.answers} order={attempt.order} />
        </main>
        <ContactBar />
      </div>
    );
  }

  if (screen === "review" && attempt.started && attempt.name) {
    return (
      <ReviewScreen
        name={attempt.name}
        questions={ordered}
        answers={attempt.answers}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        onEditQuestion={editFromReview}
        onBack={() => setScreen("exam")}
        onConfirm={confirmSubmit}
      />
    );
  }

  if (screen === "exam" && attempt.started && attempt.name) {
    const current = ordered[attempt.currentQuestion] ?? ordered[0];
    return (
      <div className="min-h-screen bg-[#F8F7FC]">
        <header className="no-print sticky top-0 z-30 border-b border-[#E5E0EE] bg-white/95 backdrop-blur">
          <div className="mx-auto max-w-5xl px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-bold text-[#302D40]">
                <Icons.book size={20} className="text-[#7664A8]" />
                <span className="hidden sm:inline">رياضيات الصف السابع</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="hidden text-left text-xs text-[#777286] sm:block">
                  <p className="font-semibold text-[#302D40]">{attempt.name}</p>
                  <p>
                    أُنجز <M tex={String(answeredParts)} /> من <M tex={String(TOTAL_PARTS)} /> فرعًا
                  </p>
                </div>
                <SoundToggle enabled={soundEnabled} onToggle={toggleSound} />
              </div>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#F0ECF8]">
              <div
                className="h-full rounded-full bg-gradient-to-l from-[#7664A8] to-[#B6A8D8] transition-all"
                style={{ width: `${(answeredParts / TOTAL_PARTS) * 100}%` }}
              />
            </div>
          </div>
        </header>
        <main>
          <QuestionView
            question={current}
            questionIndex={attempt.currentQuestion}
            totalQuestions={ordered.length}
            answers={attempt.answers}
            currentPartId={currentPartId}
            onAnswer={updateAnswer}
            onSelectQuestion={selectQuestion}
            onFocusPart={focusPart}
            onPrev={() => selectQuestion(Math.max(0, attempt.currentQuestion - 1))}
            onNext={() => selectQuestion(Math.min(ordered.length - 1, attempt.currentQuestion + 1))}
            onReview={openReview}
            isQuestionAnswered={questionStatus}
          />
        </main>
        <ContactBar />
      </div>
    );
  }

  return (
    <StartScreen
      savedName={attempt.started ? attempt.name : ""}
      hasSaved={attempt.started && Boolean(attempt.name)}
      savedSubmitted={attempt.submitted}
      savedProgress={answeredParts}
      totalParts={TOTAL_PARTS}
      soundEnabled={soundEnabled}
      onToggleSound={toggleSound}
      onStart={startNew}
      onResume={() => setScreen(attempt.submitted ? "results" : "exam")}
      onNewAttempt={resetToStart}
      onTeacher={() => setScreen("teacherLogin")}
    />
  );
}
