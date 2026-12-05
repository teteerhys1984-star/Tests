import type { Attempt, Part } from "../lib/types";
import { QUESTIONS, EXAM_META } from "../data/exam";
import { branchMarks, questionMarks, gradeExam, splitRich } from "../lib/grading";
import { Figure } from "./Figures";
import { K, RT } from "./Math";
import { ReviewQuestion } from "./QuestionCard";
import { fmtTime } from "../lib/report";

const LETTERS = ["A", "B", "C", "D"];

function PaperPart({ part }: { part: Part }) {
  switch (part.kind) {
    case "mc":
      return (
        <div className="paper-mc">
          {part.label && <p className="part-label"><RT t={part.label} /></p>}
          {part.options.map((o, i) => (
            <div key={i} className="paper-opt"><K t={`\\mathrm{${LETTERS[i]}}`} />) <RT t={o} /></div>
          ))}
        </div>
      );
    case "tf":
      return (
        <div className="paper-tf">
          <RT t={part.statement} /> <span className="paper-blank">( صح / خطأ )</span>
          <div className="paper-line">التصحيح إن وجدت: ............................................................</div>
        </div>
      );
    case "num": {
      const segs = part.label ? splitRich(part.label) : [];
      const hasLead = segs.length > 0 && segs[segs.length - 1].m;
      const lead = hasLead ? segs[segs.length - 1].t : null;
      const arText = (hasLead ? segs.slice(0, -1) : segs).map((s) => (s.m ? `{{${s.t}}}` : s.t)).join("").trim();
      return (
        <div className="paper-num">
          {arText && <RT t={arText} />}{" "}
          <span dir="ltr" style={{ unicodeBidi: "isolate" }}>
            {lead && <K t={lead} />} <span className="paper-blank">............</span> {part.unit && <K t={part.unit} />}
          </span>
        </div>
      );
    }
    case "frac": {
      const segs = part.label ? splitRich(part.label) : [];
      const hasLead = segs.length > 0 && segs[segs.length - 1].m;
      const lead = hasLead ? segs[segs.length - 1].t : null;
      const arText = (hasLead ? segs.slice(0, -1) : segs).map((s) => (s.m ? `{{${s.t}}}` : s.t)).join("").trim();
      return (
        <div className="paper-num">
          {arText && <RT t={arText} />}{" "}
          <span dir="ltr" style={{ unicodeBidi: "isolate" }}>
            {lead && <K t={lead} />} <span className="paper-blank">(............) / (............)</span>
          </span>
        </div>
      );
    }
    case "lin":
      return (
        <div className="paper-num">
          {part.label && <RT t={part.label} />} <span className="paper-blank">........................</span>
        </div>
      );
    case "order":
      return (
        <div className="paper-num">
          <span>العناصر: </span>
          {part.items.map((it, i) => (
            <span key={i} className="paper-item"><RT t={it} />{i < part.items.length - 1 ? " ، " : ""}</span>
          ))}
          <div className="paper-line">الترتيب التصاعدي: ............................................................</div>
        </div>
      );
    case "plot":
      return <Figure id="coord-plot" value={null} onChange={() => undefined} />;
  }
}

export function PaperExam() {
  return (
    <div className="paper">
      <header className="paper-head">
        <h1>اختبار الرياضيات — الصف السابع الأساسي</h1>
        <p>{EXAM_META.curriculum} · الوحدات الأولى والثانية والثالثة · المدة: <K t={String(EXAM_META.durationMin)} /> دقيقة · العلامة الكلية: <K t={String(EXAM_META.totalMarks)} /></p>
        <p className="paper-name-line">اسم الطالب: ....................................................</p>
      </header>
      {QUESTIONS.map((q) => (
        <section key={q.n} className="paper-q">
          <h2>السؤال <K t={String(q.n)} /> — {q.title} <span className="paper-marks">[<K t={String(questionMarks(q))} /> علامات]</span></h2>
          {q.intro && <p><RT t={q.intro} /></p>}
          {q.figure && <Figure id={q.figure} />}
          {q.branches.map((b, bi) => (
            <div key={b.id} className="paper-branch">
              <p className="paper-branch-head"><strong>الفرع <K t={String(bi + 1)} /></strong> [<K t={String(branchMarks(b))} />] <RT t={b.prompt} /></p>
              {b.figure && b.figure !== "coord-plot" && <Figure id={b.figure} />}
              {b.parts.map((p) => <PaperPart key={p.id} part={p} />)}
            </div>
          ))}
        </section>
      ))}
      <footer className="paper-foot">إعداد المهندس سومر شاهين — 0930215022</footer>
    </div>
  );
}

export function KeyExam() {
  return (
    <div className="paper">
      <header className="paper-head">
        <h1>نسخة المعلم — الأسئلة مع المفاتيح والحلول التفصيلية</h1>
        <p>اختبار الرياضيات — السابع · الوحدات <K t="1" />–<K t="3" /> · العلامة الكلية: <K t={String(EXAM_META.totalMarks)} /></p>
      </header>
      {QUESTIONS.map((q) => (
        <ReviewQuestion key={q.n} q={q} answers={{}} showStudent={false} showRefs />
      ))}
    </div>
  );
}

export function AttemptsSheet({ history }: { history: Attempt[] }) {
  return (
    <div className="paper">
      <header className="paper-head">
        <h1>كشف محاولات الطلاب — اختبار الرياضيات السابع</h1>
        <p>عدد المحاولات: <K t={String(history.length)} /> · العلامة الكلية: <K t={String(EXAM_META.totalMarks)} /></p>
      </header>
      <table className="sheet-table">
        <thead>
          <tr><th>#</th><th>اسم الطالب</th><th>التاريخ</th><th>العلامة</th><th>النسبة</th><th>الزمن</th></tr>
        </thead>
        <tbody>
          {history.map((a, i) => {
            const r = gradeExam(QUESTIONS, a.answers);
            return (
              <tr key={a.startedAt}>
                <td><K t={String(i + 1)} /></td>
                <td>{a.name}</td>
                <td dir="ltr">{new Date(a.submittedAt ?? a.startedAt).toLocaleString("en-GB")}</td>
                <td><K t={`${r.score}/${r.total}`} /></td>
                <td><K t={`${r.percent}\\%`} /></td>
                <td><K t={fmtTime(a.elapsedSec ?? 0)} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {history.length === 0 && <p>لا توجد محاولات محفوظة بعد.</p>}
    </div>
  );
}
