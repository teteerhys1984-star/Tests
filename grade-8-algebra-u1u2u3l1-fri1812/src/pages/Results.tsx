import { useMemo, useState } from "react";
import { QUESTIONS, questionMarks } from "../data/questions";
import { gradeExam, type Answers } from "../lib/grade";
import { buildReport, downloadText, safeFileName, gradeLabel } from "../lib/report";
import type { SendStatus } from "../lib/submit";
import { useKeys } from "../components/Chrome";
import { IconChevron, IconDownload, IconPrinter } from "../components/Icons";
import { QuestionReview } from "../components/Review";
import { EXAM_TITLE } from "../data/questions";

function Ring({ percent }: { percent: number }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 120 120" width={132} height={132} role="img" aria-label={`النسبة ${percent}%`}>
      <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(255,255,255,.15)" strokeWidth="11" />
      <circle
        cx="60"
        cy="60"
        r={r}
        fill="none"
        stroke="#14c79a"
        strokeWidth="11"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - Math.min(100, percent) / 100)}
        transform="rotate(-90 60 60)"
      />
      <text x="60" y="66" textAnchor="middle" fontSize="24" fontWeight="700" fill="#fff" direction="ltr">
        {percent}%
      </text>
    </svg>
  );
}

export default function Results({
  name,
  answers,
  onNew,
  teacher,
  sendStatus = "idle",
  onResend,
  canResend = true,
}: {
  name: string;
  answers: Answers;
  onNew?: () => void;
  teacher?: boolean;
  sendStatus?: SendStatus;
  onResend?: () => void;
  canResend?: boolean;
}) {
  const mod = useKeys();
  const result = useMemo(() => (mod ? gradeExam(answers, mod.PART_KEY) : null), [mod, answers]);
  const [open, setOpen] = useState<Set<number>>(new Set());

  if (!mod || !result) {
    return <div className="card p-8 text-center font-semibold text-ink-700">جارٍ تجهيز النتيجة…</div>;
  }
  const toggle = (n: number) =>
    setOpen((s) => {
      const t = new Set(s);
      if (t.has(n)) t.delete(n);
      else t.add(n);
      return t;
    });
  const allOpen = open.size === QUESTIONS.length;

  const download = () => {
    const text = buildReport(name, answers, result, mod.PART_KEY, mod.BRANCH_KEY);
    downloadText(`تقرير-اختبار-الجبر-${safeFileName(name)}.txt`, text);
  };

  const stats = [
    { n: result.counts.correct, t: "فروع صحيحة كاملاً", cls: "bg-mint-100 text-[#067a5e]" },
    { n: result.counts.partial, t: "فروع بعلامة جزئية", cls: "bg-sun-100 text-[#8a5a00]" },
    { n: result.counts.wrong, t: "فروع خاطئة", cls: "bg-coral-100 text-[#b4233f]" },
    { n: result.counts.empty, t: "فروع غير مجابة", cls: "bg-ink-100 text-ink-800" },
  ];

  return (
    <div className="space-y-5">
      <section className="card fade-in overflow-hidden" aria-label="ملخص النتيجة">
        <div className="flex flex-col items-center gap-5 bg-ink-900 p-5 text-white sm:flex-row sm:p-7">
          <Ring percent={result.percent} />
          <div className="min-w-0 flex-1 text-center sm:text-right">
            <div className="text-sm text-ink-200">نتيجة الطالب</div>
            <h2 className="break-words text-2xl font-bold">{name}</h2>
            <div className="mt-2 flex items-baseline justify-center gap-2 sm:justify-start" dir="ltr">
              <span className="text-5xl font-bold text-mint-500" dir="ltr">
                {result.total}
              </span>
              <span className="text-xl text-ink-200" dir="ltr">
                / {result.max}
              </span>
            </div>
            <div className="mt-1 text-sm text-ink-200">النسبة المئوية: <span dir="ltr" className="font-bold text-white">{result.percent}%</span></div>
            <div className="mt-1 text-sm text-ink-200">التقدير: <span className="font-bold text-white">{gradeLabel(result.percent)}</span></div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2.5 p-4 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.t} className={`rounded-xl p-3 text-center ${s.cls}`}>
              <div className="text-2xl font-bold">{s.n}</div>
              <div className="text-xs font-semibold">{s.t}</div>
            </div>
          ))}
        </div>
        <div className="no-print flex flex-wrap items-center gap-2.5 border-t border-ink-100 p-4">
          <button type="button" className="btn btn-primary" onClick={download}>
            <IconDownload /> تنزيل تقرير TXT
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => window.print()}>
            <IconPrinter /> طباعة
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setOpen(allOpen ? new Set() : new Set(QUESTIONS.map((q) => q.n)))}
          >
            {allOpen ? "إغلاق كل الأسئلة" : "فتح كل الأسئلة"}
          </button>
          {onResend && canResend && (
            <button type="button" className="btn btn-ghost" onClick={onResend} disabled={sendStatus === "sending"}>
              {sendStatus === "sending" ? "جارٍ الإرسال…" : "إعادة إرسال النتيجة"}
            </button>
          )}
          {onNew && (
            <button type="button" className="btn btn-accent mr-auto" onClick={onNew}>
              اختبار جديد
            </button>
          )}
        </div>
        {!teacher && onResend && (
          <div className="no-print border-t border-ink-100 px-4 py-3 text-sm leading-7 text-ink-700" role="status">
            {sendStatus === "sending"
              ? "جارٍ إرسال النتيجة إلى Google Sheets…"
              : sendStatus === "success"
                ? "أكد الخادم استلام النتيجة."
                : sendStatus === "failed"
                  ? "تعذّر تأكيد الإرسال؛ حُفظت المحاولة محلياً لإعادة الإرسال تلقائياً عند فتح الاختبار."
                  : "لم يتم التحقق من حالة الإرسال بعد."}{" "}
            نجاح الإرسال لا يُعرض إلا بعد تأكيد الخادم.
          </div>
        )}
      </section>

      <section aria-label="تفصيل العلامات">
        <div className="card overflow-hidden">
          <div className="border-b border-ink-100 bg-ink-50 px-4 py-3 font-bold">تفصيل العلامات لكل سؤال وفرع</div>
          <div className="scroll-x">
            <table className="w-full min-w-[30rem] text-center text-sm">
              <thead>
                <tr className="bg-ink-100 text-ink-900">
                  <th className="px-3 py-2">السؤال</th>
                  <th className="px-3 py-2">الفرع أ</th>
                  <th className="px-3 py-2">الفرع ب</th>
                  <th className="px-3 py-2">الفرع ج</th>
                  <th className="px-3 py-2">المجموع</th>
                </tr>
              </thead>
              <tbody>
                {result.questions.map((qr, i) => (
                  <tr key={qr.n} className={i % 2 ? "bg-ink-50/60" : ""}>
                    <td className="px-3 py-1.5 text-right font-semibold">
                      {qr.n}. {QUESTIONS[i].title}
                    </td>
                    {qr.branches.map((b) => (
                      <td key={b.id} className="px-3 py-1.5" dir="ltr">
                        <span
                          className={
                            b.status === "correct"
                              ? "font-bold text-[#067a5e]"
                              : b.status === "partial"
                                ? "font-bold text-[#8a5a00]"
                                : b.status === "wrong"
                                  ? "font-bold text-[#b4233f]"
                                  : "text-ink-700"
                          }
                        >
                          {b.earned} / {b.max}
                        </span>
                      </td>
                    ))}
                    <td className="px-3 py-1.5 font-bold" dir="ltr">
                      {qr.earned} / {qr.max}
                    </td>
                  </tr>
                ))}
                <tr className="bg-ink-900 text-white">
                  <td className="px-3 py-2 text-right font-bold" colSpan={4}>
                    المجموع الكلي
                  </td>
                  <td className="px-3 py-2 font-bold" dir="ltr">
                    {result.total} / {result.max}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="space-y-3" aria-label="الإجابات والحلول">
        <h3 className="text-lg font-bold text-ink-900">الإجابات والحلول والتفسيرات</h3>
        {QUESTIONS.map((q, i) => {
          const qr = result.questions[i];
          const isOpen = open.has(q.n);
          return (
            <article key={q.n} className="card overflow-hidden">
              <button
                type="button"
                className="flex w-full items-center gap-3 px-4 py-3 text-right hover:bg-ink-50"
                aria-expanded={isOpen}
                aria-controls={`res-q-${q.n}`}
                onClick={() => toggle(q.n)}
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ink-800 font-bold text-white">{q.n}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">{q.title}</span>
                  <span className="text-xs text-ink-700">من {questionMarks(q)} علامات</span>
                </span>
                <span
                  className={`rounded-lg px-3 py-1 text-sm font-bold ${qr.earned === qr.max ? "bg-mint-100 text-[#067a5e]" : qr.earned === 0 ? "bg-coral-100 text-[#b4233f]" : "bg-sun-100 text-[#8a5a00]"}`}
                  dir="ltr"
                >
                  {qr.earned} / {qr.max}
                </span>
                <IconChevron className={`shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
              </button>
              <div id={`res-q-${q.n}`} className={`${isOpen ? "block" : "hidden"} border-t border-ink-100 p-3 sm:p-4 print:block`}>
                <QuestionReview
                  q={q}
                  keys={mod.PART_KEY}
                  bkeys={mod.BRANCH_KEY}
                  meta={mod.META[q.n]}
                  qres={qr}
                  answers={answers}
                  teacher={teacher}
                />
              </div>
            </article>
          );
        })}
      </section>
      <p className="print-only hidden text-xs text-ink-700 print:block">{EXAM_TITLE}</p>
    </div>
  );
}
