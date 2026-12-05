import { useMemo } from "react";
import type { Attempt } from "../lib/types";
import { QUESTIONS, EXAM_META } from "../data/exam";
import { gradeExam } from "../lib/grading";
import { ReviewQuestion } from "../components/QuestionCard";
import { K } from "../components/Math";
import { ContactBar } from "../components/ContactBar";
import { SubmissionPanel } from "../components/SubmissionPanel";
import { MarksBreakdown } from "../components/MarksBreakdown";
import { downloadReport, fmtTime, printPage } from "../lib/report";

function ScoreRing({ percent }: { percent: number }) {
  const r = 52, c = 2 * Math.PI * r;
  const off = c * (1 - Math.min(100, Math.max(0, percent)) / 100);
  return (
    <div className="score-ring">
      <svg viewBox="0 0 128 128" width="128" height="128">
        <circle cx="64" cy="64" r={r} fill="none" stroke="#e3ebf5" strokeWidth="11" />
        <circle cx="64" cy="64" r={r} fill="none" stroke="#0e7490" strokeWidth="11" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={off} transform="rotate(-90 64 64)" className="ring-anim" />
      </svg>
      <span className="ring-label"><K t={`${percent}\\%`} /></span>
    </div>
  );
}

export function ResultsScreen({ attempt, onNew, onTeacher, embedded = false }: {
  attempt: Attempt; onNew?: () => void; onTeacher?: () => void; embedded?: boolean;
}) {
  const result = useMemo(() => gradeExam(QUESTIONS, attempt.answers), [attempt]);

  const stats = [
    { k: "صحيح تماماً", v: result.counts.correct, cls: "st-correct" },
    { k: "صحيح جزئياً", v: result.counts.partial, cls: "st-partial" },
    { k: "خطأ", v: result.counts.wrong, cls: "st-wrong" },
    { k: "غير مُجاب", v: result.counts.blank, cls: "st-blank" },
  ];

  return (
    <div className={"screen results-screen" + (embedded ? " embedded" : "")}>
      {!embedded && (
        <header className="results-top no-print">
          <span className="exam-brand">نتيجة اختبار الرياضيات — السابع</span>
          {onTeacher && <button type="button" className="teacher-link" onClick={onTeacher}>منطقة المعلم</button>}
        </header>
      )}

      <main className="results-main">
        <section className="summary-card reveal">
          <div className="summary-head">
            <div>
              <span className="kicker">النتيجة النهائية</span>
              <h1 className="summary-name">{attempt.name}</h1>
              <p className="summary-sub">
                {EXAM_META.curriculum} · {EXAM_META.grade} · الوحدات <K t="1" />–<K t="3" />
                {attempt.auto && <span className="auto-note"> · انتهى الوقت — تسليم تلقائي</span>}
              </p>
            </div>
            <ScoreRing percent={result.percent} />
          </div>

          <div className="summary-score">
            <span className="score-big"><K t={String(result.score)} /></span>
            <span className="score-total">/ <K t={String(result.total)} /></span>
            <span className="score-time">
              <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden><circle cx="12" cy="13" r="8" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M12 9v4l2.5 2.5M9 2h6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
              الزمن: <K t={fmtTime(attempt.elapsedSec ?? 0)} />
            </span>
          </div>

          <div className="stats-row">
            {stats.map((s) => (
              <div key={s.k} className={"stat " + s.cls}>
                <span className="stat-v"><K t={String(s.v)} /></span>
                <span className="stat-k">{s.k}</span>
              </div>
            ))}
          </div>

          {!embedded && <SubmissionPanel attempt={attempt} />}

          {!embedded && (
            <div className="summary-actions no-print">
              <button type="button" className="btn btn-primary" onClick={() => downloadReport(attempt)}>
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden><path d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>
                تنزيل تقرير TXT
              </button>
              <button type="button" className="btn btn-ghost" onClick={printPage}>
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden><path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v7H6z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /></svg>
                طباعة النتيجة
              </button>
              {onNew && <button type="button" className="btn btn-ghost" onClick={onNew}>محاولة جديدة</button>}
            </div>
          )}
        </section>

        <MarksBreakdown result={result} />

        <section className="review-section">
          <h2 className="review-heading">تفاصيل الأسئلة والفروع — الحلول تظهر بعد التسليم فقط</h2>
          {QUESTIONS.map((q, i) => {
            const qr = result.questions[q.n];
            return (
              <details key={q.n} className="q-details" open={i === 0}>
                <summary className="q-summary">
                  <span className="q-summary-n"><K t={String(q.n)} /></span>
                  <span className="q-summary-t">{q.title}</span>
                  <span className="q-summary-m"><K t={String(qr.earned)} /> / <K t={String(qr.max)} /></span>
                  <svg className="chev" viewBox="0 0 24 24" width="16" height="16" aria-hidden><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </summary>
                <div className="q-details-body">
                  <ReviewQuestion q={q} answers={attempt.answers} result={result} showStudent showRefs={embedded} />
                </div>
              </details>
            );
          })}
        </section>
      </main>
      {!embedded && <ContactBar />}
    </div>
  );
}
