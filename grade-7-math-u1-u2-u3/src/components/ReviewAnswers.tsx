import { useEffect, useMemo } from "react";
import type { Attempt } from "../lib/types";
import { QUESTIONS } from "../data/exam";
import { answeredPartsInQuestion } from "../lib/grading";
import { K, RT } from "./Math";
import { StudentAnswer } from "./PartInput";

export function ReviewAnswers({ attempt, index, onIndex, onClose, onSubmit }: {
  attempt: Attempt;
  index: number;
  onIndex: (index: number) => void;
  onClose: () => void;
  onSubmit: () => void;
}) {
  const q = QUESTIONS[index] ?? QUESTIONS[0];
  const progress = useMemo(() => {
    let done = 0, all = 0;
    for (const question of QUESTIONS) {
      const s = answeredPartsInQuestion(question, attempt.answers);
      done += s.done;
      all += s.all;
    }
    return { done, all };
  }, [attempt.answers]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div className="review-modal" role="dialog" aria-modal="true" aria-labelledby="review-title">
      <div className="review-modal-panel">
        <header className="review-modal-head">
          <div>
            <span className="kicker">قبل التسليم</span>
            <h2 id="review-title">مراجعة الإجابات</h2>
            <p>أُجيب عن <K t={String(progress.done)} /> من <K t={String(progress.all)} /> أجزاء. يمكنك العودة لتعديل أي إجابة.</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="إغلاق المراجعة">×</button>
        </header>
        <nav className="review-q-nav" aria-label="أسئلة المراجعة">
          {QUESTIONS.map((question, i) => {
            const s = answeredPartsInQuestion(question, attempt.answers);
            return (
              <button key={question.n} type="button" onClick={() => onIndex(i)}
                className={"q-chip" + (i === index ? " q-chip-active" : "") + (s.done === s.all ? " q-chip-full" : s.done > 0 ? " q-chip-part" : " q-chip-none")}
                aria-label={`مراجعة السؤال ${question.n}`} aria-current={i === index}>
                <K t={String(question.n)} />
              </button>
            );
          })}
        </nav>
        <main className="review-modal-body">
          <article className="q-card review-before-submit">
            <div className="q-head">
              <div className="q-num"><K t={String(q.n)} /></div>
              <div className="q-head-body">
                <h3 className="q-title">{q.title}</h3>
                <div className="q-meta"><span className="marks-badge">الأسئلة والفروع كما ستُسلّم</span></div>
              </div>
            </div>
            {q.intro && <p className="q-intro"><RT t={q.intro} /></p>}
            {q.branches.map((b, bi) => (
              <section key={b.id} className="branch">
                <div className="branch-head"><span className="branch-tag">الفرع <K t={String(bi + 1)} /></span></div>
                <p className="branch-prompt"><RT t={b.prompt} /></p>
                <div className="review-parts">
                  {b.parts.map((p) => (
                    <div key={p.id} className="review-part">
                      {p.label && <span className="part-label"><RT t={p.label} /></span>}
                      {p.kind === "tf" && <span className="part-label"><RT t={p.statement} /></span>}
                      <div className="ans-cell"><span className="ans-cell-k">إجابتك:</span><StudentAnswer part={p} value={attempt.answers[p.id] ?? null} /></div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </article>
        </main>
        <footer className="review-modal-foot">
          <button type="button" className="btn btn-ghost" onClick={onClose}>العودة للتعديل</button>
          <div className="review-modal-nav">
            <button type="button" className="btn btn-ghost" disabled={index === 0} onClick={() => onIndex(index - 1)}>السابق</button>
            <button type="button" className="btn btn-ghost" disabled={index === QUESTIONS.length - 1} onClick={() => onIndex(index + 1)}>التالي</button>
          </div>
          <button type="button" className="btn btn-submit" onClick={onSubmit}>تسليم الاختبار</button>
        </footer>
      </div>
    </div>
  );
}
