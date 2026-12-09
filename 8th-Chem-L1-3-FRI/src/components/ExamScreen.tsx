import { useEffect, useMemo, useRef } from "react";
import type { Branch, Question } from "@/data/questions";
import { OPTION_LETTERS } from "@/data/questions";
import { isAnswered, type AnswerMap } from "@/lib/scoring";
import { Rich, Chem } from "@/lib/rich";
import { Figure } from "./Figures";
import { ContactBar } from "./ContactBar";
import { SoundIcon } from "./StartScreen";

interface Props {
  name: string;
  questions: Question[];
  answers: AnswerMap;
  setAnswer: (id: string, value: unknown) => void;
  current: number;
  setCurrent: (i: number) => void;
  onSubmit: () => void;
  soundOn: boolean;
  onToggleSound: () => void;
}

const pad = (n: number) => String(n).padStart(2, "0");

export function ExamScreen({
  name,
  questions,
  answers,
  setAnswer,
  current,
  setCurrent,
  onSubmit,
  soundOn,
  onToggleSound,
}: Props) {
  const q = questions[current];
  const scrollRef = useRef<HTMLDivElement>(null);

  const stats = useMemo(() => {
    const all = questions.flatMap((x) => x.branches);
    const answered = all.filter((b) => isAnswered(b, answers[b.id])).length;
    const doneQuestions = questions.filter((x) => x.branches.every((b) => isAnswered(b, answers[b.id]))).length;
    return { answered, total: all.length, doneQuestions, totalQ: questions.length };
  }, [questions, answers]);

  useEffect(() => {
    scrollRef.current?.scrollTo?.({ top: 0, behavior: "smooth" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [current]);

  const pct = Math.round((stats.answered / stats.total) * 100);
  const qMax = q.branches.reduce((s, b) => s + b.mark, 0);
  const qDone = q.branches.filter((b) => isAnswered(b, answers[b.id])).length;

  const go = (i: number) => {
    if (i < 0 || i >= questions.length) return;
    setCurrent(i);
  };

  const scrollToBranch = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      {/* ================= شريط الجهاز العلوي ================= */}
      <header className="no-print sticky top-0 z-30 border-b border-line bg-card/96 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex flex-col">
            <span
              className="font-mono text-[13.5px] font-600 tracking-tight text-ink sm:text-[15px]"
              dir="ltr"
              style={{ direction: "ltr", unicodeBidi: "isolate" }}
            >
              Grade 8 – Chemistry Examination
            </span>
            <span className="micro mt-0.5 text-muted">Ten Questions · Thirty Branches</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden rounded-full border border-line bg-paper2 px-3 py-1.5 text-[13px] text-body sm:inline">
              {name}
            </span>
            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={soundOn}
              aria-label={soundOn ? "إيقاف الصوت" : "تشغيل الصوت"}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-azure hover:text-ink"
            >
              <SoundIcon on={soundOn} />
            </button>
          </div>
        </div>

        {/* شريط التقدم الأفقي */}
        <div className="h-[3px] w-full bg-line" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full bg-amber transition-[width] duration-200 ease-out" style={{ width: `${pct}%` }} />
        </div>
      </header>

      <div className="flex flex-1">
        {/* ================= السِلوس الجانبي (سطح المكتب) ================= */}
        <aside className="no-print relative hidden w-[92px] shrink-0 border-l border-line bg-paper2 lg:block">
          <div className="absolute left-0 top-0 h-full w-[3px] bg-line">
            <div
              className="absolute bottom-0 left-0 w-full bg-amber transition-[height] duration-200 ease-out"
              style={{ height: `${pct}%` }}
            />
          </div>

          <div className="flex h-full flex-col items-stretch gap-1 px-2 py-4">
            <span className="micro mb-2 text-center text-muted">Items</span>
            {questions.map((qq, i) => {
              const done = qq.branches.every((b) => isAnswered(b, answers[b.id]));
              const active = i === current;
              return (
                <button
                  key={qq.id}
                  type="button"
                  onClick={() => go(i)}
                  aria-current={active ? "step" : undefined}
                  aria-label={`السؤال ${i + 1}`}
                  className={`group relative flex flex-col items-center gap-1 rounded-lg py-2.5 transition-colors ${
                    active ? "bg-ink text-white" : "text-muted hover:bg-card hover:text-ink"
                  }`}
                >
                  <span className={`font-mono text-[14px] font-600 tnum ${active ? "text-white" : done ? "text-[#2F7A76]" : ""}`}>
                    {pad(i + 1)}
                  </span>
                  <span
                    className={`h-1 w-5 rounded-full ${active ? "bg-amber" : done ? "bg-teal" : "bg-line"}`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
            <div className="mt-auto text-center">
              <span className="font-mono text-[12px] tnum text-muted">{stats.doneQuestions}/{stats.totalQ}</span>
            </div>
          </div>
        </aside>

        {/* ================= عمود السؤال ================= */}
        <main className="min-w-0 flex-1" ref={scrollRef}>
          <div className="mx-auto w-full max-w-[840px] px-4 py-5 sm:px-6 lg:py-8">
            {/* شريط الترقيم للجوال */}
            <div className="no-print mb-4 lg:hidden">
              <div className="flex items-center justify-between gap-3">
                <span className="micro text-muted">Question {pad(current + 1)} / {pad(questions.length)}</span>
                <span className="font-mono text-[12px] tnum text-muted">
                  {stats.answered}/{stats.total} فرعاً
                </span>
              </div>
              <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1">
                {questions.map((qq, i) => {
                  const done = qq.branches.every((b) => isAnswered(b, answers[b.id]));
                  const active = i === current;
                  return (
                    <button
                      key={qq.id}
                      type="button"
                      onClick={() => go(i)}
                      aria-label={`السؤال ${i + 1}`}
                      className={`h-9 min-w-9 shrink-0 rounded-md border px-2 font-mono text-[13px] tnum transition-colors ${
                        active
                          ? "border-ink bg-ink text-white"
                          : done
                            ? "border-teal/60 bg-teal/10 text-ink"
                            : "border-line bg-card text-muted"
                      }`}
                    >
                      {pad(i + 1)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* شريط فروع السؤال */}
            <div className="no-print mb-3 flex flex-wrap items-center gap-2">
              <span className="micro text-muted">Branches</span>
              {q.branches.map((b, i) => {
                const done = isAnswered(b, answers[b.id]);
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => scrollToBranch(b.id)}
                    className={`flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[12px] transition-colors ${
                      done ? "border-teal/50 bg-teal/10 text-ink" : "border-line bg-card text-muted hover:border-azure"
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${done ? "bg-teal" : "bg-line"}`} />
                    {current + 1}.{i + 1}
                  </button>
                );
              })}
              <span className="ms-auto font-mono text-[12px] tnum text-muted">
                {qDone}/{q.branches.length} · {qMax} marks
              </span>
            </div>

            {/* بطاقة السؤال */}
            <article className="card p-4 sm:p-6">
              <div className="border-b border-line pb-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <span className="micro text-ink">Question {pad(current + 1)}</span>
                    {q.stimulus && (
                      <p className="mt-2 text-[16px] font-600 leading-8 text-body">
                        <Rich text={q.stimulus} />
                      </p>
                    )}
                  </div>
                  <div className="shrink-0 rounded-lg border border-line bg-paper2 px-3 py-2 text-center">
                    <div className="micro text-muted">Mark</div>
                    <div className="font-mono text-[16px] font-600 tnum text-ink">{qMax}</div>
                  </div>
                </div>
              </div>

              {q.figure && (
                <div className="mt-4">
                  <Figure id={q.figure} />
                </div>
              )}

              <div className="divide-y divide-line">
                {q.branches.map((b, i) => (
                  <BranchBlock
                    key={b.id}
                    branch={b}
                    label={`${current + 1}.${i + 1}`}
                    value={answers[b.id]}
                    onChange={(v) => setAnswer(b.id, v)}
                  />
                ))}
              </div>
            </article>

            {/* شريط التنقل والتسليم */}
            <div className="no-print mt-5 rounded-xl border border-line bg-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => go(current - 1)}
                    disabled={current === 0}
                    className="rounded-[10px] border border-line bg-paper2 px-4 py-2.5 text-[14px] font-600 text-body transition-colors hover:border-azure disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    السؤال السابق
                  </button>
                  <button
                    type="button"
                    onClick={() => go(current + 1)}
                    disabled={current === questions.length - 1}
                    className="rounded-[10px] border border-line bg-paper2 px-4 py-2.5 text-[14px] font-600 text-body transition-colors hover:border-azure disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    السؤال التالي
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <span className="hidden font-mono text-[12.5px] tnum text-muted sm:inline">
                    {stats.answered}/{stats.total} مجاب
                  </span>
                  <span className="hidden h-5 w-px bg-line sm:inline-block" />
                  <button
                    type="button"
                    onClick={onSubmit}
                    className="rounded-[10px] bg-amber px-6 py-2.5 text-[15px] font-700 text-inkdeep transition-[filter] hover:brightness-95"
                  >
                    تسليم الاختبار
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      <ContactBar />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* مُدخلات الفروع                                                      */
/* ------------------------------------------------------------------ */

function BranchBlock({
  branch,
  label,
  value,
  onChange,
}: {
  branch: Branch;
  label: string;
  value: unknown;
  onChange: (v: unknown) => void;
}) {
  return (
    <section id={branch.id} className="scroll-mt-28 py-5 first:pt-5">
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <span className="font-mono text-[12.5px] font-600 tnum text-ink">فرع {label}</span>
        <span className="micro text-muted">{branch.mark} marks</span>
      </div>

      <p className="text-[15.5px] leading-8 text-body">
        <Rich text={branch.prompt} />
      </p>

      {branch.figure && (
        <div className="mt-4 max-w-[280px]">
          <Figure id={branch.figure} />
        </div>
      )}

      <BranchControl branch={branch} value={value} onChange={onChange} />
    </section>
  );
}

function BranchControl({ branch, value, onChange }: { branch: Branch; value: unknown; onChange: (v: unknown) => void }) {
  switch (branch.kind) {
    case "mcq": {
      const sel = typeof value === "number" ? value : -1;
      return (
        <div className="mt-4 grid gap-2.5">
          {branch.options.map((opt, i) => {
            const active = sel === i;
            return (
              <button
                key={i}
                type="button"
                onClick={() => onChange(i)}
                aria-pressed={active}
                className={`flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-right transition-colors ${
                  active ? "border-azure bg-azure/8" : "border-line bg-card hover:border-azure/60 hover:bg-paper2"
                }`}
              >
                <span
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-[13px] font-600 ${
                    active ? "bg-ink text-white" : "border border-line bg-paper2 text-muted"
                  }`}
                >
                  {OPTION_LETTERS[i]}
                </span>
                <span className="flex-1 text-[15px] leading-7 text-body">
                  <Rich text={opt} />
                </span>
              </button>
            );
          })}
        </div>
      );
    }

    case "tf": {
      const obj = (value ?? {}) as { j?: boolean | null; c?: string };
      const j = obj.j ?? null;
      const c = obj.c ?? "";
      return (
        <div className="mt-4">
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => onChange({ j: true, c })}
              aria-pressed={j === true}
              className={`flex-1 rounded-xl border px-4 py-3 text-[15px] font-600 transition-colors ${
                j === true ? "border-azure bg-azure/8 text-ink" : "border-line bg-card text-body hover:border-azure/60"
              }`}
            >
              صواب
            </button>
            <button
              type="button"
              onClick={() => onChange({ j: false, c })}
              aria-pressed={j === false}
              className={`flex-1 rounded-xl border px-4 py-3 text-[15px] font-600 transition-colors ${
                j === false ? "border-azure bg-azure/8 text-ink" : "border-line bg-card text-body hover:border-azure/60"
              }`}
            >
              خطأ
            </button>
          </div>
          <label className="mt-3 block">
            <span className="micro mb-1.5 block text-muted">التصحيح — إن كانت العبارتان خاطئة</span>
            <textarea
              value={c}
              onChange={(e) => onChange({ j, c: e.target.value })}
              rows={2}
              placeholder="اكتب التصحيح هنا"
              className="field resize-y"
            />
          </label>
        </div>
      );
    }

    case "number": {
      const v = typeof value === "string" ? value : "";
      return (
        <div className="mt-4 flex items-center gap-3">
          <input
            type="text"
            inputMode="numeric"
            value={v}
            onChange={(e) => onChange(e.target.value)}
            placeholder="؟"
            aria-label="الإجابة الرقمية"
            className="field tnum w-28 text-center font-mono text-[17px]"
            dir="ltr"
            style={{ direction: "ltr", unicodeBidi: "isolate" }}
          />
          <span className="text-[14px] text-muted">أدخل عدداً صحيحاً</span>
        </div>
      );
    }

    case "numbers": {
      const arr = Array.isArray(value) ? (value as string[]) : [];
      return (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {branch.fields.map((f, i) => (
            <label key={f.label} className="block rounded-xl border border-line bg-paper2 px-3 py-2.5">
              <span className="block text-[13.5px] text-muted">{f.label}</span>
              <input
                type="text"
                inputMode="numeric"
                value={arr[i] ?? ""}
                onChange={(e) => {
                  const next = branch.fields.map((_, k) => arr[k] ?? "");
                  next[i] = e.target.value;
                  onChange(next);
                }}
                placeholder="؟"
                className="field tnum mt-1.5 text-center font-mono text-[17px]"
                dir="ltr"
                style={{ direction: "ltr", unicodeBidi: "isolate" }}
              />
            </label>
          ))}
        </div>
      );
    }

    case "short": {
      const v = typeof value === "string" ? value : "";
      return (
        <label className="mt-4 block">
          <span className="micro mb-1.5 block text-muted">إجابتك</span>
          <textarea
            value={v}
            onChange={(e) => onChange(e.target.value)}
            rows={2}
            placeholder="اكتب إجابتك هنا"
            className="field resize-y"
          />
        </label>
      );
    }

    case "formula": {
      const arr = Array.isArray(value) ? (value as (string | null)[]) : [];
      let blankIdx = -1;
      return (
        <div className="mt-4">
          <div
            className="flex flex-wrap items-end justify-center gap-x-2 gap-y-3 rounded-xl border border-line bg-paper2 px-4 py-5"
            dir="ltr"
            style={{ direction: "ltr", unicodeBidi: "isolate" }}
          >
            {branch.parts.map((p, i) => {
              if (p === null) {
                blankIdx += 1;
                const k = blankIdx;
                return (
                  <input
                    key={i}
                    type="text"
                    inputMode="numeric"
                    value={arr[k] ?? ""}
                    onChange={(e) => {
                      const next = branch.blanks.map((_, x) => arr[x] ?? "");
                      next[k] = e.target.value;
                      onChange(next);
                    }}
                    aria-label={`الرقم السفلي ${k + 1}`}
                    className="field tnum w-14 py-1.5 text-center font-mono text-[19px] font-600"
                    placeholder="؟"
                  />
                );
              }
              return (
                <span key={i} className="pb-1 text-[26px]">
                  <Chem tex={`\\mathrm{${p}}`} />
                </span>
              );
            })}
          </div>
          <p className="mt-2 text-center text-[13px] text-muted">أدخل الرقمين السفليين في المحايين.</p>
        </div>
      );
    }

    case "match": {
      const arr = Array.isArray(value) ? (value as (number | null)[]) : [];
      return (
        <div className="mt-4 space-y-2.5">
          {branch.items.map((it, i) => (
            <div
              key={i}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-card px-3.5 py-3"
            >
              <span className="text-[17px]">
                <Rich text={it.label} />
              </span>
              <div className="flex flex-wrap gap-2">
                {branch.choices.map((choice, ci) => {
                  const active = arr[i] === ci;
                  return (
                    <button
                      key={ci}
                      type="button"
                      onClick={() => {
                        const next = branch.items.map((_, k) => (arr[k] === null || arr[k] === undefined ? null : (arr[k] as number)));
                        next[i] = ci;
                        onChange(next);
                      }}
                      aria-pressed={active}
                      className={`rounded-lg border px-3 py-2 text-[13.5px] font-500 transition-colors ${
                        active ? "border-azure bg-azure/8 text-ink" : "border-line bg-paper2 text-muted hover:border-azure/60 hover:text-body"
                      }`}
                    >
                      {choice}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      );
    }

    default:
      return null;
  }
}
