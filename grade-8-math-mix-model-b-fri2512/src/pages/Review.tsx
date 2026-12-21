// مراجعة الإجابات قبل التسليم — بإطار تصميم المصدر (البطاقات نفسها).
import { ArrowRight, CheckCircle2, Info, Send } from "lucide-react";
import { Text } from "../components/Math";
import { LESSONS, TOTAL_MARKS, itemMarks, items, partId, titles } from "../data/content";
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
    <main className="container review">
      <section className="panel">
        <h2>مراجعة الإجابات قبل التسليم</h2>
        <div className="between">
          <strong>{name}</strong>
          <small>
            {answered} من {items.length} فرعاً مكتملاً · {items.length - answered} غير مكتمل
          </small>
        </div>
        <p>
          راجع إجاباتك في الجدول أدناه، ويمكنك الرجوع إلى أي فرع لتعديله قبل التسليم. بعد
          التسليم يُصحَّح الاختبار آلياً وتظهر النتيجة التفصيلية والحلول النموذجية.
        </p>

        <table className="lessons">
          <thead>
            <tr>
              <th>الدرس / المحور</th>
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
          <div className="notice">
            <Info />
            لديك {missingFields} فقرة دون إجابة في {missing.length} فرعاً. يمكنك التسليم الآن
            وستُحتسب الفقرات الفارغة صفراً.
          </div>
        ) : (
          <div className="notice ok">
            <CheckCircle2 size={16} /> جميع الأسئلة والفروع مكتملة.
          </div>
        )}

        {items.map((item, i) => {
          const filled = item.fields.filter((_, j) => (answers[partId(item.n, j)] ?? "").trim());
          const complete = filled.length === item.fields.length;
          return (
            <div className="row" key={item.n}>
              <b>{label(item)}</b>
              <span className={`badge-soft ${complete ? "full" : filled.length ? "partial" : "empty"}`}>
                {complete ? "مكتمل" : filled.length ? `${filled.length}/${item.fields.length}` : "فارغ"}
              </span>
              <span className="grow">
                <Text s={item.prompt} />
              </span>
              <span>{itemMarks(item)} درجة</span>
              <button type="button" onClick={() => onGo(i)}>
                تعديل
              </button>
            </div>
          );
        })}

        <div className="notice">
          <Info />
          {titles.join(" · ")} — المجموع {LESSONS.map((l) => l.max).join(" + ")} = {TOTAL_MARKS} درجة
        </div>
      </section>

      <div className="between actions">
        <button type="button" onClick={onBack} disabled={busy}>
          <ArrowRight />
          متابعة الإجابة
        </button>
        <button type="button" className="primary" onClick={onSubmit} disabled={busy}>
          <Send />
          {busy ? "جارٍ التسليم…" : "تسليم الاختبار"}
        </button>
      </div>
    </main>
  );
}
