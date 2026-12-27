import { useState } from 'react'
import { Check, ClipboardCheck, GraduationCap, LockKeyhole, Printer } from 'lucide-react'
import { lessons, problems, solutions } from './data'
import { Inline, Num, Rich } from './math'

export function Gate({ onOk }: { onOk: () => void }) {
  const [err, setErr] = useState(false)
  return (
    <main className="auth">
      <form className="card striped" onSubmit={(e) => {
        e.preventDefault()
        if (new FormData(e.currentTarget).get('pass') === 'somer173') onOk()
        else setErr(true)
      }}>
        <LockKeyhole size={38} />
        <h2>منطقة المعلم</h2>
        <p style={{ textAlign: 'center', fontSize: 14, color: 'var(--muted)', margin: '-8px 0 14px' }}>الحلول التفصيلية محميّة بكلمة سر</p>
        <label>كلمة المرور
          <input type="password" name="pass" autoFocus required autoComplete="off" onChange={() => setErr(false)} />
        </label>
        {err && <div role="alert">كلمة المرور غير صحيحة</div>}
        <button className="primary">دخول</button>
      </form>
    </main>
  )
}

export function Teacher() {
  const [t, setT] = useState(0) // 0 = ملخص
  const p = t ? problems[t - 1] : null
  const sol = p ? solutions[p.id] : null
  return (
    <main className="teacher-wrap wrap">
      <div className="card striped">
        <div className="teacher-head">
          <h2><GraduationCap /> منطقة المعلم – الحلول التفصيلية</h2>
          <button className="noprint" onClick={() => print()}><Printer size={18} />طباعة</button>
        </div>
        <p style={{ marginBottom: 0 }}>الحلول الكاملة للمسائل الخمس عشرة، مع الرمز <Inline s={'\\(F\\)'} /> للمحصلة في جميع الحالات.</p>
        <div className="ttabs">
          <button className={`sum ${t === 0 ? 'current' : ''}`} onClick={() => setT(0)}>ملخص الإجابات</button>
          {problems.map((x, i) => (
            <button key={x.id} className={t === i + 1 ? 'current' : ''} onClick={() => setT(i + 1)}><span className="num">{x.id}</span></button>
          ))}
        </div>
      </div>

      {!p || !sol ? (
        <div className="card" style={{ marginTop: 20 }}>
          <h2><ClipboardCheck /> مفتاح الإجابات النهائية</h2>
          {lessons.map((l) => (
            <div key={l.id}>
              <div className="label">{l.unit} – {l.name}</div>
              <div className="scroll">
                <table className="key">
                  <tbody>
                    {problems.filter((x) => x.lesson === l.id).map((x) => (
                      <tr key={x.id} onClick={() => setT(x.id)} style={{ cursor: 'pointer' }}>
                        <td>المسألة <Num v={x.id} /></td>
                        <td><Inline s={solutions[x.id].final} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card" style={{ marginTop: 20 }}>
          <h2>حل المسألة <Num v={p.id} /> <span className="chip">{p.level}</span></h2>
          <div className="ptitle">{p.title}</div>
          <p><Inline s={p.intro} /></p>
          <ul>{p.parts.map((q, i) => <li key={i}><Inline s={q} /></li>)}</ul>
          <div className="steps">
            {sol.steps.map((s, i) => (
              <div className="step" key={i}>
                <h3><span className="no">{i + 1}</span><Inline s={s.title} /></h3>
                <Rich s={s.body} />
              </div>
            ))}
          </div>
          <div className="final">
            <h3><Check /> الخلاصة</h3>
            <p><Inline s={sol.final} /></p>
          </div>
          <div className="qnav noprint">
            <button disabled={t <= 1} onClick={() => setT(t - 1)}>السابقة</button>
            <button className="next" disabled={t >= problems.length} onClick={() => setT(t + 1)}>التالية</button>
          </div>
        </div>
      )}
    </main>
  )
}
