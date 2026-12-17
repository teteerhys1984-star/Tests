import { useMemo, useState } from "react";
import { BRANCH_LETTERS, QUESTIONS } from "../data";
import { BRANCH_MARKS, type Answers } from "../data/types";
import { downloadReport, type ReportMeta } from "../lib/report";
import { fmt, gradeAll, gradeLabel, type Status } from "../lib/scoring";
import type { SendStatus } from "../lib/submit";
import { cn } from "../utils/cn";
import { ContextView } from "./Inputs";
import { StarIcon } from "./Icons";

const ARTICLE: Record<Status, string> = {
  correct: "border-emerald-200 bg-emerald-50/40",
  partial: "border-amber-200 bg-amber-50/40",
  wrong: "border-rose-200 bg-rose-50/40",
  blank: "border-slate-200 bg-slate-50",
};

const STATUS: Record<Status, { text: string; cls: string }> = {
  correct: { text: "صحيحة", cls: "bg-emerald-100 text-emerald-800 border-emerald-300" },
  partial: { text: "جزئية", cls: "bg-amber-100 text-amber-800 border-amber-300" },
  wrong: { text: "خاطئة", cls: "bg-rose-100 text-rose-800 border-rose-300" },
  blank: { text: "غير مجابة", cls: "bg-slate-100 text-slate-600 border-slate-300" },
};

function Ring({ percent }: { percent: number }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 120 120" className="h-32 w-32 shrink-0" role="img" aria-label={`النسبة ${percent}%`}>
      <circle cx="60" cy="60" r={r} fill="none" stroke="#e2e8f0" strokeWidth="12" />
      <circle
        cx="60"
        cy="60"
        r={r}
        fill="none"
        stroke="#6366f1"
        strokeWidth="12"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - percent / 100)}
        transform="rotate(-90 60 60)"
      />
      <text x="60" y="68" textAnchor="middle" fontSize="26" fontWeight="800" fill="#312e81">
        {percent}%
      </text>
    </svg>
  );
}

interface Props {
  name: string;
  answers: Answers;
  attemptLabel?: string;
  reportMeta?: ReportMeta;
  sendStatus?: SendStatus;
  onRetrySend?: () => void;
  onNew?: () => void;
  onBack?: () => void;
}

export default function ResultsView({
  name,
  answers,
  attemptLabel,
  reportMeta,
  sendStatus,
  onRetrySend,
  onNew,
  onBack,
}: Props) {
  const s = useMemo(() => gradeAll(answers), [answers]);
  const [filter, setFilter] = useState<"all" | "issues" | "blank">("all");

  const show = (st: Status) =>
    filter === "all" ? true : filter === "issues" ? st !== "correct" : st === "blank";

  return (
    <div className="mx-auto w-full max-w-3xl px-3 pb-6 pt-4 sm:px-4">
      <section className="rounded-3xl border-2 border-amber-200 bg-white p-5 shadow-md">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
          <div className="text-center sm:text-right">
            <p className="flex items-center justify-center gap-1 text-sm font-bold text-amber-600 sm:justify-start">
              <StarIcon className="h-4 w-4" /> نتيجة اختبار الإملاء — الصف الخامس
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-800">
              الطالبة: {name}
              {attemptLabel && <span className="mr-2 text-base font-semibold text-slate-400">({attemptLabel})</span>}
            </h1>
            <p className="mt-2 text-lg text-slate-700">
              العلامة النهائية:{" "}
              <span className="text-3xl font-extrabold text-indigo-700">{fmt(s.total)}</span>{" "}
              <span className="font-bold">من {s.max}</span>
            </p>
            <p className="text-lg text-slate-700">
              النسبة المئوية: <span className="font-extrabold text-indigo-700">{s.percent}%</span>
              {" — "}التقدير: <span className="font-extrabold text-indigo-700">{gradeLabel(s.percent)}</span>
            </p>
          </div>
          <Ring percent={s.percent} />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {(
            [
              ["correct", s.correct],
              ["partial", s.partial],
              ["wrong", s.wrong],
              ["blank", s.blank],
            ] as [Status, number][]
          ).map(([st, n]) => (
            <div key={st} className={cn("rounded-2xl border-2 px-3 py-2 text-center", STATUS[st].cls)}>
              <div className="text-2xl font-extrabold">{n}</div>
              <div className="text-sm font-bold">{STATUS[st].text}</div>
            </div>
          ))}
        </div>
        <p className="mt-2 text-center text-xs text-slate-500">
          الأعداد بحسب الفروع الخمسة والأربعين. العلامات الجزئية تُحتسب عند الإجابة الصحيحة عن جزء من الفرع.
        </p>

        {sendStatus && sendStatus !== "idle" && (
          <div
            role="status"
            aria-live="polite"
            className={cn(
              "mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 px-4 py-2.5 text-sm font-bold print:hidden",
              sendStatus === "sending" && "border-sky-200 bg-sky-50 text-sky-800",
              sendStatus === "success" && "border-emerald-200 bg-emerald-50 text-emerald-800",
              sendStatus === "failed" && "border-rose-200 bg-rose-50 text-rose-800"
            )}
          >
            <span>
              {sendStatus === "sending" && "جارٍ إرسال النتيجة إلى المعلم..."}
              {sendStatus === "success" && "تم إرسال النتيجة إلى المعلم بنجاح."}
              {sendStatus === "failed" &&
                "تعذّر إرسال النتيجة حالياً. حُفظت محلياً وسيُعاد إرسالها تلقائياً عند فتح الاختبار."}
            </span>
            {sendStatus === "failed" && onRetrySend && (
              <button
                type="button"
                onClick={onRetrySend}
                className="rounded-xl bg-rose-600 px-3.5 py-1.5 text-xs font-extrabold text-white shadow-sm hover:bg-rose-700"
              >
                إعادة إرسال النتيجة
              </button>
            )}
          </div>
        )}

        <div className="mt-4 flex flex-wrap justify-center gap-2 print:hidden">
          <button
            type="button"
            onClick={() => downloadReport(name, answers, reportMeta)}
            className="rounded-2xl bg-indigo-600 px-5 py-2.5 text-base font-bold text-white shadow hover:bg-indigo-700"
          >
            تنزيل التقرير (TXT)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-2xl border-2 border-indigo-300 bg-white px-5 py-2.5 text-base font-bold text-indigo-700 hover:bg-indigo-50"
          >
            طباعة النتائج
          </button>
          {onNew && (
            <button
              type="button"
              onClick={onNew}
              className="rounded-2xl border-2 border-emerald-400 bg-emerald-50 px-5 py-2.5 text-base font-bold text-emerald-800 hover:bg-emerald-100"
            >
              اختبار جديد
            </button>
          )}
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="rounded-2xl border-2 border-slate-300 bg-white px-5 py-2.5 text-base font-bold text-slate-700 hover:bg-slate-50"
            >
              رجوع إلى القائمة
            </button>
          )}
        </div>
      </section>

      <div className="mt-5 flex flex-wrap items-center gap-2 print:hidden">
        <span className="text-sm font-bold text-slate-600">عرض:</span>
        {(
          [
            ["all", "كل الفروع"],
            ["issues", "الأخطاء والجزئية وغير المجابة"],
            ["blank", "غير المجابة"],
          ] as const
        ).map(([k, t]) => (
          <button
            key={k}
            type="button"
            onClick={() => setFilter(k)}
            aria-pressed={filter === k}
            className={cn(
              "rounded-full border-2 px-3 py-1 text-sm font-bold",
              filter === k
                ? "border-indigo-500 bg-indigo-600 text-white"
                : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300"
            )}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mt-3 space-y-5">
        {QUESTIONS.map((q) => {
          const qMarks = q.branches.reduce((t, b) => t + s.results[b.id].marks, 0);
          const visible = q.branches.filter((b) => show(s.results[b.id].status));
          if (!visible.length) return null;
          return (
            <section key={q.n} className="break-inside-avoid-page rounded-3xl border-2 border-slate-200 bg-white p-4 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-xl font-extrabold text-slate-800">السؤال {q.n}</h2>
                <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-extrabold text-indigo-700">
                  {fmt(qMarks)} من {q.branches.length * BRANCH_MARKS}
                </span>
              </div>
              <div className="space-y-4">
                {q.branches.map((b, bi) => {
                  const r = s.results[b.id];
                  if (!show(r.status)) return null;
                  return (
                    <article
                      key={b.id}
                      className={cn("rounded-2xl border-2 p-3", ARTICLE[r.status])}
                    >
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-extrabold text-slate-800">الفرع {BRANCH_LETTERS[bi]}</span>
                        <span className="flex items-center gap-2">
                          <span className={cn("rounded-full border px-2.5 py-0.5 text-xs font-extrabold", STATUS[r.status].cls)}>
                            {STATUS[r.status].text}
                          </span>
                          <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-extrabold text-slate-700">
                            {fmt(r.marks)} من {r.max}
                          </span>
                        </span>
                      </div>
                      <p className="text-base font-bold leading-8 text-slate-900">{b.prompt}</p>
                      {b.context && <ContextView ctx={b.context} />}
                      {b.kind === "fields" && b.template && (
                        <p className="mb-2 whitespace-pre-line rounded-xl bg-white/70 px-3 py-2 leading-9 text-slate-800">
                          {b.template.replace(/\{\d+\}/g, "…")}
                        </p>
                      )}

                      <div className="mt-2 rounded-xl bg-white p-3 text-slate-800">
                        {b.kind === "fields" ? (
                          <ul className="divide-y divide-slate-100">
                            {r.parts.map((p, i) => (
                              <li key={i} className="py-1.5 leading-7">
                                <span className="text-sm font-bold text-slate-500">{p.label}: </span>
                                <span className={cn("font-bold", p.ok ? "text-emerald-700" : "text-rose-700")}>
                                  {p.ok ? "✓ " : "✗ "}
                                  إجابتك: {p.given}
                                </span>
                                {!p.ok && (
                                  <div className="text-emerald-800">
                                    <span className="font-bold">الصحيح: </span>
                                    {p.correct}
                                  </div>
                                )}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <div className="space-y-1 leading-8">
                            <div>
                              <span className="font-bold text-slate-500">إجابتك: </span>
                              <span className={cn("font-bold", r.status === "correct" ? "text-emerald-700" : "text-rose-700")}>
                                {r.givenText}
                              </span>
                            </div>
                            <div>
                              <span className="font-bold text-slate-500">الإجابة الصحيحة: </span>
                              <span className="font-bold text-emerald-800">{r.correctText}</span>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="mt-2 rounded-xl border border-sky-200 bg-sky-50 p-3 leading-8 text-slate-800">
                        <p>
                          <span className="font-extrabold text-sky-800">التعليل: </span>
                          {b.explanation}
                        </p>
                        <p className="mt-1">
                          <span className="font-extrabold text-violet-800">القاعدة الإملائية: </span>
                          {b.rule}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
