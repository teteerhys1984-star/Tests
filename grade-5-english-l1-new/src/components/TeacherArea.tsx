import { useState, type ReactNode } from "react";
import { TEACHER_PASSWORD } from "../config";
import {
  DISPLAY_ORDER,
  EXAM,
  MARKS_PER_BRANCH,
  QUESTIONS_BY_ID,
  TEACHER_NOTES,
  TOTAL_MARKS,
  BRANCH_COUNT,
} from "../data/exam";
import { buildReport } from "../lib/report";
import { clearAttempts, loadAttempts, type StoredAttempt } from "../lib/store";
import { gradeAttempt, type Answers } from "../lib/grading";
import { WhatsAppIcon } from "./Doodles";

const PASSWORD = TEACHER_PASSWORD;

function Section({
  title,
  children,
  id,
}: {
  title: string;
  children: ReactNode;
  id: string;
}) {
  return (
    <section id={id} className="paper-card scroll-mt-24 rounded-3xl p-4 sm:p-6">
      <h2 className="mb-4 flex items-center gap-2 font-display text-[20px] font-semibold text-ink">
        <span className="grid h-8 w-8 place-items-center rounded-xl bg-lilac text-[14px] font-bold text-purple-deep">
          ●
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Gate({ onPass, onBack }: { onPass: () => void; onBack: () => void }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);

  return (
    <div className="relative z-10 mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-10">
      <div className="paper-card rise relative rounded-[28px] p-6">
        <span className="tape" aria-hidden="true" />
        <h1 className="font-display text-[26px] font-semibold text-ink">منطقة المعلم</h1>
        <p className="mt-2 text-[14px] leading-7 text-ink-soft">
          أدخلي كلمة المرور لعرض الأسئلة والإجابات النموذجية وسجل المحاولات.
        </p>
        <input
          type="password"
          value={value}
          autoFocus
          onChange={(e) => {
            setValue(e.target.value);
            setError(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              if (value === PASSWORD) onPass();
              else setError(true);
            }
          }}
          placeholder="كلمة المرور"
          className="mt-4 h-14 w-full rounded-2xl border-2 border-line bg-paper px-4 text-[17px] font-semibold text-ink focus:border-purple focus:bg-card focus:outline-none"
        />
        {error && (
          <p className="mt-2 text-[14px] font-bold text-pink-deep">كلمة المرور غير صحيحة.</p>
        )}
        <button
          type="button"
          onClick={() => (value === PASSWORD ? onPass() : setError(true))}
          className="mt-4 h-14 w-full rounded-2xl bg-purple font-display text-[18px] font-semibold text-white transition hover:bg-purple-deep"
        >
          دخول
        </button>
        <button
          type="button"
          onClick={onBack}
          className="mt-3 h-12 w-full rounded-2xl border border-line bg-card text-[15px] font-bold text-ink-soft transition hover:bg-lilac"
        >
          رجوع إلى الاختبار
        </button>
      </div>
    </div>
  );
}

export function TeacherArea({ onBack }: { onBack: () => void }) {
  const [unlocked, setUnlocked] = useState(false);
  const [attempts, setAttempts] = useState<StoredAttempt[]>(() => loadAttempts());
  const [demo, setDemo] = useState<string>("");

  if (!unlocked) return <Gate onPass={() => setUnlocked(true)} onBack={onBack} />;

  const allAnswered = (): Answers => {
    const a: Answers = {};
    EXAM.forEach((q) =>
      q.branches.forEach((b, i) => {
        const key = `${q.id}#${i}`;
        if (b.kind === "mcq") a[key] = b.answer;
        else if (b.kind === "order") a[key] = b.answer.split(" ");
        else a[key] = b.en;
      }),
    );
    return a;
  };

  return (
    <div className="relative z-10 mx-auto w-full max-w-4xl px-4 pt-4 pb-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 no-print">
        <div>
          <h1 className="font-display text-[26px] font-semibold text-ink">منطقة المعلم</h1>
          <p className="text-[13.5px] font-semibold text-ink-soft">
            {EXAM.length} أسئلة · {BRANCH_COUNT} فرعاً · {TOTAL_MARKS} علامة
          </p>
          <p className="ltr mt-1 text-[12px] font-bold text-ink-soft" dir="ltr">
            {TEACHER_NOTES.examId} · added {TEACHER_NOTES.addedAt}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="h-12 rounded-2xl border-2 border-line bg-card px-5 font-display text-[15px] font-semibold text-ink transition hover:border-purple hover:bg-lilac"
          >
            طباعة
          </button>
          <button
            type="button"
            onClick={onBack}
            className="h-12 rounded-2xl bg-purple px-5 font-display text-[15px] font-semibold text-white transition hover:bg-purple-deep"
          >
            رجوع
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <Section title="مصدر المحتوى وتنبيه أمني" id="src">
          <p className="ltr text-[15px] leading-7 text-ink" dir="ltr">
            {TEACHER_NOTES.source}
          </p>
          <p className="mt-3 rounded-2xl border border-pink/40 bg-pink/10 p-3 text-[14.5px] leading-7 text-ink">
            {TEACHER_NOTES.securityNote}
          </p>
          <p className="mt-3 rounded-2xl border border-butter/70 bg-butter/20 p-3 text-[14.5px] leading-7 text-ink">
            {TEACHER_NOTES.presentSimpleNote}
          </p>
          <p className="mt-3 rounded-2xl border border-line bg-paper p-3 text-[14.5px] leading-7 text-ink">
            {TEACHER_NOTES.readingNote}
          </p>
          <p className="mt-3 rounded-2xl border border-line bg-paper p-3 text-[14.5px] leading-7 text-ink">
            {TEACHER_NOTES.correctionsNote}
          </p>
          <p className="mt-3 rounded-2xl border border-line bg-paper p-3 text-[14.5px] leading-7 text-ink">
            {TEACHER_NOTES.marksNote}
          </p>
        </Section>

        <Section title="ترتيب الأسئلة المعروض للطالبة" id="order">
          <p className="mb-3 text-[14.5px] leading-7 text-ink-soft">
            الترتيب ثابت ومكتوب داخل الكود، فلا يتغير عند تحديث الصفحة أو استعادة المحاولة،
            ولا يتبع تسلسل الدرس أو أقسام الكتاب.
          </p>
          <ol className="space-y-2">
            {DISPLAY_ORDER.map((id, i) => {
              const q = QUESTIONS_BY_ID[id];
              return (
                <li
                  key={id}
                  className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-paper px-3 py-2.5 text-[14.5px]"
                >
                  <span className="ltr grid h-7 w-7 place-items-center rounded-lg bg-purple font-display text-[13px] font-semibold text-white">
                    {i + 1}
                  </span>
                  <span className="ltr font-display font-semibold text-ink" dir="ltr">
                    {id}
                  </span>
                  <span className="text-ink-soft">
                    — {q.branches.length} فروع · {q.branches.length * MARKS_PER_BRANCH} علامة
                  </span>
                  <span className="ms-auto rounded-full bg-lilac px-2.5 py-1 text-[12.5px] font-bold text-purple-deep">
                    {q.kind === "vocab"
                      ? "مفردات"
                      : q.kind === "reading"
                        ? "قراءة"
                        : id.startsWith("ps-") || id === "do-does"
                          ? "Present Simple (إضافي)"
                          : "محتوى الدرس"}
                  </span>
                </li>
              );
            })}
          </ol>
        </Section>

        <Section title="الأسئلة الثمانية والإجابات النموذجية" id="questions">
          <div className="space-y-4">
            {EXAM.map((q, i) => (
              <article key={q.id} className="rounded-3xl border border-line bg-paper p-4">
                <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display text-[17px] font-semibold text-ink">
                    السؤال {i + 1}
                    <span className="ltr mx-2 text-[14px] font-normal text-ink-soft" dir="ltr">
                      ({q.id})
                    </span>
                  </span>
                  <span className="ltr rounded-full bg-mint/45 px-3 py-1 text-[13px] font-bold text-ink">
                    {q.branches.length * MARKS_PER_BRANCH} marks
                  </span>
                </header>
                <p className="mb-3 text-[14px] font-bold text-ink-soft">{q.instruction}</p>

                {q.passage && (
                  <div className="ltr mb-3 rounded-2xl border border-mint/70 bg-mint/25 p-3" dir="ltr">
                    {q.passage.map((p, k) => (
                      <p key={k} className="mb-2 text-[15px] leading-7 text-ink last:mb-0">
                        {p}
                      </p>
                    ))}
                  </div>
                )}

                <div className="space-y-3">
                  {q.branches.map((b, bi) => (
                    <div key={bi} className="rounded-2xl border border-line bg-card p-3">
                      {b.kind === "text" ? (
                        <>
                          <p className="font-arabic text-[20px] font-bold text-ink" dir="rtl">
                            {b.ar}
                          </p>
                          <p className="ltr mt-1 font-display text-[17px] font-semibold text-purple-deep" dir="ltr">
                            {b.en}
                          </p>
                          <p className="mt-1 text-[13.5px] text-ink-soft">
                            مقبول أيضاً: {b.accept.join(" · ")}
                          </p>
                        </>
                      ) : (
                        <>
                          <p className="ltr text-[15.5px] font-semibold text-ink" dir="ltr">
                            {b.kind === "mcq"
                              ? b.prompt
                              : `${b.prompt}  →  [${b.chips.join(" | ")}]`}
                          </p>
                          <p className="ltr mt-1.5 text-[15.5px] font-semibold text-purple-deep" dir="ltr">
                            {b.kind === "mcq"
                              ? `${["A", "B", "C", "D"][b.answer]}) ${b.options[b.answer]}`
                              : b.answer}
                          </p>
                        </>
                      )}
                      <p className="mt-1.5 text-[14px] leading-6 text-ink-soft">{b.explain}</p>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </Section>

        <Section title="مفردات سؤال المفردات وترجماتها" id="vocab">
          <ul className="grid gap-2 sm:grid-cols-2">
            {(QUESTIONS_BY_ID.vocab.branches as unknown as { ar: string; en: string; accept: string[] }[]).map(
              (w) => (
                <li
                  key={w.en}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-paper px-3 py-3"
                >
                  <span className="font-arabic text-[20px] font-bold text-ink" dir="rtl">
                    {w.ar}
                  </span>
                  <span className="ltr font-display text-[17px] font-semibold text-purple-deep" dir="ltr">
                    {w.en}
                  </span>
                </li>
              ),
            )}
          </ul>
        </Section>

        <Section title="خريطة تغطية الدرس" id="coverage">
          <ul className="space-y-2">
            {TEACHER_NOTES.coverage.map((row) => (
              <li
                key={row.topic}
                className="rounded-2xl border border-line bg-paper px-3 py-2.5 text-[14.5px] leading-7"
              >
                <span className="font-bold text-ink">{row.topic}</span>
                <span className="text-ink-soft"> — {row.in}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="مراجعة محاولات الطالبات" id="attempts">
          {attempts.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-line bg-paper p-4 text-center text-[14.5px] font-semibold text-ink-soft">
              لا توجد محاولات مسجّلة بعد على هذا الجهاز.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-[14.5px]">
                <thead>
                  <tr className="text-ink-soft">
                    <th className="border-b border-line p-2 text-start font-bold">#</th>
                    <th className="border-b border-line p-2 text-start font-bold">الاسم</th>
                    <th className="border-b border-line p-2 text-center font-bold">صحيحة</th>
                    <th className="border-b border-line p-2 text-center font-bold">خاطئة</th>
                    <th className="border-b border-line p-2 text-center font-bold">بلا إجابة</th>
                    <th className="border-b border-line p-2 text-center font-bold">العلامة</th>
                    <th className="border-b border-line p-2 text-center font-bold">النسبة</th>
                    <th className="border-b border-line p-2 text-center font-bold">المدة</th>
                  </tr>
                </thead>
                <tbody>
                  {attempts.map((a, i) => (
                    <tr key={`${a.name}-${i}`} className="text-ink">
                      <td className="border-b border-line p-2">{i + 1}</td>
                      <td className="border-b border-line p-2 font-semibold">{a.name}</td>
                      <td className="border-b border-line p-2 text-center">{a.correct}</td>
                      <td className="border-b border-line p-2 text-center">{a.wrong}</td>
                      <td className="border-b border-line p-2 text-center">{a.unanswered}</td>
                      <td className="ltr border-b border-line p-2 text-center font-bold">
                        {a.score}/{a.total}
                      </td>
                      <td className="ltr border-b border-line p-2 text-center font-bold">
                        {a.percent}%
                      </td>
                      <td className="ltr border-b border-line p-2 text-center">
                        {typeof a.elapsedSec === "number"
                          ? new Date(a.elapsedSec * 1000).toISOString().slice(11, 19)
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="mt-4 flex flex-wrap gap-2 no-print">
            <button
              type="button"
              onClick={() => {
                clearAttempts();
                setAttempts([]);
              }}
              className="h-11 rounded-2xl border border-line bg-card px-4 text-[14px] font-bold text-ink-soft transition hover:border-pink hover:text-pink-deep"
            >
              مسح السجل
            </button>
            <button
              type="button"
              onClick={() => {
                const r = gradeAttempt("نموذج — الطالبة", allAnswered());
                setDemo(buildReport(r));
              }}
              className="h-11 rounded-2xl border border-line bg-card px-4 text-[14px] font-bold text-ink-soft transition hover:border-purple hover:text-purple-deep"
            >
              معاينة تقرير نموذجي
            </button>
            <a
              href="https://wa.me/963930215022"
              target="_blank"
              rel="noopener noreferrer"
              className="grid h-11 w-11 place-items-center rounded-2xl border border-line bg-card text-mint-deep transition hover:bg-lilac"
              aria-label="WhatsApp"
            >
              <WhatsAppIcon className="h-5 w-5" />
            </a>
          </div>
          {demo && (
            <pre className="ltr mt-4 max-h-80 overflow-auto rounded-2xl border border-line bg-paper p-3 text-[13px] leading-6 whitespace-pre-wrap text-ink">
              {demo}
            </pre>
          )}
        </Section>
      </div>
    </div>
  );
}
