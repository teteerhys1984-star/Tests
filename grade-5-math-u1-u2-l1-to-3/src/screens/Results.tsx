import type { ExamResult } from "../data/types";
import { QUESTIONS } from "../data/exam";
import { K, timeTex } from "../lib/math";
import { QuestionView } from "../components/QuestionView";
import { ContactBar, Logo } from "../components/Shared";
import { IconCheck, IconClock, IconDownload, IconPrint, IconRefresh, IconX } from "../components/Icons";
import { lessonOverlap, lessonTotals } from "../exam/lessons";
import type { SendStatus } from "../exam/submit";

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

function SendBanner({ status, onResend }: { status: SendStatus; onResend: () => void }) {
  if (status === "idle") return null;
  const text =
    status === "sending"
      ? "جارٍ إرسال النتيجة إلى المعلّم…"
      : status === "success"
        ? "تم إرسال النتيجة إلى المعلّم بنجاح."
        : "تعذّر إرسال النتيجة إلى المعلّم. ستُعاد المحاولة تلقائياً عند فتح الاختبار، أو اضغطي إعادة الإرسال.";
  return (
    <div className="card" role="status" aria-live="polite" data-send-status={status} style={{ padding: "12px 16px", marginTop: 12 }}>
      <p className="summary-time">{text}</p>
      {status === "failed" && (
        <button type="button" className="ghost-btn" onClick={onResend}>
          إعادة إرسال النتيجة
        </button>
      )}
    </div>
  );
}

export function Results({
  name,
  result,
  sendStatus,
  onResend,
  onNewAttempt,
  onDownload,
  onPrint,
}: {
  name: string;
  result: ExamResult;
  sendStatus: SendStatus;
  onResend: () => void;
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
  const lessons = lessonTotals(result);
  const overlaps = lessonOverlap();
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
        <div className="no-print" style={{ width: "100%" }}>
          <SendBanner status={sendStatus} onResend={onResend} />
        </div>
      </section>

      <section className="card reveal">
        <h2 className="card-title">توزيع العلامات على الدروس</h2>
        <table className="data-table marks-table" dir="rtl">
          <thead>
            <tr>
              <th>الدرس</th>
              <th>العلامة</th>
            </tr>
          </thead>
          <tbody>
            {lessons.map((l) => (
              <tr key={l.id}>
                <td>
                  {l.unit} — الدرس {l.num}: {l.title}
                </td>
                <td>
                  <K t={String(l.awarded)} /> / <K t={String(l.max)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {overlaps.map((o) => (
          <p key={o.questionId} className="partial-note">
            {o.note}
          </p>
        ))}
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
