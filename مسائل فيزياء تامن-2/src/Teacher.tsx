import { useState } from 'react'
import { ChevronLeft, ChevronRight, Printer, CheckCircle2, Trophy } from 'lucide-react'
import { problems, lessons } from './data'
import { M, Rich } from './rich'
import { ProblemBody, Enrich } from './Platform'
import { ProblemNav, Pips } from './ui'

export function Solution({ id }: { id: number }) {
  const p = problems[id - 1]
  const [title, ...rest] = p.solution.split('\n')
  return (
    <section className="card solution">
      <h2><span className="sticker ok"><CheckCircle2 size={16} /> الحل التفصيلي</span> {title}</h2>
      <Rich s={rest.join('\n')} />
      <div className="finalAns">
        <span><Trophy size={18} /> الناتج النهائي</span>
        <M s={p.answers} />
      </div>
    </section>
  )
}

export function Summary({ go }: { go: (n: number) => void }) {
  return (
    <div className="card">
      <h2>ملخص الإجابات النهائية</h2>
      {lessons.map((L, li) => (
        <div key={li} className={'sumGroup c-' + L.color}>
          <h3>{L.unit} – {L.name}</h3>
          <div className="scroll">
            <table className="tbl">
              <thead><tr><th>المسألة</th><th>المستوى</th><th>النواتج</th></tr></thead>
              <tbody>
                {problems.filter((p) => p.lesson === li).map((p) => (
                  <tr key={p.id} className="clickRow" onClick={() => go(p.id)}>
                    <td><b>{p.id}</b> – {p.title}</td>
                    <td><Pips n={p.level} name={p.levelName} /></td>
                    <td><M s={p.answers} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
      <div className="note"><b>انتهت المسائل الخمس عشرة وحلولها التفصيلية.</b> اضغط على أي صف للانتقال إلى الحل الكامل.</div>
    </div>
  )
}

export default function Teacher({ print }: { print: () => void }) {
  const [pid, setPid] = useState(0)
  const go = (n: number) => { setPid(n); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const p = pid ? problems[pid - 1] : null
  return (
    <main className="wrap teacherArea">
      <div className="card teacherHead">
        <h2>منطقة المعلم <span className="chip">القسم الثاني: الحلول التفصيلية</span></h2>
        <p>اختر المسألة من التبويبات لعرض الحل الكامل مع الرسم المحلول والمختبر المضبوط على معطياتها.</p>
        <button onClick={print}><Printer size={17} /> طباعة كل الحلول</button>
      </div>
      <ProblemNav cur={pid} set={go} onSummary={() => go(0)} summary={pid === 0} />
      {!p ? (
        <Summary go={go} />
      ) : (
        <div className="stack">
          <div className={'card question c-' + lessons[p.lesson].color}>
            <ProblemBody p={p} solved />
          </div>
          <Solution id={p.id} />
          <Enrich p={p} preset={p.lab} unlocked />
          <div className="qnav">
            <button disabled={pid === 1} onClick={() => go(pid - 1)}><ChevronRight size={17} /> السابقة</button>
            <button className="next" disabled={pid === problems.length} onClick={() => go(pid + 1)}>التالية <ChevronLeft size={17} /></button>
          </div>
        </div>
      )}
    </main>
  )
}

export function PrintSheet({ mode }: { mode: 'problems' | 'solutions' | null }) {
  if (!mode) return null
  return (
    <div className="sheet">
      <div className="sheetHead">
        <h1>{mode === 'problems' ? 'ورقة مسائل فيزياء – الصف الثامن' : 'الحلول التفصيلية – فيزياء الصف الثامن'}</h1>
        <p>المهندس سومر شاهين – 0930215022</p>
      </div>
      {problems.map((p) => (
        <section className="sheetItem" key={p.id}>
          <div className="card question">
            <ProblemBody p={p} solved={mode === 'solutions'} />
          </div>
          {mode === 'solutions' && <Solution id={p.id} />}
          {mode === 'problems' && <div className="lines" aria-hidden="true">{Array.from({ length: 6 }).map((_, i) => <i key={i} />)}</div>}
        </section>
      ))}
      <div className="sheetEnd">{mode === 'solutions' ? 'انتهت المسائل الخمس عشرة وحلولها التفصيلية' : 'بالتوفيق!'}</div>
    </div>
  )
}
