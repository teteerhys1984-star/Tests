/**
 * شاشة المراجعة قبل التسليم — أُضيفت للحفاظ على وظائف المنصة، بهوية تصميم
 * المصدر نفسها (paper-card، الشريط اللاصق، الألوان والخطوط). لا تكشف أي إجابة
 * صحيحة: تعرض إجابات الطالبة فقط، ويمكنها العودة لأي سؤال لتعديله.
 */
import { EXAM, branchKey, type Branch } from "../data/exam";
import { isAnswered, isQuestionAnswered, type Answers } from "../lib/grading";
import { BookDoodle, PencilDoodle, SoundIcon, SparkleDoodle } from "./Doodles";

interface Props {
  name: string;
  answers: Answers;
  soundOn: boolean;
  onToggleSound: () => void;
  onEdit: (index: number) => void;
  onBack: () => void;
  onConfirm: () => void;
}

const EMPTY = "— لم تُجب —";

function preview(branch: Branch, value: string | number | string[] | undefined): string {
  if (!isAnswered(value)) return EMPTY;
  if (branch.kind === "mcq") {
    const i = Number(value);
    return `${["A", "B", "C", "D"][i]}) ${branch.options[i]}`;
  }
  if (branch.kind === "order") return (value as string[]).join(" ");
  return String(value).trim();
}

function branchHeading(branch: Branch, i: number): string {
  if (branch.kind === "text") return branch.ar;
  return branch.kind === "order" ? `${i + 1}) رتّبي الكلمات` : "";
}

export function ReviewScreen({
  name,
  answers,
  soundOn,
  onToggleSound,
  onEdit,
  onBack,
  onConfirm,
}: Props) {
  const totalBranches = EXAM.reduce((n, q) => n + q.branches.length, 0);
  const answeredBranches = EXAM.reduce(
    (n, q) => n + q.branches.filter((_, i) => isAnswered(answers[branchKey(q.id, i)])).length,
    0,
  );
  const missingQuestions = EXAM.filter((q) => !isQuestionAnswered(q, answers)).length;

  return (
    <div className="relative z-10 mx-auto w-full max-w-3xl px-4 pt-4 pb-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <SparkleDoodle className="h-4 w-4 shrink-0 text-pink" />
          <span className="ltr truncate font-display text-[14px] font-semibold text-ink sm:text-[15px]">
            Review before submit
          </span>
        </div>
        <button
          type="button"
          onClick={onToggleSound}
          aria-pressed={soundOn}
          aria-label={soundOn ? "إيقاف الصوت" : "تشغيل الصوت"}
          className="grid h-10 w-10 place-items-center rounded-2xl border border-line bg-card text-ink-soft transition hover:text-purple-deep"
        >
          <SoundIcon on={soundOn} className="h-5 w-5" />
        </button>
      </div>

      <section className="paper-card rise relative rounded-[28px] p-4 pt-7 sm:p-7 sm:pt-8">
        <span className="tape" aria-hidden="true" />
        <div className="flex items-start gap-2">
          <PencilDoodle className="mt-1 h-4 w-12 shrink-0" />
          <div>
            <h1 className="font-display text-[24px] leading-tight font-semibold text-ink sm:text-[28px]">
              مراجعة الإجابات قبل التسليم
            </h1>
            <p className="mt-1.5 text-[14px] leading-7 text-ink-soft">
              راجعي إجاباتك يا <span className="font-bold text-ink">{name}</span> قبل التسليم
              النهائي. لا تظهر الإجابات الصحيحة إلا بعد التسليم.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          <div className="rounded-2xl border border-mint/70 bg-mint/25 px-3 py-2.5 text-center">
            <div className="ltr font-display text-[20px] font-semibold text-ink">
              {answeredBranches} / {totalBranches}
            </div>
            <div className="mt-1 text-[12.5px] font-bold text-ink-soft">فروع مجابة</div>
          </div>
          <div className="rounded-2xl border border-line bg-lilac px-3 py-2.5 text-center">
            <div className="ltr font-display text-[20px] font-semibold text-ink">
              {EXAM.length - missingQuestions} / {EXAM.length}
            </div>
            <div className="mt-1 text-[12.5px] font-bold text-ink-soft">أسئلة مكتملة</div>
          </div>
          <div className="col-span-2 rounded-2xl border border-pink/50 bg-pink/15 px-3 py-2.5 text-center sm:col-span-1">
            <div className="ltr font-display text-[20px] font-semibold text-ink">
              {missingQuestions}
            </div>
            <div className="mt-1 text-[12.5px] font-bold text-ink-soft">أسئلة بلا إجابة</div>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={onBack}
            className="h-14 flex-1 rounded-2xl border-2 border-line bg-card font-display text-[16px] font-semibold text-ink transition hover:border-purple hover:bg-lilac"
          >
            العودة للأسئلة
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="h-14 flex-1 rounded-2xl bg-pink font-display text-[17px] font-semibold text-white shadow-[0_14px_26px_-18px_rgba(212,127,168,1)] transition hover:bg-pink-deep"
          >
            تأكيد التسليم النهائي
          </button>
        </div>
      </section>

      <div className="mt-6 space-y-4">
        <h2 className="flex items-center gap-2 font-display text-[19px] font-semibold text-ink">
          <BookDoodle className="h-5 w-6 text-purple" />
          إجاباتك حسب ترتيب الأسئلة
        </h2>

        {EXAM.map((q, qi) => {
          const answeredHere = q.branches.filter((_, i) =>
            isAnswered(answers[branchKey(q.id, i)]),
          ).length;
          const complete = answeredHere === q.branches.length;
          return (
            <article key={q.id} className="paper-card rounded-3xl p-4 sm:p-5">
              <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[14px] font-bold text-ink-soft">
                  السؤال {qi + 1} من {EXAM.length}
                </span>
                <div className="flex items-center gap-2">
                  <span
                    className={[
                      "ltr rounded-full px-3 py-1 font-display text-[13px] font-semibold",
                      complete ? "bg-mint/50 text-ink" : answeredHere ? "bg-butter/60 text-ink" : "bg-pink/25 text-ink",
                    ].join(" ")}
                  >
                    {answeredHere} / {q.branches.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => onEdit(qi)}
                    className="h-9 rounded-xl border border-line bg-card px-3 text-[13px] font-bold text-purple-deep transition hover:border-purple hover:bg-lilac"
                  >
                    تعديل
                  </button>
                </div>
              </header>

              <p className="mb-3 text-[13.5px] font-bold text-ink-soft">{q.instruction}</p>

              <ul className="space-y-2">
                {q.branches.map((branch, i) => {
                  const value = answers[branchKey(q.id, i)];
                  const shown = preview(branch, value);
                  const answered = isAnswered(value);
                  const heading = branchHeading(branch, i);
                  return (
                    <li
                      key={branchKey(q.id, i)}
                      className={[
                        "rounded-2xl border px-3 py-2.5",
                        answered ? "border-line bg-paper" : "border-pink/40 bg-pink/10",
                      ].join(" ")}
                    >
                      {heading && (
                        <span
                          dir={branch.kind === "text" ? "rtl" : "ltr"}
                          className="me-2 font-arabic text-[16px] font-bold text-ink"
                        >
                          {heading}
                        </span>
                      )}
                      <span
                        dir="ltr"
                        className={[
                          "ltr inline text-[15px] font-semibold",
                          answered ? "text-ink" : "text-ink-soft",
                        ].join(" ")}
                      >
                        {shown}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </article>
          );
        })}
      </div>
    </div>
  );
}
