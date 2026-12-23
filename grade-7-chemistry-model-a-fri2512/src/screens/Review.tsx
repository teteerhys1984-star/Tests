import { allBranches, questions } from "../data/questions";
import { grade, isAnswered } from "../lib/grading";
import { RichText } from "../lib/tex";
import { ContactBar } from "../components/ContactBar";
import { StatusDot } from "../components/Icons";

interface Props {
  name: string;
  answers: Record<string, unknown>;
  /** فتح سؤال للتعديل، أو العودة إلى آخر سؤال مفتوح إن لم يُحدَّد */
  onQuestion: (index?: number) => void;
  onSubmit: () => void;
}

/** مراجعة قبل التسليم: إجابات الطالب وحالتها فقط — بلا علامات ولا إجابات صحيحة. */
export function Review({ name, answers, onQuestion, onSubmit }: Props) {
  const done = allBranches.filter((b) => isAnswered(b, answers[b.id])).length;
  const left = allBranches.length - done;

  const actions = (
    <div className="flex flex-wrap gap-2.5">
      <button
        type="button"
        onClick={() => onQuestion()}
        className="h-11 rounded-md border border-ink/25 bg-white/80 px-5 text-[14.5px] font-medium text-ink transition-colors hover:border-copper"
      >
        العودة إلى الأسئلة
      </button>
      <button
        type="button"
        onClick={onSubmit}
        className="h-11 rounded-md bg-copper px-6 text-[15px] font-semibold text-white transition-colors hover:bg-copper-2"
      >
        تأكيد التسليم
      </button>
    </div>
  );

  return (
    <div className="min-h-[100svh]">
      <div className="mx-auto max-w-6xl px-4 pt-6">
        <header className="flex flex-wrap items-end justify-between gap-5 rounded-md border border-ink/20 bg-white/70 p-5 sm:p-7">
          <div>
            <p className="text-[12.5px] tracking-[0.18em] text-copper">مراجعة الإجابات قبل التسليم</p>
            <h1 className="mt-1 font-display text-3xl leading-tight text-ink sm:text-4xl">{name}</h1>
            <p className="mt-1 text-[14px] text-mute">
              أُجيب عن <span dir="ltr" className="tnum text-ink">{done}</span> من{" "}
              <span dir="ltr" className="tnum text-ink">{allBranches.length}</span> فرعاً
              {left > 0 && (
                <span className="text-copper-2">
                  {" "}· غير مجاب: <span dir="ltr" className="tnum">{left}</span>
                </span>
              )}
            </p>
          </div>
          {actions}
        </header>

        <div className="mt-6 grid gap-4">
          {questions.map((q, qi) => (
            <section key={q.id} className="rounded-md border border-ink/15 bg-white/60">
              <div className="flex items-center justify-between gap-3 border-b border-ink/15 px-4 py-3">
                <div className="flex items-baseline gap-2.5">
                  <span dir="ltr" className="tnum font-display text-3xl leading-none text-copper">
                    {q.number}
                  </span>
                  <span className="text-[13px] text-mute">السؤال {q.number}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onQuestion(qi)}
                  aria-label={`تعديل السؤال ${q.number}`}
                  className="rounded-md border border-ink/20 bg-white/80 px-3 py-1.5 text-[13px] text-ink transition-colors hover:border-copper"
                >
                  تعديل
                </button>
              </div>
              <div className="px-4">
                {q.branches.map((b, i) => {
                  const ok = isAnswered(b, answers[b.id]);
                  const g = grade(b, answers[b.id]);
                  return (
                    <div key={b.id} className={i > 0 ? "border-t border-dashed border-ink/20 py-3" : "py-3"}>
                      <div className="mb-1 flex items-center justify-between gap-3">
                        <span dir="ltr" className="tnum text-[13px] font-semibold tracking-widest text-copper">
                          {q.number}.{i + 1}
                        </span>
                        <span className={"flex items-center gap-1.5 text-[11.5px] " + (ok ? "text-ink-2" : "text-mute-2")}>
                          <StatusDot filled={ok} className={ok ? "text-copper" : "text-mute-2"} />
                          {ok ? "مجاب" : g.answered ? "غير مكتمل" : "غير مجاب"}
                        </span>
                      </div>
                      <p className="text-[14.5px] leading-7 text-ink-3">
                        <RichText text={b.prompt} />
                      </p>
                      {g.answered && (
                        <ul className="mt-1.5 grid gap-1 rounded-md bg-paper-2/70 px-3 py-2">
                          {g.subs.map((s) => (
                            <li key={s.id} className="text-[14px] leading-7">
                              <span className="text-[12.5px] text-mute">{s.label}: </span>
                              <span className="text-ink">
                                <RichText text={s.student || "—"} />
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-6 flex justify-end rounded-md border border-ink/20 bg-paper-2/70 p-4">{actions}</div>
      </div>

      <ContactBar />
    </div>
  );
}
