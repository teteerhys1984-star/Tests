import { useState } from "react";
import { QUESTIONS, TOTAL_QUESTIONS, TOTAL_BRANCHES, MAX_SCORE, type OptionKey } from "@/data/questions";
import { EXAM_ID, EXAM_TITLE, TEACHER_PASSWORD } from "@/config";
import { LESSONS, LESSON_IDS_BY_QUESTION, type LessonId } from "@/data/lessons";
import { RichText } from "@/components/Math";
import {
  clearAttempts,
  formatPoints,
  isTeacherUnlocked,
  loadAttempts,
  setTeacherUnlocked,
  type AttemptRecord,
} from "@/lib/grade";

export function TeacherArea({ onExit }: { onExit: () => void }) {
  const [unlocked, setUnlocked] = useState<boolean>(() => isTeacherUnlocked());
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);
  const [tab, setTab] = useState<"keys" | "attempts">("keys");
  const [attempts, setAttempts] = useState<AttemptRecord[]>(() => loadAttempts());

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-md px-4 pt-16 sm:px-6">
        <form
          className="rounded-xl border border-hair bg-sheet p-6 shadow-[0_1px_2px_rgba(32,40,58,0.04)] sm:p-8"
          onSubmit={(e) => {
            e.preventDefault();
            if (value === TEACHER_PASSWORD) {
              setTeacherUnlocked(true);
              setUnlocked(true);
              setError(false);
            } else {
              setError(true);
            }
          }}
        >
          <span className="smallcaps text-muted">Teacher area</span>
          <h1 className="mt-2 text-[24px] font-bold text-txt">منطقة المعلم</h1>
          <p className="mt-2 text-[14.5px] leading-[2] text-muted">
            مدخل مستقل عن واجهة الطالب. يحتوي على مفاتيح الإجابة والحلول التفصيلية وسجل محاولات الطلاب.
          </p>

          <label htmlFor="teacher-pass" className="mt-6 block text-[13.5px] font-medium text-ink">
            كلمة المرور
          </label>
          <input
            id="teacher-pass"
            type="password"
            value={value}
            autoComplete="current-password"
            onChange={(e) => {
              setValue(e.target.value);
              setError(false);
            }}
            className={`mt-2 w-full rounded-lg border bg-paper px-4 py-3 text-[16px] text-txt outline-none transition-colors focus:border-ink focus:bg-sheet ${
              error ? "border-stamp" : "border-hair"
            }`}
          />
          {error ? <p className="mt-2 text-[13px] text-stamp">كلمة المرور غير صحيحة.</p> : null}

          <div className="mt-6 flex items-center gap-3">
            <button
              type="submit"
              className="rounded-lg bg-ink px-6 py-3 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#2c4e83] focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/40"
            >
              دخول
            </button>
            <button
              type="button"
              onClick={onExit}
              className="rounded-lg border border-hair px-5 py-3 text-[14.5px] font-medium text-muted transition-colors hover:border-ink2 hover:text-txt"
            >
              رجوع للاختبار
            </button>
          </div>

          <p className="mt-6 rounded-lg border border-hair bg-paper p-3 text-[13px] leading-[1.9] text-muted">
            تنبيه تقني: هذا المشروع يعمل محلياً دون خادم، لذلك كلمة المرور حاجز واجهة فقط وليست حماية
            خادمية حقيقية.
          </p>
        </form>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-hair pb-5">
        <div>
          <span className="smallcaps text-muted">{EXAM_ID} · Teacher area</span>
          <h1 className="mt-1 text-[26px] font-bold text-txt">{EXAM_TITLE} — منطقة المعلم</h1>
          <p className="mt-1 text-[14px] leading-[1.9] text-muted">
            <span className="num">{TOTAL_QUESTIONS}</span> أسئلة متفرّعة ·{" "}
            <span className="num">{TOTAL_BRANCHES}</span> فرعاً · <span className="num">{MAX_SCORE}</span> درجة.
            وزن الفرع <span className="num">{formatPoints(MAX_SCORE / TOTAL_BRANCHES)}</span>، ويُقرّب المجموع النهائي كما في المصدر.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-lg border border-hair bg-sheet px-5 py-2.5 text-[14px] font-medium text-txt transition-colors hover:border-ink2"
          >
            طباعة
          </button>
          <button
            type="button"
            onClick={() => {
              clearAttempts();
              setAttempts([]);
            }}
            className="rounded-lg border border-hair bg-sheet px-5 py-2.5 text-[14px] font-medium text-muted transition-colors hover:border-ink2 hover:text-txt"
          >
            مسح سجل المحاولات
          </button>
          <button
            type="button"
            onClick={() => {
              setTeacherUnlocked(false);
              onExit();
            }}
            className="rounded-lg bg-ink px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#2c4e83]"
          >
            خروج
          </button>
        </div>
      </header>

      <nav className="mt-6 flex gap-2 no-print">
        {(
          [
            ["keys", "الأسئلة والمفاتيح والحلول"],
            ["attempts", `محاولات الطلاب (${attempts.length})`],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`rounded-lg border px-5 py-2.5 text-[14.5px] font-medium transition-colors ${
              tab === k ? "border-ink bg-ink text-white" : "border-hair bg-sheet text-muted hover:border-ink2"
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      {tab === "keys" ? <KeysTab /> : <AttemptsTab attempts={attempts} />}
    </div>
  );
}

function LessonCoverage() {
  return (
    <section className="rounded-xl border border-hair bg-sheet p-5 sm:p-6">
      <span className="smallcaps text-muted">Lesson coverage</span>
      <h2 className="mt-1 text-[17px] font-semibold text-ink">توزيع الأسئلة على الدروس</h2>
      <p className="mt-2 text-[13.5px] leading-[1.9] text-muted">
        الأسئلة 9 و10 مشتركة بين مراجع متعددة؛ تظهر علاماتها في كل مرجع لأغراض التغطية ولا تُجمع ثانية في مجموع الاختبار.
      </p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {LESSONS.map((lesson) => {
          const referenced = QUESTIONS.filter((question) =>
            LESSON_IDS_BY_QUESTION[question.id].includes(lesson.id as LessonId),
          );
          const max = referenced.length * (MAX_SCORE / TOTAL_QUESTIONS);
          return (
            <div key={lesson.id} className="rounded-lg border border-hair bg-paper px-4 py-3">
              <p className="text-[13.5px] font-medium leading-[1.8] text-txt">{lesson.title}</p>
              <p className="mt-1 text-[12.5px] text-muted">
                الأسئلة: <span className="num">{referenced.map((question) => question.id).join("، ") || "—"}</span>
                <span className="mx-2">·</span>
                حدّ الدرس المرجعي: <span className="num">{formatPoints(max)}</span> / {MAX_SCORE}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function KeysTab() {
  return (
    <div className="mt-6 space-y-5">
      <LessonCoverage />
      {QUESTIONS.map((q) => (
        <article
          key={q.id}
          className="print-sheet rounded-xl border border-hair bg-sheet p-5 shadow-[0_1px_2px_rgba(32,40,58,0.04)] sm:p-7"
        >
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-hair pb-4">
            <div className="flex items-baseline gap-3">
              <span className="smallcaps text-muted">Question {String(q.id).padStart(2, "0")}</span>
              <h2 className="text-[15px] font-semibold text-ink">
                السؤال <span className="num">{q.id}</span> — المفاتيح:{" "}
                <span className="num font-bold text-[#3F7C76]">
                  {q.branches.map((b) => `${b.key}${b.answer}`).join(" · ")}
                </span>
              </h2>
            </div>
            <span className="rounded-full border border-hair bg-paper px-3 py-1 text-[12.5px] text-muted">
              {q.difficulty}
            </span>
          </header>

          <div className="mt-5 text-[16.5px] leading-[2.1] text-txt">
            <RichText text={q.stem} />
          </div>

          <div className="mt-5 space-y-6">
            {q.branches.map((b) => (
              <section key={b.key} className="rounded-lg border-2 border-[#CBD5E8] bg-sheet p-4 sm:p-5">
                {/* شريط تعريف الفرع — فاصل واضح بين الفروع */}
                <div className="mb-3 flex items-center gap-3 border-b border-dashed border-[#C3CEE3] pb-3">
                  <span className="num flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-ink text-[13px] font-semibold text-white">
                    {b.key}
                  </span>
                  <span className="text-[13.5px] font-semibold text-ink">الفرع {b.key}</span>
                  <span className="h-px flex-1 bg-hair" />
                </div>
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1 text-[16px] leading-[2.1] text-txt">
                    <RichText text={b.prompt} />
                  </div>
                  <span className="shrink-0 rounded-full bg-[#EAF5F3] px-2.5 py-1 text-[12.5px] font-medium text-[#3F7C76]">
                    الصحيحة: <span className="num">{b.answer}</span>
                  </span>
                </div>

                <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {b.choices.map((c) => (
                    <li
                      key={c.key}
                      className={`flex items-start gap-3 rounded-lg border px-3.5 py-3 ${
                        c.key === b.answer ? "border-mint bg-[#F3F9F8]" : "border-hair bg-sheet"
                      }`}
                    >
                      <span
                        className={`num mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-[13px] font-semibold ${
                          c.key === b.answer ? "border-mint bg-mint text-white" : "border-hair bg-paper text-muted"
                        }`}
                      >
                        {c.key}
                      </span>
                      <span className="flex-1 pt-0.5 text-[15.5px] leading-[1.95] text-txt">
                        <RichText text={c.text} />
                      </span>
                      {c.key === b.answer ? (
                        <span className="shrink-0 pt-1 text-[12.5px] font-medium text-[#3F7C76]">الصحيحة</span>
                      ) : null}
                    </li>
                  ))}
                </ul>

                <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
                  <div className="rounded-lg border border-hair bg-paper p-4">
                    <span className="smallcaps text-muted">Solution</span>
                    <ol className="mt-3 space-y-2.5">
                      {b.steps.map((s, i) => (
                        <li key={i} className="flex gap-3 text-[15.5px] leading-[2.05] text-txt">
                          <span className="num mt-1.5 h-5 w-5 shrink-0 rounded-full border border-hair bg-sheet text-center text-[11.5px] leading-[18px] text-ink2">
                            {i + 1}
                          </span>
                          <span className="min-w-0 flex-1">
                            <RichText text={s} />
                          </span>
                        </li>
                      ))}
                    </ol>
                    <p className="mt-4 border-t border-hair pt-3 text-[14.5px] leading-[2] text-muted">
                      <span className="font-medium text-ink">التعليل: </span>
                      <RichText text={b.rationale} />
                    </p>
                  </div>

                  <div className="rounded-lg border border-hair p-4">
                    <span className="smallcaps text-muted">Common errors</span>
                    <ul className="mt-3 space-y-2">
                      {q.commonErrors.map((e, i) => (
                        <li key={i} className="flex gap-2 text-[14.5px] leading-[1.95] text-muted">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-stamp" />
                          <span className="min-w-0 flex-1">
                            <RichText text={e} />
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>
            ))}
          </div>

          <footer className="mt-5 grid gap-4 border-t border-hair pt-4 lg:grid-cols-2">
            <div>
              <span className="smallcaps text-muted">Source reference</span>
              <p className="mt-3 text-[14.5px] leading-[1.95] text-txt">{q.unit}</p>
              <p className="mt-1 text-[14.5px] leading-[1.95] text-txt">{q.lesson}</p>
              <ul className="mt-3 space-y-1.5" dir="ltr">
                {q.files.map((f) => (
                  <li key={f} className="text-[12.5px] text-ink2">
                    {f}
                  </li>
                ))}
              </ul>
            </div>
            <div className="text-[13.5px] leading-[2] text-muted">
              <p>
                مصدر النسخة: <span className="num">teteerhys1984-star/Tests / 8th-Alg-U1-U2</span>
              </p>
              <ul className="mt-1.5 space-y-1" dir="ltr">
                {["docs/lesson-test-guide.md", "docs/math-display-audit.md"].map((f) => (
                  <li key={f} className="text-[12.5px] text-ink2">
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </footer>
        </article>
      ))}
    </div>
  );
}

function AttemptsTab({ attempts }: { attempts: AttemptRecord[] }) {
  if (attempts.length === 0) {
    return (
      <div className="mt-6 rounded-xl border border-dashed border-hair bg-sheet p-10 text-center">
        <span className="smallcaps text-muted">No attempts</span>
        <p className="mt-3 text-[15px] text-muted">لا توجد محاولات مسجّلة بعد على هذا الجهاز.</p>
      </div>
    );
  }

  return (
    <div className="mt-6 overflow-x-auto rounded-xl border border-hair bg-sheet">
      <table className="w-full min-w-[720px] border-collapse text-start">
        <thead>
          <tr className="border-b border-hair bg-paper">
            {["#", "اسم الطالب", "العلامة", "النسبة", "صحيح", "خاطئ", "لم يُجب", "الأفرع"].map((h) => (
              <th key={h} className="px-4 py-3 text-start text-[13px] font-semibold text-muted">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {attempts.map((a, i) => (
            <tr key={i} className="border-b border-hair last:border-0">
              <td className="num px-4 py-3 text-[14px] text-muted">{i + 1}</td>
              <td className="px-4 py-3 text-[14.5px] font-medium text-txt">{a.name}</td>
              <td className="num px-4 py-3 text-[14.5px] font-semibold text-ink">
                {a.score} / {MAX_SCORE}
              </td>
              <td className="num px-4 py-3 text-[14.5px] text-txt">{a.percent}%</td>
              <td className="num px-4 py-3 text-[14.5px] text-[#3F7C76]">{a.correct}</td>
              <td className="num px-4 py-3 text-[14.5px] text-[#9A6B2A]">{a.wrong}</td>
              <td className="num px-4 py-3 text-[14.5px] text-muted">{a.skipped}</td>
              <td className="px-4 py-3">
                <span className="flex flex-wrap gap-1" dir="ltr">
                  {a.answers.flatMap((row, qi) =>
                    row.map((v: OptionKey | null, bi) => (
                      <span
                        key={`${qi}-${bi}`}
                        className={`inline-flex h-6 min-w-6 items-center justify-center rounded border px-1 text-[11.5px] font-semibold ${
                          v === null
                            ? "border-hair bg-paper text-muted/70"
                            : v === QUESTIONS[qi].branches[bi].answer
                              ? "border-mint bg-[#EAF5F3] text-[#3F7C76]"
                              : "border-stamp bg-[#FBF1E3] text-[#9A6B2A]"
                        }`}
                        title={`السؤال ${QUESTIONS[qi].id} — الفرع ${QUESTIONS[qi].branches[bi].key}`}
                      >
                        {v ?? "–"}
                      </span>
                    ))
                  )}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
