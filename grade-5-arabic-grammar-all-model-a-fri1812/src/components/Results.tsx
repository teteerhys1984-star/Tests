import { useEffect, useMemo, useState } from "react";
import type { Answers } from "../data/types";
import { BRANCH_LETTERS, QUESTIONS, QUESTION_NAMES } from "../data";
import { fmt, gradeAll, STATUS_LABEL, type Status } from "../lib/grade";
import { downloadReport } from "../lib/report";
import type { SendStatus } from "../lib/submit";
import { cn } from "../utils/cn";
import { IconChevronDown, IconDownload, IconPrint, IconRefresh } from "./Icons";
import { PassageView, Stem } from "./Passage";

const statusStyle: Record<Status, string> = {
  full: "bg-emerald-100 text-emerald-800 border-emerald-300",
  partial: "bg-amber-100 text-amber-800 border-amber-300",
  wrong: "bg-rose-100 text-rose-800 border-rose-300",
  blank: "bg-slate-100 text-slate-600 border-slate-300",
};

const SEND_META: Record<SendStatus, { text: string; cls: string }> = {
  idle: { text: "لم يبدأ إرسال النتيجة إلى المعلّم بعد.", cls: "border-slate-200 bg-slate-50 text-slate-600" },
  sending: { text: "جارٍ إرسال النتيجة إلى معلمك…", cls: "border-violet-200 bg-violet-50 text-violet-800" },
  success: { text: "تم إرسال النتيجة إلى معلمك ✓", cls: "border-emerald-200 bg-emerald-50 text-emerald-800" },
  failed: {
    text: "تعذّر إرسال النتيجة تلقائياً. نزّلي ملف التقرير وأرسليه لمعلمك، أو أعيدي المحاولة.",
    cls: "border-rose-200 bg-rose-50 text-rose-800",
  },
};

function SendBanner({ status, onResend }: { status: SendStatus; onResend: () => void }) {
  const m = SEND_META[status];
  return (
    <div
      role="status"
      aria-live="polite"
      data-send-status={status}
      className={cn(
        "no-print relative mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 px-4 py-2.5",
        m.cls
      )}
    >
      <p className="min-w-[12rem] flex-1 text-sm font-bold leading-relaxed">{m.text}</p>
      <button
        type="button"
        onClick={onResend}
        disabled={status === "sending"}
        className="shrink-0 rounded-full border-2 border-current px-3.5 py-1 text-xs font-extrabold transition enabled:hover:opacity-80 disabled:opacity-50"
      >
        {status === "sending" ? "جارٍ الإرسال…" : "إعادة إرسال النتيجة"}
      </button>
    </div>
  );
}

interface Props {
  name: string;
  answers: Answers;
  onRestart?: () => void;
  compact?: boolean;
  sendStatus?: SendStatus;
  onResend?: () => void;
}

function Ring({ percent }: { percent: number }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 120 120" className="h-32 w-32 -rotate-90" role="img" aria-label={`النسبة ${percent}%`}>
      <circle cx="60" cy="60" r={r} fill="none" stroke="#e0e7ff" strokeWidth="12" />
      <circle
        cx="60"
        cy="60"
        r={r}
        fill="none"
        stroke="url(#g)"
        strokeWidth="12"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c - (c * Math.min(100, percent)) / 100}
      />
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8b5cf6" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function Results({ name, answers, onRestart, compact, sendStatus, onResend }: Props) {
  const result = useMemo(() => gradeAll(answers), [answers]);
  const [open, setOpen] = useState<boolean[]>(() =>
    result.questions.map((q) => q.score < q.max)
  );
  const [printing, setPrinting] = useState(false);

  useEffect(() => {
    const after = () => setPrinting(false);
    window.addEventListener("afterprint", after);
    return () => window.removeEventListener("afterprint", after);
  }, []);

  const doPrint = () => {
    setPrinting(true);
    setTimeout(() => window.print(), 250);
  };

  const allOpen = open.every(Boolean);

  return (
    <div className="space-y-5">
      <section className="print-card pop relative overflow-hidden rounded-[2rem] border-2 border-white bg-white/95 p-5 shadow-xl shadow-indigo-100 sm:p-7">
        <div className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-amber-100/70" />
        <div className="relative flex flex-col items-center gap-5 sm:flex-row sm:justify-between">
          <div className="text-center sm:text-right">
            <p className="text-sm font-bold text-violet-600">نتيجة اختبار قواعد اللغة العربية – الصف الخامس</p>
            <h1 className="mt-1 text-2xl font-extrabold text-indigo-950 sm:text-3xl">
              الطالبة: {name}
            </h1>
            <p className="mt-3 text-4xl font-extrabold text-indigo-950">
              {fmt(result.total)} <span className="text-xl font-bold text-slate-500">من {result.max}</span>
            </p>
            <p className="mt-1 text-lg font-bold text-violet-700">النسبة المئوية: {result.percent}%</p>
          </div>
          <div className="relative">
            <Ring percent={result.percent} />
            <span className="absolute inset-0 flex items-center justify-center text-2xl font-extrabold text-indigo-950">
              {result.percent}%
            </span>
          </div>
        </div>

        <div className="relative mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {(
            [
              ["full", "صحيحة تماماً", result.counts.full],
              ["partial", "صحيحة جزئياً", result.counts.partial],
              ["wrong", "خاطئة", result.counts.wrong],
              ["blank", "غير مجابة", result.counts.blank],
            ] as [Status, string, number][]
          ).map(([k, label, n]) => (
            <div key={k} className={cn("rounded-2xl border-2 px-3 py-2 text-center", statusStyle[k])}>
              <p className="text-2xl font-extrabold">{n}</p>
              <p className="text-xs font-bold">{label}</p>
            </div>
          ))}
        </div>
        <p className="relative mt-2 text-center text-xs text-slate-500">
          الأعداد محسوبة على الفروع الخمسة والأربعين، وكل فرع بعلامة واحدة.
        </p>

        {sendStatus && onResend && <SendBanner status={sendStatus} onResend={onResend} />}

        <div className="no-print relative mt-5 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => downloadReport(name, answers)}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-l from-violet-600 to-indigo-600 px-4 py-2.5 font-bold text-white shadow-md hover:brightness-110"
          >
            <IconDownload width={18} height={18} />
            تنزيل التقرير (TXT)
          </button>
          <button
            type="button"
            onClick={doPrint}
            className="inline-flex items-center gap-2 rounded-2xl border-2 border-indigo-200 bg-white px-4 py-2.5 font-bold text-indigo-800 hover:bg-indigo-50"
          >
            <IconPrint width={18} height={18} />
            طباعة النتيجة
          </button>
          {onRestart && (
            <button
              type="button"
              onClick={onRestart}
              className="inline-flex items-center gap-2 rounded-2xl border-2 border-amber-300 bg-amber-50 px-4 py-2.5 font-bold text-amber-900 hover:bg-amber-100"
            >
              <IconRefresh width={18} height={18} />
              محاولة جديدة
            </button>
          )}
        </div>
      </section>

      <div className="no-print flex items-center justify-between">
        <h2 className="text-lg font-extrabold text-indigo-950">تفصيل النتيجة</h2>
        <button
          type="button"
          onClick={() => setOpen(open.map(() => !allOpen))}
          className="text-sm font-bold text-violet-700 underline underline-offset-4"
        >
          {allOpen ? "طيّ الكل" : "فتح الكل"}
        </button>
      </div>

      {QUESTIONS.map((q, qi) => {
        const qr = result.questions[qi];
        const isOpen = printing || open[qi];
        const pct = qr.score / qr.max;
        return (
          <section key={q.id} className="print-card overflow-hidden rounded-3xl border-2 border-white bg-white/95 shadow-md shadow-indigo-100">
            <button
              type="button"
              onClick={() => setOpen(open.map((o, i) => (i === qi ? !o : o)))}
              aria-expanded={isOpen}
              className="flex w-full items-center gap-3 px-4 py-3 text-right"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-orange-300 text-lg font-extrabold text-amber-950">
                {qi + 1}
              </span>
              <span className="flex-1">
                <span className="block text-base font-extrabold text-indigo-950">السؤال {QUESTION_NAMES[qi]}</span>
                <span className="block text-xs font-bold text-slate-500">
                  {qr.branches.map((b, i) => `${BRANCH_LETTERS[i]}: ${fmt(b.score)}`).join("  ·  ")}
                </span>
              </span>
              <span
                className={cn(
                  "rounded-full border-2 px-3 py-1 text-sm font-extrabold",
                  pct === 1 ? statusStyle.full : pct === 0 ? statusStyle.wrong : statusStyle.partial
                )}
              >
                {fmt(qr.score)} / {qr.max}
              </span>
              <IconChevronDown
                width={20}
                height={20}
                className={cn("no-print shrink-0 text-slate-400 transition-transform", isOpen && "rotate-180")}
              />
            </button>

            {isOpen && (
              <div className="space-y-4 border-t-2 border-indigo-50 px-4 py-4">
                {q.passage && <PassageView passage={q.passage} />}

                {q.branches.map((b, bi) => {
                  const br = qr.branches[bi];
                  return (
                    <div key={b.id} className="rounded-2xl border-2 border-indigo-50 bg-indigo-50/30 p-3 sm:p-4">
                      <div className="mb-2 flex flex-wrap items-start gap-2">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-600 font-extrabold text-white">
                          {BRANCH_LETTERS[bi]}
                        </span>
                        <p className="min-w-0 flex-1 pt-0.5 font-bold text-indigo-950">{b.prompt}</p>
                        <span className={cn("rounded-full border-2 px-2.5 py-0.5 text-xs font-extrabold", statusStyle[br.status])}>
                          {STATUS_LABEL[br.status]} · {fmt(br.score)} من 1
                        </span>
                      </div>
                      {b.stem && (
                        <div className="mb-2">
                          <Stem text={b.stem} tag={b.stemTag} />
                        </div>
                      )}

                      {br.rows ? (
                        <div className="overflow-x-auto rounded-xl border border-indigo-100 bg-white">
                          <table className="w-full min-w-[420px] text-right text-sm">
                            <thead className="bg-indigo-50 text-xs text-indigo-800">
                              <tr>
                                <th className="px-3 py-2">البند</th>
                                <th className="px-3 py-2">إجابتك</th>
                                <th className="px-3 py-2">الإجابة الصحيحة</th>
                              </tr>
                            </thead>
                            <tbody>
                              {br.rows.map((r, i) => (
                                <tr key={i} className="border-t border-indigo-50">
                                  <td className="font-naskh px-3 py-1 text-base">{r.label}</td>
                                  <td className={cn("font-naskh px-3 py-1 text-base", r.ok ? "text-emerald-700" : r.student === "لم تُجب" ? "text-slate-500" : "text-rose-700")}>
                                    {r.ok ? "✔ " : r.student === "لم تُجب" ? "" : "✘ "}
                                    {r.student}
                                  </td>
                                  <td className="font-naskh px-3 py-1 text-base text-indigo-950">{r.correct}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <dl className="grid gap-1.5 text-sm sm:grid-cols-2">
                          <div className="rounded-xl bg-white p-2.5">
                            <dt className="text-xs font-bold text-slate-500">إجابتك</dt>
                            <dd className={cn("font-naskh text-lg", br.status === "full" ? "text-emerald-700" : br.status === "blank" ? "text-slate-500" : "text-rose-700")}>
                              {br.studentText}
                            </dd>
                          </div>
                          <div className="rounded-xl bg-white p-2.5">
                            <dt className="text-xs font-bold text-slate-500">الإجابة الصحيحة</dt>
                            <dd className="font-naskh text-lg text-indigo-950">{br.correctText}</dd>
                          </div>
                        </dl>
                      )}

                      <p className="mt-2 rounded-xl bg-sky-50 p-3 text-sm leading-relaxed text-slate-700">
                        <b className="text-sky-800">الشرح: </b>
                        {b.explain}
                      </p>
                    </div>
                  );
                })}

                {!compact && (
                  <div className="rounded-2xl border-2 border-amber-200 bg-amber-50 p-3 sm:p-4">
                    <p className="text-sm font-extrabold text-amber-900">شرح القاعدة: {q.ruleTitle}</p>
                    <p className="mt-1 text-sm leading-relaxed text-amber-950">{q.ruleExplain}</p>
                  </div>
                )}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
