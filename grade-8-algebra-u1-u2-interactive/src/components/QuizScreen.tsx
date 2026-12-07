import type { Dispatch, SetStateAction } from "react";
import { QUESTIONS, TOTAL_QUESTIONS, TOTAL_BRANCHES, type OptionKey } from "@/data/questions";
import { RichText } from "@/components/Math";
import { countAnswered, questionFillState, type QuizState } from "@/lib/grade";

export function QuizScreen({
  state,
  setState,
  onReview,
}: {
  state: QuizState;
  setState: Dispatch<SetStateAction<QuizState>>;
  onReview: () => void;
}) {
  const index = state.current;
  const q = QUESTIONS[index];
  const answered = countAnswered(state.answers);

  // تحديثات وظيفية كي لا تضيع إجابة عند نقرة متابعة سريعة
  const go = (i: number) =>
    setState((s) => ({ ...s, current: Math.min(Math.max(0, i), TOTAL_QUESTIONS - 1) }));

  const choose = (bi: number, k: OptionKey) =>
    setState((s) => {
      const answers = s.answers.map((row) => row.slice());
      if (answers[index]) answers[index][bi] = k;
      return { ...s, answers };
    });

  return (
    <div className="mx-auto flex max-w-6xl gap-10 px-4 pt-6 sm:px-6 lg:gap-14">
      {/* هامش الترقيم على حافة الصفحة */}
      <aside className="sticky top-24 hidden h-fit w-24 shrink-0 lg:block no-print">
        <span className="smallcaps text-muted">Index</span>
        <VerticalRail answers={state.answers} current={index} onJump={go} />
      </aside>

      <main className="min-w-0 flex-1 lg:max-w-[46rem]">
        <div className="mb-4 lg:hidden no-print">
          <HorizontalRail answers={state.answers} current={index} onJump={go} />
        </div>

        <article
          key={q.id}
          className="sheet-in print-sheet rounded-xl border border-hair bg-sheet p-5 shadow-[0_1px_2px_rgba(32,40,58,0.04)] sm:p-8"
        >
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-hair pb-4">
            <div className="flex items-baseline gap-3">
              <span className="smallcaps text-muted">Question {String(q.id).padStart(2, "0")}</span>
              <h2 className="text-[15px] font-semibold text-ink">
                السؤال <span className="num">{q.id}</span> من <span className="num">{TOTAL_QUESTIONS}</span>
              </h2>
            </div>
            <span className="rounded-full border border-hair bg-paper px-3 py-1 text-[12.5px] text-muted">
              ثلاثة فروع: A · B · C
            </span>
          </header>

          <div className="mt-6 text-[17px] leading-[2.15] text-txt sm:text-[18px]">
            <RichText text={q.stem} />
          </div>

          <div className="mt-6 space-y-6">
            {q.branches.map((b, bi) => (
              <section
                key={b.key}
                className="rounded-lg border-2 border-[#CBD5E8] bg-sheet p-4 sm:p-5"
              >
                {/* شريط تعريف الفرع — فاصل واضح بين الفروع */}
                <div className="mb-3 flex items-center gap-3 border-b border-dashed border-[#C3CEE3] pb-3">
                  <span className="num flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-ink text-[13px] font-semibold text-white">
                    {b.key}
                  </span>
                  <span className="text-[13.5px] font-semibold text-ink">الفرع {b.key}</span>
                  <span className="h-px flex-1 bg-hair" />
                  <span className="text-[12px] text-muted">اختر إجابة واحدة</span>
                </div>

                <div className="text-[16.5px] leading-[2.1] text-txt">
                  <RichText text={b.prompt} />
                </div>

                <ul className="mt-4 space-y-2.5">
                  {b.choices.map((c) => {
                    const selected = state.answers[index]?.[bi] === c.key;
                    return (
                      <li key={c.key}>
                        <button
                          type="button"
                          onClick={() => choose(bi, c.key)}
                          aria-pressed={selected}
                          aria-label={`الفرع ${b.key} — الخيار ${c.key}`}
                          className={`flex w-full items-start gap-3 rounded-lg border px-3.5 py-3 text-start transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 ${
                            selected
                              ? "border-ink bg-[#F1F4FB]"
                              : "border-hair bg-sheet hover:border-ink2 hover:bg-paper"
                          }`}
                        >
                          <span
                            className={`num mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-[13.5px] font-semibold transition-colors ${
                              selected ? "border-ink bg-ink text-white" : "border-hair bg-paper text-muted"
                            }`}
                          >
                            {c.key}
                          </span>
                          <span className="flex-1 pt-0.5 text-[15.5px] leading-[2] text-txt">
                            <RichText text={c.text} />
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        </article>

        {/* التنقل والتسليم */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 pb-4 no-print">
          <div className="flex gap-2">
            <button
              type="button"
              disabled={index === 0}
              onClick={() => go(index - 1)}
              className="rounded-lg border border-hair bg-sheet px-5 py-2.5 text-[14.5px] font-medium text-txt transition-colors hover:border-ink2 disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
            >
              السابق
            </button>
            <button
              type="button"
              disabled={index === TOTAL_QUESTIONS - 1}
              onClick={() => go(index + 1)}
              className="rounded-lg border border-hair bg-sheet px-5 py-2.5 text-[14.5px] font-medium text-txt transition-colors hover:border-ink2 disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
            >
              التالي
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <span className="text-[13.5px] text-muted">
              الأفرع المجابة: <span className="num font-semibold text-txt">{answered}</span> من{" "}
              <span className="num font-semibold text-txt">{TOTAL_BRANCHES}</span>
            </span>
            <button
              type="button"
              onClick={onReview}
              className="rounded-lg bg-ink px-7 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-[#2c4e83] focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/40"
            >
              مراجعة قبل التسليم
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

/* ------------------------ هامش الترقيم ------------------------ */

type RailProps = {
  answers: (OptionKey | null)[][];
  current: number;
  onJump: (i: number) => void;
};

function VerticalRail({ answers, current, onJump }: RailProps) {
  return (
    <ol className="relative mt-3">
      <span className="absolute top-3 bottom-3 right-[8px] w-px bg-hair" aria-hidden="true" />
      {QUESTIONS.map((q, i) => {
        const isCurrent = i === current;
        const fill = questionFillState(answers, i);
        return (
          <li key={q.id} className="relative">
            <button
              type="button"
              onClick={() => onJump(i)}
              aria-label={`السؤال ${q.id}`}
              aria-current={isCurrent ? "true" : undefined}
              className="group flex w-full items-center gap-2.5 py-[7px] focus:outline-none"
            >
              <span className="flex h-4 w-4 shrink-0 items-center justify-center">
                <span
                  className={`block rounded-full transition-all ${
                    isCurrent
                      ? "h-[9px] w-[9px] bg-stamp"
                      : fill === "full"
                        ? "h-[7px] w-[7px] bg-ink"
                        : fill === "partial"
                          ? "h-[7px] w-[7px] border border-ink bg-sheet"
                          : "h-[7px] w-[7px] border border-hair bg-sheet group-hover:border-ink2"
                  }`}
                />
              </span>
              <span
                className={`num text-[12.5px] transition-colors ${
                  isCurrent ? "font-semibold text-stamp" : fill === "empty" ? "text-muted/70" : "text-ink"
                }`}
              >
                {String(q.id).padStart(2, "0")}
              </span>
              <span
                className={`h-px flex-1 transition-colors ${
                  isCurrent ? "bg-stamp" : fill === "full" ? "bg-ink2/50" : "bg-transparent"
                }`}
              />
            </button>
          </li>
        );
      })}
    </ol>
  );
}

function HorizontalRail({ answers, current, onJump }: RailProps) {
  return (
    <ol className="flex flex-wrap items-center gap-1.5">
      {QUESTIONS.map((q, i) => {
        const isCurrent = i === current;
        const fill = questionFillState(answers, i);
        return (
          <li key={q.id}>
            <button
              type="button"
              onClick={() => onJump(i)}
              aria-label={`السؤال ${q.id}`}
              aria-current={isCurrent ? "true" : undefined}
              className={`num h-7 w-7 rounded-md border text-[12px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 sm:h-8 sm:w-8 sm:text-[12.5px] ${
                isCurrent
                  ? "border-stamp bg-stamp text-white"
                  : fill === "full"
                    ? "border-ink bg-ink text-white"
                    : fill === "partial"
                      ? "border-ink bg-sheet text-ink"
                      : "border-hair bg-sheet text-muted"
              }`}
            >
              {q.id}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
