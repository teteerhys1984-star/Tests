import { useEffect, useMemo } from "react";
import type { AnswerMap, ExamState, Part, PartAnswer } from "../lib/types";
import { QUESTIONS, TOTAL_PARTS } from "../data/questions";
import { isPartAnswered } from "../lib/grading";
import MathText from "../components/MathText";
import {
  FillBlanks,
  FractionInput,
  McqOptions,
  NumberInput,
  OrderingInput,
  PART_LABELS,
} from "../components/PartWidgets";
import {
  IconCheck,
  IconArrowLeft,
  IconArrowRight,
  LogoMark,
  IconSpeaker,
  IconSpeakerOff,
  IconUser,
} from "../components/icons";

function defaultAnswer(part: Part): PartAnswer {
  switch (part.type) {
    case "mcq":
      return { kind: "mcq", choice: null };
    case "fraction":
      return { kind: "fraction", num: "", den: "" };
    case "number":
      return { kind: "number", value: "" };
    case "ordering":
      return { kind: "ordering", order: part.shuffled.slice(), touched: false };
    case "fill":
      return { kind: "fill", blanks: part.blanks.map(() => ({ num: "", den: "" })) };
  }
}

export default function ExamScreen({
  state,
  onAnswer,
  onNavigate,
  onSubmit,
  muted,
  onToggleMute,
}: {
  state: ExamState;
  onAnswer: (partId: string, ans: PartAnswer) => void;
  onNavigate: (i: number) => void;
  onSubmit: () => void;
  muted: boolean;
  onToggleMute: () => void;
}) {
  const q = QUESTIONS[state.current];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [state.current]);

  const answeredCount = useMemo(() => {
    let c = 0;
    for (const qq of QUESTIONS)
      for (const p of qq.parts) if (isPartAnswered(p, state.answers[p.id])) c++;
    return c;
  }, [state.answers]);

  const questionAnsweredCount = (qi: number) =>
    QUESTIONS[qi].parts.filter((p) => isPartAnswered(p, state.answers[p.id])).length;

  const set = (part: Part, ans: PartAnswer) => onAnswer(part.id, ans);
  const answers: AnswerMap = state.answers;

  return (
    <div className="min-h-screen pb-24">
      {/* الترويسة */}
      <header className="sticky top-0 z-30 border-b border-line bg-card/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <LogoMark size={32} />
            <div className="hidden min-w-0 leading-tight sm:block">
              <p className="truncate font-display text-[13.5px] font-bold text-ink">
                اختبار الجبر التفاعلي
              </p>
              <p className="text-[11px] text-muted">الصف الثامن</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex max-w-40 items-center gap-1.5 rounded-lg bg-canvas-2 px-3 py-1.5 text-[12.5px] font-semibold text-ink">
              <IconUser size={13} className="shrink-0 text-secondary" />
              <span className="truncate">{state.name}</span>
            </span>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? "تشغيل الأصوات" : "كتم الأصوات"}
              className="rounded-lg border border-line bg-card p-2 text-muted transition-colors hover:border-primary hover:text-primary"
            >
              {muted ? <IconSpeakerOff size={16} /> : <IconSpeaker size={16} />}
            </button>
          </div>
        </div>
        {/* شريط التقدم */}
        <div className="mx-auto max-w-3xl px-4 pb-2.5 sm:px-6">
          <div className="mb-1 flex items-center justify-between text-[11.5px] font-medium text-muted">
            <span>التقدم في الاختبار</span>
            <span>
              أجبت عن <b className="text-primary">{answeredCount}</b> من {TOTAL_PARTS} فقرة
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-canvas-2">
            <div
              className="h-full rounded-full bg-teal transition-all duration-500"
              style={{ width: `${(answeredCount / TOTAL_PARTS) * 100}%` }}
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pt-4 sm:px-6">
        {/* متنقل الأسئلة */}
        <nav className="mb-4 flex flex-wrap gap-1.5" aria-label="التنقل بين الأسئلة">
          {QUESTIONS.map((qq, i) => {
            const done = questionAnsweredCount(i) === qq.parts.length;
            const current = i === state.current;
            return (
              <button
                key={qq.id}
                type="button"
                onClick={() => onNavigate(i)}
                aria-current={current ? "true" : undefined}
                className={`relative h-9 w-9 rounded-lg border text-[13px] font-bold transition-all duration-150 ${
                  current
                    ? "border-primary bg-primary text-white shadow-(--shadow-card)"
                    : done
                      ? "border-teal/60 bg-teal-soft text-teal-deep hover:border-teal"
                      : "border-line bg-card text-muted hover:border-secondary hover:text-ink"
                }`}
              >
                {i + 1}
                {done && !current && (
                  <span className="absolute -left-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-teal text-white">
                    <IconCheck size={8} />
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* بطاقة السؤال */}
        <div key={q.id} className="anim-pop rounded-2xl border border-line bg-card p-5 shadow-(--shadow-card) sm:p-7">
          <div className="mb-5 flex items-start justify-between gap-3 border-b border-line pb-4">
            <div>
              <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">
                السؤال {q.id}
              </h2>
              <p className="mt-1 text-[13.5px] text-muted">{q.intro}</p>
            </div>
            <span className="shrink-0 rounded-lg bg-canvas-2 px-2.5 py-1 text-[11.5px] font-semibold text-muted">
              {state.current + 1} / {QUESTIONS.length}
            </span>
          </div>

          <div className="space-y-6">
            {q.parts.map((part, pi) => {
              const ans = answers[part.id] ?? defaultAnswer(part);
              return (
                <section key={part.id} className="rounded-xl bg-canvas/60 p-4 sm:p-5">
                  <header className="mb-3 flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-primary px-2.5 py-1 text-[12px] font-bold text-white">
                      الفقرة {PART_LABELS[pi]}
                    </span>
                    <span className="rounded-lg border border-line bg-card px-2.5 py-1 text-[11px] font-medium text-muted">
                      {part.skill}
                    </span>
                    <span className="mr-auto rounded-lg bg-accent-soft px-2.5 py-1 text-[11px] font-bold text-accent-deep">
                      {part.points === 1 ? "علامة واحدة" : "علامتان"}
                    </span>
                  </header>

                  <MathText
                    block
                    text={part.prompt}
                    className="mb-4 text-[15.5px] font-medium leading-loose text-ink"
                  />

                  {part.type === "mcq" && (
                    <McqOptions
                      options={part.options}
                      choice={ans.kind === "mcq" ? ans.choice : null}
                      onPick={(i) => set(part, { kind: "mcq", choice: i })}
                    />
                  )}

                  {part.type === "fraction" && (
                    <div className="flex items-center gap-3">
                      <span className="text-[13px] font-semibold text-muted">الناتج =</span>
                      <FractionInput
                        num={ans.kind === "fraction" ? ans.num : ""}
                        den={ans.kind === "fraction" ? ans.den : ""}
                        onNum={(v) =>
                          set(part, { kind: "fraction", num: v, den: ans.kind === "fraction" ? ans.den : "" })
                        }
                        onDen={(v) =>
                          set(part, { kind: "fraction", num: ans.kind === "fraction" ? ans.num : "", den: v })
                        }
                      />
                    </div>
                  )}

                  {part.type === "number" && (
                    <div className="flex items-center gap-3">
                      <span className="text-[13px] font-semibold text-muted">الناتج =</span>
                      <NumberInput
                        value={ans.kind === "number" ? ans.value : ""}
                        onChange={(v) => set(part, { kind: "number", value: v })}
                      />
                    </div>
                  )}

                  {part.type === "ordering" && (
                    <OrderingInput
                      steps={part.steps}
                      order={ans.kind === "ordering" ? ans.order : part.shuffled.slice()}
                      onReorder={(next) => set(part, { kind: "ordering", order: next, touched: true })}
                    />
                  )}

                  {part.type === "fill" && (
                    <FillBlanks
                      part={part}
                      blanks={ans.kind === "fill" ? ans.blanks : part.blanks.map(() => ({ num: "", den: "" }))}
                      onBlank={(i, field, v) => {
                        const blanks =
                          ans.kind === "fill"
                            ? ans.blanks.map((b) => ({ ...b }))
                            : part.blanks.map(() => ({ num: "", den: "" }));
                        blanks[i] = { ...blanks[i], [field]: v };
                        set(part, { kind: "fill", blanks });
                      }}
                    />
                  )}
                </section>
              );
            })}
          </div>
        </div>

        {/* شريط الإجراءات */}
        <div className="sticky bottom-[86px] z-20 mt-5 sm:bottom-16">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-card/95 p-3 shadow-(--shadow-pop) backdrop-blur-sm">
            <button
              type="button"
              onClick={() => onNavigate(state.current - 1)}
              disabled={state.current === 0}
              className="flex items-center gap-1.5 rounded-xl border border-line bg-card px-4 py-2.5 text-[13.5px] font-semibold text-ink transition-colors hover:border-secondary hover:bg-canvas-2 disabled:opacity-40"
            >
              <IconArrowRight size={15} />
              السابق
            </button>

            <button
              type="button"
              onClick={onSubmit}
              className="rounded-xl bg-accent px-5 py-2.5 font-display text-[15px] font-bold text-white shadow-(--shadow-card) transition-all duration-150 hover:bg-accent-deep hover:shadow-(--shadow-pop) active:scale-[0.98] sm:px-7"
            >
              تسليم الاختبار
            </button>

            <button
              type="button"
              onClick={() => onNavigate(state.current + 1)}
              disabled={state.current === QUESTIONS.length - 1}
              className="flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-primary-deep disabled:opacity-40"
            >
              التالي
              <IconArrowLeft size={15} />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
