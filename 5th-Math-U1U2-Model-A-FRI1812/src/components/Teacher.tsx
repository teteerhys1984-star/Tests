import { useMemo, useState } from 'react'
import { ALL_BRANCHES, AR_LETTERS, COVERAGE, QUESTIONS } from '../data'
import { gradeBranch, keyAnswer, rubric, scoreAll } from '../lib/grade'
import { loadAttempts, saveAttempts, type Attempt } from '../lib/store'
import { Figure } from './figures'
import { Results } from './Results'
import { downloadTxt, teacherKeyText } from './report'
import { Rich } from './Tex'

const PASS = 'somer173'
const DIFF = ['', 'أساسي', 'متوسط', 'متقدم']

function Keys() {
  return (
    <div>
      <div className="card tnote">
        <b>الأسئلة العشرون وفروعها الستون.</b> لكل فرع علامة واحدة (مجموع السؤال 3 علامات، والمجموع الكلي 60 علامة)، وتوجد علامات جزئية بحسب المعايير الموضحة تحت كل فرع.
      </div>
      {QUESTIONS.map((q) => (
        <section key={q.n} className="card tq">
          <h3>السؤال {q.n}</h3>
          <div className="ctx"><Rich t={q.ctx} /></div>
          {q.fig && <div className="figbox"><Figure f={q.fig} /></div>}
          {q.b.map((b, i) => (
            <div key={b.id} className="tb">
              <div className="rb-h">
                <span className="bl-badge">{AR_LETTERS[i]}</span>
                <span className="tag lvl">{DIFF[b.d]}</span>
                <span className="muted">{b.kind}</span>
                <span className="rb-m" dir="ltr">{b.id}</span>
              </div>
              <div className="prompt"><Rich t={b.p} /></div>
              {b.fig && <div className="figbox"><Figure f={b.fig} /></div>}
              <div className="ans c"><h5>مفتاح الإجابة</h5><div className="pre"><Rich t={gradeBranch(b, keyAnswer(b)).correct} /></div></div>
              <div className="sol"><h5>الشرح وخطوات الحل</h5><ol>{b.sol.map((t, k) => <li key={k}><Rich t={t} /></li>)}</ol></div>
              <div className="sol"><h5>معايير التصحيح وتوزيع العلامات (من 1)</h5><ul>{rubric(b).map((t, k) => <li key={k}>{t}</li>)}</ul></div>
              <div className="src">المصدر: {b.src.u === 1 ? 'الوحدة الأولى' : 'الوحدة الثانية'} — {b.src.l} — {b.src.pg}</div>
            </div>
          ))}
        </section>
      ))}
    </div>
  )
}

function Coverage() {
  const total = ALL_BRANCHES.length
  const byD = [1, 2, 3].map((d) => ALL_BRANCHES.filter((x) => x.b.d === d).length)
  return (
    <div className="card">
      <p>عدد الأسئلة الرئيسية: <b dir="ltr">{QUESTIONS.length}</b> — عدد الفروع: <b dir="ltr">{total}</b> — التوزيع: أساسي <b dir="ltr">{byD[0]}</b> ، متوسط <b dir="ltr">{byD[1]}</b> ، متقدم <b dir="ltr">{byD[2]}</b>.</p>
      <div className="tablewrap">
        <table className="ttable">
          <thead><tr><th>الوحدة</th><th>الدرس (من سجل المنهاج)</th><th>الصفحات</th><th>الفروع التي تغطيه</th></tr></thead>
          <tbody>
            {COVERAGE.map((c) => (
              <tr key={c.l}><td>{c.u === 1 ? 'الأولى' : 'الثانية'}</td><td>{c.l}</td><td>{c.pg}</td><td dir="ltr">{c.ids.join(' · ')}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function Attempts() {
  const [list, setList] = useState<Attempt[]>(loadAttempts())
  const [sel, setSel] = useState<string | null>(null)
  const rows = useMemo(() => list.map((a) => ({ a, s: scoreAll(QUESTIONS, a.answers) })), [list])
  const cur = list.find((a) => a.id === sel)
  if (cur)
    return (
      <div>
        <div className="no-print tbar">
          <button className="btn ghost" onClick={() => setSel(null)}>→ العودة إلى القائمة</button>
          <button className="btn ghost" onClick={() => window.print()}>طباعة</button>
        </div>
        <Results name={cur.name} answers={cur.answers} teacher />
      </div>
    )
  return (
    <div className="card">
      <h3>محاولات الطالبات ونتائجهن</h3>
      {rows.length === 0 ? (
        <p className="muted">لا توجد محاولات مسلَّمة بعد.</p>
      ) : (
        <div className="tablewrap">
          <table className="ttable">
            <thead><tr><th>#</th><th>اسم الطالبة</th><th>العلامة</th><th>النسبة</th><th className="no-print">إجراءات</th></tr></thead>
            <tbody>
              {rows.map(({ a, s }) => (
                <tr key={a.id}>
                  <td dir="ltr">{a.id}</td><td>{a.name}</td><td dir="ltr">{s.total} / {s.max}</td><td dir="ltr">{s.pct}%</td>
                  <td className="no-print">
                    <button className="btn sm" onClick={() => setSel(a.id)}>مراجعة الإجابات</button>{' '}
                    <button className="btn ghost sm" onClick={() => { const n = list.filter((x) => x.id !== a.id); saveAttempts(n); setList(n) }}>حذف</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="no-print tbar"><button className="btn ghost" onClick={() => window.print()}>طباعة القائمة</button></div>
    </div>
  )
}

export function Teacher() {
  const [ok, setOk] = useState(sessionStorage.getItem('m5.t') === '1')
  const [pw, setPw] = useState('')
  const [bad, setBad] = useState(false)
  const [tab, setTab] = useState<'keys' | 'cov' | 'att'>('keys')
  if (!ok)
    return (
      <div className="gate">
        <form
          className="card gate-card"
          onSubmit={(e) => {
            e.preventDefault()
            if (pw === PASS) {
              sessionStorage.setItem('m5.t', '1')
              setOk(true)
            } else setBad(true)
          }}
        >
          <h2>منطقة المعلم</h2>
          <label htmlFor="pw">كلمة المرور</label>
          <input id="pw" type="password" dir="ltr" value={pw} onChange={(e) => { setPw(e.target.value); setBad(false) }} autoComplete="off" />
          {bad && <p className="err">كلمة المرور غير صحيحة.</p>}
          <button className="btn" type="submit">دخول</button>
          <a className="back-link" href="#/">العودة إلى الاختبار</a>
        </form>
      </div>
    )
  return (
    <div className="teacher">
      <div className="tabs no-print">
        <button className={tab === 'keys' ? 'on' : ''} onClick={() => setTab('keys')}>الأسئلة والمفاتيح</button>
        <button className={tab === 'cov' ? 'on' : ''} onClick={() => setTab('cov')}>التغطية والمصادر</button>
        <button className={tab === 'att' ? 'on' : ''} onClick={() => setTab('att')}>المحاولات</button>
        <span className="grow" />
        <button className="btn ghost sm" onClick={() => window.print()}>طباعة</button>
        <button className="btn ghost sm" onClick={() => downloadTxt('مفاتيح_الإجابات', teacherKeyText())}>تنزيل المفاتيح</button>
        <button className="btn ghost sm" onClick={() => { sessionStorage.removeItem('m5.t'); setOk(false); setPw('') }}>خروج</button>
      </div>
      {tab === 'keys' && <Keys />}
      {tab === 'cov' && <Coverage />}
      {tab === 'att' && <Attempts />}
    </div>
  )
}
