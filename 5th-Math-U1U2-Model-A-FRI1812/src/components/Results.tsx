import { useMemo } from 'react'
import { AR_LETTERS, QUESTIONS } from '../data'
import { scoreAll } from '../lib/grade'
import { Figure } from './figures'
import { Rich } from './Tex'
import { buildReport, downloadTxt } from './report'

const LABEL: Record<string, string> = { correct: 'صحيحة', partial: 'علامة جزئية', wrong: 'خاطئة', blank: 'غير مجابة' }

export function Results({ name, answers, teacher, onNew }: { name: string; answers: Record<string, unknown>; teacher?: boolean; onNew?: () => void }) {
  const sc = useMemo(() => scoreAll(QUESTIONS, answers), [answers])
  const emoji = sc.pct >= 90 ? 'ممتاز! أحسنتِ' : sc.pct >= 70 ? 'عمل جيد جداً' : sc.pct >= 50 ? 'جهد جيد، واصلي التدرّب' : 'لا بأس، راجعي الشروح وحاولي مجدداً'
  return (
    <div className="results">
      <section className="card hero-res">
        <div className="res-name">الطالبة: <b>{name}</b></div>
        <div className="res-score">
          <span dir="ltr" className="big">{sc.total}</span>
          <span className="of" dir="ltr">/ {sc.max}</span>
        </div>
        <div className="res-pct" dir="ltr">{sc.pct}%</div>
        <p className="res-msg">{emoji}</p>
        <div className="res-stats">
          <div className="st ok"><b dir="ltr">{sc.ok}</b><span>فروع صحيحة</span></div>
          <div className="st pa"><b dir="ltr">{sc.part}</b><span>علامات جزئية</span></div>
          <div className="st wr"><b dir="ltr">{sc.wrong}</b><span>فروع خاطئة</span></div>
          <div className="st bl"><b dir="ltr">{sc.blank}</b><span>غير مجابة</span></div>
        </div>
        <div className="res-actions no-print">
          <button className="btn" onClick={() => downloadTxt(name, buildReport(name, answers, sc))}>تنزيل التقرير (TXT)</button>
          <button className="btn ghost" onClick={() => window.print()}>طباعة</button>
          {onNew && <button className="btn ghost" onClick={onNew}>اختبار جديد</button>}
        </div>
      </section>

      {QUESTIONS.map((q) => {
        const qs = Math.round(q.b.reduce((a, b) => a + sc.per[b.id].earned, 0) * 100) / 100
        return (
          <details key={q.n} className="card rq" open={teacher ? false : undefined}>
            <summary>
              <span className="qn">السؤال {q.n}</span>
              <span className="qs" dir="ltr">{qs} / 3</span>
              <span className="dots">
                {q.b.map((b) => (
                  <i key={b.id} className={'rd ' + sc.per[b.id].status} title={LABEL[sc.per[b.id].status]} />
                ))}
              </span>
            </summary>
            <div className="rq-body">
              <div className="ctx"><Rich t={q.ctx} /></div>
              {q.fig && <div className="figbox"><Figure f={q.fig} /></div>}
              {q.b.map((b, i) => {
                const r = sc.per[b.id]
                return (
                  <div key={b.id} className={'rb ' + r.status}>
                    <div className="rb-h">
                      <span className="bl-badge">{AR_LETTERS[i]}</span>
                      <b className={'tag ' + r.status}>{LABEL[r.status]}</b>
                      <span className="rb-m" dir="ltr">{r.earned} / 1</span>
                    </div>
                    <div className="prompt"><Rich t={b.p} /></div>
                    {b.fig && <div className="figbox"><Figure f={b.fig} /></div>}
                    <div className="ans-grid">
                      <div className="ans s"><h5>إجابتك</h5><div className="pre"><Rich t={r.student} /></div></div>
                      <div className="ans c"><h5>الإجابة الصحيحة</h5><div className="pre"><Rich t={r.correct} /></div></div>
                    </div>
                    <div className="sol">
                      <h5>شرح الحل</h5>
                      <ol>{b.sol.map((t, k) => <li key={k}><Rich t={t} /></li>)}</ol>
                    </div>
                    {teacher && <div className="src">المصدر: {b.src.u === 1 ? 'الوحدة الأولى' : 'الوحدة الثانية'} — {b.src.l} — {b.src.pg}</div>}
                  </div>
                )
              })}
            </div>
          </details>
        )
      })}
    </div>
  )
}
