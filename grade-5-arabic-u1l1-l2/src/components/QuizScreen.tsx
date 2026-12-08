import type { Branch, Question } from "../data/questions";
import { BRANCH_LETTER } from "../data/questions";
import { isAnswered } from "../lib/grade";
import { kindLabel } from "../lib/report";
import {
  ArrowIcon,
  CheckIcon,
  CrossIcon,
  DotIcon,
  FishMark,
  SparkMark,
} from "./art";
import { SoundButton } from "./StartScreen";

interface Props {
  studentName: string;
  questions: Question[];
  answers: Record<string, any>;
  current: number;
  onCurrent: (i: number) => void;
  onAnswer: (qid: string, value: any) => void;
  /** يفتح شاشة مراجعة الإجابات قبل التسليم (لا تسليم مباشر من هنا). */
  onReview: () => void;
  muted: boolean;
  onToggleMute: () => void;
}

const KIND_TINT: Record<string, string> = {
  sentenceType: "bg-violet text-white",
  mcq: "bg-rose text-white",
  irab: "bg-mintdeep text-white",
  classify: "bg-butter text-ink",
  fill: "bg-violetdeep text-white",
  trueFalse: "bg-rose text-white",
};

export default function QuizScreen({
  studentName,
  questions,
  answers,
  current,
  onCurrent,
  onAnswer,
  onReview,
  muted,
  onToggleMute,
}: Props) {
  const q = questions[current];
  const flags = questions.map((qq) => isAnswered(qq, answers[qq.id]));
  const doneCount = flags.filter(Boolean).length;
  const last = current === questions.length - 1;
  const first = current === 0;

  const sub = (key: string, val: any) =>
    onAnswer(q.id, { ...(answers[q.id] ?? {}), [key]: val });

  return (
    <div className="min-h-screen">
      {/* ================= شريط علوي ================= */}
      <header className="no-print sticky top-0 z-30 border-b border-edge bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <FishMark className="hidden h-7 w-9 shrink-0 sm:block" />
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-display text-[15px] font-bold text-ink sm:text-[17px]">
              اختبار اللغة العربية – الصف الخامس
            </h1>
            <div className="mt-1 flex items-center gap-2">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-edge">
                <div
                  className="h-full rounded-full transition-[width] duration-500"
                  style={{
                    backgroundImage:
                      "linear-gradient(to left, #E9A8C7 0%, #B9A6E8 50%, #A8DCCB 100%)",
                    width: `${Math.round((doneCount / questions.length) * 100)}%`,
                  }}
                />
              </div>
              <span className="ltr tnum shrink-0 text-[12.5px] font-semibold text-ink2">
                {doneCount} / {questions.length}
              </span>
            </div>
          </div>
          <span className="hidden max-w-[180px] truncate rounded-full border border-edge bg-white px-3 py-1.5 text-[13px] font-medium text-ink2 md:inline">
            {studentName}
          </span>
          <SoundButton muted={muted} onClick={onToggleMute} />
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 pt-6 pb-4 lg:grid-cols-[210px_1fr]">
        {/* ================= الرفّ الجانبي (هامش الكرّاسة) ================= */}
        <aside className="no-print hidden lg:block">
          <div className="sticky top-[92px]">
            <p className="mb-3 px-1 text-[12.5px] font-bold tracking-wide text-ink2">
              أسئلة الاختبار
            </p>
            <ol className="space-y-2">
              {questions.map((qq, i) => {
                const active = i === current;
                const filled = flags[i];
                return (
                  <li key={qq.id}>
                    <button
                      type="button"
                      onClick={() => onCurrent(i)}
                      title={qq.instruction}
                      aria-current={active ? "step" : undefined}
                      className={
                        "tab-cut flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-right transition " +
                        (active
                          ? "border-violet bg-lilac"
                          : "border-edge bg-white hover:border-violet/70")
                      }
                    >
                      <span
                        className={
                          "ltr tnum flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-display text-[15px] font-bold " +
                          (active ? "bg-violetdeep text-white" : "bg-edge text-ink2")
                        }
                      >
                        {i + 1}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-ink">
                        {kindLabel(qq.kind)}
                      </span>
                      <span
                        className={
                          "flex h-5 w-5 shrink-0 items-center justify-center " +
                          (filled ? "text-mintdeep" : "text-rose/70")
                        }
                      >
                        {filled ? (
                          <CheckIcon className="h-5 w-5 anim-pop" />
                        ) : (
                          <DotIcon className="h-5 w-5" />
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <p className="mt-4 px-1 text-[12px] leading-6 text-ink2">
              الدائرة الممتلئة تعني أن السؤال أُجيب عنه كاملاً. لا يُعرض أي
              تصحيح قبل التسليم.
            </p>
          </div>
        </aside>

        {/* ================= بطاقة السؤال ================= */}
        <section className="min-w-0">
          {/* شريط أفقي للجوال */}
          <div className="no-print -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:hidden">
            {questions.map((qq, i) => {
              const active = i === current;
              const filled = flags[i];
              return (
                <button
                  key={qq.id}
                  type="button"
                  onClick={() => onCurrent(i)}
                  aria-label={`السؤال ${i + 1}`}
                  className={
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border font-display text-[15px] font-bold transition " +
                    (active
                      ? "border-violet bg-violetdeep text-white"
                      : filled
                        ? "border-mint bg-mint/40 text-ink"
                        : "border-edge bg-white text-ink2")
                  }
                >
                  <span className="ltr tnum">{i + 1}</span>
                </button>
              );
            })}
          </div>

          <article
            key={q.id}
            className="sheet anim-q rounded-[24px] border border-edge bg-white p-5 sm:p-7"
          >
            <div className="flex items-start gap-4">
              <span
                className={
                  "tab-cut flex h-12 w-12 shrink-0 items-center justify-center font-display text-[21px] font-extrabold " +
                  (KIND_TINT[q.kind] ?? "bg-violet text-white")
                }
              >
                <span className="ltr tnum">{current + 1}</span>
              </span>
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-lilac px-2.5 py-1 text-[12px] font-bold text-violetdeep">
                    {kindLabel(q.kind)}
                  </span>
                  <span className="rounded-full bg-edge px-2.5 py-1 text-[12px] font-bold text-ink2">
                    <span className="ltr tnum">{q.marks}</span> درجات · ثلاثة فروع
                  </span>
                </div>
                <p className="text-[15.5px] leading-8 font-medium text-ink">
                  {q.instruction}
                </p>
              </div>
            </div>

            {q.sentence && (
              <div className="mt-5 rounded-2xl border-2 border-dashed border-rose/60 bg-lilac/60 px-4 py-5 text-center">
                <p className="font-arabic text-[27px] leading-[2.2] font-bold text-ink sm:text-[31px]">
                  {q.sentence}
                </p>
              </div>
            )}

            <div className="mt-5 border-t border-dashed border-edge pt-5">
              <Branches q={q} value={answers[q.id]} sub={sub} />
            </div>
          </article>

          {/* ================= التنقل والتسليم ================= */}
          <div className="no-print mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              disabled={first}
              onClick={() => onCurrent(current - 1)}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-edge bg-white px-5 py-3 text-[15px] font-semibold text-ink transition enabled:hover:border-violet disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowIcon className="h-4 w-4 rotate-180" />
              السابق
            </button>

            <button
              type="button"
              onClick={onReview}
              className="order-first inline-flex items-center justify-center gap-2 rounded-full bg-rose px-8 py-3.5 font-display text-[17px] font-bold text-white transition hover:bg-rosedeep sm:order-none"
            >
              مراجعة الإجابات قبل التسليم
            </button>

            <button
              type="button"
              disabled={last}
              onClick={() => onCurrent(current + 1)}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-edge bg-white px-5 py-3 text-[15px] font-semibold text-ink transition enabled:hover:border-violet disabled:cursor-not-allowed disabled:opacity-40"
            >
              التالي
              <ArrowIcon className="h-4 w-4" />
            </button>
          </div>

          <p className="no-print mt-3 text-center text-[13px] text-ink2">
            تُحفظ إجاباتكِ تلقائياً، وستعود إلى مكانكِ لو حدّثتِ الصفحة.
          </p>
        </section>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* عرض الفروع الثلاثة: أ، ب، ج                                        */
/* ------------------------------------------------------------------ */
function Branches({
  q,
  value,
  sub,
}: {
  q: Question;
  value: any;
  sub: (k: string, v: any) => void;
}) {
  return (
    <div className="space-y-4">
      {q.branches.map((b) => (
        <BranchBlock key={b.key} b={b} value={value} sub={sub} />
      ))}
    </div>
  );
}

function BranchBlock({
  b,
  value,
  sub,
}: {
  b: Branch;
  value: any;
  sub: (k: string, v: any) => void;
}) {
  return (
    <div className="rounded-2xl border border-edge bg-paper/60 p-4">
      <div className="mb-3 flex flex-wrap items-center gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violetdeep font-display text-[15px] font-bold text-white">
          {BRANCH_LETTER[b.key]}
        </span>
        <span className="text-[13.5px] font-bold text-ink2">
          {kindLabel(b.kind)}
        </span>
        <span className="ms-auto rounded-full border border-edge bg-white px-2.5 py-0.5 text-[12.5px] font-bold text-ink2">
          <span className="ltr tnum">{b.marks}</span> درجات
        </span>
      </div>
      <BranchBody b={b} value={value} sub={sub} />
    </div>
  );
}

function BranchBody({
  b,
  value,
  sub,
}: {
  b: Branch;
  value: any;
  sub: (k: string, v: any) => void;
}) {
  switch (b.kind) {
    /* ---------- اختيار من متعدد ---------- */
    case "mcq":
      return (
        <div>
          <p className="mb-3 font-arabic text-[22px] leading-[1.9] font-bold text-ink">
            {b.stem}
          </p>
          <div className="space-y-2.5">
            {(b.choices ?? []).map((c) => {
              const on = value?.[b.key] === c.key;
              return (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => sub(b.key, c.key)}
                  aria-pressed={on}
                  className={
                    "flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-right transition " +
                    (on
                      ? "border-violet bg-lilac"
                      : "border-edge bg-white hover:border-violet/70")
                  }
                >
                  <span
                    className={
                      "ltr flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-display text-[15px] font-bold " +
                      (on
                        ? "border-violet bg-violetdeep text-white"
                        : "border-edge bg-paper text-ink2")
                    }
                  >
                    {c.key}
                  </span>
                  <span className="font-arabic text-[22px] leading-[1.9] text-ink">
                    {c.text}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      );

    /* ---------- تحديد نوع الجملة ---------- */
    case "sentenceType":
      return (
        <div>
          <p className="mb-3 font-arabic text-[23px] leading-[2] text-ink">
            {b.sentence}
          </p>
          <div className="flex flex-wrap gap-2.5">
            {(b.options ?? []).map((opt) => {
              const sel = value?.[b.key] === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => sub(b.key, opt)}
                  aria-pressed={sel}
                  className={
                    "rounded-full border px-5 py-2 text-[15px] font-bold transition " +
                    (sel
                      ? opt === "اسمية"
                        ? "border-violetdeep bg-violetdeep text-white"
                        : "border-mintdeep bg-mintdeep text-white"
                      : "border-edge bg-white text-ink2 hover:border-violet")
                  }
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      );

    /* ---------- تصنيف ---------- */
    case "classify":
      return (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-arabic text-[25px] font-bold text-ink">
            {b.word}
          </span>
          <div className="flex flex-wrap gap-2.5">
            {["قطع", "وصل"].map((opt) => {
              const sel = value?.[b.key] === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => sub(b.key, opt)}
                  aria-pressed={sel}
                  className={
                    "rounded-full border px-5 py-2 text-[15px] font-bold transition " +
                    (sel
                      ? opt === "قطع"
                        ? "border-rosedeep bg-rose text-white"
                        : "border-violetdeep bg-violetdeep text-white"
                      : "border-edge bg-white text-ink2 hover:border-violet")
                  }
                >
                  {opt === "قطع" ? "همزة قطع" : "همزة وصل"}
                </button>
              );
            })}
          </div>
        </div>
      );

    /* ---------- إكمال فراغ ---------- */
    case "fill": {
      const isPair = !b.after || b.after.trim().length === 0;
      if (isPair) {
        return (
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-xl border border-edge bg-white px-4 py-2 font-arabic text-[23px] font-bold text-ink">
              {b.before}
            </span>
            <span className="text-violetdeep">←</span>
            <input
              dir="rtl"
              spellCheck={false}
              autoComplete="off"
              value={value?.[b.key] ?? ""}
              onChange={(e) => sub(b.key, e.target.value)}
              placeholder="اكتبي المصدر"
              aria-label={`أكملي: ${b.before}`}
              className="write-line min-w-0 flex-1 rounded-lg bg-transparent px-2 pt-1 pb-1.5 font-arabic text-[23px] text-ink placeholder:font-body placeholder:text-[15px] placeholder:text-ink2/60"
            />
          </div>
        );
      }
      const isDots = /^[….\s]+$/.test(b.before ?? "");
      return (
        <p className="font-arabic text-[23px] leading-[2.4] text-ink">
          {!isDots && <span>{b.before} </span>}
          <input
            dir="rtl"
            spellCheck={false}
            autoComplete="off"
            value={value?.[b.key] ?? ""}
            onChange={(e) => sub(b.key, e.target.value)}
            aria-label="اكتب الكلمة الناقصة"
            placeholder="………"
            className="write-line mx-1 inline-block w-[9.5rem] rounded-lg bg-transparent px-1.5 pt-0.5 pb-1 text-center font-arabic text-[22px] font-bold text-ink placeholder:font-normal placeholder:text-ink2/50"
          />
          <span> {b.after}</span>
        </p>
      );
    }

    /* ---------- الإعراب ---------- */
    case "irab":
      return (
        <div className="space-y-3.5">
          {(b.irabWords ?? []).map((w, wi) => (
            <div
              key={w.word}
              className="rounded-xl border border-edge bg-white p-3.5"
            >
              <div className="mb-1.5 flex items-center gap-2">
                <span className="ltr tnum flex h-6 w-6 items-center justify-center rounded-md bg-mint/60 text-[12px] font-bold text-ink">
                  {wi + 1}
                </span>
                <span className="font-arabic text-[24px] font-bold text-ink">
                  {w.word}
                </span>
              </div>
              <input
                dir="rtl"
                spellCheck={false}
                autoComplete="off"
                value={value?.[w.word] ?? ""}
                onChange={(e) => sub(w.word, e.target.value)}
                placeholder="إعراب الكلمة…"
                aria-label={`إعراب ${w.word}`}
                className="write-line w-full rounded-lg bg-transparent px-1.5 pt-1 pb-1.5 font-arabic text-[20px] leading-8 text-ink placeholder:font-body placeholder:text-[14.5px] placeholder:text-ink2/60"
              />
            </div>
          ))}
        </div>
      );

    /* ---------- صحيح / خطأ مع التصحيح ---------- */
    case "trueFalse": {
      const st = value?.[b.key] ?? {};
      return (
        <div>
          <p className="mb-3 font-arabic text-[22px] leading-[2] text-ink">
            {b.text}
          </p>
          <div className="flex flex-wrap gap-2.5">
            {["صحيح", "خطأ"].map((opt) => {
              const sel = st.verdict === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => sub(b.key, { ...st, verdict: opt, correction: undefined })}
                  aria-pressed={sel}
                  className={
                    "inline-flex items-center gap-2 rounded-full border px-5 py-2 text-[15px] font-bold transition " +
                    (sel
                      ? opt === "صحيح"
                        ? "border-mintdeep bg-mintdeep text-white"
                        : "border-rosedeep bg-rose text-white"
                      : "border-edge bg-white text-ink2 hover:border-violet")
                  }
                >
                  {opt === "صحيح" ? (
                    <CheckIcon className="h-4 w-4" />
                  ) : (
                    <CrossIcon className="h-4 w-4" />
                  )}
                  {opt}
                </button>
              );
            })}
          </div>

          {st.verdict === "خطأ" && b.corrections && (
            <div className="mt-4 border-t border-dashed border-edge pt-3">
              <p className="mb-2.5 text-[14px] font-bold text-violetdeep">
                اختاري التصحيح الصحيح:
              </p>
              <div className="space-y-2.5">
                {b.corrections.map((c) => {
                  const on = st.correction === c.key;
                  return (
                    <button
                      key={c.key}
                      type="button"
                      onClick={() => sub(b.key, { ...st, correction: c.key })}
                      aria-pressed={on}
                      className={
                        "flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-right transition " +
                        (on
                          ? "border-violet bg-lilac"
                          : "border-edge bg-white hover:border-violet/70")
                      }
                    >
                      <span
                        className={
                          "ltr flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-display text-[13.5px] font-bold " +
                          (on
                            ? "border-violet bg-violetdeep text-white"
                            : "border-edge bg-paper text-ink2")
                        }
                      >
                        {c.key}
                      </span>
                      <span className="font-arabic text-[19px] leading-[1.9] text-ink">
                        {c.text}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      );
    }

    default:
      return (
        <p className="flex items-center gap-2 text-ink2">
          <SparkMark className="h-4 w-4 text-butter" />
          لا يوجد محتوى لهذا الفرع.
        </p>
      );
  }
}
