import { useState, type ReactNode } from 'react'
import { GraduationCap, ChevronLeft, Lightbulb, AlertTriangle, Sparkles, FlaskConical, Eye, RotateCcw, ListChecks, KeyRound, Users, Trash2 } from 'lucide-react'
import { questions, lessons, byN } from './questions'
import { sols, type PartSol } from './solutions'
import { Rich, Tex, MathView, abc, letters, matches } from './math'
import { Diagram } from './diagrams'
import { LabHost } from './Labs'
import type { Attempt } from './Workspace'

/* ---------- عرض كتل الحل ---------- */
function cells(row: string) {
  const out: string[] = []
  let cur = ''
  let m = false
  for (const ch of row) {
    if (ch === '$') { m = !m; cur += ch }
    else if (ch === '|' && !m) { out.push(cur); cur = '' }
    else cur += ch
  }
  out.push(cur)
  return out
}

export function Blocks({ b }: { b: string[] }) {
  const out: ReactNode[] = []
  let i = 0
  while (i < b.length) {
    const s = b[i]
    const c = s[0]
    if (c === '|') {
      const rows: string[][] = []
      while (i < b.length && b[i][0] === '|') { rows.push(cells(b[i].slice(1))); i++ }
      out.push(
        <div className="scroll" key={'t' + i}>
          <table>
            <thead><tr>{rows[0].map((h, k) => <th key={k}><Rich s={h} /></th>)}</tr></thead>
            <tbody>{rows.slice(1).map((r, k) => <tr key={k}>{r.map((cc, j) => <td key={j}><Rich s={cc} /></td>)}</tr>)}</tbody>
          </table>
        </div>,
      )
      continue
    }
    if (c === '=') out.push(<Tex key={i} s={s.slice(1)} display />)
    else if (c === '#') out.push(<div className="box" key={i}><div><Tex s={s.slice(1)} display /></div></div>)
    else if (c === '!') out.push(<div className="tip" key={i}><Lightbulb size={20} /><div className="t"><p><Rich s={s.slice(1)} /></p></div></div>)
    else if (c === '?') out.push(<div className="warn" key={i}><AlertTriangle size={20} /><div className="t"><p><Rich s={s.slice(1)} /></p></div></div>)
    else out.push(<p key={i}><Rich s={s} /></p>)
    i++
  }
  return <>{out}</>
}

const hasAr = (s: string) => /[\u0600-\u06FF]/.test(s) || s.includes('$')
export function Model({ s }: { s: string }) {
  return hasAr(s) ? <Rich s={s} /> : <Tex s={s} />
}

/* ---------- عرض الحل لسؤال ---------- */
function SolutionView({ n }: { n: number }) {
  const Q = byN(n)
  const S = sols[n]
  const L = lessons[Q.lesson]
  const [shown, setShown] = useState<Record<string, number>>({})
  const kShown = (j: number, p: PartSol) => Math.min(p.steps.length, shown[n + '-' + j] ?? 1)
  const setK = (j: number, v: number) => setShown({ ...shown, [n + '-' + j]: v })
  const mcq = Q.kind === 'm'
  return (
    <div className="card sol-wrap">
      <div className="sol-title">
        <h2>{mcq ? 'حل السؤال' : 'حل المسألة'} {n}</h2>
        <span className="chip">{Q.level}</span>
        <span className="chip teal">{L.name}</span>
        {!mcq && (
          <button style={{ marginInlineStart: 'auto' }} onClick={() => { const all: Record<string, number> = {}; S.parts?.forEach((p, j) => (all[n + '-' + j] = p.steps.length)); setShown(all) }}>
            <Eye size={17} /> إظهار كل الحلول
          </button>
        )}
      </div>
      <div className="sol-intro">
        <p><Rich s={Q.intro} /></p>
        {Q.table && (
          <div className="scroll">
            <table style={{ textAlign: 'center' }}>
              <thead><tr>{Q.table[0].map((h) => <th key={h} className="ltr">{h}</th>)}</tr></thead>
              <tbody>{Q.table.slice(1).map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className="ltr"><MathView s={c} /></td>)}</tr>)}</tbody>
            </table>
          </div>
        )}
      </div>
      <Diagram n={n} solved />

      {mcq ? (
        <>
          <h3 style={{ marginTop: 14 }}><ListChecks /> تحليل الخيارات (لماذا صحّ وكيف تُصاد المموّهات)</h3>
          <div className="opt-analysis">
            {Q.options!.map((o, i) => (
              <div key={i} className={'opt-row ' + (S.key === i ? 'right' : '')}>
                <b>{letters[i]}</b>
                <div>
                  <Rich s={o} />
                  <br />
                  <span style={{ color: S.key === i ? '#9ff0d9' : '#c9d3c4', fontSize: 14.5 }}><Rich s={S.wrong![i]} /></span>
                </div>
              </div>
            ))}
          </div>
          <div className="step">
            <header><b>✓</b> الحل المختصر — الإجابة الصحيحة ({letters[S.key!]})</header>
            <div className="body"><Blocks b={S.why!} /></div>
          </div>
        </>
      ) : (
        S.parts!.map((p, j) => {
          const k = kShown(j, p)
          return (
            <div className="sol-part" key={j}>
              <h3>
                <span className="num">{letters[j]}</span> الفقرة {letters[j]}
                {k === p.steps.length && (
                  <span className="chip orange" dir="ltr"><Model s={p.model} /></span>
                )}
              </h3>
              <div className="q-text"><Rich s={Q.parts[j]} /></div>
              {p.steps.slice(0, k).map((st, si) => (
                <div className="step" key={si}>
                  <header><b>{si + 1}</b> {st.h}</header>
                  <div className="body"><Blocks b={st.b} /></div>
                </div>
              ))}
              <div className="step-actions">
                {k < p.steps.length && <button className="primary" onClick={() => setK(j, k + 1)}>الخطوة التالية <ChevronLeft size={17} /></button>}
                {k < p.steps.length && <button onClick={() => setK(j, p.steps.length)}>أظهر الحل كاملاً</button>}
                {k > 1 && <button onClick={() => setK(j, 1)}><RotateCcw size={16} /> إعادة</button>}
              </div>
            </div>
          )
        })
      )}

      <div className="extra">
        <h3><Sparkles /> إثراء: {S.extra.title}</h3>
        <Blocks b={S.extra.b} />
        {S.lab && (
          <>
            <h3 style={{ marginBottom: 10 }}><FlaskConical /> جرّب بنفسك: غيّر القيم وراقب النتيجة</h3>
            <LabHost key={n} spec={S.lab} />
          </>
        )}
      </div>
    </div>
  )
}

/* ---------- مفتاح الإجابات ---------- */
function KeyView() {
  return (
    <div className="card">
      <h2><KeyRound color="var(--gold)" /> ملخص الإجابات النهائية</h2>
      <h3 style={{ marginTop: 18 }}>المسائل الحسابية</h3>
      <div className="scroll">
        <table>
          <thead><tr><th>رقم المسألة</th><th>الدرس</th><th>النتائج الأساسية (بحسب الفقرات)</th></tr></thead>
          <tbody>
            {questions.filter((q) => q.kind === 'p').map((q) => (
              <tr key={q.n}>
                <td className="ltr">{q.n}</td>
                <td>{lessons[q.lesson].name}</td>
                <td>
                  {sols[q.n].parts!.map((p, j) => (
                    <div key={j} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '2px 0' }}>
                      <b style={{ color: 'var(--gold)' }}>{letters[j]})</b> <Model s={p.model} />
                    </div>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3 style={{ marginTop: 18 }}>أسئلة الاختيار من متعدد</h3>
      <div className="scroll">
        <table>
          <thead><tr><th>السؤال</th><th>الدرس</th><th>الإجابة الصحيحة</th></tr></thead>
          <tbody>
            {questions.filter((q) => q.kind === 'm').map((q) => (
              <tr key={q.n}>
                <td className="ltr">{q.n}</td>
                <td>{lessons[q.lesson].name}</td>
                <td><b style={{ color: '#7ce6cc' }}>{letters[sols[q.n].key!]}</b> — <Rich s={q.options![sols[q.n].key!]} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="note-line">
        ملاحظة تعليمية: في مسائل القوى المتوازية لا يكفي حساب شدة المحصلة؛ يجب تحديد موقع حاملها أيضاً باستخدام مبدأ العزوم. وفي مسائل الكهرباء الساكنة يجب تحويل الشحنات إلى الكولوم والمسافات إلى المتر قبل التعويض في قانون كولوم.
      </p>
    </div>
  )
}

/* ---------- تصحيح محاولة ---------- */
type Row = { n: number; part: number; kind: 'p' | 'm'; student: string; model: ReactNode; status: 'ok' | 'no' | 'man' | 'em'; work: string[] }
function evaluate(a: Attempt) {
  const rows: Row[] = []
  for (const q of questions) {
    const S = sols[q.n]
    if (q.kind === 'm') {
      const w = a.work[q.n + '-0'] || []
      const ch = abc.indexOf(w[0])
      rows.push({
        n: q.n, part: 0, kind: 'm',
        student: ch >= 0 ? letters[ch] : '—',
        model: <b>{letters[S.key!]}</b>,
        status: ch < 0 ? 'em' : ch === S.key ? 'ok' : 'no',
        work: [],
      })
    } else {
      S.parts!.forEach((p, j) => {
        const w = a.work[q.n + '-' + j] || []
        const fin = w[3]?.trim() || w[2]?.trim() || ''
        const any = w.some((s) => s?.trim())
        rows.push({
          n: q.n, part: j, kind: 'p', student: fin, model: <Model s={p.model} />,
          status: !any ? 'em' : p.ans ? (matches(fin, p.ans) ? 'ok' : 'no') : 'man',
          work: w,
        })
      })
    }
  }
  const auto = rows.filter((r) => r.status === 'ok' || r.status === 'no' || (r.status === 'em' && (r.kind === 'm' || !!sols[r.n].parts?.[r.part].ans)))
  const ok = rows.filter((r) => r.status === 'ok').length
  return { rows, ok, autoTotal: auto.length, manual: rows.filter((r) => r.status === 'man').length, empty: rows.filter((r) => r.status === 'em').length }
}
const stLabel = { ok: 'صحيح', no: 'يحتاج مراجعة', man: 'مراجعة يدوية', em: 'دون إجابة' }

function AttemptView({ a }: { a: Attempt }) {
  const ev = evaluate(a)
  return (
    <div className="card" style={{ marginTop: 14 }}>
      <h2>نتيجة {a.name}</h2>
      <div className="score" dir="ltr">{ev.ok} / {ev.autoTotal} <small>({Math.round((ev.ok / ev.autoTotal) * 100)}%)</small></div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <span className="chip teal">صحيح تلقائياً: {ev.ok}</span>
        <span className="chip">فقرات للمراجعة اليدوية: {ev.manual}</span>
        <span className="chip orange">دون إجابة: {ev.empty}</span>
      </div>
      <p className="note-line">يقارن التصحيح التلقائي القيمة العددية في خانة «النتيجة النهائية» (بتسامح 1%)، ويقبل أي صيغة مكافئة (كسر، جذر، ×10^n). الفقرات التعليلية تحتاج مراجعتك.</p>
      <div className="scroll">
        <table>
          <thead><tr><th>السؤال</th><th>إجابة الطالب</th><th>النموذجي</th><th>الحالة</th></tr></thead>
          <tbody>
            {ev.rows.map((r, i) => (
              <tr key={i} className={r.status === 'ok' ? 'ok' : r.status === 'no' ? 'no' : ''}>
                <td>{r.kind === 'm' ? 'س' : 'م'}{r.n}{r.kind === 'p' ? ` (${letters[r.part]})` : ''}</td>
                <td className="ltr">
                  {r.kind === 'm' ? r.student : r.student ? <MathView s={r.student} /> : '—'}
                  {r.kind === 'p' && r.work.slice(0, 3).some(Boolean) && (
                    <details style={{ textAlign: 'right', fontSize: 13, color: 'var(--muted)' }}>
                      <summary style={{ cursor: 'pointer' }}>عمل الطالب</summary>
                      {r.work.slice(0, 3).map((t, k) => t && <div key={k} dir="ltr"><MathView s={t} /></div>)}
                      {r.work[4] && <div dir="ltr">الوحدة: <MathView s={r.work[4]} /></div>}
                    </details>
                  )}
                </td>
                <td className="ltr">{r.model}</td>
                <td><span className={'st ' + r.status}>{stLabel[r.status]}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/* ---------- الصفحة ---------- */
export default function Teacher({ attempts, clear }: { attempts: Attempt[]; clear: () => void }) {
  const [view, setView] = useState<'sol' | 'key' | 'att'>('sol')
  const [n, setN] = useState(1)
  const [ai, setAi] = useState(0)
  return (
    <main className="wrap teacher">
      <div className="card">
        <div className="t-head">
          <h2><GraduationCap /> منطقة المعلم</h2>
          <span className="chip teal">الحلول التفصيلية · الإثراء · التصحيح</span>
        </div>
        <div className="t-views">
          <button className={view === 'sol' ? 'current' : ''} onClick={() => setView('sol')}><ListChecks size={18} /> الحلول التفصيلية</button>
          <button className={view === 'key' ? 'current' : ''} onClick={() => setView('key')}><KeyRound size={18} /> مفتاح الإجابات</button>
          <button className={view === 'att' ? 'current' : ''} onClick={() => setView('att')}><Users size={18} /> محاولات الطلاب ({attempts.length})</button>
        </div>
        {view === 'sol' && (
          <div className="lessons">
            {lessons.map((l, li) => (
              <div className="lesson" key={li} style={{ ['--lc' as string]: l.color }}>
                <h4>{l.name}</h4>
                <small>{l.unit}</small>
                <div className="row">
                  {questions.filter((q) => q.lesson === li).map((q) => (
                    <button key={q.n} className={`tab ${q.kind === 'm' ? 'mcq' : ''} ${n === q.n ? 'current' : ''}`} onClick={() => setN(q.n)} aria-label={`حل ${q.n}`}>{q.n}</button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <div style={{ height: 18 }} />
      {view === 'sol' && <SolutionView key={n} n={n} />}
      {view === 'key' && <KeyView />}
      {view === 'att' && (
        <div className="card">
          <h2><Users color="var(--gold)" /> محاولات الطلاب على هذا المتصفح</h2>
          {attempts.length === 0 ? (
            <div className="empty">لا توجد محاولات مسلّمة بعد. عندما يسلّم طالب ورقته ستظهر هنا مع التصحيح.</div>
          ) : (
            <>
              <div className="attempts">
                {attempts.map((a, i) => {
                  const ev = evaluate(a)
                  return (
                    <button key={i} className={'attempt-btn ' + (ai === i ? 'current' : '')} onClick={() => setAi(i)}>
                      <span>{a.name}</span>
                      <span dir="ltr">{ev.ok} / {ev.autoTotal}</span>
                    </button>
                  )
                })}
              </div>
              <AttemptView a={attempts[Math.min(ai, attempts.length - 1)]} />
              <div className="actions"><button onClick={clear}><Trash2 size={16} /> مسح كل المحاولات</button></div>
            </>
          )}
        </div>
      )}
    </main>
  )
}
