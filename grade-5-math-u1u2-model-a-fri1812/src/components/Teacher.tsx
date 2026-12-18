import { useMemo, useState } from 'react'
import { ALL_BRANCHES, AR_LETTERS, COVERAGE, QUESTIONS, TOTAL_BRANCHES, TOTAL_MARKS, TOTAL_QUESTIONS } from '../data'
import { TEACHER_PASSWORD } from '../config'
import { gradeBranch, keyAnswer, rubric, scoreAll } from '../lib/grade'
import { lessonOverlap, lessonTotals } from '../lib/lessons'
import { loadAttempts, saveAttempts, TEACHER_KEY, type Attempt } from '../lib/store'
import { Figure } from './figures'
import { Results } from './Results'
import { downloadTxt, teacherKeyText } from './report'
import { Rich } from './Tex'

const DIFF = ['', 'أساسي', 'متوسط', 'متقدم']

function Keys() {
  return (
    <div>
      <div className="card tnote">
        <Rich t={`الأسئلة ${TOTAL_QUESTIONS} وفروعها ${TOTAL_BRANCHES}. لكل فرع علامة واحدة (مجموع السؤال 3 علامات، والمجموع الكلي ${TOTAL_MARKS} علامة)، وتوجد علامات جزئية بحسب المعايير الموضحة تحت كل فرع.`} />
      </div>
      {QUESTIONS.map((question) => (
        <section key={question.n} className="card tq">
          <h3>السؤال {question.n}</h3>
          <div className="ctx"><Rich t={question.ctx} /></div>
          {question.fig && <div className="figbox"><Figure f={question.fig} /></div>}
          {question.b.map((branch, i) => (
            <div key={branch.id} className="tb">
              <div className="rb-h">
                <span className="bl-badge">{AR_LETTERS[i]}</span>
                <span className="tag lvl">{DIFF[branch.d]}</span>
                <span className="muted">{branch.kind}</span>
                <span className="rb-m" dir="ltr">{branch.id}</span>
              </div>
              <div className="prompt"><Rich t={branch.p} /></div>
              {branch.fig && <div className="figbox"><Figure f={branch.fig} /></div>}
              <div className="ans c"><h5>مفتاح الإجابة</h5><div className="pre"><Rich t={gradeBranch(branch, keyAnswer(branch)).correct} /></div></div>
              <div className="sol"><h5>الشرح وخطوات الحل</h5><ol>{branch.sol.map((text, index) => <li key={index}><Rich t={text} /></li>)}</ol></div>
              <div className="sol"><h5>معايير التصحيح وتوزيع العلامات (من 1)</h5><ul>{rubric(branch).map((rule, index) => <li key={index}><Rich t={rule} /></li>)}</ul></div>
              <div className="src"><Rich t={`المصدر: ${branch.src.u === 1 ? 'الوحدة الأولى' : 'الوحدة الثانية'} — ${branch.src.l} — ${branch.src.pg}`} /></div>
            </div>
          ))}
        </section>
      ))}
    </div>
  )
}

function Coverage() {
  const total = ALL_BRANCHES.length
  const byDifficulty = [1, 2, 3].map((difficulty) => ALL_BRANCHES.filter(({ b }) => b.d === difficulty).length)
  const distribution = lessonTotals(scoreAll(QUESTIONS, {}))
  const distributionMax = distribution.reduce((sum, lesson) => sum + lesson.max, 0)
  const overlaps = lessonOverlap()
  return (
    <div className="card">
      <p>عدد الأسئلة الرئيسية: <b dir="ltr">{QUESTIONS.length}</b> — عدد الفروع: <b dir="ltr">{total}</b> — التوزيع: أساسي <b dir="ltr">{byDifficulty[0]}</b> ، متوسط <b dir="ltr">{byDifficulty[1]}</b> ، متقدم <b dir="ltr">{byDifficulty[2]}</b>.</p>
      <p className="muted"><Rich t={`مجموع الحد الأقصى في توزيعات الدروس ${distributionMax}، ومجموع الاختبار الفعلي ${TOTAL_MARKS}. ${overlaps.length ? `يوجد ${overlaps.length} فروع مشتركة تُحتسب في كل درس مشمول، وهذا الفائض بسبب التداخل الحقيقي.` : 'لا توجد فروع مشتركة.'}`} /></p>
      <div className="tablewrap">
        <table className="ttable">
          <thead><tr><th>الوحدة</th><th>الدرس (من سجل المنهاج)</th><th>الصفحات</th><th>الفروع التي تغطيه</th></tr></thead>
          <tbody>
            {COVERAGE.map((coverage) => (
              <tr key={coverage.l}><td>{coverage.u === 1 ? 'الأولى' : 'الثانية'}</td><td><Rich t={coverage.l} /></td><td><Rich t={coverage.pg} /></td><td dir="ltr">{coverage.ids.join(' · ')}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function Attempts() {
  const [list, setList] = useState<Attempt[]>(loadAttempts)
  const [selected, setSelected] = useState<string | null>(null)
  const rows = useMemo(() => list.map((attempt) => ({ attempt, scored: scoreAll(QUESTIONS, attempt.answers) })), [list])
  const current = list.find((attempt) => attempt.id === selected)
  if (current)
    return (
      <div>
        <div className="no-print tbar">
          <button className="btn ghost" onClick={() => setSelected(null)}>→ العودة إلى القائمة</button>
          <button className="btn ghost" onClick={() => window.print()}>طباعة</button>
        </div>
        <Results attempt={current} teacher />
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
              {rows.map(({ attempt, scored }) => (
                <tr key={attempt.id}>
                  <td dir="ltr">{attempt.id}</td><td>{attempt.name}</td><td dir="ltr">{scored.total} / {scored.max}</td><td dir="ltr">{scored.pct}%</td>
                  <td className="no-print">
                    <button className="btn sm" onClick={() => setSelected(attempt.id)}>مراجعة الإجابات</button>{' '}
                    <button className="btn ghost sm" onClick={() => { const next = list.filter((item) => item.id !== attempt.id); saveAttempts(next); setList(next) }}>حذف</button>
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
  const [ok, setOk] = useState(sessionStorage.getItem(TEACHER_KEY) === '1')
  const [password, setPassword] = useState('')
  const [bad, setBad] = useState(false)
  const [tab, setTab] = useState<'keys' | 'cov' | 'att'>('keys')
  if (!ok)
    return (
      <div className="gate">
        <form
          className="card gate-card"
          onSubmit={(event) => {
            event.preventDefault()
            if (password === TEACHER_PASSWORD) {
              sessionStorage.setItem(TEACHER_KEY, '1')
              setOk(true)
            } else setBad(true)
          }}
        >
          <h2>منطقة المعلم</h2>
          <label htmlFor="pw">كلمة المرور</label>
          <input id="pw" type="password" dir="ltr" value={password} onChange={(event) => { setPassword(event.target.value); setBad(false) }} autoComplete="off" />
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
        <button className="btn ghost sm" onClick={() => { sessionStorage.removeItem(TEACHER_KEY); setOk(false); setPassword('') }}>خروج</button>
      </div>
      {tab === 'keys' && <Keys />}
      {tab === 'cov' && <Coverage />}
      {tab === 'att' && <Attempts />}
    </div>
  )
}
