import type { Answers, AnswerValue, Branch, ExamResult, Question } from "../lib/types";
import { branchMarks, questionMarks } from "../lib/grading";
import { UNIT_TITLES } from "../data/exam";
import { Figure } from "./Figures";
import { K, RT } from "./Math";
import { CorrectAnswer, PartInput, StudentAnswer } from "./PartInput";

export function QuestionHeader({ q, earned }: { q: Question; earned?: number }) {
  const units = [...new Set(q.refs.map((r) => r.unit))];
  const max = questionMarks(q);
  return (
    <div className="q-head">
      <div className="q-num"><K t={String(q.n)} /></div>
      <div className="q-head-body">
        <h2 className="q-title">{q.title}</h2>
        <div className="q-meta">
          {units.map((u) => (
            <span key={u} className="unit-badge">الوحدة <K t={String(u)} /> — {UNIT_TITLES[u]}</span>
          ))}
          <span className="marks-badge">
            {earned !== undefined ? (
              <>العلامة: <K t={`${earned}`} /> / <K t={String(max)} /></>
            ) : (
              <>العلامات: <K t={String(max)} /></>
            )}
          </span>
        </div>
      </div>
    </div>
  );
}

function BranchFigure({ branch, answers, onAnswer, interactive }: {
  branch: Branch; answers: Answers; onAnswer?: (id: string, v: AnswerValue) => void; interactive?: boolean;
}) {
  if (!branch.figure) return null;
  if (branch.figure === "coord-plot") {
    const plot = branch.parts.find((p) => p.kind === "plot");
    if (!plot) return null;
    const v = (answers[plot.id] as { x: number; y: number } | null) ?? null;
    return (
      <Figure
        id="coord-plot"
        value={v}
        onChange={interactive && onAnswer ? (nv) => onAnswer(plot.id, nv) : () => undefined}
      />
    );
  }
  return <Figure id={branch.figure} />;
}

/* ================= exam mode ================= */
export function ExamQuestion({ q, answers, onAnswer }: {
  q: Question; answers: Answers; onAnswer: (id: string, v: AnswerValue) => void;
}) {
  return (
    <article className="q-card">
      <QuestionHeader q={q} />
      {q.intro && <p className="q-intro"><RT t={q.intro} /></p>}
      {q.figure && <Figure id={q.figure} />}
      <div className="branches">
        {q.branches.map((b, bi) => (
          <section key={b.id} className="branch" id={b.id}>
            <div className="branch-head">
              <span className="branch-tag">الفرع <K t={String(bi + 1)} /></span>
              <span className="branch-marks"><K t={String(branchMarks(b))} /> {branchMarks(b) === 1 ? "علامة" : "علامات"}</span>
            </div>
            <p className="branch-prompt"><RT t={b.prompt} /></p>
            <BranchFigure branch={b} answers={answers} onAnswer={onAnswer} interactive />
            <div className="parts">
              {b.parts.map((p) => (
                <div key={p.id} className="part">
                  {p.kind === "mc" && p.label && <p className="part-label"><RT t={p.label} /></p>}
                  {p.kind !== "mc" && p.kind !== "tf" && p.kind !== "num" && p.kind !== "frac" && p.kind !== "lin" && p.label && (
                    <p className="part-label"><RT t={p.label} /></p>
                  )}
                  <PartInput part={p} value={answers[p.id] ?? null} onChange={(v) => onAnswer(p.id, v)} />
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </article>
  );
}

/* ================= review mode (results after submit / teacher key) ================= */
const STATUS_AR: Record<string, string> = { correct: "صحيح", partial: "جزئي", wrong: "خطأ", blank: "غير مُجاب" };

export function ReviewQuestion({ q, answers, result, showStudent, showRefs }: {
  q: Question; answers: Answers; result?: ExamResult; showStudent: boolean; showRefs: boolean;
}) {
  const qr = result?.questions[q.n];
  return (
    <article className="q-card review">
      <QuestionHeader q={q} earned={qr?.earned} />
      {showRefs && (
        <div className="refs">
          {q.refs.map((r) => (
            <span key={r.lesson} className="ref-chip">
              الوحدة <K t={String(r.unit)} /> · الدرس <K t={String(r.lesson)} />: {r.title} · ص <K t={String(r.page)} /> · <code dir="ltr">{r.file}</code>
            </span>
          ))}
        </div>
      )}
      {q.intro && <p className="q-intro"><RT t={q.intro} /></p>}
      {q.figure && <Figure id={q.figure} />}
      <div className="branches">
        {q.branches.map((b, bi) => {
          const br = qr?.branches[b.id];
          return (
            <section key={b.id} className="branch">
              <div className="branch-head">
                <span className="branch-tag">الفرع <K t={String(bi + 1)} /></span>
                <span className="skill-chip">{b.skill}</span>
                <span className="branch-marks">
                  {br ? <><K t={String(br.earned)} /> / <K t={String(br.max)} /></> : <><K t={String(branchMarks(b))} /> علامات</>}
                </span>
              </div>
              <p className="branch-prompt"><RT t={b.prompt} /></p>
              <BranchFigure branch={b} answers={answers} />
              <div className="review-parts">
                {b.parts.map((p) => {
                  const pr = br?.parts[p.id];
                  return (
                    <div key={p.id} className={"review-part" + (pr ? " st-" + pr.status : "")}>
                      <div className="review-part-main">
                        {p.label && <span className="part-label"><RT t={p.label} /></span>}
                        {p.kind === "tf" && <span className="part-label"><RT t={p.statement} /></span>}
                        <div className="review-ans-row">
                          {showStudent && (
                            <span className="ans-cell">
                              <span className="ans-cell-k">إجابة الطالب:</span>
                              <StudentAnswer part={p} value={answers[p.id] ?? null} />
                            </span>
                          )}
                          <span className="ans-cell ans-key">
                            <span className="ans-cell-k">الإجابة الصحيحة:</span>
                            <CorrectAnswer part={p} />
                          </span>
                          <span className="ans-mark">
                            {pr ? (
                              <><K t={String(pr.earned)} /> / <K t={String(pr.max)} /> <em className={"st-tag st-" + pr.status}>{STATUS_AR[pr.status]}</em></>
                            ) : (
                              <><K t={String(p.marks)} /> {p.marks === 1 ? "علامة" : "علامات"}</>
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="solution">
                <h4 className="solution-title">
                  <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.7 1 1.5 1 2.5h6c0-1 .2-1.8 1-2.5A6 6 0 0 0 12 3z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  الحل النموذجي خطوة بخطوة
                </h4>
                <ol className="solution-steps">
                  {b.solution.map((s, i) => (
                    <li key={i}><RT t={s} /></li>
                  ))}
                </ol>
              </div>
            </section>
          );
        })}
      </div>
    </article>
  );
}
