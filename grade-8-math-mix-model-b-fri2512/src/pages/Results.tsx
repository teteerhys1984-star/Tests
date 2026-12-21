// صفحة النتيجة التفصيلية — تخطيط المصدر في `src/app/review.tsx` مع العلامات الجزئية والحلول.
import { CheckCircle2, Download, House, Printer, Save, Send } from "lucide-react";
import { Answer, Text } from "../components/Math";
import { Prompt } from "../components/Prompt";
import { LESSONS, TOTAL_MARKS, itemMarks, items, partId, titles } from "../data/content";
import { KEYS } from "../data/keys";
import type { Answers, ExamResult } from "../lib/grade";
import { fieldStatusAr, gradeLabel, studentAnswerText } from "../lib/report";
import type { SendStatus } from "../lib/submit";
import { label } from "./Exam";

const letters = ["أ", "ب", "ج", "د"];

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
  onScore?: (itemIndex: number, field: number, value: number) => void;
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
    <main className="container review">
      <section className="panel">
        <h2>{name ? `نتيجة الاختبار · ${name}` : "نتيجة الاختبار"}</h2>
        <h1>
          <bdi>
            {result.total} / {result.max}
          </bdi>{" "}
          · {result.percent}%
        </h1>
        <p className="status-bar">
          <span>التقدير: {gradeLabel(result.percent)}</span>
          <span>الفروع كاملة العلامة: {result.counts.correct}</span>
          <span>ذات علامة جزئية: {result.counts.partial}</span>
          <span>خاطئة: {result.counts.wrong}</span>
          <span>دون إجابة: {result.counts.empty}</span>
        </p>
        <p>التصحيح آلي. يمكن للمعلم مراجعة البراهين والصياغات المكافئة.</p>
        <div className="tools">
          <button type="button" onClick={() => window.print()}>
            <Printer />
            طباعة
          </button>
          <button type="button" onClick={onDownload}>
            <Download />
            تقرير TXT
          </button>
          {onSave && (
            <button type="button" className="primary" onClick={onSave} disabled={busy}>
              <Save />
              {saved ? "محفوظ" : "حفظ الدرجات"}
            </button>
          )}
          {onBackToTeacher && (
            <button type="button" onClick={onBackToTeacher}>
              رجوع إلى المحاولات
            </button>
          )}
          {!teacherMode && (
            <button type="button" onClick={onHome}>
              <House />
              الرئيسية
            </button>
          )}
        </div>

        {!teacherMode && sendStatus === "success" && (
          <div className="notice ok">
            <CheckCircle2 size={16} /> تم تأكيد استلام النتيجة في Google Sheets.
          </div>
        )}
        {!teacherMode && (sendStatus === "failed" || sendStatus === "idle" || sendStatus === "sending") && (
          <div className="notice">
            {sendStatus === "failed"
              ? "تعذّر تأكيد إرسال النتيجة إلى Google Sheets؛ حُفظت محلياً لإعادة الإرسال."
              : sendStatus === "sending"
                ? "جارٍ إرسال النتيجة إلى Google Sheets…"
                : "لم يُرسل التقرير بعد."}
            {sendStatus === "failed" && onResend && (
              <button type="button" onClick={onResend} disabled={busy}>
                <Send />
                إعادة الإرسال
              </button>
            )}
          </div>
        )}
      </section>

      <section className="panel">
        <h2>توزيع العلامات على الدروس</h2>
        <table className="lessons">
          <thead>
            <tr>
              <th>الدرس / المحور</th>
              <th>العلامة</th>
            </tr>
          </thead>
          <tbody>
            {result.lessons.map((l, i) => (
              <tr key={LESSONS[i]!.id}>
                <td>{l.title}</td>
                <td>
                  <bdi>
                    {l.awarded} / {l.max}
                  </bdi>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td>المجموع</td>
              <td>
                <bdi>
                  {result.total} / {result.max}
                </bdi>
              </td>
            </tr>
          </tfoot>
        </table>
        <p>
          الدروس الثلاثة لا تتداخل: {LESSONS.map((l) => l.max).join(" + ")} = {TOTAL_MARKS} علامة.
        </p>
      </section>

      {items.map((item, i) => {
        const r = result.items[i]!;
        const key = KEYS[i]!;
        const first = i === 0 || items[i - 1]!.main !== item.main;
        return (
          <section className="panel" key={item.n}>
            {first && (
              <h2>
                {titles[item.main]} · {result.lessons[item.main]!.awarded} من{" "}
                {result.lessons[item.main]!.max} درجة
              </h2>
            )}
            <div className="between">
              <b>{label(item)}</b>
              <strong className="tag">
                <StatusBadge status={r.status} /> {r.earned} من {r.max}
              </strong>
            </div>
            <Prompt item={item} />
            {item.choices && (
              <div className="tools">
                {item.choices.map((o, j) => (
                  <span key={j} className={key.index === j ? "picked-choice" : ""}>
                    {letters[j]}) <Text s={o} />
                  </span>
                ))}
              </div>
            )}
            {item.choices ? (
              <div className="row">
                <b>إجابة الطالب</b>
                <span>
                  <Answer
                    s={studentAnswerText(item.n, answers[partId(item.n, 0)] ?? "")}
                  />
                </span>
                <strong>
                  {teacherMode ? (
                    <select
                      aria-label={`${label(item)} — علامة`}
                      value={r.fields[0]?.earned ?? 0}
                      onChange={(e) => onScore?.(i, 0, Number(e.target.value))}
                    >
                      {Array.from({ length: itemMarks(item) + 1 }, (_, n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  ) : (
                    r.earned
                  )}{" "}
                  من {r.max} درجة
                </strong>
              </div>
            ) : (
              r.fields.map((f, j) => (
                <div className="row" key={f.id}>
                  <b>
                    <Text s={f.label} />
                  </b>
                  <span>
                    <Answer s={(answers[partId(item.n, j)] ?? "").trim() || "بلا إجابة"} />
                  </span>
                  <strong>
                    {teacherMode ? (
                      <select
                        aria-label={`${label(item)} · ${f.label.replace(/~/g, "")} — علامة`}
                        value={f.earned}
                        onChange={(e) => onScore?.(i, j, Number(e.target.value))}
                      >
                        {Array.from({ length: f.marks + 1 }, (_, n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    ) : (
                      f.earned
                    )}{" "}
                    من {f.marks} درجة · {fieldStatusAr(f)}
                  </strong>
                </div>
              ))
            )}
            <div className="solution">
              <b>
                الإجابة الصحيحة: <Text s={key.answer} />
              </b>
              <div>
                <Text s={key.solution} />
              </div>
            </div>
          </section>
        );
      })}

      <div className="between actions">
        {!teacherMode && (
          <button type="button" onClick={onHome}>
            الرئيسية
          </button>
        )}
        {onBackToTeacher && (
          <button type="button" onClick={onBackToTeacher}>
            رجوع إلى المحاولات
          </button>
        )}
      </div>
    </main>
  );
}
