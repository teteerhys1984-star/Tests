import { Rich } from "../lib/rich";
import { Figure } from "./Common";
import { EXAM } from "../data/exam";
import type { Branch, Question } from "../data/types";
import { LESSONS, srcFiles } from "../data/types";
import type { BranchGrade, Status } from "../lib/store";
import { fmt, isAnswered } from "../lib/store";

export const STATUS_LABEL: Record<Status, string> = {
  full: "صحيحة",
  partial: "علامة جزئية",
  wrong: "خاطئة",
  blank: "غير مجابة",
};

export function StatusPill({ s }: { s: Status }) {
  return <span className={`pill ${s}`}>{STATUS_LABEL[s]}</span>;
}

export function MyAnswer({ b, value }: { b: Branch; value: string | undefined }) {
  if (!isAnswered(value)) return <span style={{ color: "var(--muted)" }}>— لم تُجب عن هذا الفرع —</span>;
  if (b.kind === "mcq") {
    const i = Number(value);
    return (
      <span>
        <b dir="ltr">{"ABCD"[i]})</b> <Rich text={b.options![i]} />
      </span>
    );
  }
  return <pre>{value}</pre>;
}

export function BranchReview({
  q,
  b,
  bi,
  value,
  grade,
  extra,
}: {
  q: Question;
  b: Branch;
  bi: number;
  value: string | undefined;
  grade: BranchGrade;
  extra?: React.ReactNode;
}) {
  void q;
  return (
    <div className="rb">
      <h4>
        <span>الفرع {bi + 1}</span>
        <StatusPill s={grade.status} />
        <span className="score-pill">
          {fmt(grade.earned)} / {fmt(grade.possible)}
        </span>
        {grade.override !== undefined && <span className="pill partial">عُدّلت من المعلم</span>}
      </h4>
      <div className="bprompt">
        <Rich text={b.prompt} />
      </div>
      {b.diagram && <Figure id={b.diagram} />}
      {b.kind === "mcq" && (
        <div className="kv">
          {b.options!.map((o, i) => (
            <div key={i} className={`opt-line ${i === b.correct ? "is-key" : ""} ${Number(value) === i && isAnswered(value) ? "is-mine" : ""}`}>
              <b dir="ltr">{"ABCD"[i]})</b>
              <Rich text={o} />
              {i === b.correct && <span className="pill full">الإجابة الصحيحة</span>}
              {Number(value) === i && isAnswered(value) && i !== b.correct && <span className="pill wrong">إجابتك</span>}
              {Number(value) === i && isAnswered(value) && i === b.correct && <span className="pill full">إجابتك</span>}
            </div>
          ))}
        </div>
      )}
      {b.kind === "calc" && (
        <div className="kv ans">
          <div className="k">إجابة الطالب</div>
          <div className="v">
            <MyAnswer b={b} value={value} />
          </div>
        </div>
      )}
      <div className="kv key">
        <div className="k">الإجابة الصحيحة</div>
        <div className="v">
          <Rich text={b.model} />
        </div>
      </div>
      <div className="kv">
        <div className="k">شرح الحل</div>
        <div className="v">
          <Rich text={b.explain} wrap />
        </div>
      </div>
      {b.kind === "calc" && (
        <div className="kv">
          <div className="k">العلامات الجزئية المستحقة</div>
          <table className="items">
            <tbody>
              {grade.items.map((it, i) => (
                <tr key={i}>
                  <td>{it.label}</td>
                  <td>
                    {fmt(it.earned)} / {fmt(it.marks)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {extra}
    </div>
  );
}

export function SourceBox({ b }: { b: Branch }) {
  const L = LESSONS[b.src.lesson];
  return (
    <div className="src-box">
      <b>المصدر:</b> {L.unit} – {L.title} — الصفحات: {b.src.pages.map((p) => `ص ${p}`).join("، ")}
      <div>{b.src.basis}</div>
      <div>
        الملفات:{" "}
        {srcFiles(b.src).map((f) => (
          <code key={f}>{f}</code>
        ))}
      </div>
    </div>
  );
}

/** عرض سؤال كامل للقراءة (نتائج الطالب بعد التسليم) */
export function QuestionStemReview({ q }: { q: Question }) {
  return (
    <div style={{ padding: "0 14px 8px" }}>
      <div className="qstem">
        <Rich text={q.stem} />
      </div>
      <Figure id={q.diagram} solution />
    </div>
  );
}

export const QUESTIONS = EXAM;
