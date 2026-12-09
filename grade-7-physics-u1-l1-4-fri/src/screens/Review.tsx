import { QUESTIONS } from "../data/questions";
import { isAnswered, type Answers } from "../lib/grading";
import { Rich } from "../components/Math";
import { PageHeader } from "../components/Shell";

interface Props {
  name: string;
  answers: Answers;
  onEditQuestion: (index: number) => void;
  onConfirm: () => void;
  onBack: () => void;
}

/** شاشة المراجعة قبل التسليم — لا تُظهر الإجابات الصحيحة ولا الحلول. */
export default function ReviewScreen({ name, answers, onEditQuestion, onConfirm, onBack }: Props) {
  const totalBranches = QUESTIONS.reduce((s, q) => s + q.branches.length, 0);
  const answered = QUESTIONS.reduce(
    (s, q) => s + q.branches.filter((b) => isAnswered(b, answers[b.id])).length,
    0,
  );
  const missing = totalBranches - answered;

  return (
    <div className="min-h-screen">
      <PageHeader name={name} meta="مراجعة قبل التسليم" />

      <div className="mx-auto max-w-4xl px-4 pt-6 pb-4">
        <section className="overflow-hidden rounded-[26px] border border-line bg-white shadow-[0_2px_4px_rgba(48,45,64,.03),0_26px_54px_-34px_rgba(118,100,168,.45)]">
          <span className="absolute" aria-hidden="true" />
          <div className="graph-paper px-5 py-6 sm:px-8 sm:py-8">
            <h1 className="font-display text-[22px] font-bold text-ink sm:text-[26px]">مراجعة الإجابات</h1>
            <p className="mt-2 text-[13.5px] leading-7 text-ink-soft">
              تحقّقي من إجاباتك لكل سؤال قبل التسليم. يمكنكِ العودة إلى أي سؤال لتعديل إجابتك.
            </p>

            <div className="mt-5 grid gap-2.5 sm:grid-cols-3">
              <div className="rounded-2xl border border-line bg-white px-4 py-3 text-center">
                <div className="tnum font-display text-[22px] font-semibold text-ink">{QUESTIONS.length}</div>
                <div className="text-[12px] text-ink-soft">أسئلة</div>
              </div>
              <div className="rounded-2xl border border-line bg-mint/20 px-4 py-3 text-center">
                <div className="tnum font-display text-[22px] font-semibold text-ink">{answered}</div>
                <div className="text-[12px] text-ink-soft">فقرات مُجابة</div>
              </div>
              <div className={`rounded-2xl border border-line px-4 py-3 text-center ${missing > 0 ? "bg-rose/25" : "bg-paper-2"}`}>
                <div className="tnum font-display text-[22px] font-semibold text-ink">{missing}</div>
                <div className="text-[12px] text-ink-soft">فقرات دون إجابة</div>
              </div>
            </div>

            <ol className="mt-6 space-y-3">
              {QUESTIONS.map((q, qi) => {
                const done = q.branches.filter((b) => isAnswered(b, answers[b.id])).length;
                const full = done === q.branches.length;
                return (
                  <li key={q.id} className="rounded-2xl border border-line bg-white p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex flex-1 items-start gap-3">
                        <span className="tnum mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-violet/30 bg-white font-display text-[14px] font-bold text-violet">
                          {qi + 1}
                        </span>
                        <p className="flex-1 text-[14px] leading-7 text-ink">
                          <Rich text={q.prompt} />
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span
                          className={`tnum rounded-full px-3 py-1 text-[12px] font-semibold ${
                            full ? "bg-mint/30 text-ink" : done > 0 ? "bg-gold/25 text-ink" : "bg-rose/25 text-ink"
                          }`}
                        >
                          {done} / {q.branches.length}
                        </span>
                        <button
                          type="button"
                          onClick={() => onEditQuestion(qi)}
                          className="rounded-xl border border-line bg-white px-3.5 py-1.5 text-[12.5px] text-ink transition hover:border-violet-soft hover:text-violet"
                        >
                          تعديل
                        </button>
                      </div>
                    </div>

                    <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
                      {q.branches.map((b, bi) => {
                        const ok = isAnswered(b, answers[b.id]);
                        return (
                          <li
                            key={b.id}
                            className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[12.5px] ${
                              ok ? "bg-mint/15 text-ink" : "bg-rose/15 text-ink"
                            }`}
                          >
                            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${ok ? "bg-mint" : "bg-rose"}`} />
                            <span className="tnum">الفقرة {bi + 1}</span>
                            <span className="text-ink-soft">{ok ? "مُجابة" : "دون إجابة"}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                );
              })}
            </ol>

            {missing > 0 && (
              <p className="mt-5 rounded-xl bg-gold/15 px-4 py-3 text-[13px] leading-7 text-ink">
                لديك {missing} فقرة دون إجابة. إن سلّمت الآن تُحسب هذه الفقرات صفراً.
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
              <button
                type="button"
                onClick={onBack}
                className="rounded-xl border border-line bg-white px-5 py-2.5 text-[14px] font-medium text-ink transition hover:border-violet-soft hover:text-violet"
              >
                العودة إلى الأسئلة
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className="rounded-xl bg-violet px-6 py-3 font-display text-[14.5px] font-semibold text-white shadow-[0_12px_26px_-14px_rgba(118,100,168,1)] transition hover:bg-violet-deep active:translate-y-px"
              >
                تأكيد التسليم
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
