import { useMemo } from 'react';
import { EXAM_TITLE, QUESTIONS, TOTAL_PARTS } from '../data/exam';
import type { Answers } from '../data/types';
import { fmt, gradeAll, gradeLabelAr, type Graded } from '../lib/grade';
import { downloadReport } from '../lib/report';
import { ContactBar } from './Contact';
import { LogoIcon } from './Common';
import { ResultDetails } from './Review';

const LETTERS = ['أ', 'ب', 'ج'];

export function Ring({ percent, size = 140 }: { percent: number; size?: number }) {
  const r = 54;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 140 140" width={size} height={size} role="img" aria-label={`النسبة المئوية ${fmt(percent)}%`}>
      <circle cx="70" cy="70" r={r} fill="none" stroke="#dbe7ee" strokeWidth="12" />
      <circle cx="70" cy="70" r={r} fill="none" stroke="#0e7490" strokeWidth="12" strokeLinecap="round" strokeDasharray={`${(c * percent) / 100} ${c}`} transform="rotate(-90 70 70)" />
      <text x="70" y="77" textAnchor="middle" fontSize="23" fontWeight="800" fill="#0f2a3a" direction="ltr" style={{ unicodeBidi: 'isolate' }}>
        {fmt(percent)}%
      </text>
    </svg>
  );
}

export function Counts({ g }: { g: Graded }) {
  const items = [
    { k: 'correct', t: 'إجابات صحيحة', n: g.counts.correct },
    { k: 'partial', t: 'صحيحة جزئياً', n: g.counts.partial },
    { k: 'wrong', t: 'إجابات خاطئة', n: g.counts.wrong },
    { k: 'blank', t: 'غير مجابة', n: g.counts.blank },
  ];
  return (
    <div className="counts">
      {items.map((i) => (
        <div key={i.k} className={`count count-${i.k}`}>
          <b dir="ltr">{i.n}</b>
          <span>{i.t}</span>
        </div>
      ))}
    </div>
  );
}

export function ScoreTable({ g }: { g: Graded }) {
  return (
    <div className="tbl-wrap">
      <table className="tbl score-tbl">
        <caption className="sr-only">تفصيل العلامات</caption>
        <thead>
          <tr>
            <th>السؤال</th>
            {LETTERS.map((l) => (
              <th key={l}>الفرع {l}</th>
            ))}
            <th>المجموع</th>
          </tr>
        </thead>
        <tbody>
          {g.questions.map((q, i) => (
            <tr key={q.id}>
              <th scope="row">{QUESTIONS[i].no}</th>
              {q.parts.map((p) => (
                <td key={p.id} className={`s-${p.status}`}>
                  <span dir="ltr" className="iso">
                    {fmt(p.earned)} / {p.max}
                  </span>
                </td>
              ))}
              <td className="tot">
                <span dir="ltr" className="iso">
                  {fmt(q.earned)} / {q.max}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th colSpan={4}>المجموع الكلي</th>
            <td className="tot">
              <span dir="ltr" className="iso">
                {fmt(g.total)} / {g.max}
              </span>
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

export function Results({
  name,
  answers,
  overrides,
  onNew,
  sendStatus = 'idle',
  onResend,
}: {
  name: string;
  answers: Answers;
  overrides?: Record<string, number>;
  onNew: () => void;
  sendStatus?: string;
  onResend?: () => void;
}) {
  const g = useMemo(() => gradeAll(answers, overrides), [answers, overrides]);
  return (
    <div className="app">
      <header className="topbar results-bar no-print">
        <div className="topbar-in">
          <div className="brand">
            <LogoIcon size={28} />
            <span className="brand-t">{EXAM_TITLE}</span>
          </div>
        </div>
      </header>
      <main className="wrap">
        <section className="score-hero">
          <div className="sh-text">
            <p className="muted">الطالب</p>
            <h1 className="sh-name">{name}</h1>
            <p className="sh-mark">
              العلامة: <b dir="ltr">{fmt(g.total)} / {g.max}</b>
            </p>
            <p className="sh-mark">
              النسبة المئوية: <b dir="ltr">{fmt(g.percent)}%</b>
            </p>
            <p className="sh-mark">
              التقدير: <b>{gradeLabelAr(g.percent)}</b>
            </p>
          </div>
          <Ring percent={g.percent} />
        </section>
        <Counts g={g} />
        <p className="muted small">عدد الفروع الكلي {TOTAL_PARTS}؛ يُحتسب الفرع «صحيحاً» عند نيل علامته كاملة، و«صحيحاً جزئياً» عند نيل جزء منها.</p>
        <div className="actions no-print">
          <button type="button" className="btn btn-primary" onClick={() => downloadReport(name, answers, g)}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3v12m0 0l-4-4m4 4l4-4M4 20h16" />
            </svg>
            تنزيل تقرير TXT
          </button>
          <button type="button" className="btn btn-outline" onClick={onNew}>
            بدء محاولة جديدة
          </button>
          {onResend && (
            <button type="button" className="btn btn-ghost" onClick={onResend} disabled={sendStatus === 'sending'}>
              {sendStatus === 'sending' ? 'جارٍ الإرسال…' : 'إعادة إرسال النتيجة'}
            </button>
          )}
        </div>
        <p className="muted small no-print" role="status">
          {sendStatus === 'success' && 'تم استلام النتيجة على الخادم (إيصال مؤكد).'}
          {sendStatus === 'failed' && 'لم يتأكد استلام النتيجة؛ حُفظت المحاولة محلياً لإعادة إرسالها لاحقاً بالمعرّف نفسه.'}
          {sendStatus === 'sending' && 'جارٍ إرسال النتيجة إلى سجل النتائج…'}
          {sendStatus === 'idle' && 'نتيجة هذه المحاولة محفوظة على هذا الجهاز فقط.'}
        </p>
        <h2 className="sec-title">تفصيل العلامات</h2>
        <ScoreTable g={g} />
        <h2 className="sec-title">الإجابات والحلول</h2>
        <ResultDetails answers={answers} graded={g} />
      </main>
      <ContactBar />
    </div>
  );
}
