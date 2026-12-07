import { useState } from "react";
import { problems, TOTAL_ITEMS } from "../data/questions";
import { LETTERS } from "../data/types";
import type { AnswersMap } from "../lib/storage";
import { Rich } from "../lib/math";
import { figures } from "../figures";
import { ChevronIcon } from "./icons";
import { SubmitReview } from "./SubmitReview";

export function QuizScreen({
  answers,
  onAnswer,
  onSubmit,
  current,
  onNavigate,
  name,
}: {
  answers: AnswersMap;
  onAnswer: (itemId: string, idx: number) => void;
  onSubmit: () => void;
  current: number;
  onNavigate: (i: number) => void;
  name: string;
}) {
  const [reviewing, setReviewing] = useState(false);
  const problem = problems[current];
  const Fig = figures[problem.figureId];
  const answeredCount = problems.reduce(
    (s, p) => s + p.items.filter((it) => answers[it.id] !== undefined).length,
    0
  );
  const totalItems = TOTAL_ITEMS;

  const go = (i: number) => {
    onNavigate(Math.max(0, Math.min(problems.length - 1, i)));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      {/* greeting + overall progress */}
      <div className="anim-rise mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 py-3 shadow-card">
        <div className="flex items-center gap-3">
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-primary font-display text-sm font-extrabold text-white">
            {name.trim().charAt(0) || "؟"}
          </div>
          <div>
            <p className="font-display text-sm font-bold text-ink">{name}</p>
            <p className="text-[11px] text-soft">إجاباتك تُحفظ تلقائياً على هذا الجهاز</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="h-2 w-36 overflow-hidden rounded-full bg-canvas sm:w-52">
            <div
              className="h-full rounded-full bg-teal transition-all duration-500"
              style={{ width: `${(answeredCount / totalItems) * 100}%` }}
            />
          </div>
          <span className="font-display text-xs font-bold text-teal-deep" dir="ltr">
            {answeredCount}/{totalItems}
          </span>
        </div>
      </div>

      {/* mobile navigator */}
      <div className="no-scrollbar mb-5 flex gap-2 overflow-x-auto pb-1 lg:hidden">
        {problems.map((p, i) => {
          const ans = p.items.filter((it) => answers[it.id] !== undefined).length;
          return (
            <button
              key={p.n}
              onClick={() => go(i)}
              className={`flex shrink-0 flex-col items-center gap-1 rounded-xl border px-3 py-2 transition-all active:scale-95 ${
                i === current
                  ? "border-primary bg-primary text-white shadow-card"
                  : "border-line bg-surface text-soft hover:border-secondary"
              }`}
            >
              <span className="font-display text-sm font-extrabold" dir="ltr">{p.n}</span>
              <span className={`text-[9px] font-bold ${i === current ? "text-white/80" : "text-soft"}`} dir="ltr">
                {ans}/4
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        {/* desktop navigator */}
        <aside className="hidden lg:block">
          <div className="sticky top-20 rounded-xl border border-line bg-surface p-3 shadow-card">
            <p className="mb-2 px-1 font-display text-xs font-bold text-soft">مسائل الاختبار</p>
            <div className="flex flex-col gap-1.5">
              {problems.map((p, i) => {
                const active = i === current;
                return (
                  <button
                    key={p.n}
                    onClick={() => go(i)}
                    className={`group flex items-center gap-2.5 rounded-lg border p-2 text-start transition-all ${
                      active
                        ? "border-primary bg-[#F2F6FC] shadow-card"
                        : "border-transparent hover:border-line hover:bg-canvas"
                    }`}
                  >
                    <span
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg font-display text-xs font-extrabold transition-colors ${
                        active ? "bg-primary text-white" : "bg-canvas text-primary group-hover:bg-[#E9EEF7]"
                      }`}
                      dir="ltr"
                    >
                      {p.n}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`block truncate text-[11.5px] font-semibold ${active ? "text-ink" : "text-soft"}`}>
                        المسألة {p.n}
                      </span>
                      <span className="mt-1 flex gap-1">
                        {p.items.map((it) => (
                          <span
                            key={it.id}
                            className={`h-1.5 w-4 rounded-full transition-colors ${
                              answers[it.id] !== undefined ? (active ? "bg-teal" : "bg-teal/70") : "bg-line"
                            }`}
                          />
                        ))}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* problem area */}
        <main key={problem.n} className="anim-rise min-w-0">
          <article className="rounded-xl border border-line bg-surface shadow-card">
            {/* problem header */}
            <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-4 sm:px-6">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary font-display text-lg font-extrabold text-white shadow-card" dir="ltr">
                {problem.n}
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-base font-extrabold text-ink sm:text-lg">
                  المسألة {problem.n}
                </h2>
              </div>
            </div>

            <div className="grid gap-0 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
              {/* figure + context */}
              <div className="border-b border-line p-4 sm:p-5 lg:border-b-0 lg:border-e lg:pe-5">
                <div className="rounded-lg border border-line bg-canvas p-3.5">
                  <p className="mb-1.5 font-display text-[11px] font-bold text-primary">المعطيات</p>
                  <p className="text-[13px] leading-7 text-ink">
                    <Rich text={problem.context} />
                  </p>
                </div>
                <div className="mt-4">
                  <Fig />
                  <p className="mt-2 text-center text-[10.5px] text-soft">
                    {problem.figureNote ?? "الشكل غير مرسوم بمقياس — لا تُستنتج الأطوال والزوايا من المظهر وحده."}
                  </p>
                </div>
              </div>

              {/* items */}
              <div className="flex flex-col gap-4 p-4 sm:p-5">
                {problem.items.map((it) => {
                  const chosen = answers[it.id];
                  return (
                    <section key={it.id} className="rounded-xl border border-line bg-canvas/50 p-4">
                      <div className="mb-2.5 flex flex-wrap items-center gap-2">
                        <span className="grid h-7 w-7 place-items-center rounded-lg bg-teal font-display text-xs font-extrabold text-white">
                          {it.label}
                        </span>
                      </div>
                      <p className="mb-3 text-[13.5px] font-semibold leading-7 text-ink">
                        <Rich text={it.prompt} />
                      </p>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {it.choices.map((c, ci) => {
                          const selected = chosen === ci;
                          return (
                            <button
                              key={ci}
                              onClick={() => onAnswer(it.id, ci)}
                              aria-pressed={selected}
                              className={`group flex items-center gap-2.5 rounded-lg border-2 p-2.5 text-start transition-all duration-150 ${
                                selected
                                  ? "border-primary bg-[#F2F6FC] shadow-card"
                                  : "border-line bg-surface hover:-translate-y-0.5 hover:border-secondary hover:shadow-card active:translate-y-0"
                              }`}
                            >
                              <span
                                className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border font-display text-[13px] font-extrabold transition-colors ${
                                  selected
                                    ? "border-primary bg-primary text-white"
                                    : "border-line bg-canvas text-soft group-hover:text-primary"
                                }`}
                                dir="ltr"
                              >
                                {LETTERS[ci]}
                              </span>
                              <span className="min-w-0 flex-1 text-[12.5px] leading-6 text-ink">
                                <Rich text={c} />
                              </span>
                              <span
                                className={`grid h-4.5 w-4.5 shrink-0 place-items-center rounded-full border-2 transition-colors ${
                                  selected ? "border-primary" : "border-line group-hover:border-secondary"
                                }`}
                              >
                                {selected && <span className="anim-pop h-2 w-2 rounded-full bg-primary" />}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  );
                })}
              </div>
            </div>
          </article>

          {/* navigation + submit */}
          <div className="sticky bottom-3 z-30 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface/95 p-3 shadow-lift backdrop-blur-md">
            <div className="flex items-center gap-2">
              <button
                onClick={() => go(current - 1)}
                disabled={current === 0}
                className="grid h-10 w-10 place-items-center rounded-lg border border-line bg-surface text-soft transition-all hover:border-secondary hover:text-primary disabled:opacity-35 disabled:hover:border-line active:scale-95"
                aria-label="المسألة السابقة"
              >
                <ChevronIcon dir="end" />
              </button>
              <span className="px-1 font-display text-xs font-bold text-soft" dir="ltr">
                {current + 1} / {problems.length}
              </span>
              <button
                onClick={() => go(current + 1)}
                disabled={current === problems.length - 1}
                className="grid h-10 w-10 place-items-center rounded-lg border border-line bg-surface text-soft transition-all hover:border-secondary hover:text-primary disabled:opacity-35 disabled:hover:border-line active:scale-95"
                aria-label="المسألة التالية"
              >
                <ChevronIcon />
              </button>
            </div>

            <div className="order-last w-full text-center sm:order-none sm:w-auto">
              <span className="text-[11px] font-semibold text-soft">
                أجبت عن <span className="font-display font-extrabold text-teal-deep" dir="ltr">{answeredCount}</span> من{" "}
                <span dir="ltr" className="font-display font-extrabold">{totalItems}</span> فقرة
              </span>
            </div>

            <button
              onClick={() => setReviewing(true)}
              className="h-11 rounded-lg bg-accent px-6 font-display text-sm font-extrabold text-ink shadow-card transition-all hover:bg-accent-deep hover:text-white hover:shadow-lift active:scale-[0.97]"
            >
              تسليم الاختبار
            </button>
          </div>
        </main>
      </div>

      {reviewing && (
        <SubmitReview
          answers={answers}
          onCancel={() => setReviewing(false)}
          onConfirm={() => {
            setReviewing(false);
            onSubmit();
          }}
        />
      )}
    </div>
  );
}
