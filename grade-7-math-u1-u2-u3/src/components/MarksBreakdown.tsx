import type { ExamResult } from "../lib/types";
import { lessonTotals, unitTotals } from "../lib/distribution";
import { K } from "./Math";

export function MarksBreakdown({ result }: { result: ExamResult }) {
  const units = unitTotals(result);
  const lessons = lessonTotals(result);
  return (
    <section className="marks-breakdown">
      <h2 className="review-heading">توزيع العلامات على الوحدات والدروس</h2>
      <div className="marks-table-wrap">
        <table className="attempts-table marks-table">
          <thead><tr><th>الوحدة</th><th>العلامة</th><th>الأسئلة المرجعية</th></tr></thead>
          <tbody>{units.map((u) => (
            <tr key={u.id}><td>{u.title}</td><td><K t={`${u.awarded} / ${u.max}`} /></td><td><K t={u.questionNumbers.join(", ")} /></td></tr>
          ))}</tbody>
        </table>
      </div>
      <details className="lesson-marks">
        <summary>توزيع العلامات على الدروس الثلاثة عشر</summary>
        <div className="marks-table-wrap">
          <table className="attempts-table marks-table">
            <thead><tr><th>الدرس</th><th>العلامة</th></tr></thead>
            <tbody>{lessons.map((l) => <tr key={l.title}><td>{l.title}</td><td><K t={`${l.awarded} / ${l.max}`} /></td></tr>)}</tbody>
          </table>
        </div>
      </details>
      <p className="marks-note">الأسئلة المشتركة تظهر في كل وحدة أو درس تشمله، لذا قد يتجاوز مجموع هذا التوزيع <K t={String(result.total)} />. النتيجة النهائية تحسب كل سؤال وفرع مرة واحدة فقط، ولا تُحتسب العلامة مرتين.</p>
    </section>
  );
}
