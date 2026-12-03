/** شاشة الاختبار: سؤال واحد في كل مرة، بلا أي تغذية راجعة قبل التسليم. */

import type { ReactNode } from "react";
import type { StudentAnswers, SubPart } from "../lib/types";
import type { MainQuestion } from "../lib/types";
import { Diagram } from "../components/Diagrams";
import { Rich } from "../components/Rich";
import { MobileBar, MuteButton, Rail } from "../components/Rail";
import { LESSONS } from "../data/exam";

const SUB_LETTERS = ["أ", "ب", "ج", "د", "هـ", "و", "ز", "ح", "ط", "ي"];

interface Props {
  name: string;
  questions: MainQuestion[];
  answers: StudentAnswers;
  setAnswer: (subId: string, value: unknown) => void;
  current: number;
  setCurrent: (index: number) => void;
  elapsed: number;
  answered: number;
  total: number;
  canSubmit: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onSubmit: () => void;
}

function FieldLabel({ children }: { children: ReactNode }) {
  return <span className="mb-1.5 block text-[0.85rem] text-[#C3B5D0]">{children}</span>;
}

function ChoiceButton({
  badge,
  text,
  selected,
  multi,
  onSelect,
}: {
  badge: string;
  text: string;
  selected: boolean;
  multi: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role={multi ? "checkbox" : "radio"}
      aria-checked={selected}
      data-selected={selected}
      onClick={onSelect}
      className="answer-opt flex min-h-[3.25rem] w-full items-start gap-3 rounded-xl border border-[rgba(168,121,216,0.28)] bg-[#241735] px-4 py-3 text-start"
    >
      <span
        className={[
          "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center border text-[0.85rem] font-semibold",
          multi ? "rounded-md" : "rounded-full",
          selected
            ? "border-[#C9A7EA] bg-[#A879D8] text-[#171024]"
            : "border-[rgba(168,121,216,0.4)] text-[#C9A7EA]",
        ].join(" ")}
      >
        {multi ? (selected ? "✓" : "") : badge}
      </span>
      <span className="text-[0.95rem] leading-7 text-[#F5EFFA]">
        <Rich text={text} />
      </span>
    </button>
  );
}

function SubPartView({
  sub,
  letter,
  answers,
  setAnswer,
}: {
  sub: SubPart;
  letter: string;
  answers: StudentAnswers;
  setAnswer: (subId: string, value: unknown) => void;
}) {
  const raw = answers[sub.id];
  const marksLabel = `${sub.marks} ${sub.marks === 1 ? "درجة" : sub.marks === 2 ? "درجتان" : "درجات"}`;

  return (
    <section className="border-t border-[rgba(168,121,216,0.16)] pt-5 mt-5 first:border-0 first:pt-0 first:mt-0">
      <div className="mb-2 flex flex-wrap items-center gap-3">
        <span className="rounded-md border border-[rgba(168,121,216,0.3)] bg-[#302044] px-2 py-0.5 text-[0.75rem] font-semibold text-[#C9A7EA]">
          الجزء ({letter})
        </span>
        <span className="tnum rounded-md border border-[rgba(168,121,216,0.2)] px-2 py-0.5 text-[0.72rem] text-[#C3B5D0]">
          {marksLabel}
        </span>
        <span className="text-[0.72rem] text-[#9d8cb4]">
          {LESSONS[sub.lesson].short} — ص {sub.pages}
        </span>
      </div>

      <p className="text-[1rem] leading-8 text-[#F5EFFA]">
        <Rich text={sub.prompt} />
      </p>

      {sub.diagram && (
        <div className="mt-3">
          <Diagram id={sub.diagram} />
        </div>
      )}

      {sub.hint && (
        <p className="mt-2 text-[0.8rem] text-[#C3B5D0]">
          <Rich text={sub.hint} />
        </p>
      )}

      <div className="mt-4">
        {sub.kind === "mcq" && (
          <div role="radiogroup" aria-label={sub.prompt} className="grid gap-3">
            {(sub.options ?? []).map((opt, i) => (
              <ChoiceButton
                key={i}
                badge={SUB_LETTERS[i] ?? String(i + 1)}
                text={opt}
                multi={false}
                selected={(raw as { choice?: number } | undefined)?.choice === i}
                onSelect={() => setAnswer(sub.id, { choice: i })}
              />
            ))}
          </div>
        )}

        {sub.kind === "multi" && (
          <div className="grid gap-3">
            {(sub.choices ?? []).map((opt, i) => {
              const selected =
                ((raw as { choices?: number[] } | undefined)?.choices ?? []).includes(i);
              return (
                <ChoiceButton
                  key={i}
                  badge=""
                  text={opt}
                  multi
                  selected={selected}
                  onSelect={() => {
                    const prev = (raw as { choices?: number[] } | undefined)?.choices ?? [];
                    const next = prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i];
                    setAnswer(sub.id, { choices: next });
                  }}
                />
              );
            })}
          </div>
        )}

        {(sub.kind === "tf" || sub.kind === "tfc") && (
          <div>
            <div role="radiogroup" aria-label={sub.statement ?? sub.prompt} className="grid grid-cols-2 gap-3">
              {[
                { v: true, label: "صح", mark: "✓" },
                { v: false, label: "خطأ", mark: "✕" },
              ].map((opt) => {
                const selected = (raw as { value?: boolean } | undefined)?.value === opt.v;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    data-selected={selected}
                    onClick={() => setAnswer(sub.id, { ...(raw as object), value: opt.v })}
                    className="answer-opt flex min-h-[3.5rem] items-center justify-center gap-2 rounded-xl border border-[rgba(168,121,216,0.28)] bg-[#241735] px-4 text-base font-semibold"
                  >
                    <span
                      className={[
                        "flex h-7 w-7 items-center justify-center rounded-full border text-sm",
                        selected
                          ? "border-[#C9A7EA] bg-[#A879D8] text-[#171024]"
                          : "border-[rgba(168,121,216,0.4)] text-[#C9A7EA]",
                      ].join(" ")}
                    >
                      {opt.mark}
                    </span>
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {sub.kind === "tfc" && (raw as { value?: boolean } | undefined)?.value === false && (
              <div className="mt-3 fade-up">
                <label className="block">
                  <FieldLabel>صحّح العبارة (مطلوب):</FieldLabel>
                  <textarea
                    className="text-field min-h-[5.5rem] resize-y"
                    placeholder="اكتب التصحيح الصحيح…"
                    value={(raw as { correction?: string } | undefined)?.correction ?? ""}
                    onChange={(e) =>
                      setAnswer(sub.id, { ...(raw as object), correction: e.target.value })
                    }
                  />
                </label>
              </div>
            )}
          </div>
        )}

        {sub.kind === "match" && (
          <div className="grid gap-3 sm:grid-cols-2">
            {(sub.items ?? []).map((item) => {
              const pairs = (raw as { pairs?: Record<string, string> } | undefined)?.pairs ?? {};
              return (
                <label key={item.id} className="block rounded-xl border border-[rgba(168,121,216,0.2)] bg-[#241735]/70 p-3">
                  <FieldLabel>{item.label}</FieldLabel>
                  <select
                    className="select-field min-h-12"
                    value={pairs[item.id] ?? ""}
                    onChange={(e) => {
                      const prev =
                        (raw as { pairs?: Record<string, string> } | undefined)?.pairs ?? {};
                      setAnswer(sub.id, { pairs: { ...prev, [item.id]: e.target.value } });
                    }}
                  >
                    <option value="">— اختر المطابقة —</option>
                    {(sub.matchPool ?? []).map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </label>
              );
            })}
          </div>
        )}

        {sub.kind === "number" && (
          <div className="flex max-w-[18rem] items-center gap-2">
            <input
              className="num-field min-h-12 text-[1.05rem]"
              dir="ltr"
              inputMode="decimal"
              autoComplete="off"
              placeholder={sub.placeholder ?? ""}
              aria-label={sub.prompt}
              value={((raw as { value?: string } | undefined)?.value as string) ?? ""}
              onChange={(e) => setAnswer(sub.id, { value: e.target.value })}
            />
            {sub.unit && (
              <span className="ltr shrink-0 rounded-lg border border-[rgba(168,121,216,0.3)] bg-[#302044] px-3 py-2.5 text-sm text-[#C9A7EA]">
                {sub.unit}
              </span>
            )}
          </div>
        )}

        {sub.kind === "text" && (
          <textarea
            className="text-field min-h-[6.5rem] resize-y"
            placeholder={sub.placeholder ?? "اكتب إجابتك هنا…"}
            aria-label={sub.prompt}
            value={((raw as { value?: string } | undefined)?.value as string) ?? ""}
            onChange={(e) => setAnswer(sub.id, { value: e.target.value })}
          />
        )}

        {sub.kind === "calc" && (
          <div className="grid gap-3 sm:grid-cols-2">
            {sub.answer.type === "calc" &&
              sub.answer.fields.map((f) => {
                const values = (raw as { values?: Record<string, string> } | undefined)?.values ?? {};
                return (
                  <label key={f.id} className="block rounded-xl border border-[rgba(168,121,216,0.2)] bg-[#241735]/70 p-3">
                    <FieldLabel>{f.label}</FieldLabel>
                    <div className="flex items-center gap-2">
                      <input
                        className="num-field min-h-12"
                        dir="ltr"
                        inputMode="decimal"
                        autoComplete="off"
                        placeholder="—"
                        value={values[f.id] ?? ""}
                        onChange={(e) =>
                          setAnswer(sub.id, { values: { ...values, [f.id]: e.target.value } })
                        }
                      />
                      {f.unit && (
                        <span className="ltr shrink-0 rounded-lg border border-[rgba(168,121,216,0.3)] bg-[#302044] px-2.5 py-2.5 text-sm text-[#C9A7EA]">
                          {f.unit}
                        </span>
                      )}
                    </div>
                  </label>
                );
              })}
          </div>
        )}
      </div>
    </section>
  );
}

export function ExamScreen({
  name,
  questions,
  answers,
  setAnswer,
  current,
  setCurrent,
  elapsed,
  answered,
  total,
  canSubmit,
  muted,
  onToggleMute,
  onSubmit,
}: Props) {
  const q = questions[current];
  const railProps = {
    elapsed,
    answered,
    total,
    current,
    onJump: setCurrent,
    muted,
    onToggleMute,
    onSubmit,
    canSubmit,
    questionCount: questions.length,
  };

  return (
    <div className="min-h-screen">
      <Rail {...railProps} />

      <div className="lg:mr-[16rem]">
        {/* رأس الجوال */}
        <header className="sticky top-0 z-30 border-b border-[rgba(168,121,216,0.2)] bg-[#171024]/92 px-4 py-3 backdrop-blur lg:hidden">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="truncate text-[0.95rem] font-semibold text-[#F5EFFA]">
                اختبار الفيزياء – الصف السابع
              </div>
              <div className="truncate text-[0.72rem] text-[#C3B5D0]">{name}</div>
            </div>
            <MuteButton muted={muted} onToggle={onToggleMute} compact />
          </div>
        </header>

        <main className="mx-auto w-full max-w-3xl px-3 pb-48 pt-5 sm:px-6 lg:pb-16 lg:pt-10">
          <div className="mb-4 flex items-center justify-between gap-3 lg:hidden">
            <span className="label-xs">
              السؤال {q.index} من {questions.length}
            </span>
            <span className="tnum chip rounded-full px-3 py-1 text-[0.75rem]">
              {q.marks} درجات
            </span>
          </div>

          <article key={q.id} className="sheet fade-up rounded-2xl p-4 sm:p-7">
            <div className="grid gap-4 sm:grid-cols-[6.5rem_minmax(0,1fr)] sm:gap-0">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 sm:mx-0 sm:block sm:pe-4">
                <span className="tnum text-[2.75rem] font-light leading-none text-[#C9A7EA]/75 sm:text-[3.4rem]">
                  {String(q.index).padStart(2, "0")}
                </span>
                <div className="sm:mt-4">
                  <div className="label-xs">{LESSONS[q.lesson].number}</div>
                  <div className="mt-1 text-[0.75rem] leading-relaxed text-[#C3B5D0]">
                    {LESSONS[q.lesson].title}
                  </div>
                  <div className="tnum mt-1 text-[0.72rem] text-[#9d8cb4]">ص {q.pages}</div>
                </div>
                <div className="chip tnum mt-2 hidden rounded-full px-2.5 py-0.5 text-[0.7rem] sm:inline-block sm:mt-3">
                  {q.marks} درجات
                </div>
              </div>

              <div className="sm:border-s sm:border-[rgba(168,121,216,0.18)] sm:ps-6">
                <h2 className="text-[1.35rem] font-semibold leading-snug text-[#F5EFFA] sm:text-[1.6rem]">
                  {q.title}
                </h2>
                {q.stem && (
                  <p className="mt-2 text-[0.95rem] leading-8 text-[#C3B5D0]">
                    <Rich text={q.stem} />
                  </p>
                )}

                <div className="mt-5">
                  {q.subs.map((sub, i) => (
                    <SubPartView
                      key={sub.id}
                      sub={sub}
                      letter={SUB_LETTERS[i] ?? String(i + 1)}
                      answers={answers}
                      setAnswer={setAnswer}
                    />
                  ))}
                </div>

                <nav className="mt-7 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setCurrent(Math.max(0, current - 1))}
                    disabled={current === 0}
                    className={[
                      "min-h-12 flex-1 rounded-xl border px-4 py-3 text-[0.95rem] font-semibold transition-colors",
                      current === 0
                        ? "cursor-not-allowed border-[rgba(168,121,216,0.15)] text-[#6f6185]"
                        : "border-[rgba(168,121,216,0.35)] bg-[#302044] text-[#F5EFFA] hover:border-[#C9A7EA]",
                    ].join(" ")}
                  >
                    السؤال السابق
                  </button>
                  <span className="tnum hidden shrink-0 text-[0.8rem] text-[#C3B5D0] sm:block">
                    {current + 1} / {questions.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCurrent(Math.min(questions.length - 1, current + 1))}
                    disabled={current === questions.length - 1}
                    className={[
                      "min-h-12 flex-1 rounded-xl px-4 py-3 text-[0.95rem] font-semibold transition-colors",
                      current === questions.length - 1
                        ? "cursor-not-allowed border border-[rgba(168,121,216,0.15)] text-[#6f6185]"
                        : "bg-[#A879D8] text-[#171024] hover:bg-[#b98ee4]",
                    ].join(" ")}
                  >
                    السؤال التالي
                  </button>
                </nav>

                <p className="mt-4 text-center text-[0.75rem] leading-6 text-[#9d8cb4] lg:text-start">
                  تُحفظ إجاباتك تلقائيًا. لا تظهر الإجابات أو الدرجات قبل تسليم الاختبار.
                </p>
              </div>
            </div>
          </article>
        </main>
      </div>

      <MobileBar
        elapsed={elapsed}
        answered={answered}
        total={total}
        onSubmit={onSubmit}
        canSubmit={canSubmit}
      />
    </div>
  );
}
