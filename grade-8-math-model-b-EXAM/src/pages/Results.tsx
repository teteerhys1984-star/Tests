// صفحة النتيجة التفصيلية — العلامات، الحل النموذجي، المعايير، والشرح الإثرائي.
import { CheckCircle2, Download, House, Printer, Save, Send } from "lucide-react";
import { EnrichBox } from "../components/Enrich";
import { Figure, Preview, Text } from "../components/Math";
import { ENRICH } from "../data/enrich";
import { LESSONS, TOTAL_MARKS, groups, items, showsContext, titles } from "../data/exam";
import { KEYS } from "../data/keys";
import type { Answers, ExamResult } from "../lib/grade";
import { gradeLabel, fieldStatusAr } from "../lib/report";
import type { SendStatus } from "../lib/submit";
import { label } from "./Exam";

const LETTERS = ["أ", "ب", "ج", "د"];

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, [string, string]> = {
    full: ["full", "كاملة"],
    partial: ["partial", "جزئية"],
    wrong: ["wrong", "خاطئة"],
    empty: ["empty", "دون إجابة"],
  };
  const [cls, text] = map[status] ?? ["empty", status];
  return <span className={`badge-soft ${cls}`}>{text}</span>;
}

/** خيارات علامة المعيار — تدعم الأوزان الكسرية (مثل 7.5) بخطوة 0.5 */
function markOptions(weight: number): number[] {
  const out: number[] = [];
  const step = 0.5;
  for (let v = 0; v <= weight + 1e-9; v += step) out.push(Math.round(v * 100) / 100);
  if (out[out.length - 1] !== weight) out.push(weight);
  return out;
}

export function Results({
  name,
  answers,
  result,
  teacherMode = false,
  onScore,
  onSave,
  saved,
  onDownload,
  onHome,
  onBackToTeacher,
  sendStatus,
  onResend,
  busy,
}: {
  name: string;
  answers: Answers;
  result: ExamResult;
  teacherMode?: boolean;
  onScore?: (itemIndex: number, criterion: number, value: number) => void;
  onSave?: () => void;
  saved?: boolean;
  onDownload: () => void;
  onHome: () => void;
  onBackToTeacher?: () => void;
  sendStatus?: SendStatus;
  onResend?: () => void;
  busy?: boolean;
}) {
  return (
    <main className="workspace">
      <div className="paper">
        <h1>نتيجة الاختبار</h1>
        <h2>{name}</h2>
        <h2 dir="ltr">
          {result.total} / {result.max} · {result.percent}%
        </h2>
        <div className="status-bar">
          <span>التقدير: {gradeLabel(result.percent)}</span>
          <span>أسئلة كاملة العلامة: {result.counts.correct}</span>
          <span>ذات علامة جزئية: {result.counts.partial}</span>
          <span>خاطئة: {result.counts.wrong}</span>
          <span>دون إجابة: {result.counts.empty}</span>
        </div>
        <small style={{ display: "block", marginTop: 10, color: "var(--muted)" }}>
          التصحيح آلي وفق معايير الأسئلة. يمكن للمعلم مراجعة الحلول الكتابية وتعديل درجاتها.
        </small>
        <div className="tools" style={{ marginTop: 14 }}>
          <button type="button" onClick={onDownload}>
            <Download />
            تنزيل التقرير TXT
          </button>
          <button type="button" onClick={() => window.print()}>
            <Printer />
            طباعة
          </button>
          {onBackToTeacher && (
            <button type="button" onClick={onBackToTeacher}>
              رجوع إلى المحاولات
            </button>
          )}
          {onSave && (
            <button type="button" className="primary" onClick={onSave} disabled={busy}>
              <Save />
              حفظ المراجعة
            </button>
          )}
          {!teacherMode && (
            <button type="button" onClick={onHome}>
              <House />
              الرئيسية
            </button>
          )}
        </div>
        {teacherMode && saved && (
          <p className="notice ok">
            <CheckCircle2 size={16} /> حُفظت المراجعة في المحاولات.
          </p>
        )}
        {!teacherMode && sendStatus === "success" && (
          <p className="notice ok">
            <CheckCircle2 size={16} /> تم تأكيد استلام النتيجة في Google Sheets.
          </p>
        )}
        {!teacherMode && (sendStatus === "failed" || sendStatus === "idle" || sendStatus === "sending") && (
          <div className="notice">
            {sendStatus === "failed"
              ? "تعذّر تأكيد إرسال النتيجة إلى Google Sheets؛ حُفظت محلياً لإعادة الإرسال."
              : sendStatus === "sending"
                ? "جارٍ إرسال النتيجة إلى Google Sheets…"
                : "لم يُرسل التقرير بعد."}
            {sendStatus === "failed" && onResend && (
              <>
                <br />
                <button type="button" onClick={onResend} disabled={busy}>
                  <Send />
                  إعادة الإرسال
                </button>
              </>
            )}
          </div>
        )}
      </div>

      <div className="paper">
        <h2>توزيع العلامات على الأقسام</h2>
        <table className="lessons">
          <thead>
            <tr>
              <th>القسم</th>
              <th>العلامة</th>
            </tr>
          </thead>
          <tbody>
            {result.lessons.map((l, i) => (
              <tr key={LESSONS[i].id}>
                <td>{l.title}</td>
                <td>
                  {l.awarded} / {l.max}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td>المجموع</td>
              <td>
                {result.total} / {result.max}
              </td>
            </tr>
          </tfoot>
        </table>
        <p style={{ fontSize: 13, color: "var(--muted)" }}>
          الأقسام الثلاثة لا تتداخل: 100 + 300 + 200 = {TOTAL_MARKS} درجة.
        </p>
      </div>

      {items.map((item, i) => {
        const r = result.items[i];
        const key = KEYS[i];
        const first = i === 0 || items[i - 1].main !== item.main;
        const firstOfGroup = i === 0 || items[i - 1].g !== item.g;
        const groupText = groups[item.g] ?? "";
        return (
          <article className="paper" key={item.n}>
            {first && (
              <h2>
                {titles[item.main]} ·{" "}
                {result.lessons[item.main].awarded} من {result.lessons[item.main].max} درجة
              </h2>
            )}
            <div className="line">
              <b>{label(item)}</b>
              <span>
                <StatusBadge status={r.status} /> {r.earned} من {r.max}
              </span>
            </div>
            {showsContext(item.g, firstOfGroup) && (
              <div className="intro">
                <div className="intro__text">{groupText ? <Text s={groupText} /> : null}</div>
                {item.figure !== undefined && <Figure id={item.figure} compact={teacherMode} />}
              </div>
            )}
            <h3>
              <Text s={item.prompt} />
            </h3>
            {item.choices && (
              <div className="options">
                {item.choices.map((s, j) => (
                  <span key={j}>
                    {LETTERS[j]}) <Text s={s} />
                  </span>
                ))}
              </div>
            )}
            <div className="given">
              <b>إجابة الطالب</b>
              {item.choices ? (
                <Text
                  s={
                    item.choices[Number.parseInt(answers[`q${item.n}f0`] ?? "", 10)] ?? "— لم يُجب"
                  }
                />
              ) : (
                r.fields.map((f, j) => (
                  <div key={j}>
                    <Text s={item.fields[j]} /> :{" "}
                    <Preview s={(answers[f.id] ?? "").trim() || "—"} />
                  </div>
                ))
              )}
            </div>
            <div className="solution">
              <strong>الحل</strong> <Text s={key.solution} />
              <div className="rubric">
                {key.criteria.map((c, j) => (
                  <div key={j}>
                    <span>
                      {c}:{" "}
                      {teacherMode ? (
                        <select
                          aria-label={`${c} — علامة`}
                          value={r.criteria[j] ?? 0}
                          onChange={(e) => onScore?.(i, j, Number(e.target.value))}
                        >
                          {markOptions(key.weights[j]).map((n) => (
                            <option key={n} value={n}>
                              {n}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <strong>{r.criteria[j] ?? 0}</strong>
                      )}{" "}
                      من {key.weights[j]}
                    </span>
                    {!teacherMode && (
                      <span className="badge-soft">{fieldLabel(key.fieldCriteria, j, item.fields)}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <EnrichBox e={ENRICH[i]} />
            {teacherMode && (
              <div className="status-bar">
                {r.fields.map((f) => (
                  <span key={f.id}>
                    {f.label.replace(/@/g, "")}: {f.earned}/{f.marks} — {fieldStatusAr(f)}
                  </span>
                ))}
              </div>
            )}
          </article>
        );
      })}
    </main>
  );
}

/** اسم الحقل الذي يُقيَّم منه المعيار */
function fieldLabel(fieldCriteria: number[][], criterion: number, fields: string[]): string {
  const j = fieldCriteria.findIndex((g) => g.includes(criterion));
  return (fields[j] ?? "").replace(/@/g, "");
}
