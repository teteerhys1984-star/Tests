import { QUESTIONS, PART_LETTERS } from "../data/exam";
import type { Answers } from "../lib/types";
import type { ExamResult } from "../lib/grade";
import { describeAnswer } from "../lib/answers";
import { Rich } from "./Rich";
import { Figure } from "./Figures";

const STATUS_TXT = { full: "صحيحة", partial: "جزئية", wrong: "خاطئة", none: "غير مجابة" } as const;

export function ScoreSummary({ name, res }: { name: string; res: ExamResult }) {
  const pct = Math.round((res.total / res.max) * 1000) / 10;
  return (
    <section className="score-card">
      <div className="score-name">
        <span className="muted">اسم الطالب</span>
        <strong>{name}</strong>
      </div>
      <div className="score-main">
        <div className="score-ring" style={{ ["--p" as string]: `${pct}` }}>
          <div className="score-in">
            <b dir="ltr">{res.total}</b>
            <span dir="ltr">/ {res.max}</span>
          </div>
        </div>
        <div className="score-pct" dir="ltr">{pct}%</div>
      </div>
      <div className="stats">
        <div className="stat s-green"><b>{res.correct}</b><span>إجابة صحيحة كلياً</span></div>
        <div className="stat s-amber"><b>{res.partial}</b><span>صحيحة جزئياً</span></div>
        <div className="stat s-rose"><b>{res.wrong}</b><span>خاطئة</span></div>
        <div className="stat s-slate"><b>{res.none}</b><span>غير مجابة</span></div>
      </div>
      <p className="muted small">عدد الفروع 30. «صحيحة كلياً» تعني نيل علامة الفرع كاملة، و«جزئية» تعني نيل جزء منها.</p>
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
              <span className="res-q-score" dir="ltr">{Math.round(qe * 100) / 100} / {qm}</span>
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
                      <span className="res-mark" dir="ltr">{r.earned} / {r.max}</span>
                    </div>
                    <div className="res-block"><Rich text={p.prompt} /></div>
                    {p.kind === "mcq" && (
                      <ul className="opt-list">{p.options.map((o, k) => (<li key={k}><b dir="ltr">{"ABCD"[k]}</b> <Rich text={o} /></li>))}</ul>
                    )}
                    <div className="res-block">
                      <div className="lbl">إجابتك</div>
                      {describeAnswer(p, answers[p.id]).map((l, k) =>
                        l.raw ? <code key={k} className="raw-line" dir="ltr">{l.t}</code> : <div key={k}><Rich text={l.t} /></div>
                      )}
                    </div>
                    <div className="res-block good">
                      <div className="lbl">الإجابة الصحيحة</div>
                      <Rich text={p.key.answer} />
                    </div>
                    <div className="res-block">
                      <div className="lbl">خطوات الحل والتفسير</div>
                      <ol className="steps">{p.key.solution.map((s, k) => (<li key={k}><Rich text={s} /></li>))}</ol>
                      {p.key.law !== "—" && <div className="law-line"><span className="lbl-inline">القانون/المبدأ:</span> <Rich text={p.key.law} /></div>}
                    </div>
                    <div className="res-block">
                      <div className="lbl">تفصيل العلامة</div>
                      <ul className="detail">
                        {r.detail.map((d, k) => (
                          <li key={k} className={d.earned >= d.max - 1e-9 ? "ok" : d.earned > 0 ? "half" : "no"}>
                            <span>{d.label}</span><b dir="ltr">{Math.round(d.earned * 100) / 100} / {Math.round(d.max * 100) / 100}</b>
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
