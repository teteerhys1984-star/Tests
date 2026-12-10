import { useState } from "react";
import { QUIZ_META } from "../data/questions";
import type { GradedResult, SubStatus } from "../lib/grading";
import type { SendStatus } from "../lib/submission";
import { downloadReport, gradeWord, QUESTIONS } from "../lib/grading";
import { ACCENTS } from "./accents";
import {
  IconCheck,
  IconDownload,
  IconPrinter,
  IconRefresh,
  IconStar,
  IconX,
} from "./icons";

interface Props {
  studentName: string;
  result: GradedResult;
  onNewAttempt: () => void;
  sendStatus: SendStatus;
  onResend: () => void;
}

function StatusIcon({ status }: { status: SubStatus }) {
  if (status === "correct")
    return (
      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-teal/30 text-[#2c6f66]">
        <IconCheck className="h-3.5 w-3.5" />
      </span>
    );
  if (status === "partial")
    return (
      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-sun/50 text-[#7c601a] text-[11px] font-extrabold">
        ½
      </span>
    );
  if (status === "wrong")
    return (
      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-blush/50 text-[#8d4a6b]">
        <IconX className="h-3.5 w-3.5" />
      </span>
    );
  return (
    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-bg2 text-soft text-xs font-extrabold">
      −
    </span>
  );
}

export function ResultsScreen({ studentName, result, onNewAttempt, sendStatus, onResend }: Props) {
  const [open, setOpen] = useState<Set<string>>(() => {
    // نفتح الأسئلة التي خسرت علامات مباشرة
    const s = new Set<string>();
    result.questions.forEach((qg) => {
      if (qg.earned < qg.max) s.add(qg.qId);
    });
    return s;
  });

  const toggle = (id: string) =>
    setOpen((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const R = 52;
  const C = 2 * Math.PI * R;
  const offset = C * (1 - Math.min(100, Math.max(0, result.percent)) / 100);

  const chips: { label: string; value: number; cls: string }[] = [
    { label: "صحيحة", value: result.counts.correct, cls: "bg-teal/25 text-[#2c6f66] border-teal/60" },
    { label: "جزئية", value: result.counts.partial, cls: "bg-sun/30 text-[#7c601a] border-sun/80" },
    { label: "خاطئة", value: result.counts.wrong, cls: "bg-blush/30 text-[#8d4a6b] border-blush/70" },
    { label: "غير مجابة", value: result.counts.unanswered, cls: "bg-bg2 text-soft border-line" },
  ];

  return (
    <div className="relative z-10 mx-auto w-full max-w-3xl px-4 pt-8 sm:pt-12">
      {/* ── بطاقة النتيجة ── */}
      <section className="anim-pop overflow-hidden rounded-3xl border border-line bg-card shadow-soft">
        <div className="h-1.5 w-full bg-gradient-to-l from-primary via-lilac to-blush" />
        <div className="flex flex-col items-center gap-6 p-6 sm:flex-row sm:p-8">
          {/* دائرة العلامة */}
          <div className="relative shrink-0">
            <svg width="132" height="132" viewBox="0 0 120 120" className="-rotate-90">
              <circle cx="60" cy="60" r={R} fill="none" stroke="#F4ECF8" strokeWidth="11" />
              <circle
                cx="60"
                cy="60"
                r={R}
                fill="none"
                stroke="#9274B8"
                strokeWidth="11"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={offset}
                className="anim-ring"
                style={{ ["--ring-c" as string]: C }}
              />
            </svg>
            <div className="absolute inset-0 grid place-items-center">
              <div className="text-center">
                <p className="en text-3xl font-black text-ink" dir="ltr">
                  {result.total}
                </p>
                <p className="text-[11px] font-extrabold text-soft">من {result.max}</p>
              </div>
            </div>
          </div>

          <div className="flex-1 text-center sm:text-right">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-lilac/60 bg-lilac/25 px-3 py-1 text-[11px] font-extrabold text-deep">
              <IconStar className="h-3.5 w-3.5 text-primary" />
              تم تسليم الاختبار · {QUIZ_META.model}
            </p>
            <h1 className="mt-2 text-2xl font-extrabold text-ink sm:text-3xl">
              أحسنتِ يا {studentName}!
            </h1>
            <p className="mt-1 text-sm font-bold text-soft">
              نتيجتك: <span className="en font-black text-deep" dir="ltr">{result.percent}%</span>
              <span className="mx-2 text-line">•</span>
              التقدير: <span className="font-extrabold text-deep">{gradeWord(result.percent)}</span>
            </p>
            {/* عدادات الفروع */}
            <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
              {chips.map((c) => (
                <span
                  key={c.label}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold ${c.cls}`}
                >
                  <span className="en text-sm" dir="ltr">{c.value}</span>
                  {c.label}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* أزرار الإجراءات */}
        <div className="no-print flex flex-col gap-2.5 border-t border-line bg-bg/60 p-4 sm:flex-row sm:items-center sm:justify-between">
          <button
            onClick={() => downloadReport(studentName, result)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-extrabold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-deep hover:shadow-lift"
          >
            <IconDownload className="h-4.5 w-4.5" />
            تنزيل التقرير TXT
          </button>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <span className="text-xs font-bold text-soft" role="status" aria-live="polite">
              {sendStatus === "sending" ? "جارٍ إرسال النتيجة…" : sendStatus === "success" ? "وصل تأكيد الاستلام من Sheets" : sendStatus === "failed" ? "تعذّر تأكيد الإرسال؛ حُفظت للمحاولة مجدداً" : "حالة الإرسال: لم تُرسل بعد"}
            </span>
            {sendStatus !== "success" && (
              <button
                onClick={onResend}
                disabled={sendStatus === "sending"}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-card px-4 py-2.5 text-sm font-extrabold text-soft transition hover:border-lilac hover:text-deep disabled:opacity-50"
              >
                إعادة الإرسال
              </button>
            )}
            <button
              onClick={() => window.print()}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-line bg-card px-4 py-2.5 text-sm font-extrabold text-soft transition hover:border-lilac hover:text-deep sm:flex-none"
            >
              <IconPrinter className="h-4.5 w-4.5" />
              طباعة
            </button>
            <button
              onClick={onNewAttempt}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-line bg-card px-4 py-2.5 text-sm font-extrabold text-soft transition hover:border-lilac hover:text-deep sm:flex-none"
            >
              <IconRefresh className="h-4.5 w-4.5" />
              محاولة جديدة
            </button>
          </div>
        </div>
      </section>

      {/* ── تفاصيل الأسئلة ── */}
      <h2 className="mt-8 mb-3 text-lg font-extrabold text-ink">مراجعة الإجابات والحلول</h2>
      <div className="grid gap-3">
        {QUESTIONS.map((q, qi) => {
          const qg = result.questions[qi];
          const accent = ACCENTS[q.accent];
          const isOpen = open.has(q.id);
          const full = qg.earned === qg.max;
          return (
            <article
              key={q.id}
              className="anim-fade-up overflow-hidden rounded-2xl border border-line bg-card shadow-soft"
              style={{ animationDelay: `${qi * 40}ms` }}
            >
              <button
                onClick={() => toggle(q.id)}
                className="flex w-full items-center gap-3 px-4 py-3.5 text-right transition hover:bg-bg/70"
                aria-expanded={isOpen}
              >
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl text-sm font-extrabold ${accent.badge}`}>
                  {qi + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span dir="ltr" className="en block truncate text-[11px] font-extrabold text-soft">
                    {q.skillEn}
                  </span>
                  <span className="block truncate text-sm font-extrabold text-ink">{q.titleAr}</span>
                </span>
                <span
                  className={`en shrink-0 rounded-full border px-2.5 py-1 text-xs font-extrabold ${
                    full ? "border-teal/60 bg-teal/20 text-[#2c6f66]" : "border-sun/80 bg-sun/25 text-[#7c601a]"
                  }`}
                  dir="ltr"
                >
                  {qg.earned}/{qg.max}
                </span>
                <span
                  className={`shrink-0 text-soft transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                >
                  <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </span>
              </button>

              {isOpen && (
                <div className="border-t border-line bg-bg/50 p-4">
                  <div className="grid gap-3">
                    {q.subs.map((sub, si) => {
                      const g = qg.subs[si];
                      return (
                        <div key={sub.id} className="rounded-xl border border-line bg-card p-3.5">
                          <div className="flex items-start gap-2.5">
                            <StatusIcon status={g.status} />
                            <div className="min-w-0 flex-1">
                              {sub.arabic ? (
                                <p className="text-[15px] font-extrabold text-ink">
                                  {si + 1}. {sub.arabic}
                                </p>
                              ) : (
                                <p dir="ltr" className="en text-[14px] font-bold text-ink" style={{ textAlign: "left" }}>
                                  {si + 1}. {sub.prompt}
                                </p>
                              )}
                              <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                                <div className="rounded-lg bg-bg2/70 px-3 py-2">
                                  <p className="text-[10px] font-extrabold text-soft">إجابتك</p>
                                  {g.studentAnswer ? (
                                    <p dir="ltr" className="en mt-0.5 text-[13px] font-bold text-ink" style={{ textAlign: "left" }}>
                                      {g.studentAnswer}
                                    </p>
                                  ) : (
                                    <p className="mt-0.5 text-[13px] font-bold text-soft">(لم تُجب)</p>
                                  )}
                                </div>
                                <div className="rounded-lg bg-primary/10 px-3 py-2">
                                  <p className="text-[10px] font-extrabold text-deep">الإجابة النموذجية</p>
                                  <p dir="ltr" className="en mt-0.5 text-[13px] font-bold text-ink" style={{ textAlign: "left" }}>
                                    {sub.answer}
                                  </p>
                                </div>
                              </div>
                              <p className="mt-2 text-[12.5px] leading-relaxed text-soft">
                                <span className="font-extrabold text-deep">التفسير: </span>
                                {sub.explanation}
                              </p>
                            </div>
                            <span
                              className={`en shrink-0 rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                                g.earned === g.max
                                  ? "bg-teal/20 text-[#2c6f66]"
                                  : g.earned > 0
                                    ? "bg-sun/30 text-[#7c601a]"
                                    : "bg-bg2 text-soft"
                              }`}
                              dir="ltr"
                            >
                              {g.earned}/{g.max}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>

      <p className="mt-6 text-center text-xs text-soft">
        علامة كل فرع ظاهرة أعلاه · العلامة الجزئية تُمنح حسب معيار التصحيح المعلن في منطقة المعلم
      </p>
    </div>
  );
}
