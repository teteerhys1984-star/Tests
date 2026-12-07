import { QUESTIONS, MAX_SCORE, TOTAL_BRANCHES } from "@/data/questions";
import { RichText } from "@/components/Math";
import { countAnswered, formatPoints, grade, type Answers } from "@/lib/grade";

export function ReviewScreen({
  name,
  answers,
  onBack,
  onEditQuestion,
  onSubmit,
}: {
  name: string;
  answers: Answers;
  onBack: () => void;
  onEditQuestion: (index: number) => void;
  onSubmit: () => void;
}) {
  const result = grade(answers);
  const answered = countAnswered(answers);
  const unanswered = TOTAL_BRANCHES - answered;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
      <section className="rounded-xl border border-hair bg-sheet p-6 shadow-[0_1px_2px_rgba(32,40,58,0.04)] sm:p-8">
        <span className="smallcaps text-muted">Before submission</span>
        <h1 className="mt-2 text-[24px] font-bold text-txt sm:text-[29px]">مراجعة ما قبل التسليم</h1>
        <p className="mt-2 text-[14.5px] leading-[1.9] text-muted">
          راجع اختياراتك قبل الإرسال. لن تظهر الإجابات الصحيحة أو الحلول في هذه الصفحة.
        </p>
        <p className="mt-3 text-[14.5px] text-txt">
          الطالب: <span className="font-semibold">{name}</span>
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <SummaryPill label="الفروع المجابة" value={`${answered} / ${TOTAL_BRANCHES}`} />
          <SummaryPill label="العلامة المتوقعة حالياً" value={`${result.score} / ${MAX_SCORE}`} />
        </div>

        {unanswered > 0 ? (
          <div className="mt-5 rounded-lg border border-[#E6C48F] bg-[#FBF6EE] px-4 py-3 text-[14px] leading-[1.9] text-[#815B28]" role="status">
            بقيت <span className="num font-semibold">{unanswered}</span> فروع بلا إجابة. يمكنك تسليم الاختبار كما هو أو العودة لإكمالها.
          </div>
        ) : (
          <div className="mt-5 rounded-lg border border-[#B9D7D2] bg-[#F1F8F7] px-4 py-3 text-[14px] leading-[1.9] text-[#3F7C76]" role="status">
            أُجيب عن جميع الفروع. تأكّد من اختياراتك ثم أكّد التسليم النهائي.
          </div>
        )}
      </section>

      <div className="mt-6 space-y-4">
        {QUESTIONS.map((question, qi) => {
          const questionResult = result.perQuestion[qi];
          return (
            <article key={question.id} className="rounded-xl border border-hair bg-sheet p-5 sm:p-6">
              <header className="flex flex-wrap items-start justify-between gap-3 border-b border-hair pb-3">
                <div>
                  <span className="smallcaps text-muted">Question {String(question.id).padStart(2, "0")}</span>
                  <h2 className="mt-1 text-[16px] font-semibold text-ink">
                    السؤال <span className="num">{question.id}</span>
                    <span className="mx-2 text-muted">·</span>
                    <span className="num">{formatPoints(questionResult.awarded)} / {formatPoints(questionResult.max)}</span>
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onEditQuestion(qi)}
                  className="rounded-lg border border-hair bg-paper px-4 py-2 text-[13.5px] font-medium text-ink transition-colors hover:border-ink2 focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
                >
                  تعديل إجابات السؤال {question.id}
                </button>
              </header>

              <div className="mt-4 text-[15.5px] leading-[2] text-txt">
                <RichText text={question.stem} />
              </div>

              <div className="mt-4 grid gap-3 lg:grid-cols-3">
                {question.branches.map((branch, bi) => {
                  const given = answers[qi]?.[bi] ?? null;
                  const choice = given === null ? null : branch.choices.find((item) => item.key === given) ?? null;
                  return (
                    <section key={branch.key} className="rounded-lg border border-hair bg-paper p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="num flex h-7 w-7 items-center justify-center rounded-md bg-ink text-[13px] font-semibold text-white">
                          {branch.key}
                        </span>
                        <span className={`text-[12.5px] font-medium ${given === null ? "text-muted" : "text-ink"}`}>
                          {given === null ? "لم يُجب" : "تم اختيار إجابة"}
                        </span>
                      </div>
                      <div className="mt-3 text-[14.5px] leading-[2] text-txt">
                        <RichText text={branch.prompt} />
                      </div>
                      <p className="mt-3 border-t border-hair pt-3 text-[13.5px] leading-[1.9] text-muted">
                        اختيارك: <span className="font-medium text-txt">
                          {choice ? <><span className="num">{choice.key}) </span><RichText text={choice.text} /></> : "— لا توجد إجابة —"}
                        </span>
                      </p>
                    </section>
                  );
                })}
              </div>
            </article>
          );
        })}
      </div>

      <div className="sticky bottom-0 z-10 mt-6 flex flex-wrap items-center justify-between gap-3 border border-hair bg-paper/95 p-4 shadow-[0_-4px_18px_rgba(32,40,58,0.06)] backdrop-blur no-print">
        <button
          type="button"
          onClick={onBack}
          className="rounded-lg border border-hair bg-sheet px-5 py-3 text-[14px] font-medium text-txt transition-colors hover:border-ink2 focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
        >
          العودة إلى الأسئلة
        </button>
        <button
          type="button"
          onClick={onSubmit}
          className="rounded-lg bg-ink px-6 py-3 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#2c4e83] focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/40"
        >
          تأكيد التسليم النهائي
        </button>
      </div>
    </div>
  );
}

function SummaryPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-hair bg-paper px-4 py-2.5">
      <span className="text-[12px] text-muted">{label}: </span>
      <span className="num text-[14px] font-semibold text-ink">{value}</span>
    </div>
  );
}
