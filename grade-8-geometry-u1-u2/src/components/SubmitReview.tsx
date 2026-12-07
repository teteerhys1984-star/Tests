import { useMemo } from "react";
import { problems } from "../data/questions";
import { LETTERS } from "../data/types";
import type { AnswersMap } from "../lib/storage";
import { Rich } from "../lib/math";

/** مراجعة إجابات الطالب فقط: لا إجابات صحيحة ولا تصحيح ولا تلميحات قبل التسليم. */
export function SubmitReview({
  answers,
  onCancel,
  onConfirm,
}: {
  answers: AnswersMap;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const rows = useMemo(
    () =>
      problems.flatMap((problem) =>
        problem.items.map((item) => ({ problem, item, answer: answers[item.id] }))
      ),
    [answers]
  );
  const answered = rows.filter((row) => row.answer !== undefined).length;
  const unanswered = rows.length - answered;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/45 p-3 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="submit-review-title">
      <div className="anim-rise flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-lift">
        <div className="border-b border-line px-5 py-4">
          <h2 id="submit-review-title" className="font-display text-lg font-extrabold text-ink">المراجعة قبل التسليم</h2>
          <p className="mt-1 text-xs leading-6 text-soft">
            أجبت عن <span className="font-display font-extrabold text-teal-deep" dir="ltr">{answered}/{rows.length}</span> فقرة.
            {unanswered === 0
              ? " كل الفقرات مجابة؛ يمكنك التأكيد الآن."
              : ` تبقّى ${unanswered} فقرة غير مجابة ستُحسب صفراً إذا لم تُجب عنها.`}
          </p>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          <div className="flex flex-col gap-4">
            {problems.map((problem) => (
              <section key={problem.n} className="rounded-xl border border-line bg-canvas/50 p-3.5">
                <h3 className="mb-2 font-display text-sm font-extrabold text-ink">المسألة {problem.n}: {problem.title}</h3>
                <div className="flex flex-col gap-2">
                  {problem.items.map((item) => {
                    const answer = answers[item.id];
                    return (
                      <div key={item.id} className="rounded-lg border border-line bg-surface p-2.5">
                        <p className="text-[12px] font-semibold leading-6 text-ink">
                          <span className="me-1 font-display font-extrabold text-teal-deep">{item.label}.</span>{" "}
                          <Rich text={item.prompt} />
                        </p>
                        <p className={`mt-1 text-[11.5px] font-bold ${answer === undefined ? "text-soft" : "text-primary"}`}>
                          إجابتك: {answer === undefined ? "— لم تُجب —" : <><span dir="ltr">{LETTERS[answer]}</span> — <Rich text={item.choices[answer]} /></>}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-2 border-t border-line bg-surface px-4 py-3">
          <button
            type="button"
            onClick={onCancel}
            className="h-11 rounded-lg border-2 border-line bg-surface px-5 font-display text-xs font-bold text-soft transition-all hover:border-secondary hover:text-primary active:scale-[0.97]"
          >
            متابعة الاختبار
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="h-11 rounded-lg bg-accent px-5 font-display text-xs font-extrabold text-ink shadow-card transition-all hover:bg-accent-deep hover:text-white active:scale-[0.97]"
          >
            تأكيد التسليم النهائي
          </button>
        </div>
      </div>
    </div>
  );
}
