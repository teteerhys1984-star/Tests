import { useEffect } from "react";
import { QUESTIONS } from "../data/questions";
import type { AnswerValue, Answers } from "../lib/grading";
import { Rich, MathInline } from "../components/Math";
import {
  FigureFrame,
  ForceVectorFigure,
  LiftFigure,
  ResultantFigure,
  StGraphFigure,
} from "../components/Figures";
import { PageHeader, RulerRail, SoundToggle } from "../components/Shell";
import { playTick } from "../lib/sound";

const FIGURES = {
  forceVector: ForceVectorFigure,
  stGraph: StGraphFigure,
  resultant: ResultantFigure,
  lift: LiftFigure,
} as const;

const LETTERS = ["A", "B", "C", "D"];

interface Props {
  name: string;
  answers: Answers;
  index: number;
  onIndex: (i: number) => void;
  onAnswer: (branchId: string, value: AnswerValue) => void;
  onReview: () => void;
  soundOn?: boolean;
  onToggleSound?: () => void;
}

export default function QuizScreen({ name, answers, index, onIndex, onAnswer, onReview }: Props) {
  const q = QUESTIONS[index];
  const branchTotal = QUESTIONS.reduce((s, x) => s + x.branches.length, 0);
  const answeredBranches = QUESTIONS.reduce(
    (s, x) => s + x.branches.filter((b) => isFilled(answers[b.id], b.kind)).length,
    0
  );
  const railStatus = QUESTIONS.map((x) => x.branches.every((b) => isFilled(answers[b.id], b.kind)));

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [index]);

  const goto = (i: number) => {
    if (i < 0 || i >= QUESTIONS.length) return;
    playTick();
    onIndex(i);
  };

  const Fig = q.figure ? FIGURES[q.figure] : null;

  return (
    <div className="min-h-screen">
      <PageHeader
        name={name}
        meta={`السؤال ${index + 1} من ${QUESTIONS.length}`}
        right={<SoundToggle />}
      />

      <div className="mx-auto grid max-w-6xl gap-4 px-4 pt-5 lg:grid-cols-[78px_1fr] lg:gap-7 lg:pt-8">
        {/* المسطرة */}
        <div>
          <RulerRail count={QUESTIONS.length} current={index} answered={railStatus} onJump={goto} />
        </div>

        {/* ورقة السؤال */}
        <div key={q.id} className="settle pb-4">
          <article className="relative overflow-hidden rounded-[26px] border border-line bg-white shadow-[0_2px_4px_rgba(48,45,64,.03),0_26px_54px_-34px_rgba(118,100,168,.45)]">
            <span className="absolute inset-y-0 start-0 z-10 w-[5px] bg-rose" aria-hidden="true" />

            <div className="graph-paper px-5 py-6 sm:px-8 sm:py-8">
              {/* رأس الورقة */}
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="tnum flex h-11 w-11 items-center justify-center rounded-xl border border-violet/30 bg-white font-display text-[18px] font-bold text-violet shadow-[0_6px_14px_-8px_rgba(118,100,168,.7)]">
                    {index + 1}
                  </span>
                  <div className="leading-tight">
                    <div className="text-[12px] text-ink-soft">السؤال {index + 1} من {QUESTIONS.length}</div>
                    <div className="tnum text-[12px] text-ink-soft">
                      {q.branches.length} فقرات · {q.marks} علامات
                    </div>
                  </div>
                </div>

                <span
                  className={`rounded-full px-3 py-1.5 text-[12px] font-medium ${
                    railStatus[index] ? "bg-mint/25 text-ink" : "bg-paper-2 text-ink-soft"
                  }`}
                >
                  {railStatus[index] ? "تمت الإجابة على كل الفقرات" : "لم تُجب على كل الفقرات"}
                </span>
              </div>

              {/* نص السؤال */}
              <p className="text-[16.5px] leading-9 text-ink sm:text-[17.5px]">
                <Rich text={q.prompt} />
              </p>

              {Fig && (
                <FigureFrame note={q.figureNote}>
                  <Fig />
                </FigureFrame>
              )}

              {/* الفقرات */}
              <div className="mt-6 space-y-5">
                {q.branches.map((b, bi) => {
                  const value = answers[b.id];
                  return (
                    <section
                      key={b.id}
                      className="rounded-2xl border border-line bg-white/90 p-4 sm:p-5"
                      aria-label={`الفقرة ${bi + 1}`}
                    >
                      <div className="mb-3.5 flex items-start gap-2.5">
                        <span className="tnum mt-0.5 flex h-6 min-w-6 items-center justify-center rounded-md bg-violet/10 px-1.5 text-[11.5px] font-semibold text-violet">
                          {bi + 1}
                        </span>
                        <p className="flex-1 text-[15px] leading-8 text-ink">
                          <Rich text={b.prompt} />
                        </p>
                      </div>

                      <BranchInput branch={b} value={value} onChange={(v) => onAnswer(b.id, v)} />
                    </section>
                  );
                })}
              </div>

              {/* تنقّل داخل الورقة */}
              <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-5">
                <button
                  type="button"
                  onClick={() => goto(index - 1)}
                  disabled={index === 0}
                  className="rounded-xl border border-line bg-white px-5 py-2.5 text-[14px] font-medium text-ink transition hover:border-violet-soft hover:text-violet disabled:cursor-not-allowed disabled:opacity-40"
                >
                  السؤال السابق
                </button>
                <div className="flex gap-1.5" aria-hidden="true">
                  {QUESTIONS.map((_, i) => (
                    <span
                      key={i}
                      className={`h-1.5 rounded-full transition-all ${
                        i === index ? "w-6 bg-violet" : railStatus[i] ? "w-1.5 bg-mint" : "w-1.5 bg-line"
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => goto(index + 1)}
                  disabled={index === QUESTIONS.length - 1}
                  className="rounded-xl border border-line bg-white px-5 py-2.5 text-[14px] font-medium text-ink transition hover:border-violet-soft hover:text-violet disabled:cursor-not-allowed disabled:opacity-40"
                >
                  السؤال التالي
                </button>
              </div>
            </div>
          </article>
        </div>
      </div>

      {/* الشريط السفلي */}
      <div className="no-print sticky bottom-0 z-30 mt-6 border-t border-line bg-paper/92 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => goto(index - 1)}
              disabled={index === 0}
              aria-label="السؤال السابق"
              className="h-10 w-10 rounded-xl border border-line bg-white text-ink transition hover:border-violet-soft hover:text-violet disabled:opacity-40"
            >
              <svg viewBox="0 0 24 24" className="mx-auto h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => goto(index + 1)}
              disabled={index === QUESTIONS.length - 1}
              aria-label="السؤال التالي"
              className="h-10 w-10 rounded-xl border border-line bg-white text-ink transition hover:border-violet-soft hover:text-violet disabled:opacity-40"
            >
              <svg viewBox="0 0 24 24" className="mx-auto h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <span className="tnum hidden text-[12.5px] text-ink-soft sm:inline">
              تمت الإجابة على {answeredBranches} من {branchTotal} فقرة
            </span>
          </div>

          <button
            type="button"
            onClick={onReview}
            className="rounded-xl bg-violet px-6 py-3 font-display text-[14.5px] font-semibold text-white shadow-[0_12px_26px_-14px_rgba(118,100,168,1)] transition hover:bg-violet-deep active:translate-y-px"
          >
            مراجعة الإجابات والتسليم
          </button>
        </div>
      </div>
    </div>
  );
}

function isFilled(v: AnswerValue | undefined, kind: string): boolean {
  if (v === undefined) return false;
  if (kind === "order") return Array.isArray(v) && v.length > 0;
  if (Array.isArray(v)) return v.length > 0;
  return String(v).trim().length > 0;
}

/* ───────── مكوّنات الفقرات ───────── */

function BranchInput({
  branch,
  value,
  onChange,
}: {
  branch: (typeof QUESTIONS)[number]["branches"][number];
  value: AnswerValue | undefined;
  onChange: (v: AnswerValue) => void;
}) {
  if (branch.kind === "mcq") {
    const selected = typeof value === "string" || typeof value === "number" ? Number(value) : -1;
    return (
      <div role="radiogroup" className="grid gap-2.5">
        {branch.options!.map((opt, i) => {
          const active = selected === i;
          return (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(String(i))}
              className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-start transition ${
                active
                  ? "border-violet bg-violet/[0.07] ring-1 ring-violet/25"
                  : "border-line bg-white hover:border-violet-soft hover:bg-paper"
              }`}
            >
              <span
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-[12px] font-semibold transition ${
                  active ? "border-violet bg-violet text-white" : "border-line bg-paper text-ink-soft"
                }`}
              >
                {LETTERS[i]}
              </span>
              <span className="flex-1 text-[14.5px] leading-7 text-ink">
                <Rich text={opt} />
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  if (branch.kind === "tf") {
    const selected = value !== undefined && value !== "" ? Number(value) : -1;
    return (
      <div role="radiogroup" className="grid grid-cols-2 gap-3">
        {branch.options!.map((opt, i) => {
          const active = selected === i;
          return (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(String(i))}
              className={`rounded-xl border px-4 py-3.5 font-display text-[15px] font-semibold transition ${
                active
                  ? "border-violet bg-violet/[0.07] text-violet ring-1 ring-violet/25"
                  : "border-line bg-white text-ink hover:border-violet-soft hover:bg-paper"
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    );
  }

  if (branch.kind === "input") {
    const v = typeof value === "string" ? value : "";
    return (
      <div className="flex flex-wrap items-center gap-3">
        <input
          value={v}
          onChange={(e) => onChange(e.target.value)}
          inputMode="decimal"
          autoComplete="off"
          aria-label={branch.prompt}
          placeholder="اكتبي الرقم"
          className="ltr tnum w-44 rounded-xl border border-line bg-white px-4 py-2.5 text-center text-[15.5px] text-ink outline-none transition placeholder:font-body placeholder:text-ink-soft/60 focus:border-violet"
        />
        <span className="flex items-center gap-1.5 text-[13.5px] text-ink-soft">
          بوحدة
          <span className="rounded-md border border-line bg-paper px-2 py-1">
            <MathInline tex={`\\mathrm{${branch.unit}}`} />
          </span>
        </span>
      </div>
    );
  }

  // ترتيب
  const chosen: string[] = Array.isArray(value) ? (value as string[]) : [];
  const remaining = (branch.items ?? []).filter((it) => !chosen.includes(it.id));
  const byId = new Map((branch.items ?? []).map((it) => [it.id, it.label]));

  return (
    <div className="space-y-4">
      <div>
        <div className="mb-2 text-[12.5px] text-ink-soft">اضغطي على الخطوات بالترتيب الصحيح:</div>
        <div className="flex flex-wrap gap-2">
          {remaining.map((it) => (
            <button
              key={it.id}
              type="button"
              onClick={() => onChange([...chosen, it.id])}
              className="flex max-w-full items-center gap-2 rounded-xl border border-dashed border-violet-soft bg-white px-3.5 py-2.5 text-start text-[13.5px] leading-6 text-ink transition hover:border-violet hover:bg-violet/[0.05]"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violet/10 text-[14px] leading-none text-violet">
                +
              </span>
              <Rich text={it.label} />
            </button>
          ))}
          {remaining.length === 0 && (
            <div className="rounded-xl bg-paper-2 px-3.5 py-2.5 text-[13px] text-ink-soft">اكتمل اختيار الخطوات.</div>
          )}
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[12.5px] text-ink-soft">ترتيبك:</span>
          {chosen.length > 0 && (
            <button
              type="button"
              onClick={() => onChange([])}
              className="text-[12.5px] text-ink-soft underline decoration-line underline-offset-4 hover:text-violet"
            >
              مسح الترتيب
            </button>
          )}
        </div>
        <ol className="space-y-2">
          {(branch.items ?? []).map((_, i) => {
            const id = chosen[i];
            return (
              <li
                key={i}
                className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-[14px] leading-7 ${
                  id ? "border-line bg-white" : "border-dashed border-line bg-paper/60 text-ink-soft"
                }`}
              >
                <span className="tnum flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-violet/10 text-[12px] font-semibold text-violet">
                  {i + 1}
                </span>
                {id ? (
                  <>
                    <span className="flex-1 text-ink">
                      <Rich text={byId.get(id) ?? ""} />
                    </span>
                    <button
                      type="button"
                      onClick={() => onChange(chosen.filter((c) => c !== id))}
                      aria-label="إلغاء هذه الخطوة"
                      className="text-ink-soft transition hover:text-rose"
                    >
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                      </svg>
                    </button>
                  </>
                ) : (
                  <span className="text-[13px]">خانة {i + 1}</span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
