import { useEffect, useRef } from "react";
import { QUESTIONS, TOTAL_BRANCHES } from "../data";
import type { AnswerValue, Answers } from "../data/types";
import { isAnswered } from "../lib/scoring";
import { cn } from "../utils/cn";
import { BranchInput, ContextView } from "./Inputs";
import { CheckIcon, PencilIcon, SpeakerIcon } from "./Icons";

const BRANCH_LABEL = ["أ", "ب", "ج"];
const PALETTE = [
  "bg-rose-100 text-rose-700",
  "bg-sky-100 text-sky-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-800",
  "bg-violet-100 text-violet-700",
];

interface Props {
  name: string;
  answers: Answers;
  q: number;
  muted: boolean;
  onToggleMute: () => void;
  onAnswer: (id: string, v: AnswerValue) => void;
  onGoto: (q: number) => void;
  onSubmit: () => void;
  onChangeStudent: () => void;
}

export default function Quiz({
  name,
  answers,
  q,
  muted,
  onToggleMute,
  onAnswer,
  onGoto,
  onSubmit,
  onChangeStudent,
}: Props) {
  const question = QUESTIONS[q];
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    topRef.current?.scrollIntoView({ block: "start" });
  }, [q]);

  const answeredCount = QUESTIONS.reduce(
    (t, qq) => t + qq.branches.filter((b) => isAnswered(b, answers[b.id])).length,
    0
  );

  return (
    <div className="mx-auto w-full max-w-3xl px-3 pb-32 pt-3 sm:px-4">
      <div ref={topRef} className="scroll-mt-2" />
      {/* الشريط العلوي */}
      <header className="rounded-3xl border-2 border-amber-200 bg-white p-3 shadow-sm sm:p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <PencilIcon className="h-10 w-10 shrink-0" />
            <div>
              <h1 className="text-lg font-extrabold leading-tight text-slate-800 sm:text-xl">
                اختبار الإملاء — الصف الخامس
              </h1>
              <p className="text-sm text-slate-500">
                الطالبة: <span className="font-bold text-slate-700">{name}</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 print:hidden">
            <button
              type="button"
              onClick={onChangeStudent}
              className="hidden rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 sm:block"
            >
              تغيير الطالبة
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
              aria-pressed={muted}
              className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100"
            >
              <SpeakerIcon muted={muted} className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* التنقل بين الأسئلة */}
        <nav aria-label="التنقل بين الأسئلة" className="mt-3 grid grid-cols-5 gap-1.5 sm:grid-cols-8 md:grid-cols-15">
          {QUESTIONS.map((qq, i) => {
            const flags = qq.branches.map((b) => isAnswered(b, answers[b.id]));
            const all = flags.every(Boolean);
            const cur = i === q;
            return (
              <button
                key={qq.n}
                type="button"
                onClick={() => onGoto(i)}
                aria-label={`السؤال ${qq.n}${all ? " (مجاب)" : ""}`}
                aria-current={cur ? "step" : undefined}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-xl border-2 py-1.5 text-sm font-bold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400",
                  cur
                    ? "border-indigo-500 bg-indigo-600 text-white shadow"
                    : all
                      ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                      : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300"
                )}
              >
                <span>{qq.n}</span>
                <span className="flex gap-0.5" aria-hidden="true">
                  {flags.map((f, k) => (
                    <span
                      key={k}
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        f ? (cur ? "bg-white" : "bg-emerald-500") : cur ? "bg-indigo-300" : "bg-slate-300"
                      )}
                    />
                  ))}
                </span>
              </button>
            );
          })}
        </nav>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" /> فرع مجاب
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-full bg-slate-300" /> فرع غير مجاب
          </span>
          <span className="mr-auto font-bold text-slate-600">
            المجاب: {answeredCount} من {TOTAL_BRANCHES}
          </span>
        </div>
      </header>

      {/* بطاقة السؤال */}
      <section className="mt-4" aria-labelledby="qtitle">
        <div className="flex items-center gap-3 px-1">
          <span
            className={cn(
              "flex h-12 w-12 items-center justify-center rounded-2xl text-2xl font-extrabold",
              PALETTE[q % PALETTE.length]
            )}
          >
            {question.n}
          </span>
          <div>
            <h2 id="qtitle" className="text-xl font-extrabold text-slate-800">
              السؤال {question.n} <span className="text-base font-semibold text-slate-400">من {QUESTIONS.length}</span>
            </h2>
            <p className="text-sm text-slate-600">{question.stem}</p>
          </div>
        </div>

        <div className="mt-3 space-y-4">
          {question.branches.map((b, bi) => {
            const done = isAnswered(b, answers[b.id]);
            return (
              <article
                key={b.id}
                className="rounded-3xl border-2 border-slate-200 bg-white p-4 shadow-sm sm:p-5"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="rounded-full bg-indigo-100 px-3 py-1 text-sm font-extrabold text-indigo-700">
                    الفرع {BRANCH_LABEL[bi]}
                  </span>
                  <span
                    className={cn(
                      "flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold",
                      done ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
                    )}
                  >
                    {done && <CheckIcon className="h-3.5 w-3.5" />}
                    {done ? "مجاب" : "غير مجاب"}
                  </span>
                </div>
                <p className="text-lg font-bold leading-9 text-slate-900 sm:text-xl">{b.prompt}</p>
                {b.context && <ContextView ctx={b.context} hideLines={b.kind === "pick"} />}
                <BranchInput b={b} value={answers[b.id]} onChange={(v) => onAnswer(b.id, v)} />
              </article>
            );
          })}
        </div>
      </section>

      {/* شريط التحكم السفلي */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t-2 border-amber-200 bg-white/95 backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-3xl items-center gap-2 px-3 py-3 sm:px-4">
          <button
            type="button"
            disabled={q === 0}
            onClick={() => onGoto(q - 1)}
            className="rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-base font-bold text-slate-700 transition hover:border-indigo-300 disabled:cursor-not-allowed disabled:opacity-40"
          >
            → السابق
          </button>
          <button
            type="button"
            onClick={onSubmit}
            className="flex-1 rounded-2xl bg-gradient-to-l from-emerald-500 to-teal-500 px-4 py-3 text-lg font-extrabold text-white shadow-md transition hover:from-emerald-600 hover:to-teal-600 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
          >
            تسليم الاختبار
          </button>
          <button
            type="button"
            disabled={q === QUESTIONS.length - 1}
            onClick={() => onGoto(q + 1)}
            className="rounded-2xl border-2 border-indigo-500 bg-indigo-600 px-4 py-3 text-base font-bold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            التالي ←
          </button>
        </div>
      </div>
    </div>
  );
}
