import { QUESTIONS, ALL_PARTS, TOTAL_MARKS } from "../data/questions";
import { branchFill, type Answers } from "../lib/grade";
import { MathText } from "../components/Tex";
import ContactBar from "../components/ContactBar";
import { BrandHeader } from "../components/Chrome";
import { IconArrowRight, IconCheck, IconInfo, IconCircle } from "../components/Icons";

const LETTERS = ["A", "B", "C", "D"];

/**
 * شاشة مراجعة الإجابات قبل التسليم: تعرض إجابات الطالب كما كتبها دون كشف الصحة
 * أو أي إجابة صحيحة، وتسمح بالعودة إلى أي سؤال لتعديله قبل التأكيد النهائي.
 */
export default function ReviewSubmit({
  name,
  answers,
  onEdit,
  back,
  onConfirm,
}: {
  name: string;
  answers: Answers;
  onEdit: (questionIndex: number) => void;
  back: () => void;
  onConfirm: () => void;
}) {
  const answered = ALL_PARTS.filter((p) => (answers[p.id] ?? "").trim() !== "").length;
  const unanswered = ALL_PARTS.length - answered;

  return (
    <div className="flex min-h-screen flex-col">
      <BrandHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-3 py-5 sm:px-4" dir="rtl">
        <section className="card fade-in overflow-hidden">
          <div className="bg-ink-900 px-5 py-5 text-white sm:px-7">
            <h2 className="text-xl font-bold leading-snug sm:text-2xl">مراجعة الإجابات قبل التسليم</h2>
            <p className="mt-2 text-sm leading-7 text-ink-200">
              الطالب: <span className="font-bold text-white">{name}</span> — الخطوات المجابة:{" "}
              <span dir="ltr" className="font-bold text-mint-500">
                {answered} / {ALL_PARTS.length}
              </span>{" "}
              — المجموع الكلي {TOTAL_MARKS} علامة.
            </p>
            <p className="mt-1 text-sm leading-7 text-ink-200">
              راجع إجاباتك أدناه، ويمكنك العودة إلى أي سؤال لتعديل إجابتك قبل التأكيد النهائي. لا تظهر
              الإجابات الصحيحة أو التصحيح إلا بعد التسليم.
            </p>
          </div>

          {unanswered > 0 && (
            <div className="flex gap-2 border-b border-sun-500/40 bg-sun-100/70 px-5 py-3 text-sm leading-7 text-ink-900 sm:px-7">
              <IconInfo width={18} height={18} className="mt-1 shrink-0" />
              <p>
                لديك <span className="font-bold">{unanswered}</span> خطوة غير مجابة. يمكنك الرجوع
                لإكمالها قبل التسليم.
              </p>
            </div>
          )}

          <div className="space-y-3 px-4 py-5 sm:px-7">
            {QUESTIONS.map((q, qi) => {
              const fills = q.branches.map((b) => branchFill(b.parts.map((p) => p.id), answers));
              const all = fills.every((f) => f === "all");
              const none = fills.every((f) => f === "none");
              return (
                <article key={q.n} className="rounded-2xl border border-ink-100 bg-ink-50/50 p-3.5">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink-800 font-bold text-white">
                      {q.n}
                    </span>
                    <span className="font-bold text-ink-900">{q.title}</span>
                    <span
                      className={`tag mr-auto ${
                        all ? "bg-mint-100 text-[#067a5e]" : none ? "bg-ink-100 text-ink-700" : "bg-sun-100 text-[#8a5a00]"
                      }`}
                    >
                      {all ? (
                        <span className="inline-flex items-center gap-1">
                          <IconCheck width={14} height={14} /> مُجاب
                        </span>
                      ) : none ? (
                        <span className="inline-flex items-center gap-1">
                          <IconCircle width={14} height={14} /> غير مُجاب
                        </span>
                      ) : (
                        "مُجاب جزئياً"
                      )}
                    </span>
                    <button type="button" className="btn btn-ghost !min-h-9 !px-3 text-sm" onClick={() => onEdit(qi)}>
                      السؤال {q.n} — تعديل
                    </button>
                  </div>
                  <ul className="space-y-1.5 pr-1">
                    {q.branches.flatMap((b) =>
                      b.parts.map((p) => {
                        const raw = (answers[p.id] ?? "").trim();
                        return (
                          <li key={p.id} className="rounded-xl bg-white px-3 py-2 text-sm">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-ink-100 text-xs font-bold text-ink-800">
                                {b.letter}
                              </span>
                              <span className="min-w-0 flex-1 text-ink-800">
                                {p.label ? <MathText text={p.label} /> : p.id}
                              </span>
                              <span className="shrink-0 font-semibold text-ink-900" dir="rtl">
                                {!raw ? (
                                  <span className="text-ink-700">— لا توجد إجابة</span>
                                ) : p.kind === "mcq" ? (
                                  <span dir="ltr" className="rounded bg-ink-100 px-2 py-0.5 font-bold">
                                    {LETTERS["ABCD".indexOf(raw)] ?? raw}
                                  </span>
                                ) : (
                                  <code dir="ltr" className="rounded bg-ink-50 px-2 py-0.5">
                                    {raw}
                                  </code>
                                )}
                              </span>
                            </div>
                          </li>
                        );
                      }),
                    )}
                  </ul>
                </article>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 border-t border-ink-100 px-4 py-4 sm:px-7">
            <button type="button" className="btn btn-ghost" onClick={back}>
              <IconArrowRight /> العودة للاختبار
            </button>
            <button type="button" className="btn btn-accent mr-auto" onClick={onConfirm}>
              <IconCheck /> تأكيد التسليم
            </button>
          </div>
        </section>
      </main>
      <ContactBar />
    </div>
  );
}
