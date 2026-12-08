import { PAGE_TITLE } from "../config";
import {
  EXAM,
  LETTERS,
  branchKey,
  type Branch,
  type Question,
} from "../data/exam";
import { isQuestionAnswered, type Answers } from "../lib/grading";
import { BookDoodle, PencilDoodle, SoundIcon, SparkleDoodle, StarDoodle } from "./Doodles";

interface Props {
  name: string;
  index: number;
  answers: Answers;
  soundOn: boolean;
  onToggleSound: () => void;
  onIndex: (i: number) => void;
  onAnswer: (key: string, value: string | number | string[]) => void;
  onReview: () => void;
}

/* ───────────────────────── multiple choice (A B C D) ───────────────────────── */

function OptionList({
  branch,
  value,
  onChange,
}: {
  branch: Extract<Branch, { kind: "mcq" }>;
  value: string | number | string[] | undefined;
  onChange: (v: number) => void;
}) {
  const selected = typeof value === "number" ? value : -1;
  return (
    <div className="ltr" dir="ltr">
      <p className="font-display text-[18px] leading-8 font-medium text-ink sm:text-[20px]">
        {branch.prompt}
      </p>
      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
        {branch.options.map((opt, i) => {
          const active = selected === i;
          return (
            <button
              key={opt}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(i)}
              className={[
                "flex min-h-[56px] items-center gap-3 rounded-2xl border-2 px-3 py-3 text-start transition",
                active
                  ? "border-purple bg-lilac"
                  : "border-line bg-card hover:border-purple/60 hover:bg-lilac/50",
              ].join(" ")}
            >
              <span
                className={[
                  "grid h-9 w-9 shrink-0 place-items-center rounded-xl font-display text-[15px] font-semibold transition",
                  active ? "bg-purple text-white" : "bg-paper text-ink-soft",
                ].join(" ")}
              >
                {LETTERS[i]}
              </span>
              <span className="text-[16px] leading-6 font-semibold text-ink">{opt}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ───────────────────────── word order (tap to build) ───────────────────────── */

function OrderBox({
  branch,
  value,
  onChange,
}: {
  branch: Extract<Branch, { kind: "order" }>;
  value: string | number | string[] | undefined;
  onChange: (v: string[]) => void;
}) {
  // placedIdx stores indices into branch.chips that have been placed
  const placedIdx: number[] = Array.isArray(value)
    ? (value as string[]).reduce<number[]>((acc, word) => {
        const idx = branch.chips.findIndex(
          (c, i) => c === word && !acc.includes(i),
        );
        if (idx !== -1) acc.push(idx);
        return acc;
      }, [])
    : [];
  const placed: string[] = placedIdx.map((i) => branch.chips[i]);
  const poolIdx = branch.chips
    .map((_, i) => i)
    .filter((i) => !placedIdx.includes(i));

  const addChip = (chipIndex: number) => {
    onChange([...placed, branch.chips[chipIndex]]);
  };
  const removeChip = (pos: number) => {
    const next = [...placed];
    next.splice(pos, 1);
    onChange(next);
  };

  return (
    <div className="ltr" dir="ltr">
      <p className="font-display text-[18px] leading-8 font-medium text-ink sm:text-[20px]">
        {branch.prompt}
      </p>

      <div
        className={[
          "mt-3 flex min-h-[76px] flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed p-3",
          placed.length ? "border-purple/70 bg-lilac/60" : "border-line bg-paper",
        ].join(" ")}
      >
        {placed.length === 0 ? (
          <span dir="rtl" className="px-1 text-[14px] font-semibold text-ink-soft">
            اضغطي على الكلمات بالترتيب لبناء الجملة
          </span>
        ) : (
          placed.map((chip, pos) => (
            <button
              key={`placed-${pos}`}
              type="button"
              onClick={() => removeChip(pos)}
              className="rounded-xl border-2 border-purple bg-purple px-3 py-2 text-[15px] font-semibold text-white transition hover:bg-purple-deep"
            >
              {chip}
            </button>
          ))
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {poolIdx.map((chipIndex) => (
          <button
            key={`pool-${chipIndex}`}
            type="button"
            onClick={() => addChip(chipIndex)}
            data-pool-word={branch.chips[chipIndex]}
            className="rounded-xl border-2 border-line bg-card px-3 py-2 text-[15px] font-semibold text-ink transition hover:border-mint-deep hover:bg-mint/40"
          >
            {branch.chips[chipIndex]}
          </button>
        ))}
        {placed.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="ms-auto rounded-xl px-3 py-2 text-[14px] font-bold text-ink-soft underline-offset-4 transition hover:text-pink-deep hover:underline"
          >
            مسح
          </button>
        )}
      </div>
    </div>
  );
}

/* ───────────────────────────── vocabulary rows ───────────────────────────── */

function VocabRow({
  branch,
  value,
  onChange,
  n,
}: {
  branch: Extract<Branch, { kind: "text" }>;
  value: string | number | string[] | undefined;
  onChange: (v: string) => void;
  n: number;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-paper p-3 sm:flex-nowrap">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-pink/25 font-display text-[15px] font-semibold text-pink-deep">
        {n}
      </span>
      <span
        dir="rtl"
        className="flex-1 font-arabic text-[21px] leading-9 font-bold text-ink sm:text-[23px]"
      >
        {branch.ar}
      </span>
      <input
        dir="ltr"
        type="text"
        value={typeof value === "string" ? value : ""}
        onChange={(e) => onChange(e.target.value)}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        placeholder="English"
        aria-label={branch.ar}
        className="h-12 w-full rounded-xl border-2 border-line bg-card px-3 text-[16px] font-semibold text-ink placeholder:font-normal placeholder:text-ink-soft/70 focus:border-purple focus:outline-none sm:w-[46%] sm:min-w-[160px]"
      />
    </div>
  );
}

/* ───────────────────────────────── the screen ───────────────────────────────── */

export function ExamScreen({
  name,
  index,
  answers,
  soundOn,
  onToggleSound,
  onIndex,
  onAnswer,
  onReview,
}: Props) {
  const q: Question = EXAM[index];
  const answeredFlags = EXAM.map((item) => isQuestionAnswered(item, answers));
  const doneCount = answeredFlags.filter(Boolean).length;
  const isLast = index === EXAM.length - 1;
  const missing = EXAM.length - doneCount;

  const renderBranch = (i: number, branch: Branch) => {
    const key = branchKey(q.id, i);
    const value = answers[key];
    const wrapper = i === 0 ? "" : "mt-7";

    if (branch.kind === "mcq")
      return (
        <div key={key} className={wrapper}>
          <OptionList
            branch={branch}
            value={value}
            onChange={(v) => onAnswer(key, v)}
          />
        </div>
      );

    if (branch.kind === "order")
      return (
        <div key={key} className={wrapper}>
          <OrderBox
            branch={branch}
            value={value}
            onChange={(v) => onAnswer(key, v)}
          />
        </div>
      );

    return (
      <div key={key} className={i === 0 ? "" : "mt-3"}>
        <VocabRow
          branch={branch}
          value={value}
          n={i + 1}
          onChange={(v) => onAnswer(key, v)}
        />
      </div>
    );
  };

  return (
    <div className="relative z-10 mx-auto w-full max-w-3xl px-4 pt-4 pb-4">
      {/* header */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <SparkleDoodle className="h-4 w-4 shrink-0 text-pink" />
          <span className="ltr truncate font-display text-[14px] font-semibold text-ink sm:text-[15px]">
            {PAGE_TITLE}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span
            className="hidden max-w-[150px] truncate rounded-full border border-line bg-card px-3 py-1.5 text-[13px] font-bold text-ink-soft sm:block"
            title={name}
          >
            {name}
          </span>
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
      </div>

      {/* progress */}
      <div className="mb-4 rounded-3xl border border-line bg-card/90 px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[13px] font-bold text-ink">
            السؤال {index + 1} من {EXAM.length}
          </span>
          <span className="text-[13px] font-bold text-ink-soft">
            أجبتِ {doneCount} من {EXAM.length}
          </span>
        </div>
        <div className="mt-2.5 flex items-center gap-1.5">
          {EXAM.map((item, i) => {
            const current = i === index;
            const filled = answeredFlags[i];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onIndex(i)}
                aria-label={`السؤال ${i + 1}`}
                aria-current={current ? "step" : undefined}
                className="group flex-1 rounded-full py-2"
              >
                <span
                  className={[
                    "block h-2.5 rounded-full transition-all duration-300",
                    current
                      ? "bg-purple shadow-[0_0_0_4px_rgba(185,166,232,0.28)]"
                      : filled
                        ? "bg-mint-deep"
                        : "bg-line group-hover:bg-purple/40",
                  ].join(" ")}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* question card */}
      <article key={q.id} className="paper-card rise relative rounded-[28px] p-4 sm:p-7">
        <span className="tape" aria-hidden="true" />

        <div className="mb-4 flex items-start gap-2">
          <PencilDoodle className="mt-1 h-4 w-12 shrink-0" />
          <p className="text-[14px] leading-6 font-bold text-ink-soft">{q.instruction}</p>
        </div>

        {q.kind === "reading" && q.passage && (
          <div className="ltr mb-6 rounded-3xl border border-mint/70 bg-mint/25 p-4 sm:p-5" dir="ltr">
            <div className="mb-2 flex items-center gap-2 text-mint-deep">
              <BookDoodle className="h-5 w-6" />
              <StarDoodle className="h-3.5 w-3.5" />
            </div>
            {q.passage.map((p, i) => (
              <p
                key={i}
                className="mb-3 text-[16.5px] leading-8 text-ink last:mb-0 sm:text-[17.5px]"
              >
                {p}
              </p>
            ))}
          </div>
        )}

        {q.kind === "vocab" && (
          <p dir="rtl" className="mb-3 font-arabic text-[15px] text-ink-soft">
            خمس كلمات — لكل كلمة حقل مستقل.
          </p>
        )}

        <div>{q.branches.map((b, i) => renderBranch(i, b))}</div>
      </article>

      {/* navigation */}
      <div className="mt-5 flex items-center gap-3">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => onIndex(index - 1)}
          className="h-13 min-h-[52px] rounded-2xl border-2 border-line bg-card px-5 font-display text-[16px] font-medium text-ink transition hover:border-purple hover:bg-lilac disabled:cursor-not-allowed disabled:opacity-45"
        >
          السابق
        </button>
        <div className="flex-1" />
        {!isLast && (
          <button
            type="button"
            onClick={() => onIndex(index + 1)}
            className="h-13 min-h-[52px] rounded-2xl bg-purple px-7 font-display text-[16px] font-semibold text-white transition hover:bg-purple-deep"
          >
            التالي
          </button>
        )}
      </div>

      {isLast && (
        <div className="mt-4">
          <button
            type="button"
            onClick={onReview}
            className="h-16 w-full rounded-2xl bg-pink font-display text-[21px] font-semibold text-white shadow-[0_14px_26px_-18px_rgba(212,127,168,1)] transition hover:bg-pink-deep"
          >
            تسليم الاختبار
          </button>
          <p className="mt-2.5 text-center text-[13.5px] font-semibold text-ink-soft">
            {missing === 0
              ? "أجبتِ عن كل الأسئلة — راجعي إجاباتك ثم سلّمي."
              : `لديك ${missing} ${missing === 1 ? "سؤال" : "أسئلة"} لم تُجب بعد، ويمكنك المراجعة ثم التسليم في أي وقت.`}
          </p>
        </div>
      )}
    </div>
  );
}
