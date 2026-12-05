import { useCallback, useEffect, useMemo, useState } from "react";
import type { Attempt, AnswerValue } from "../lib/types";
import { QUESTIONS } from "../data/exam";
import { answeredPartsInQuestion } from "../lib/grading";
import { ExamQuestion } from "../components/QuestionCard";
import { K } from "../components/Math";
import { ContactBar } from "../components/ContactBar";
import { ReviewAnswers } from "../components/ReviewAnswers";
import { fmtTime } from "../lib/report";

export function ExamScreen({ attempt, muted, onToggleMute, onAnswer, onNav, onSubmit }: {
  attempt: Attempt;
  muted: boolean;
  onToggleMute: () => void;
  onAnswer: (id: string, v: AnswerValue) => void;
  onNav: (i: number) => void;
  onSubmit: (auto: boolean) => void;
}) {
  const [remaining, setRemaining] = useState(() => Math.max(0, Math.ceil((attempt.endsAt - Date.now()) / 1000)));
  const [reviewIndex, setReviewIndex] = useState<number | null>(null);
  const closeReview = useCallback(() => setReviewIndex(null), []);

  useEffect(() => {
    const tick = () => {
      const r = Math.max(0, Math.ceil((attempt.endsAt - Date.now()) / 1000));
      setRemaining(r);
      if (r <= 0) onSubmit(true);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [attempt.endsAt, onSubmit]);

  const q = QUESTIONS[attempt.current] ?? QUESTIONS[0];
  const progress = useMemo(() => {
    let done = 0, all = 0;
    for (const qq of QUESTIONS) {
      const s = answeredPartsInQuestion(qq, attempt.answers);
      done += s.done;
      all += s.all;
    }
    return { done, all };
  }, [attempt.answers]);

  const statuses = useMemo(
    () => QUESTIONS.map((qq) => answeredPartsInQuestion(qq, attempt.answers)),
    [attempt.answers]
  );

  const go = (i: number) => {
    onNav(i);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const low = remaining <= 300;

  return (
    <div className="screen exam-screen">
      <header className="exam-top no-print">
        <div className="exam-top-right">
          <span className="exam-brand">اختبار الرياضيات — السابع</span>
          <span className="student-chip" title="اسم الطالب">{attempt.name}</span>
        </div>
        <div className="exam-top-left">
          <span className="progress-text">أُجيب <K t={String(progress.done)} /> / <K t={String(progress.all)} /></span>
          <span className={"timer-chip" + (low ? " timer-low" : "")}>
            <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden><circle cx="12" cy="13" r="8" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M12 9v4l2.5 2.5M9 2h6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            <K t={fmtTime(remaining)} />
          </span>
          <button type="button" className="icon-btn" onClick={onToggleMute} aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}>
            {muted ? (
              <svg viewBox="0 0 24 24" width="18" height="18"><path d="M11 5L6 9H3v6h3l5 4V5zM16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" width="18" height="18"><path d="M11 5L6 9H3v6h3l5 4V5zM15.5 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            )}
          </button>
        </div>
        <div className="progress-track"><div className="progress-fill" style={{ width: `${(progress.done / Math.max(1, progress.all)) * 100}%` }} /></div>
      </header>

      <nav className="q-nav no-print" aria-label="التنقل بين الأسئلة">
        <div className="q-nav-chips">
          {QUESTIONS.map((qq, i) => {
            const s = statuses[i];
            const state = s.done === s.all ? "full" : s.done > 0 ? "part" : "none";
            return (
              <button
                key={qq.n}
                type="button"
                className={"q-chip" + (i === attempt.current ? " q-chip-active" : "") + " q-chip-" + state}
                onClick={() => go(i)}
                aria-label={`السؤال ${qq.n}`}
                aria-current={i === attempt.current}
              >
                <K t={String(qq.n)} />
              </button>
            );
          })}
        </div>
        <div className="branch-nav">
          {q.branches.map((b, bi) => (
            <button key={b.id} type="button" className="branch-chip" onClick={() => document.getElementById(b.id)?.scrollIntoView({ behavior: "smooth", block: "start" })}>
              الفرع <K t={String(bi + 1)} />
            </button>
          ))}
        </div>
      </nav>

      <main className="exam-main">
        <div key={q.n} className="q-transition">
          <ExamQuestion q={q} answers={attempt.answers} onAnswer={onAnswer} />
        </div>
      </main>

      <div className="exam-bottom no-print">
        <button type="button" className="btn btn-ghost" disabled={attempt.current === 0} onClick={() => go(attempt.current - 1)}>
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden><path d="M10 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          السابق
        </button>
        <button type="button" className="btn btn-submit" onClick={() => setReviewIndex(attempt.current)}>مراجعة وتسليم</button>
        <button type="button" className="btn btn-ghost" disabled={attempt.current === QUESTIONS.length - 1} onClick={() => go(attempt.current + 1)}>
          التالي
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden><path d="M14 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      </div>
      {reviewIndex !== null && <ReviewAnswers attempt={attempt} index={reviewIndex} onIndex={setReviewIndex} onClose={closeReview} onSubmit={() => onSubmit(false)} />}
      <ContactBar />
    </div>
  );
}
