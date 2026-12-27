// مراجعة الإجابات قبل التسليم.
import { ArrowLeft, ArrowRight, CheckCircle2, Send } from "lucide-react";
import { Text } from "../components/Math";
import { LESSONS, TOTAL_MARKS, items, partId, titles } from "../data/exam";
import { itemMarks } from "../data/keys";
import { answeredCount, missingParts, type Answers } from "../lib/grade";
import { label } from "./Exam";

export function Review({
  name,
  answers,
  busy,
  onGo,
  onBack,
  onSubmit,
}: {
  name: string;
  answers: Answers;
  busy: boolean;
  onGo: (i: number) => void;
  onBack: () => void;
  onSubmit: () => void;
}) {
  const answered = answeredCount(answers);
  const missing = missingParts(answers);
  const missingFields = missing.reduce((s, m) => s + m.fields.length, 0);

  return (
    <main className="workspace">
      <div className="paper">
        <h1>مراجعة الإجابات قبل التسليم</h1>
        <div className="line">
          <strong>{name}</strong>
          <span>
            {answered} من {items.length} سؤالاً مكتملاً · {items.length - answered} غير مكتمل
          </span>
        </div>
        <p style={{ marginTop: 10, color: "var(--muted)", fontSize: 14 }}>
          راجع إجاباتك أدناه، ويمكنك الرجوع إلى أي سؤال لتعديله قبل التسليم. بعد التسليم
          يُصحَّح الاختبار آلياً وتظهر النتيجة والحلول النموذجية والشرح الإثرائي.
        </p>

        <table className="lessons">
          <thead>
            <tr>
              <th>القسم</th>
              <th>العلامة</th>
            </tr>
          </thead>
          <tbody>
            {LESSONS.map((l) => (
              <tr key={l.id}>
                <td>{l.title}</td>
                <td>{l.max}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td>المجموع</td>
              <td>{TOTAL_MARKS}</td>
            </tr>
          </tfoot>
        </table>

        {missingFields > 0 ? (
          <p className="notice">
            لديك {missingFields} جزئية دون إجابة في {missing.length} سؤالاً. يمكنك التسليم
            الآن وستُحتسب الجزئيات الفارغة صفراً.
          </p>
        ) : (
          <p className="notice ok">
            <CheckCircle2 size={16} /> جميع الأسئلة والجزئيات مكتملة.
          </p>
        )}

        <div className="review-list">
          {items.map((item, i) => {
            const filled = item.fields.filter((_, j) => (answers[partId(item.n, j)] ?? "").trim());
            const complete = filled.length === item.fields.length;
            return (
              <div className="review-row" key={item.n}>
                <span>{label(item)}</span>
                <span className={`badge-soft ${complete ? "full" : filled.length ? "partial" : "empty"}`}>
                  {complete ? "مكتمل" : filled.length ? `${filled.length}/${item.fields.length}` : "فارغ"}
                </span>
                <span className="grow">
                  <Text s={item.prompt} />
                </span>
                <span style={{ fontSize: 13, color: "var(--muted)" }}>{itemMarks(item)} درجة</span>
                <button type="button" onClick={() => onGo(i)}>
                  تعديل
                </button>
              </div>
            );
          })}
        </div>

        <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 14 }}>
          {titles.join(" · ")} — المجموع 100 + 300 + 200 = {TOTAL_MARKS} درجة.
        </p>
      </div>

      <div className="actions">
        <button type="button" onClick={onBack} disabled={busy}>
          <ArrowRight />
          متابعة الإجابة
        </button>
        <button type="button" className="dark" onClick={onSubmit} disabled={busy}>
          <Send />
          {busy ? "جارٍ التسليم…" : "تسليم الاختبار"}
        </button>
        <span style={{ fontSize: 13, color: "var(--muted)" }}>
          <ArrowLeft size={14} /> يُصحَّح تلقائياً بعد التسليم
        </span>
      </div>
    </main>
  );
}
