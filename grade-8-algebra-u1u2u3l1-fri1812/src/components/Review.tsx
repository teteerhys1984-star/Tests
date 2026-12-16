import type { Branch, BranchKey, Part, PartKey, Question, QuestionMeta } from "../data/types";
import { branchMarks, questionMarks } from "../data/questions";
import type { Answers, BranchResult, PartResult, QuestionResult } from "../lib/grade";
import { fmtMarks } from "../lib/grade";
import { parseExpr, toTeX } from "../lib/mathExpr";
import { MathText, Tex } from "./Tex";
import { IconBook } from "./Icons";

const LETTERS = "ABCD";

function StatusPill({ status }: { status: "empty" | "correct" | "partial" | "wrong" }) {
  const map = {
    correct: ["bg-mint-100 text-[#067a5e]", "صحيح كاملاً"],
    partial: ["bg-sun-100 text-[#8a5a00]", "علامة جزئية"],
    wrong: ["bg-coral-100 text-[#b4233f]", "خاطئ"],
    empty: ["bg-ink-100 text-ink-700", "غير مجاب"],
  } as const;
  const [cls, txt] = map[status];
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${cls}`}>{txt}</span>;
}

function StudentAnswer({ part, raw }: { part: Part; raw: string }) {
  if (!raw.trim()) return <span className="text-ink-700">— لا توجد إجابة</span>;
  if (part.kind === "mcq") {
    const i = LETTERS.indexOf(raw);
    return (
      <span className="flex items-start gap-2">
        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-ink-100 text-sm font-bold" dir="ltr">
          {raw}
        </span>
        <span className="min-w-0">{i >= 0 && part.options ? <MathText text={part.options[i]} /> : null}</span>
      </span>
    );
  }
  const p = parseExpr(raw, !!part.symbolic);
  return (
    <span className="flex flex-wrap items-center gap-2">
      <code dir="ltr" className="rounded bg-ink-50 px-2 py-0.5 text-sm">
        {raw}
      </code>
      {p.ok && <Tex tex={toTeX(p.ast)} />}
    </span>
  );
}

function CorrectAnswer({ part, k }: { part: Part; k: PartKey }) {
  if (part.kind === "mcq" && k.correct) {
    const i = LETTERS.indexOf(k.correct);
    return (
      <div>
        <span className="flex items-start gap-2">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-mint-500 text-sm font-bold text-ink-950" dir="ltr">
            {k.correct}
          </span>
          <span className="min-w-0">
            <MathText text={part.options![i]} />
          </span>
        </span>
        <div className="mt-1 text-sm text-ink-700">
          <MathText text={k.show} />
        </div>
      </div>
    );
  }
  return <MathText text={k.show} />;
}

function PartRow({ part, k, res, answers }: { part: Part; k: PartKey; res?: PartResult; answers?: Answers }) {
  const raw = answers ? answers[part.id] ?? "" : "";
  return (
    <div className="rounded-xl border border-ink-100 bg-white p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 font-semibold">{part.label ? <MathText text={part.label} /> : "الإجابة"}</div>
        {res ? (
          <span className="shrink-0 rounded-lg bg-ink-900 px-2.5 py-1 text-sm font-bold text-white" dir="rtl">
            {res.earned} / {res.marks}
          </span>
        ) : (
          <span className="tag shrink-0 bg-sun-100">{fmtMarks(part.marks)}</span>
        )}
      </div>
      <div className="mt-2 grid gap-2 text-[0.98rem] md:grid-cols-2">
        {answers && (
          <div className="rounded-lg bg-ink-50 p-2.5">
            <div className="mb-1 text-xs font-bold text-ink-700">إجابة الطالب</div>
            <StudentAnswer part={part} raw={raw} />
          </div>
        )}
        <div className={`rounded-lg bg-mint-100/60 p-2.5 ${answers ? "" : "md:col-span-2"}`}>
          <div className="mb-1 text-xs font-bold text-[#067a5e]">الإجابة الصحيحة</div>
          <CorrectAnswer part={part} k={k} />
        </div>
      </div>
      <div className="mt-2 text-sm text-ink-700">
        <span className="font-bold">معيار العلامة: </span>
        <MathText text={k.rubric} />
      </div>
      {res?.note && <div className="mt-1 text-sm font-semibold text-[#8a5a00]">ملاحظة: {res.note}</div>}
    </div>
  );
}

function BranchReview({
  b,
  bk,
  keys,
  res,
  answers,
  teacher,
}: {
  b: Branch;
  bk: BranchKey;
  keys: Record<string, PartKey>;
  res?: BranchResult;
  answers?: Answers;
  teacher?: boolean;
}) {
  return (
    <section className="rounded-2xl border border-ink-100 bg-ink-50/60 p-3.5 sm:p-4" id={`rv-${b.id}`}>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-ink-800 font-bold text-white">{b.letter}</span>
        <span className="font-bold">الفرع ({b.letter})</span>
        {res ? (
          <>
            <span className="rounded-lg bg-ink-900 px-2.5 py-1 text-sm font-bold text-white">
              {res.earned} / {res.max}
            </span>
            <StatusPill status={res.status} />
          </>
        ) : (
          <span className="tag bg-sun-100">{fmtMarks(branchMarks(b))}</span>
        )}
      </div>
      <div className="mb-3 leading-8">
        <MathText text={b.prompt} />
      </div>
      <div className="space-y-2.5">
        {b.parts.map((p) => (
          <PartRow key={p.id} part={p} k={keys[p.id]} res={res?.parts.find((x) => x.partId === p.id)} answers={answers} />
        ))}
      </div>

      <div className="mt-3 grid gap-2.5 lg:grid-cols-2">
        <div className="rounded-xl bg-white p-3 lg:col-span-2">
          <div className="mb-1 font-bold text-ink-900">الحل خطوة بخطوة</div>
          <ol className="list-decimal space-y-1.5 pr-6 leading-8">
            {bk.solution.map((s, i) => (
              <li key={i}>
                <MathText text={s} />
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-xl bg-white p-3">
          <div className="mb-1 font-bold text-ink-900">القاعدة المستخدمة</div>
          <MathText text={bk.rule} />
        </div>
        <div className="rounded-xl bg-white p-3">
          <div className="mb-1 font-bold text-ink-900">أخطاء شائعة متوقعة</div>
          <ul className="list-disc space-y-1 pr-5">
            {bk.mistakes.map((m, i) => (
              <li key={i}>
                <MathText text={m} />
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl bg-white p-3">
          <div className="mb-1 font-bold text-ink-900">معايير العلامات الجزئية</div>
          <ul className="list-disc space-y-1 pr-5">
            {bk.partial.map((m, i) => (
              <li key={i}>
                <MathText text={m} />
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl bg-white p-3">
          <div className="mb-1 font-bold text-ink-900">إجابات بديلة مقبولة</div>
          {bk.alts.length ? (
            <ul className="list-disc space-y-1 pr-5">
              {bk.alts.map((m, i) => (
                <li key={i}>
                  <MathText text={m} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-700">تُقبل كل صورة مكافئة رياضياً للإجابة الصحيحة (كسر/عدد عشري دقيق/ترتيب مختلف للحدود).</p>
          )}
        </div>
        {teacher && (
          <div className="rounded-xl bg-white p-3 lg:col-span-2">
            <div className="mb-1 font-bold text-ink-900">المهارة المستهدفة</div>
            <MathText text={bk.skill} />
          </div>
        )}
      </div>
    </section>
  );
}

export function SourceBox({ meta }: { meta: QuestionMeta }) {
  return (
    <div className="rounded-xl border border-sky-500/40 bg-sky-500/5 p-3.5 text-[0.95rem] leading-7">
      <div className="mb-2 flex items-center gap-2 font-bold text-ink-900">
        <IconBook width={18} height={18} /> المصدر والمرجع
      </div>
      <dl className="grid gap-x-4 gap-y-1.5 sm:grid-cols-[9rem_1fr]">
        <dt className="font-semibold text-ink-700">الوحدة</dt>
        <dd>{meta.unitTitle}</dd>
        <dt className="font-semibold text-ink-700">رقم الدرس وعنوانه</dt>
        <dd>
          <ul className="space-y-1">
            {meta.lessons.map((l) => (
              <li key={l.file}>
                الدرس {l.no}: <b>{l.title}</b> — {l.pages} —{" "}
                <span dir="ltr" className="ltr-field inline-block rounded bg-white px-1.5 py-0.5 font-mono text-xs">
                  {l.file}
                </span>
              </li>
            ))}
          </ul>
        </dd>
        <dt className="font-semibold text-ink-700">نوع المصدر</dt>
        <dd>
          <span className="tag bg-white">{meta.kindOfSource}</span>
        </dd>
        <dt className="font-semibold text-ink-700">منقول من الكتاب</dt>
        <dd>
          <MathText text={meta.fromBook} />
        </dd>
        <dt className="font-semibold text-ink-700">صياغة تعليمية جديدة</dt>
        <dd>
          <MathText text={meta.newWording} />
        </dd>
      </dl>
      <p className="mt-2 text-xs text-ink-700">المرجع: مستودع Interactive-Algebra-Grade8 (ملفات بيانات الدروس المذكورة أعلاه).</p>
    </div>
  );
}

export function QuestionReview({
  q,
  keys,
  bkeys,
  meta,
  qres,
  answers,
  teacher,
}: {
  q: Question;
  keys: Record<string, PartKey>;
  bkeys: Record<string, BranchKey>;
  meta?: QuestionMeta;
  qres?: QuestionResult;
  answers?: Answers;
  teacher?: boolean;
}) {
  return (
    <div className="space-y-4">
      {teacher && meta && <SourceBox meta={meta} />}
      {q.stem && (
        <div className="rounded-xl border-r-4 border-sun-500 bg-sun-100/50 p-3.5 leading-8">
          <MathText text={q.stem} />
        </div>
      )}
      {q.table && (
        <div className="scroll-x rounded-xl border border-ink-100" dir="ltr">
          <table className="w-full min-w-[18rem] text-center">
            <thead>
              <tr className="bg-ink-800 text-white">
                {q.table.headers.map((h, i) => (
                  <th key={i} className="px-3 py-2">
                    <MathText text={h} className="[&_.math-inline]:!text-white" />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {q.table.rows.map((r, ri) => (
                <tr key={ri} className={ri % 2 ? "bg-ink-50" : "bg-white"}>
                  {r.map((c, ci) => (
                    <td key={ci} className="px-3 py-2">
                      <MathText text={c} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {q.branches.map((b) => (
        <BranchReview
          key={b.id}
          b={b}
          bk={bkeys[b.id]}
          keys={keys}
          res={qres?.branches.find((x) => x.id === b.id)}
          answers={answers}
          teacher={teacher}
        />
      ))}
      {!qres && <div className="text-sm font-bold text-ink-700">مجموع علامات السؤال: {fmtMarks(questionMarks(q))}</div>}
    </div>
  );
}
