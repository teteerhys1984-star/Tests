import type { AnswerMap, Question } from "../types";
import { MathText, M } from "./MathText";
import { Figure } from "./figures";
import { Icons } from "./Icons";
import { StudentAnswer } from "./ResultDetails";
import { ContactBar, SoundToggle } from "./ContactBar";
import { TOTAL_MARKS, TOTAL_PARTS } from "../data/questions";
import { isEmptyAnswer } from "../lib/math";

/**
 * مراجعة ما قبل التسليم بتصميم المصدر نفسه: تعرض أسئلة الطالبة وإجاباتها فقط،
 * ولا تعرض مفاتيح الإجابة أو الحالة أو خطوات الحل أو التفسير قبل التسليم.
 */
export function ReviewScreen({
  name,
  questions,
  answers,
  soundEnabled,
  onToggleSound,
  onEditQuestion,
  onBack,
  onConfirm,
}: {
  name: string;
  questions: Question[];
  answers: AnswerMap;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onEditQuestion: (index: number, partId?: string) => void;
  onBack: () => void;
  onConfirm: () => void;
}) {
  const allParts = questions.flatMap((q) => q.parts);
  const answered = allParts.filter((p) => !isEmptyAnswer(answers[p.id])).length;
  const unanswered = TOTAL_PARTS - answered;

  const questionState = (q: Question): "none" | "partial" | "all" => {
    const count = q.parts.filter((p) => !isEmptyAnswer(answers[p.id])).length;
    if (count === 0) return "none";
    return count === q.parts.length ? "all" : "partial";
  };

  return (
    <div className="min-h-screen bg-[#F8F7FC]">
      <header className="no-print border-b border-[#E5E0EE] bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-4">
          <div className="flex items-center gap-2 font-bold text-[#302D40]">
            <Icons.book size={21} className="text-[#7664A8]" /> رياضيات الصف السابع
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs font-semibold text-[#777286] sm:inline">{name}</span>
            <SoundToggle enabled={soundEnabled} onToggle={onToggleSound} />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6" data-testid="review-screen">
        <section className="rounded-3xl border border-[#E5E0EE] bg-white p-5 shadow-sm sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#7664A8]">خطوة أخيرة قبل التصحيح</p>
              <h1 className="mt-1 text-2xl font-extrabold text-[#302D40]">مراجعة الإجابات قبل التسليم</h1>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-[#777286]">
                راجعي إجاباتكِ يا <span className="font-semibold text-[#302D40]">{name}</span>، ويمكنكِ العودة إلى أي سؤال لتعديله. لا تظهر الإجابات الصحيحة أو العلامات أو الشروحات إلا بعد تأكيد التسليم.
              </p>
            </div>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E5E0EE] bg-white px-4 py-2.5 text-sm font-semibold text-[#777286] transition hover:border-[#B6A8D8]"
            >
              <Icons.arrowRight size={16} /> العودة إلى الأسئلة
            </button>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2.5">
            {[
              { label: "سؤالًا رئيسيًا", value: String(questions.length) },
              { label: "فرعًا مُنجزًا", value: `${answered}/${TOTAL_PARTS}` },
              { label: "العلامة العظمى", value: String(TOTAL_MARKS) },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border border-[#E5E0EE] bg-[#F8F7FC] p-3 text-center">
                <div className="text-lg font-bold text-[#7664A8]"><M tex={item.value} /></div>
                <div className="mt-1 text-xs text-[#777286]">{item.label}</div>
              </div>
            ))}
          </div>

          {unanswered > 0 && (
            <p role="status" className="mt-4 rounded-2xl border border-[#D8B66F]/40 bg-[#FBF7EE] p-3.5 text-sm leading-7 text-[#7A5F25]">
              بقي <M tex={String(unanswered)} /> {unanswered === 1 ? "فرع" : "فروع"} دون إجابة. يمكنكِ العودة لاستكمالها أو تأكيد التسليم الآن، ويُحسب غير المجاب بصفر.
            </p>
          )}

          <div className="mt-4 flex flex-wrap gap-2" aria-label="الانتقال إلى سؤال لتعديله">
            {questions.map((q, i) => {
              const state = questionState(q);
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => onEditQuestion(i)}
                  aria-label={`تعديل السؤال ${i + 1}`}
                  className={`flex h-9 min-w-9 items-center justify-center rounded-xl border text-sm font-semibold transition ${
                    state === "all"
                      ? "border-[#B6A8D8] bg-[#F0ECF8] text-[#7664A8]"
                      : state === "partial"
                        ? "border-[#E5B4C9] bg-[#FBF0F4] text-[#9B5E7C]"
                        : "border-[#E5E0EE] bg-white text-[#777286] hover:border-[#B6A8D8]"
                  }`}
                >
                  <M tex={String(i + 1)} />
                </button>
              );
            })}
          </div>
        </section>

        <div className="mt-6 space-y-5">
          {questions.map((q, qi) => {
            const qMax = q.parts.reduce((s, p) => s + p.marks, 0);
            const qAnswered = q.parts.filter((p) => !isEmptyAnswer(answers[p.id])).length;
            return (
              <section key={q.id} className="overflow-hidden rounded-3xl border border-[#E5E0EE] bg-white shadow-sm" data-review-question={q.id}>
                <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0EE] bg-[#F8F7FC] px-5 py-4">
                  <div>
                    <h2 className="font-bold text-[#302D40]">السؤال <M tex={String(qi + 1)} /></h2>
                    <p className="mt-0.5 text-xs text-[#777286]">
                      أُجيب <M tex={`${qAnswered} / ${q.parts.length}`} /> — العلامة العظمى <M tex={String(qMax)} />
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEditQuestion(qi)}
                    className="no-print inline-flex items-center gap-2 rounded-xl border border-[#B6A8D8] bg-white px-3.5 py-2 text-xs font-semibold text-[#7664A8] transition hover:bg-[#F0ECF8]"
                  >
                    <Icons.undo size={14} /> تعديل السؤال <M tex={String(qi + 1)} />
                  </button>
                </header>
                <div className="space-y-4 p-5">
                  {q.intro && (
                    <p className="rounded-2xl bg-[#F8F7FC] p-4 text-[15px] leading-8 text-[#302D40]">
                      <MathText text={q.intro} />
                    </p>
                  )}
                  {q.figure && <Figure id={q.figure} />}
                  {q.parts.map((part, pi) => {
                    const done = !isEmptyAnswer(answers[part.id]);
                    return (
                      <article key={part.id} className="rounded-2xl border border-[#E5E0EE] p-4" data-review-part={part.id}>
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => onEditQuestion(qi, part.id)}
                            className="inline-flex items-center gap-2 rounded-full bg-[#F0ECF8] px-3 py-1 text-xs font-semibold text-[#7664A8] hover:bg-[#E6DFF4]"
                            title="تعديل هذا الفرع"
                          >
                            الفرع <M tex={`${qi + 1}.${pi + 1}`} />
                          </button>
                          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${done ? "bg-[#EAF5F3] text-[#28756D]" : "bg-[#F0EEF3] text-[#777286]"}`}>
                            {done ? "تمت الإجابة" : "دون إجابة"}
                          </span>
                        </div>
                        <p className="text-[15px] leading-8 text-[#302D40]"><MathText text={part.prompt} /></p>
                        {part.figure && part.figure !== q.figure && <Figure id={part.figure} className="mt-3" />}
                        <div className="mt-3 rounded-xl bg-[#F8F7FC] p-3">
                          <p className="mb-1 text-xs font-semibold text-[#777286]">إجابتكِ</p>
                          <div className="text-sm leading-7 text-[#302D40]">
                            <StudentAnswer part={part} answer={answers[part.id]} />
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        <div className="no-print mt-6 flex flex-col-reverse items-stretch justify-between gap-3 rounded-3xl border border-[#E5E0EE] bg-white p-4 shadow-sm sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E5E0EE] bg-white px-5 py-3 text-sm font-semibold text-[#777286] transition hover:border-[#B6A8D8]"
          >
            <Icons.arrowRight size={16} /> العودة للتعديل
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7664A8] px-7 py-3.5 font-bold text-white shadow-lg shadow-[#7664A8]/20 transition hover:bg-[#675595]"
          >
            <Icons.check size={18} /> تأكيد التسليم وعرض النتيجة
          </button>
        </div>
      </main>
      <ContactBar />
    </div>
  );
}
