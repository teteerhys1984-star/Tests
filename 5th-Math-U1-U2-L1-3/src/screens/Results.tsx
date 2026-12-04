import type { ExamResult } from "../data/types";
import { QUESTIONS } from "../data/exam";
import { K, timeTex } from "../lib/math";
import { QuestionView } from "../components/QuestionView";
import { ContactBar, Logo } from "../components/Shared";
import { IconCheck, IconClock, IconDownload, IconPrint, IconRefresh, IconX } from "../components/Icons";

function ScoreRing({ percent }: { percent: number }) {
  const r = 54;
  const c = 2 * Math.PI * r;
  const off = c * (1 - Math.min(100, Math.max(0, percent)) / 100);
  return (
    <div className="score-ring">
      <svg viewBox="0 0 140 140" aria-hidden="true">
        <defs>
          <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D96B9B" />
            <stop offset="100%" stopColor="#A78BCA" />
          </linearGradient>
        </defs>
        <circle cx="70" cy="70" r={r} fill="none" stroke="#F3E6F0" strokeWidth="12" />
        <circle
          cx="70"
          cy="70"
          r={r}
          fill="none"
          stroke="url(#ringGrad)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={off}
          transform="rotate(-90 70 70)"
          className="ring-progress"
        />
      </svg>
      <div className="ring-center">
        <K t={`${percent}\\%`} className="ring-percent" />
        <span className="ring-label">النسبة المئوية</span>
      </div>
    </div>
  );
}

export function Results({
  name,
  result,
  onNewAttempt,
  onDownload,
  onPrint,
}: {
  name: string;
  result: ExamResult;
  onNewAttempt: () => void;
  onDownload: () => void;
  onPrint: () => void;
}) {
  const stats = [
    { label: "صحيحة", count: result.correctCount, cls: "st-correct", icon: <IconCheck size={15} /> },
    { label: "جزئية", count: result.partialCount, cls: "st-partial", icon: <IconCheck size={15} /> },
    { label: "خاطئة", count: result.wrongCount, cls: "st-wrong", icon: <IconX size={15} /> },
    { label: "غير مجابة", count: result.blankCount, cls: "st-blank", icon: <IconX size={15} /> },
  ];
  return (
    <div className="screen results-screen">
      <header className="results-head no-print">
        <Logo />
        <button type="button" className="ghost-btn" onClick={onNewAttempt}>
          <IconRefresh size={16} /> محاولة جديدة
        </button>
      </header>

      <section className="card summary-card reveal">
        <ScoreRing percent={result.percent} />
        <div className="summary-info">
          <span className="eyebrow">نتيجة الاختبار</span>
          <h1 className="summary-name">{name}</h1>
          <div className="summary-score">
            <span className="score-big">
              <K t={String(result.score)} />
            </span>
            <span className="score-total">
              من <K t={String(result.total)} /> علامة
            </span>
          </div>
          <div className="summary-stats">
            {stats.map((s) => (
              <span key={s.label} className={"stat-chip " + s.cls}>
                {s.icon}
                <K t={String(s.count)} /> {s.label}
              </span>
            ))}
          </div>
          <span className="summary-time">
            <IconClock size={16} /> الوقت المستغرق: <K t={timeTex(result.elapsed)} />
          </span>
        </div>
        <div className="summary-actions no-print">
          <button type="button" className="primary-btn" onClick={onDownload}>
            <IconDownload size={17} /> تنزيل التقرير TXT
          </button>
          <button type="button" className="ghost-btn" onClick={onPrint}>
            <IconPrint size={17} /> طباعة النتيجة
          </button>
        </div>
      </section>

      <div className="review-list">
        <h2 className="review-heading no-print">مراجعة الأسئلة والحلول التفصيلية</h2>
        {QUESTIONS.map((q, i) => (
          <div key={q.id} className="reveal" style={{ animationDelay: `${Math.min(i * 60, 400)}ms` }}>
            <QuestionView q={q} mode="review" result={result.questions.find((r) => r.qid === q.id)} />
          </div>
        ))}
      </div>

      <ContactBar />
    </div>
  );
}
