import { QUESTIONS, PART_LETTERS } from "../data/exam";
import type { Answers } from "../lib/types";
import type { ExamResult } from "../lib/grade";
import { gradeLabel, lessonTotals } from "../lib/grade";
import { describeAnswer } from "../lib/answers";
import { Rich } from "./Rich";
import { Figure } from "./Figures";

const STATUS_TXT = { full: "صحيحة", partial: "جزئية", wrong: "خاطئة", none: "غير مجابة" } as const;
const num = (value: number) => String(Math.round(value * 100) / 100);

export function ScoreSummary({ name, res }: { name: string; res: ExamResult }) {
  const exactPct = res.max > 0 ? (res.total / res.max) * 100 : 0;
  const pct = Math.round(exactPct * 10) / 10;
  const lessons = lessonTotals(QUESTIONS, res);
  return (
    <section className="score-card">
      <div className="score-name">
        <span className="muted">اسم الطالب</span>
        <strong>{name}</strong>
      </div>
      <div className="score-main">
        <div className="score-ring" style={{ ["--p" as string]: `${pct}` }}>
          <div className="score-in">
            <b dir="ltr">{num(res.total)}</b>
            <span dir="ltr">/ {num(res.max)}</span>
          </div>
        </div>
        <div className="score-result">
          <div className="score-pct" dir="ltr">{pct}%</div>
          <div className="grade-label"><span className="muted">التقدير</span><strong>{gradeLabel(exactPct)}</strong></div>
        </div>
      </div>
      <div className="stats">
        <div className="stat s-green"><b>{res.correct}</b><span>فروع صحيحة بالكامل</span></div>
        <div className="stat s-amber"><b>{res.partial}</b><span>فروع صحيحة جزئياً</span></div>
        <div className="stat s-rose"><b>{res.wrong}</b><span>فروع خاطئة</span></div>
        <div className="stat s-slate"><b>{res.none}</b><span>فروع غير مجابة</span></div>
      </div>
      <p className="muted small">العلامة الكاملة للاختبار {num(res.max)}. «جزئية» تعني نيل بعض علامة الفرع مع بقاء بقية العلامات وفق سلّم التصحيح.</p>
      <div className="lesson-totals" aria-label="توزيع العلامات على الدروس">
        <h3>توزيع العلامات على الدروس</h3>
        <div className="lesson-grid">
          {lessons.map((lesson) => (
            <div className="lesson-total" key={lesson.title}>
              <span>{lesson.title}</span>
              <b dir="ltr">{num(lesson.awarded)} / {num(lesson.max)}</b>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ResultsBody({ answers, res }: { answers: Answers; res: ExamResult }) {
  return (
    <div className="res-list">
      {QUESTIONS.map((q) => {
        const qe = q.parts.reduce((s, p) => s + res.parts[p.id].earned, 0);
        const qm = q.parts.reduce((s, p) => s + p.marks, 0);
        return (
          <details key={q.no} className="res-q">
            <summary>
              <span className="res-q-no">السؤال {q.no}</span>
              <span className="res-q-score" dir="ltr">{num(qe)} / {num(qm)}</span>
            </summary>
            <div className="res-q-body">
              <div className="intro"><Rich text={q.intro} /></div>
              {q.fig && <div className="fig-box"><Figure id={q.fig} /></div>}
              {q.parts.map((p, i) => {
                const r = res.parts[p.id];
                return (
                  <div key={p.id} className={`res-part st-${r.status}`}>
                    <div className="res-part-h">
                      <span className="part-letter">{PART_LETTERS[i]}</span>
                      <span className={`pill st-${r.status}`}>{STATUS_TXT[r.status]}</span>
                      <span className="res-mark" dir="ltr">{num(r.earned)} / {num(r.max)}</span>
                    </div>
                    <div className="res-block"><Rich text={p.prompt} /></div>
                    {p.kind === "mcq" && (
                      <ul className="opt-list">{p.options.map((o, k) => (<li key={k}><b dir="ltr">{"ABCD"[k]}</b> <Rich text={o} /></li>))}</ul>
                    )}
                    <div className="res-block">
                      <div className="lbl">إجابتك</div>
                      {describeAnswer(p, answers[p.id]).map((line, k) =>
                        line.raw ? <code key={k} className="raw-line" dir="ltr">{line.t}</code> : <div key={k}><Rich text={line.t} /></div>
                      )}
                    </div>
                    <div className="res-block good">
                      <div className="lbl">الإجابة الصحيحة</div>
                      <Rich text={p.key.answer} />
                    </div>
                    <div className="res-block">
                      <div className="lbl">خطوات الحل والتفسير</div>
                      <ol className="steps">{p.key.solution.map((step, k) => (<li key={k}><Rich text={step} /></li>))}</ol>
                      {p.key.law !== "—" && <div className="law-line"><span className="lbl-inline">القانون/المبدأ:</span> <Rich text={p.key.law} /></div>}
                    </div>
                    <div className="res-block">
                      <div className="lbl">تفصيل العلامة</div>
                      <ul className="detail">
                        {r.detail.map((d, k) => (
                          <li key={k} className={d.earned >= d.max - 1e-9 ? "ok" : d.earned > 0 ? "half" : "no"}>
                            <span>{d.label}</span><b dir="ltr">{num(d.earned)} / {num(d.max)}</b>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })}
            </div>
          </details>
        );
      })}
    </div>
  );
}
