import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { downloadReport } from "../lib/report";
import { AttemptResult, QuestionResult, computeLessonBreakdown } from "../lib/scoring";
import { ExamState } from "../lib/storage";
import { SendStatus, buildPayload, sendWithRetry } from "../lib/submit";
import ContactBar from "./ContactBar";
import { CheckIcon, DownloadIcon, LogoMark, MinusIcon, PrintIcon, RefreshIcon, XIcon } from "./icons";

interface Props {
  state: ExamState;
  result: AttemptResult;
  onNewAttempt: () => void;
  onBackToStart: () => void;
}

export default function ResultsScreen({ state, result, onNewAttempt, onBackToStart }: Props) {
  const [sendStatus, setSendStatus] = useState<SendStatus>("idle");
  const startedRef = useRef<string | null>(null);
  const lessons = useMemo(() => computeLessonBreakdown(result), [result]);

  const sendAttempt = useCallback(async () => {
    setSendStatus("sending");
    const submitAt = state.submitAt ?? new Date().toISOString();
    const startAt = state.startAt ?? submitAt;
    const elapsedSec =
      typeof state.elapsedSec === "number"
        ? state.elapsedSec
        : Math.max(0, Math.floor((new Date(submitAt).getTime() - new Date(startAt).getTime()) / 1000));

    const payload = buildPayload({
      attemptId: state.attemptId,
      studentName: state.studentName,
      startAt,
      submitAt,
      elapsedSec,
      answers: state.answers,
    });
    const ok = await sendWithRetry(payload);
    setSendStatus(ok ? "success" : "failed");
  }, [state]);

  useEffect(() => {
    if (startedRef.current === state.attemptId) return;
    startedRef.current = state.attemptId;
    void sendAttempt();
  }, [state.attemptId, sendAttempt]);

  return (
    <div className="app-bg flex min-h-screen flex-col">
      <header className="no-print mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4">
        <button type="button" onClick={onBackToStart} className="flex items-center gap-3 text-right">
          <LogoMark className="h-10 w-10" />
          <span>
            <span className="block font-ar text-base font-extrabold text-[#20283A]">نتيجة الاختبار</span>
            <span className="en-display block text-[11px] font-bold text-[#778196]">Exam Result</span>
          </span>
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => downloadReport(result)}
            className="btn-primary flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold"
          >
            <DownloadIcon className="h-4 w-4" />
            تنزيل التقرير TXT
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-ghost hidden items-center gap-2 rounded-xl border border-[#E6EAF1] bg-white px-4 py-2.5 text-sm font-extrabold text-[#20283A] sm:flex"
          >
            <PrintIcon className="h-4 w-4" />
            طباعة
          </button>
          <button
            type="button"
            onClick={onNewAttempt}
            className="btn-ghost flex items-center gap-2 rounded-xl border border-[#E6EAF1] bg-white px-4 py-2.5 text-sm font-extrabold text-[#20283A]"
          >
            <RefreshIcon className="h-4 w-4" />
            محاولة جديدة
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-4">
        {/* score hero */}
        <section className="card anim-fade-up overflow-hidden">
          <div className="grid gap-6 p-6 sm:p-8 md:grid-cols-[auto_1fr] md:items-center">
            <ScoreDial total={result.total} passed={result.passed} />
            <div className="space-y-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#778196]">الطالب</p>
                <h2 className="mt-0.5 text-2xl font-extrabold text-[#20283A]">{result.studentName}</h2>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-[#E5A85B]/40 bg-[#F6E7D2]/50 p-3.5">
                  <p className="text-[11px] font-extrabold text-[#9a6b24]">Part A — المنهاج</p>
                  <p className="font-display mt-1 text-2xl font-extrabold text-[#20283A]" dir="ltr">
                    {result.partA} <span className="text-sm text-[#778196]">/ 50</span>
                  </p>
                </div>
                <div className="rounded-xl border border-[#70AAA3]/40 bg-[#E2EFEC]/50 p-3.5">
                  <p className="text-[11px] font-extrabold text-[#3d6b64]">Part B — التأسيسي</p>
                  <p className="font-display mt-1 text-2xl font-extrabold text-[#20283A]" dir="ltr">
                    {result.partB} <span className="text-sm text-[#778196]">/ 50</span>
                  </p>
                </div>
                <div className="rounded-xl border border-[#E6EAF1] bg-[#F7F8FC] p-3.5">
                  <p className="text-[11px] font-extrabold text-[#778196]">نسبة النجاح</p>
                  <p className="font-display mt-1 text-2xl font-extrabold" dir="ltr">
                    <span className={result.passed ? "text-[#3d6b64]" : "text-[#c0564f]"}>{result.passRate}%</span>
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
                <span className="flex items-center gap-1.5 rounded-full bg-[#E2EFEC] px-3 py-1.5 text-[#3d6b64]">
                  <CheckIcon className="h-3.5 w-3.5" /> صحيحة: <b dir="ltr" className="en font-display">{result.correctParts}</b>
                </span>
                {result.partialParts > 0 && (
                  <span className="flex items-center gap-1.5 rounded-full bg-[#F6E7D2] px-3 py-1.5 text-[#9a6b24]">
                    علامة جزئية: <b dir="ltr" className="en font-display">{result.partialParts}</b>
                  </span>
                )}
                <span className="flex items-center gap-1.5 rounded-full bg-[#c0564f]/10 px-3 py-1.5 text-[#c0564f]">
                  <XIcon className="h-3.5 w-3.5" /> خاطئة: <b dir="ltr" className="en font-display">{result.wrongParts}</b>
                </span>
                <span className="flex items-center gap-1.5 rounded-full bg-[#F7F8FC] px-3 py-1.5 text-[#778196] ring-1 ring-[#E6EAF1]">
                  <MinusIcon className="h-3.5 w-3.5" /> غير مجابة: <b dir="ltr" className="en font-display">{result.unansweredParts}</b>
                </span>
              </div>

              {/* Google Sheets sync status bar */}
              <div
                role="status"
                aria-live="polite"
                className={`no-print flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-extrabold ${
                  sendStatus === "success"
                    ? "border-[#70AAA3]/40 bg-[#E2EFEC]/60 text-[#3d6b64]"
                    : sendStatus === "failed"
                      ? "border-[#c0564f]/30 bg-[#c0564f]/[0.06] text-[#c0564f]"
                      : "border-[#E6EAF1] bg-[#F7F8FC] text-[#355C9A]"
                }`}
              >
                <span>
                  {sendStatus === "sending" && "جارٍ إرسال النتيجة إلى المعلّم…"}
                  {sendStatus === "success" && "تم تأكيد استلام النتيجة لدى المعلّم."}
                  {sendStatus === "failed" &&
                    "تعذّر تأكيد الإرسال؛ حُفظت النتيجة محلياً وستُعاد المحاولة تلقائياً عند فتح الاختبار."}
                  {sendStatus === "idle" && "في انتظار الإرسال…"}
                </span>
                <button
                  type="button"
                  disabled={sendStatus === "sending"}
                  onClick={() => void sendAttempt()}
                  className="btn-ghost flex items-center gap-1.5 rounded-lg border border-[#E6EAF1] bg-white px-3 py-1.5 text-xs font-extrabold text-[#20283A] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RefreshIcon className="h-3.5 w-3.5" />
                  إعادة الإرسال
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Lesson marks distribution */}
        <section className="card anim-fade-up overflow-hidden p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-ar text-sm font-extrabold text-[#20283A]">توزيع العلامات على الأقسام والدروس</h3>
              <p className="mt-0.5 text-[11px] font-semibold text-[#778196]">
                السؤال التكاملي <span className="en font-bold" dir="ltr">A5</span> مشترك بين الدروس 1–4 في تغطية المنهج، بينما تُحسب علامته مرة واحدة فقط في المجموع النهائي (<span className="en font-bold" dir="ltr">100</span> علامة).
              </p>
            </div>
          </div>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {lessons.map((l) => (
              <div
                key={l.id}
                className={`rounded-xl border px-3.5 py-2.5 ${
                  l.section === "A"
                    ? "border-[#E5A85B]/35 bg-[#F6E7D2]/30"
                    : "border-[#70AAA3]/35 bg-[#E2EFEC]/30"
                }`}
              >
                <p className="en text-[11px] font-extrabold text-[#20283A]" dir="ltr">
                  {l.title}
                </p>
                <p className="font-display mt-1 text-base font-extrabold text-[#355C9A]" dir="ltr">
                  {l.awarded} <span className="text-xs text-[#778196]">/ {l.max}</span>
                </p>
              </div>
            ))}
          </div>
        </section>

        <ReviewDetail result={result} />
      </main>

      <ContactBar />
    </div>
  );
}

/* ---------------- score dial ---------------- */
function ScoreDial({ total, passed }: { total: number; passed: boolean }) {
  const R = 56;
  const C = 2 * Math.PI * R;
  const [offset, setOffset] = useState(C);
  useEffect(() => {
    const t = setTimeout(() => setOffset(C - (C * Math.min(total, 100)) / 100), 150);
    return () => clearTimeout(t);
  }, [C, total]);
  const color = passed ? "#70AAA3" : "#c0564f";
  return (
    <div className="relative mx-auto h-40 w-40" dir="ltr">
      <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
        <circle cx="70" cy="70" r={R} fill="none" stroke="#E6EAF1" strokeWidth="12" />
        <circle
          cx="70"
          cy="70"
          r={R}
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={offset}
          className="dial-arc"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-4xl font-extrabold text-[#20283A]" dir="ltr">
          {total}
        </span>
        <span className="text-xs font-extrabold text-[#778196]" dir="ltr">/ 100</span>
        <span
          className="mt-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold"
          style={{ backgroundColor: passed ? "#E2EFEC" : "#c0564f15", color: passed ? "#3d6b64" : "#c0564f" }}
        >
          {passed ? "ناجح" : "غير ناجح"}
        </span>
      </div>
    </div>
  );
}

/* ---------------- reusable full review ---------------- */
export function ReviewDetail({ result }: { result: AttemptResult }) {
  return (
    <div className="space-y-4">
      {result.questions.map((qr, qi) => (
        <QuestionReview key={qr.question.id} qr={qr} delay={qi * 50} />
      ))}
    </div>
  );
}

function QuestionReview({ qr, delay }: { qr: QuestionResult; delay: number }) {
  const q = qr.question;
  const isA = q.section === "A";
  return (
    <section className="card anim-fade-up overflow-hidden" style={{ animationDelay: `${delay}ms` }}>
      <div className={`h-1 w-full ${isA ? "bg-[#E5A85B]" : "bg-[#70AAA3]"}`} />
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6EAF1] bg-[#F7F8FC] px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-display flex h-8 w-8 items-center justify-center rounded-lg bg-[#20283A] text-xs font-extrabold text-white">
            {q.id}
          </span>
          <div>
            <p className="en-display text-sm font-extrabold text-[#20283A]">{q.title}</p>
            <p className="text-[10px] font-bold text-[#778196]">
              <span dir="ltr" className="en">{q.lesson}</span> · {isA ? "المنهاج" : "التأسيسي"}
            </p>
          </div>
        </div>
        <span className={`font-display rounded-lg px-3 py-1 text-sm font-extrabold ${qr.earned === qr.max ? "bg-[#E2EFEC] text-[#3d6b64]" : qr.earned > 0 ? "bg-[#F6E7D2] text-[#9a6b24]" : "bg-[#c0564f]/10 text-[#c0564f]"}`} dir="ltr">
          {qr.earned} / {qr.max}
        </span>
      </div>

      {q.passage && (
        <div className="border-b border-dashed border-[#E6EAF1] px-4 py-3 sm:px-5" dir="ltr">
          <p className="en text-[13px] font-semibold italic leading-relaxed text-[#778196]">{q.passage}</p>
        </div>
      )}

      <div className="divide-y divide-dashed divide-[#E6EAF1]">
        {qr.parts.map((r, i) => {
          const part = q.parts[i];
          const status = !r.answered ? "empty" : r.correct ? "full" : r.partialGiven ? "partial" : "wrong";
          return (
            <div key={r.pid} className="px-4 py-4 sm:px-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="en flex items-center gap-2 text-[13px] font-bold text-[#20283A]">
                  <span className={`flex h-6 w-6 items-center justify-center rounded-md text-[11px] font-extrabold text-white ${status === "full" ? "bg-[#70AAA3]" : status === "partial" ? "bg-[#E5A85B]" : status === "wrong" ? "bg-[#c0564f]" : "bg-[#b6bfce]"}`}>
                    {r.pid}
                  </span>
                  {part.instruction}
                </p>
                <span className="flex items-center gap-2">
                  {status === "full" && <span className="flex items-center gap-1 rounded-full bg-[#E2EFEC] px-2.5 py-0.5 text-[10px] font-extrabold text-[#3d6b64]"><CheckIcon className="h-3 w-3" /> صحيحة</span>}
                  {status === "partial" && <span className="rounded-full bg-[#F6E7D2] px-2.5 py-0.5 text-[10px] font-extrabold text-[#9a6b24]">علامة جزئية</span>}
                  {status === "wrong" && <span className="flex items-center gap-1 rounded-full bg-[#c0564f]/10 px-2.5 py-0.5 text-[10px] font-extrabold text-[#c0564f]"><XIcon className="h-3 w-3" /> خاطئة</span>}
                  {status === "empty" && <span className="flex items-center gap-1 rounded-full bg-[#F7F8FC] px-2.5 py-0.5 text-[10px] font-extrabold text-[#778196] ring-1 ring-[#E6EAF1]"><MinusIcon className="h-3 w-3" /> غير مجابة</span>}
                  <span className="font-display rounded-md bg-[#F7F8FC] px-2 py-0.5 text-[11px] font-extrabold text-[#355C9A] ring-1 ring-[#E6EAF1]" dir="ltr">
                    {r.earned} / {r.max}
                  </span>
                </span>
              </div>

              <div className="mt-2.5 grid gap-2 md:grid-cols-2" dir="ltr">
                <div className={`rounded-lg border px-3.5 py-2.5 ${status === "full" ? "border-[#70AAA3]/40 bg-[#E2EFEC]/40" : status === "wrong" ? "border-[#c0564f]/30 bg-[#c0564f]/[0.05]" : "border-[#E6EAF1] bg-[#F7F8FC]"}`}>
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#778196]">Your answer</p>
                  <p className="en mt-1 text-[13px] font-bold leading-relaxed text-[#20283A]">{r.studentText}</p>
                </div>
                <div className="rounded-lg border border-[#70AAA3]/40 bg-white px-3.5 py-2.5">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#3d6b64]">Model answer</p>
                  <p className="en mt-1 text-[13px] font-bold leading-relaxed text-[#3d6b64]">{r.modelText}</p>
                </div>
              </div>

              <div className="mt-2.5 flex items-start gap-2 rounded-lg bg-[#355C9A]/[0.05] px-3.5 py-2.5" dir="ltr">
                <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0 text-[#355C9A]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 16v-4" />
                  <path d="M12 8h.01" />
                </svg>
                <p className="en text-[12.5px] leading-relaxed text-[#20283A]/85">{part.explanation}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
