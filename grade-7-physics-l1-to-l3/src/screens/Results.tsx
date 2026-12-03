/** صفحة النتائج: تظهر بعد تأكيد التسليم من شاشة المراجعة. */

import { useEffect, useState } from "react";
import { Rich } from "../components/Rich";
import { LESSONS, QUESTIONS } from "../data/exam";
import { gradeLabel, lessonTotals, percentageOf, type ExamResult, type Status } from "../lib/grading";
import { formatHMS } from "../lib/physics";
import type { SendStatus } from "../lib/submit";

const STATUS_META: Record<Status, { label: string; color: string; icon: string; bg: string }> = {
  correct: { label: "إجابة صحيحة", color: "#6FE3B0", icon: "✓", bg: "rgba(111,227,176,0.12)" },
  partial: { label: "إجابة جزئية", color: "#F5C86B", icon: "◐", bg: "rgba(245,200,107,0.12)" },
  incorrect: { label: "إجابة خاطئة", color: "#FF8FA3", icon: "✕", bg: "rgba(255,143,163,0.12)" },
};

function StatusPill({ status }: { status: Status }) {
  const m = STATUS_META[status];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.75rem] font-semibold"
      style={{ color: m.color, background: m.bg, border: `1px solid ${m.color}55` }}
    >
      <span aria-hidden="true">{m.icon}</span>
      {m.label}
    </span>
  );
}

function useCountUp(target: number): number {
  const [shown, setShown] = useState(target);
  useEffect(() => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setShown(target);
      return;
    }
    setShown(0);
    const t0 = performance.now();
    const dur = 950;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setShown(target * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return shown;
}

const SEND_META: Record<
  Exclude<SendStatus, "idle">,
  { text: string; bg: string; border: string; color: string }
> = {
  sending: {
    text: "جارٍ إرسال نتيجتك إلى معلّمك…",
    bg: "rgba(168,121,216,0.18)",
    border: "rgba(168,121,216,0.5)",
    color: "#E7DCF6",
  },
  success: {
    text: "تم إرسال نتيجتك إلى معلّمك ✓",
    bg: "rgba(111,227,176,0.14)",
    border: "rgba(111,227,176,0.5)",
    color: "#DCF0E2",
  },
  failed: {
    text: "تعذّر إرسال النتيجة تلقائيًا. حمّل ملف التقرير وأرسله لمعلّمك.",
    bg: "rgba(255,143,163,0.14)",
    border: "rgba(255,143,163,0.5)",
    color: "#FDE3DA",
  },
};

function SendBanner({ status, onResend }: { status: SendStatus; onResend: () => void }) {
  if (status === "idle") return null;
  const m = SEND_META[status];
  return (
    <div
      className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-xl p-3 text-[0.88rem] leading-relaxed"
      style={{ background: m.bg, border: `1px solid ${m.border}` }}
      role="status"
      aria-live="polite"
      data-send-status={status}
    >
      <p className="min-w-[12rem] flex-1 font-bold" style={{ color: m.color }}>
        {m.text}
      </p>
      {status === "failed" && (
        <button
          type="button"
          className="min-h-11 shrink-0 rounded-lg border border-[rgba(168,121,216,0.4)] bg-[#302044] px-3 py-1.5 text-[0.85rem] font-semibold text-[#F5EFFA]"
          onClick={onResend}
        >
          إعادة إرسال النتيجة
        </button>
      )}
    </div>
  );
}

export function Results({
  result,
  sendStatus = "idle",
  onResend = () => {},
  onDownload,
  onRetake,
  onOpenTeacher,
}: {
  result: ExamResult;
  sendStatus?: SendStatus;
  onResend?: () => void;
  onDownload: () => void;
  onRetake: () => void;
  onOpenTeacher: () => void;
}) {
  const shown = useCountUp(result.total);
  const displayScore = Number.isInteger(result.total)
    ? String(Math.round(shown))
    : shown.toFixed(1);
  const percentage = percentageOf(result);
  const lessons = lessonTotals(result);

  return (
    <div className="min-h-screen pb-16">
      <div className="mx-auto w-full max-w-4xl px-4 pt-8 sm:px-6">
        {/* الترويسة */}
        <header className="sheet rounded-2xl p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="label-xs">نتيجة الاختبار</div>
              <h1 className="mt-1 text-[1.6rem] font-semibold leading-tight text-[#F5EFFA] sm:text-[2rem]">
                {result.name}
              </h1>
              <p className="mt-1 text-[0.85rem] text-[#C3B5D0]">
                اختبار الفيزياء – الصف السابع — الوحدة الأولى: الحركة والتحريك
              </p>
            </div>
            <div className="text-start sm:text-end">
              <div className="tnum text-[3.4rem] font-light leading-none text-[#C9A7EA] sm:text-[4.2rem]">
                {displayScore}
                <span className="text-[1.4rem] text-[#C3B5D0]"> / 100</span>
              </div>
              <div className="tnum mt-2 text-[0.85rem] text-[#C3B5D0]">
                الزمن المستغرق: {formatHMS(result.timeMs)}
              </div>
              <div className="mt-2 flex flex-wrap gap-2 sm:justify-end">
                <span className="chip tnum rounded-full px-3 py-1 text-[0.8rem]">
                  النسبة: {percentage}%
                </span>
                <span className="chip rounded-full px-3 py-1 text-[0.8rem]">
                  التقدير: {gradeLabel(percentage)}
                </span>
              </div>
            </div>
          </div>

          <SendBanner status={sendStatus} onResend={onResend} />

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {(["correct", "partial", "incorrect"] as Status[]).map((s) => {
              const meta = STATUS_META[s];
              const count = s === "correct" ? result.correct : s === "partial" ? result.partial : result.incorrect;
              return (
                <div
                  key={s}
                  className="rounded-xl border px-4 py-3"
                  style={{ borderColor: `${meta.color}55`, background: meta.bg }}
                >
                  <div className="flex items-center gap-2">
                    <span aria-hidden="true" style={{ color: meta.color }}>
                      {meta.icon}
                    </span>
                    <span className="text-[0.8rem] text-[#C3B5D0]">{meta.label}</span>
                  </div>
                  <div className="tnum mt-1 text-2xl font-semibold" style={{ color: meta.color }}>
                    {count}
                  </div>
                  <div className="text-[0.72rem] text-[#9d8cb4]">من {result.questions.reduce((s2, q) => s2 + q.subs.length, 0)} جزءًا</div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onDownload}
              className="min-h-12 rounded-xl bg-[#A879D8] px-5 py-3 text-[0.95rem] font-semibold text-[#171024] transition-colors hover:bg-[#b98ee4]"
            >
              تنزيل تقرير النتيجة (TXT)
            </button>
            <button
              type="button"
              onClick={onRetake}
              className="min-h-12 rounded-xl border border-[rgba(168,121,216,0.4)] bg-[#302044] px-5 py-3 text-[0.95rem] font-semibold text-[#F5EFFA] transition-colors hover:border-[#C9A7EA]"
            >
              إعادة الاختبار
            </button>
            <button
              type="button"
              onClick={onOpenTeacher}
              className="min-h-12 rounded-xl border border-[rgba(168,121,216,0.22)] px-4 py-3 text-[0.85rem] text-[#a795bd] transition-colors hover:text-[#F5EFFA]"
            >
              منطقة المعلّم
            </button>
          </div>
        </header>

        {/* توزيع العلامات حسب الدروس */}
        <section className="mt-8">
          <h2 className="label-xs">توزيع العلامات حسب الدروس</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {lessons.map((lt) => {
              const ratio = lt.max === 0 ? 0 : lt.awarded / lt.max;
              const color = ratio >= 0.999 ? "#6FE3B0" : ratio > 0 ? "#F5C86B" : "#FF8FA3";
              const meta = LESSONS[lt.lesson as 1 | 2 | 3];
              return (
                <div key={lt.lesson} className="sheet rounded-xl p-4">
                  <div className="text-[0.92rem] font-semibold text-[#F5EFFA]">
                    {meta?.short ?? lt.title}
                  </div>
                  <div className="tnum mt-1 text-[0.85rem] text-[#C3B5D0]">
                    {lt.awarded} / {lt.max}
                  </div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[rgba(168,121,216,0.18)]">
                    <div
                      className="h-full rounded-full transition-[width] duration-700"
                      style={{ width: `${Math.round(ratio * 100)}%`, background: color }}
                    />
                  </div>
                  <div className="tnum mt-2 text-[0.72rem] text-[#9d8cb4]">
                    الكتاب ص {meta?.pages ?? "-"}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ملخّص الأسئلة العشرة */}
        <section className="mt-8">
          <h2 className="label-xs">التوزيع حسب الأسئلة العشرة</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {result.questions.map((q) => {
              const ratio = q.max === 0 ? 0 : q.earned / q.max;
              const color = ratio >= 0.999 ? "#6FE3B0" : ratio > 0 ? "#F5C86B" : "#FF8FA3";
              return (
                <div key={q.id} className="sheet rounded-xl p-4">
                  <div className="flex items-baseline gap-3">
                    <span className="tnum text-lg font-light text-[#C9A7EA]">{q.index}</span>
                    <span className="flex-1 text-[0.92rem] font-semibold text-[#F5EFFA]">{q.title}</span>
                    <span className="tnum text-[0.85rem] text-[#C3B5D0]">
                      {q.earned} / {q.max}
                    </span>
                  </div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[rgba(168,121,216,0.18)]">
                    <div
                      className="h-full rounded-full transition-[width] duration-700"
                      style={{ width: `${Math.round(ratio * 100)}%`, background: color }}
                    />
                  </div>
                  <div className="mt-2 text-[0.72rem] text-[#9d8cb4]">
                    {LESSONS[q.lesson as 1 | 2 | 3]?.short} — ص {q.pages}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* التفصيل */}
        <section className="mt-9">
          <h2 className="label-xs">مراجعة تفصيلية لكل جزء</h2>
          <div className="mt-3 space-y-6">
            {result.questions.map((qRes) => {
              const qData = QUESTIONS.find((q) => q.id === qRes.id);
              return (
                <article key={qRes.id} className="sheet rounded-2xl p-4 sm:p-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[rgba(168,121,216,0.2)] pb-3">
                    <h3 className="text-[1.1rem] font-semibold text-[#F5EFFA]">
                      <span className="tnum ms-2 text-[#C9A7EA]">{qRes.index}.</span> {qRes.title}
                    </h3>
                    <span className="tnum chip rounded-full px-3 py-1 text-[0.8rem]">
                      {qRes.earned} من {qRes.max}
                    </span>
                  </div>

                  <div className="mt-4 space-y-4">
                    {qRes.subs.map((subRes, i) => {
                      const subData = qData?.subs.find((s) => s.id === subRes.subId);
                      return (
                        <div
                          key={subRes.subId}
                          className="rounded-xl border border-[rgba(168,121,216,0.2)] bg-[#241735]/70 p-4"
                        >
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="rounded-md border border-[rgba(168,121,216,0.3)] bg-[#302044] px-2 py-0.5 text-[0.75rem] font-semibold text-[#C9A7EA]">
                              الجزء ({["أ", "ب", "ج", "د", "هـ", "و", "ز", "ح"][i] ?? i + 1})
                            </span>
                            <StatusPill status={subRes.status} />
                            <span className="tnum ms-auto text-[0.8rem] text-[#C3B5D0]">
                              {subRes.earned} / {subRes.max} درجة
                            </span>
                          </div>

                          <p className="mt-3 text-[0.97rem] leading-8 text-[#F5EFFA]">
                            <Rich text={subData?.prompt ?? ""} />
                          </p>

                          <div className="mt-3 grid gap-3 sm:grid-cols-2">
                            <div className="rounded-lg border border-[rgba(255,143,163,0.35)] bg-[rgba(255,143,163,0.08)] p-3">
                              <div className="text-[0.72rem] font-semibold text-[#FF8FA3]">
                                إجابة الطالب
                              </div>
                              <div className="mt-1 text-[0.92rem] leading-7 text-[#F5EFFA]">
                                {subRes.studentText}
                              </div>
                            </div>
                            <div className="rounded-lg border border-[rgba(111,227,176,0.35)] bg-[rgba(111,227,176,0.08)] p-3">
                              <div className="text-[0.72rem] font-semibold text-[#6FE3B0]">
                                الإجابة الصحيحة
                              </div>
                              <div className="mt-1 text-[0.92rem] leading-7 text-[#F5EFFA]">
                                {subRes.correctText}
                              </div>
                            </div>
                          </div>

                          {subData && subData.solution.length > 0 && (
                            <div className="mt-3">
                              <div className="text-[0.72rem] font-semibold text-[#C9A7EA]">الحل</div>
                              <ol className="mt-1 space-y-1">
                                {subData.solution.map((step, k) => (
                                  <li
                                    key={k}
                                    className="flex gap-2 text-[0.9rem] leading-7 text-[#C3B5D0]"
                                  >
                                    <span className="tnum text-[#9d8cb4]">{k + 1}.</span>
                                    <span>
                                      <Rich text={step} />
                                    </span>
                                  </li>
                                ))}
                              </ol>
                            </div>
                          )}

                          {subData && (
                            <div className="mt-3 rounded-lg border border-[rgba(168,121,216,0.22)] bg-[#302044]/70 p-3">
                              <div className="text-[0.72rem] font-semibold text-[#C9A7EA]">
                                التوضيح العلمي
                              </div>
                              <p className="mt-1 text-[0.9rem] leading-7 text-[#C3B5D0]">
                                <Rich text={subData.explanation} />
                              </p>
                              {subData.alternatives && (
                                <p className="mt-2 text-[0.82rem] leading-7 text-[#9d8cb4]">
                                  إجابات بديلة مقبولة: <Rich text={subData.alternatives} />
                                </p>
                              )}
                              {subData.rubric && (
                                <ul className="mt-2 space-y-1">
                                  {subData.rubric.map((r, k) => (
                                    <li key={k} className="text-[0.82rem] leading-7 text-[#9d8cb4]">
                                      • <Rich text={r} />
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          )}

                          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[0.75rem] text-[#9d8cb4]">
                            <span>
                              الدرس: {LESSONS[subData?.lesson ?? qData?.lesson ?? 1].short}
                            </span>
                            <span className="tnum">الكتاب ص {subData?.pages ?? qRes.pages}</span>
                            <span className="tnum">
                              النطاق: ص {LESSONS[subData?.lesson ?? 1].pages}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onDownload}
            className="min-h-12 rounded-xl bg-[#A879D8] px-5 py-3 text-[0.95rem] font-semibold text-[#171024] transition-colors hover:bg-[#b98ee4]"
          >
            تنزيل نسخة احتياطية من التقرير (TXT)
          </button>
          <button
            type="button"
            onClick={onRetake}
            className="min-h-12 rounded-xl border border-[rgba(168,121,216,0.4)] bg-[#302044] px-5 py-3 text-[0.95rem] font-semibold text-[#F5EFFA] transition-colors hover:border-[#C9A7EA]"
          >
            إعادة الاختبار
          </button>
        </div>

        <p className="mt-6 text-[0.75rem] leading-6 text-[#8d7ba6]">
          يحتوي التقرير على اسمك ودرجتك ونسبتك وتوزيع الدروس وزمنك وكل إجابة مع الحل والمراجع.
          تُرسَل النتيجة أيضًا إلى المعلّم عبر Google Sheets عند التسليم، ويُنزَّل التقرير من
          جهازك كنسخة احتياطية.
        </p>
      </div>
    </div>
  );
}
