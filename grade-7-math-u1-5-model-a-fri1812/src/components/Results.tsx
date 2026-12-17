import { useState } from "react";
import { QUESTIONS } from "../data";
import type { Answers } from "../lib/types";
import type { Totals } from "../lib/grading";
import type { SendStatus } from "../lib/submit";
import { Rich } from "./Tex";
import { LETTERS, PartReview, fmtM } from "./PartViews";
import { buildReport, downloadTxt } from "../lib/report";

const STATUS: Record<string, [string, string]> = {
  full: ["صحيح", "badge done"],
  partial: ["علامة جزئية", "badge warn"],
  zero: ["غير صحيح", "badge bad"],
  blank: ["غير مجاب", "badge"],
};

/** حالة إرسال النتيجة إلى المعلّم كما تُعرض في صفحة النتيجة. */
function SendBox({ status, onResend }: { status: SendStatus; onResend?: () => void }) {
  if (status === "idle") return null;
  return (
    <div className="mt-3 rounded-2xl border border-line p-3 flex flex-wrap items-center gap-3" style={{ background: "#f6f4fb" }}>
      {status === "sending" && <span className="badge">جارٍ إرسال النتيجة إلى المعلّم…</span>}
      {status === "success" && <span className="badge done">تم إرسال النتيجة إلى المعلّم بنجاح</span>}
      {status === "failed" && (
        <>
          <span className="badge bad">تعذّر إرسال النتيجة الآن؛ ستُعاد محاولة الإرسال تلقائيًا عند فتح الاختبار.</span>
          {onResend && (
            <button className="btn-sm" onClick={onResend}>
              إعادة إرسال النتيجة
            </button>
          )}
        </>
      )}
    </div>
  );
}

export function ResultsView({
  name,
  answers,
  tot,
  onNew,
  sendStatus = "idle",
  onResend,
}: {
  name: string;
  answers: Answers;
  tot: Totals;
  onNew?: () => void;
  sendStatus?: SendStatus;
  onResend?: () => void;
}) {
  const [open, setOpen] = useState(true);
  const pct = Math.round(tot.total * 100) / 100;
  return (
    <div>
      <section className="card">
        <p className="m-0 text-ink-soft text-sm">اسم الطالبة</p>
        <h2 className="m-0 text-2xl font-bold">{name}</h2>
        <SendBox status={sendStatus} onResend={onResend} />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
          <div className="rounded-2xl p-3 bg-violet-soft text-center">
            <div className="text-xs text-ink-soft">العلامة من 100</div>
            <div className="text-3xl font-bold text-violet" dir="ltr">{fmtM(tot.total)}</div>
          </div>
          <div className="rounded-2xl p-3 bg-teal-soft text-center">
            <div className="text-xs text-ink-soft">النسبة المئوية</div>
            <div className="text-3xl font-bold" style={{ color: "#0b6e66" }} dir="ltr">{fmtM(pct)}%</div>
          </div>
          <div className="rounded-2xl p-3 bg-paper text-center border border-line col-span-2 sm:col-span-2">
            <div className="text-xs text-ink-soft mb-1">الفروع (من 45)</div>
            <div className="flex flex-wrap justify-center gap-2 text-sm">
              <span className="badge done">صحيحة: {tot.correct}</span>
              <span className="badge warn">جزئية: {tot.partial}</span>
              <span className="badge bad">خاطئة: {tot.wrong}</span>
              <span className="badge">غير مجابة: {tot.blank}</span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 mt-4 no-print">
          <button className="btn teal" onClick={() => downloadTxt(name, buildReport(name, QUESTIONS, answers, tot))}>تنزيل تقرير TXT</button>
          <button className="btn soft" onClick={() => window.print()}>طباعة النتيجة</button>
          <button className="btn soft" onClick={() => setOpen((o) => !o)}>{open ? "طيّ التفاصيل" : "عرض التفاصيل"}</button>
          {onNew && <button className="btn pink" onClick={onNew}>بدء اختبار جديد</button>}
        </div>
      </section>

      <h3 className="mt-6 mb-2 font-bold text-lg">تفصيل العلامات</h3>
      <div className="card overflow-x-auto p-0">
        <table className="w-full text-sm" style={{ borderCollapse: "collapse" }}>
          <thead>
            <tr className="bg-violet-soft">
              <th className="p-2 text-right">السؤال</th>
              {LETTERS.map((l) => (
                <th key={l} className="p-2">الفرع ({l})</th>
              ))}
              <th className="p-2">المجموع</th>
            </tr>
          </thead>
          <tbody>
            {QUESTIONS.map((q, qi) => {
              const m = q.parts.reduce((s, p) => s + p.marks, 0);
              const g = q.parts.reduce((s, p) => s + tot.parts[p.id].got, 0);
              return (
                <tr key={q.id} className="border-t border-line">
                  <td className="p-2 font-semibold">السؤال {qi + 1}</td>
                  {q.parts.map((p) => (
                    <td key={p.id} className="p-2 text-center" dir="ltr">
                      {fmtM(tot.parts[p.id].got)} / {fmtM(p.marks)}
                    </td>
                  ))}
                  <td className="p-2 text-center font-bold" dir="ltr">{fmtM(g)} / {fmtM(m)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {open &&
        QUESTIONS.map((q, qi) => {
          const m = q.parts.reduce((s, p) => s + p.marks, 0);
          const g = q.parts.reduce((s, p) => s + tot.parts[p.id].got, 0);
          return (
            <section key={q.id} className="card mt-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h3 className="m-0 font-bold text-lg">السؤال {qi + 1}</h3>
                <span className="badge" dir="ltr">{fmtM(g)} / {fmtM(m)}</span>
              </div>
              <p className="mt-1 mb-0"><Rich text={q.intro} /></p>
              {q.parts.map((p, pi) => {
                const r = tot.parts[p.id];
                return (
                  <div key={p.id} className="part-card">
                    <div className="part-head">
                      <span className="part-letter">{LETTERS[pi]}</span>
                      <span className={STATUS[r.status][1]}>{STATUS[r.status][0]}</span>
                      <span className="badge" dir="ltr">{fmtM(r.got)} / {fmtM(p.marks)}</span>
                    </div>
                    <PartReview part={p} value={answers[p.id]} res={r} />
                  </div>
                );
              })}
            </section>
          );
        })}
    </div>
  );
}
