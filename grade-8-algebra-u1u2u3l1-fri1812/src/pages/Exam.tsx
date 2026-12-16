import { useEffect, useMemo, useRef, useState } from "react";
import { ALL_BRANCHES, ALL_PARTS, QUESTIONS, TOTAL_MARKS, branchMarks, questionMarks } from "../data/questions";
import type { Question } from "../data/types";
import { branchFill, fmtMarks, type Answers, type FillState } from "../lib/grade";
import { MuteButton } from "../components/Chrome";
import ContactBar from "../components/ContactBar";
import { IconArrowLeft, IconArrowRight, IconCheck, IconGrid, IconHalf, IconCircle } from "../components/Icons";
import { MathText } from "../components/Tex";
import { PartField } from "../components/PartFields";

function fillOf(q: Question, a: Answers) {
  return q.branches.map((b) => branchFill(b.parts.map((p) => p.id), a));
}

function QuestionChip({ q, a, current, onClick }: { q: Question; a: Answers; current: boolean; onClick: () => void }) {
  const fills = fillOf(q, a);
  const all = fills.every((f) => f === "all");
  return (
    <button
      type="button"
      className="chip shrink-0"
      aria-current={current}
      onClick={onClick}
      aria-label={`السؤال ${q.n}: ${all ? "مجاب بالكامل" : fills.every((f) => f === "none") ? "غير مجاب" : "مجاب جزئياً"}`}
    >
      <span className="text-[0.95rem] leading-none">{q.n}</span>
      <span className="flex gap-1" aria-hidden="true">
        {fills.map((f, i) => (
          <span key={i} className="dot" data-s={f} />
        ))}
      </span>
    </button>
  );
}

function FillBadge({ state }: { state: FillState }) {
  if (state === "all")
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-mint-100 px-2.5 py-0.5 text-xs font-bold text-[#067a5e]">
        <IconCheck width={14} height={14} /> مُجاب
      </span>
    );
  if (state === "some")
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-sun-100 px-2.5 py-0.5 text-xs font-bold text-[#8a5a00]">
        <IconHalf width={14} height={14} /> مُجاب جزئياً
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-ink-100 px-2.5 py-0.5 text-xs font-bold text-ink-700">
      <IconCircle width={14} height={14} /> غير مُجاب
    </span>
  );
}

export default function Exam({
  name,
  answers,
  q,
  setQ,
  setAnswer,
  onSubmit,
}: {
  name: string;
  answers: Answers;
  q: number;
  setQ: (n: number) => void;
  setAnswer: (id: string, v: string) => void;
  onSubmit: () => void;
}) {
  const question = QUESTIONS[q];
  const topRef = useRef<HTMLDivElement>(null);
  const [pendingBranch, setPendingBranch] = useState<string | null>(null);

  const answeredBranches = useMemo(
    () =>
      QUESTIONS.reduce(
        (s, qq) => s + qq.branches.filter((b) => branchFill(b.parts.map((p) => p.id), answers) === "all").length,
        0,
      ),
    [answers],
  );
  const answeredParts = ALL_PARTS.filter((p) => (answers[p.id] ?? "").trim() !== "").length;

  useEffect(() => {
    if (pendingBranch) {
      const el = document.getElementById(`branch-${pendingBranch}`);
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
      setPendingBranch(null);
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const goto = (n: number, branchId?: string) => {
    if (n === q && branchId) {
      document.getElementById(`branch-${branchId}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (branchId) setPendingBranch(branchId);
    setQ(n);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <div className="no-print sticky top-0 z-30 border-b border-ink-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-3 py-2 sm:px-4">
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs text-ink-700">الطالب: <span className="font-bold text-ink-900">{name}</span></div>
            <div className="flex items-center gap-2">
              <div
                className="h-2 w-full max-w-48 overflow-hidden rounded-full bg-ink-100"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={ALL_BRANCHES.length}
                aria-valuenow={answeredBranches}
                aria-label="الفروع المجابة"
              >
                <div className="h-full rounded-full bg-mint-500 transition-all" style={{ width: `${(answeredBranches / ALL_BRANCHES.length) * 100}%` }} />
              </div>
              <span className="shrink-0 text-xs font-semibold text-ink-800">
                <bdi dir="ltr" className="inline-block">{answeredBranches} / {ALL_BRANCHES.length}</bdi> فرعاً
              </span>
            </div>
          </div>
          <MuteButton />
          <button type="button" className="btn btn-primary !min-h-10 !px-3 text-sm sm:!px-5 sm:text-base" onClick={onSubmit}>
            تسليم الاختبار
          </button>
        </div>
      </div>

      <div ref={topRef} className="mx-auto grid w-full max-w-6xl flex-1 gap-4 px-3 py-4 sm:px-4 lg:grid-cols-[17rem_minmax(0,1fr)]">
        {/* شريط الأسئلة للهاتف */}
        <nav className="no-print scroll-x -mx-1 flex gap-2 px-1 pb-2 lg:hidden" aria-label="التنقل بين الأسئلة">
          {QUESTIONS.map((qq, i) => (
            <QuestionChip key={qq.n} q={qq} a={answers} current={i === q} onClick={() => goto(i)} />
          ))}
        </nav>

        {/* خريطة جانبية للحاسوب */}
        <aside className="no-print hidden lg:block">
          <div className="card sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto p-3">
            <div className="mb-2 flex items-center gap-2 px-1 font-bold text-ink-900">
              <IconGrid width={18} height={18} /> خريطة الأسئلة
            </div>
            <ul className="space-y-1">
              {QUESTIONS.map((qq, i) => {
                const fills = fillOf(qq, answers);
                return (
                  <li key={qq.n}>
                    <div
                      className={`flex items-center gap-2 rounded-lg px-2 py-1.5 ${i === q ? "bg-ink-800 text-white" : "hover:bg-ink-50"}`}
                    >
                      <button
                        type="button"
                        className="min-w-0 flex-1 truncate text-right text-sm font-semibold"
                        aria-current={i === q}
                        onClick={() => goto(i)}
                      >
                        {qq.n}. {qq.title}
                      </button>
                      <span className="flex gap-1">
                        {qq.branches.map((b, bi) => (
                          <button
                            key={b.id}
                            type="button"
                            title={`الفرع ${b.letter}`}
                            aria-label={`السؤال ${qq.n} الفرع ${b.letter}`}
                            onClick={() => goto(i, b.id)}
                            className="grid h-6 w-6 place-items-center rounded-md text-[0.7rem] font-bold"
                            style={{
                              background: fills[bi] === "all" ? "#14c79a" : fills[bi] === "some" ? "#ffb81c" : i === q ? "rgba(255,255,255,.18)" : "#e6e9fa",
                              color: fills[bi] === "none" && i === q ? "#fff" : "#0c1030",
                            }}
                          >
                            {b.letter}
                          </button>
                        ))}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="mt-3 space-y-1 border-t border-ink-100 px-1 pt-3 text-xs text-ink-700">
              <div className="flex items-center gap-2"><span className="dot" data-s="all" /> مجاب بالكامل</div>
              <div className="flex items-center gap-2"><span className="dot" data-s="some" /> مجاب جزئياً</div>
              <div className="flex items-center gap-2"><span className="dot" data-s="none" /> غير مجاب</div>
              <div className="pt-1">الخطوات المجابة: {answeredParts} من {ALL_PARTS.length}</div>
            </div>
          </div>
        </aside>

        <main className="min-w-0" key={question.n}>
          <article className="card fade-in overflow-hidden" aria-labelledby={`q-${question.n}-title`}>
            <header className="flex flex-wrap items-center gap-3 bg-ink-900 px-4 py-3.5 text-white sm:px-6">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-mint-500 text-xl font-bold text-ink-950">{question.n}</span>
              <div className="min-w-[11rem] flex-1">
                <h2 id={`q-${question.n}-title`} className="text-lg font-bold leading-tight">
                  السؤال {question.n}: {question.title}
                </h2>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {question.tags.map((t) => (
                    <span key={t} className="tag !bg-white/15 !text-white">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <div className="rounded-lg bg-white/10 px-3 py-1.5 text-sm font-bold">
                المجموع: {fmtMarks(questionMarks(question))}
              </div>
            </header>

            <div className="space-y-5 p-4 sm:p-6">
              {question.stem && (
                <div className="rounded-xl border-r-4 border-sun-500 bg-sun-100/50 p-3.5 text-[1.05rem] leading-8">
                  <MathText text={question.stem} />
                </div>
              )}
              {question.table && (
                <div className="scroll-x rounded-xl border border-ink-100" dir="ltr">
                  <table className="w-full min-w-[18rem] border-collapse text-center">
                    <thead>
                      <tr className="bg-ink-800 text-white">
                        {question.table.headers.map((h, i) => (
                          <th key={i} className="border-l border-white/20 px-3 py-2 font-semibold first:border-l-0">
                            <MathText text={h} className="!text-white [&_.math-inline]:!text-white" />
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {question.table.rows.map((r, ri) => (
                        <tr key={ri} className={ri % 2 ? "bg-ink-50" : "bg-white"}>
                          {r.map((c, ci) => (
                            <td key={ci} className="border-l border-ink-100 px-3 py-2 first:border-l-0">
                              <MathText text={c} />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {question.branches.map((b) => {
                const state = branchFill(b.parts.map((p) => p.id), answers);
                return (
                  <section key={b.id} id={`branch-${b.id}`} className="scroll-mt-28 rounded-2xl border border-ink-100 bg-ink-50/50 p-3.5 sm:p-5" aria-labelledby={`h-${b.id}`}>
                    <div className="mb-3 flex flex-wrap items-center gap-2.5">
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-ink-800 text-lg font-bold text-white" id={`h-${b.id}`}>
                        {b.letter}
                      </span>
                      <span className="text-sm font-bold text-ink-800">الفرع ({b.letter})</span>
                      <span className="tag bg-sun-100 text-ink-900">{fmtMarks(branchMarks(b))}</span>
                      <span className="mr-auto">
                        <FillBadge state={state} />
                      </span>
                    </div>
                    <div className="mb-3 text-[1.05rem] leading-8">
                      <MathText text={b.prompt} />
                    </div>
                    <div className="space-y-3">
                      {b.parts.map((p) => (
                        <PartField key={p.id} part={p} value={answers[p.id] ?? ""} onChange={(v) => setAnswer(p.id, v)} />
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          </article>

          <div className="no-print mt-4 flex items-center justify-between gap-3">
            <button type="button" className="btn btn-ghost" disabled={q === 0} onClick={() => setQ(q - 1)}>
              <IconArrowRight /> السؤال السابق
            </button>
            <span className="text-sm font-semibold text-ink-700" dir="ltr">
              {q + 1} / {QUESTIONS.length}
            </span>
            {q < QUESTIONS.length - 1 ? (
              <button type="button" className="btn btn-primary" onClick={() => setQ(q + 1)}>
                السؤال التالي <IconArrowLeft />
              </button>
            ) : (
              <button type="button" className="btn btn-accent" onClick={onSubmit}>
                تسليم الاختبار
              </button>
            )}
          </div>
          <p className="no-print mt-3 text-center text-xs text-ink-700">
            مجموع علامات الاختبار {TOTAL_MARKS}. تُحفظ إجاباتك تلقائياً.
          </p>
        </main>
      </div>
      <ContactBar />
    </div>
  );
}
