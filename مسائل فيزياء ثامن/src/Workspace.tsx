import { useState } from 'react'
import { BookOpen, Check, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, FlaskConical, GraduationCap, Lightbulb, Trophy, TriangleAlert, Zap } from 'lucide-react'
import { lessons, problems } from './data'
import type { Problem } from './data/types'
import { Lab } from './labs'
import { Inline, M, Num } from './math'

const ord = ['أ', 'ب', 'ج', 'د', 'هـ']

function Hints({ p }: { p: Problem }) {
  const [n, setN] = useState(0)
  return (
    <div className="card striped">
      <h3><Lightbulb /> سلّم التلميحات <span className="chip num">{n} / {p.hints.length}</span></h3>
      <p style={{ margin: '8px 0 4px', color: 'var(--muted)', fontSize: 14 }}>حاول أولاً بنفسك، ثم افتح تلميحاً واحداً في كل مرة.</p>
      {p.hints.map((h, i) => (
        <button key={i} disabled={i > n} className={`hint ${i < n ? 'shown' : 'locked'}`} onClick={() => i === n && setN(n + 1)}>
          <b>{i + 1}</b>
          {i < n ? <span><Inline s={h} /></span> : <span>{i === n ? 'اضغط لإظهار التلميح' : 'مقفل'}</span>}
        </button>
      ))}
    </div>
  )
}

function Quiz({ p }: { p: Problem }) {
  const [sel, setSel] = useState<number | null>(null)
  return (
    <div className="card striped">
      <h3><CircleHelp /> اختبر نفسك سريعاً</h3>
      <p><Inline s={p.quiz.q} /></p>
      {p.quiz.options.map((o, i) => (
        <button key={i} className={`option ${sel === null ? '' : i === p.quiz.answer ? 'right' : sel === i ? 'wrong' : ''}`} onClick={() => sel === null && setSel(i)}>
          <b>{i + 1}</b><span><Inline s={o} /></span>
          {sel !== null && i === p.quiz.answer && <Check size={18} style={{ marginInlineStart: 'auto' }} />}
        </button>
      ))}
      {sel !== null && (
        <div className="feedback">
          <strong>{sel === p.quiz.answer ? 'أحسنت! إجابة صحيحة' : 'ليست الإجابة الصحيحة — لا بأس، راجع التفسير:'}</strong>
          <div><Inline s={p.quiz.why} /></div>
          {sel !== p.quiz.answer && <button className="tgl" style={{ marginTop: 8 }} onClick={() => setSel(null)}>حاول مرة أخرى</button>}
        </div>
      )}
    </div>
  )
}

export default function Workspace({ name, idx, go, done, toggle, openTeacher }: {
  name: string; idx: number; go: (i: number) => void; done: number[]; toggle: (id: number) => void; openTeacher: () => void
}) {
  const p = problems[idx]
  const lesson = lessons[p.lesson - 1]
  const isDone = done.includes(p.id)
  const nav = (
    <div className="qnav noprint">
      <button disabled={!idx} onClick={() => go(idx - 1)}><ChevronRight size={17} />السابقة</button>
      <button className={`donebtn ${isDone ? 'on' : ''}`} onClick={() => toggle(p.id)}><Check size={17} />{isDone ? 'تم حلّها' : 'علّمها كمنجزة'}</button>
      {idx < problems.length - 1 ? <button className="next" onClick={() => go(idx + 1)}>التالية<ChevronLeft size={17} /></button> : <button className="primary" onClick={openTeacher}>منطقة المعلم</button>}
    </div>
  )
  return (
    <main className="exam wrap">
      <div className="toolbar">
        <span>أهلاً <strong>{name}</strong></span>
        <div className="bar" aria-hidden="true"><i style={{ width: `${(done.length / problems.length) * 100}%` }} /></div>
        <span>أنجزت <strong className="num">{done.length}</strong> من <strong className="num">{problems.length}</strong> مسألة</span>
      </div>

      <nav className="tabs" aria-label="مسائل الورقة">
        {lessons.map((l) => (
          <div className="tabgroup" key={l.id} style={{ ['--c' as string]: l.color }}>
            <h4>{l.unit} – {['الدرس الأول', 'الدرس الثاني', 'الدرس الأول'][l.id - 1]}: {l.name}</h4>
            <div className="tabrow">
              {problems.filter((x) => x.lesson === l.id).map((x) => {
                const i = problems.indexOf(x)
                return (
                  <button key={x.id} className={`${i === idx ? 'current' : ''} ${done.includes(x.id) ? 'done' : ''}`} onClick={() => go(i)} aria-label={`المسألة ${x.id}`} aria-current={i === idx}>
                    <span className="num">{x.id}</span>{done.includes(x.id) && <Check />}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="workgrid">
        <section className="card striped question">
          <h2>المسألة <Num v={p.id} /> <span className="chip">{p.level}</span></h2>
          <div className="ptitle">{p.title}</div>
          <p><Inline s={p.intro} /></p>
          {p.givens.length > 0 && <>
            <div className="label">المعطيات</div>
            <div className="givens">{p.givens.map((g, i) => <span className="g" key={i}><M t={g} /></span>)}</div>
          </>}
          <div className="label">المطلوب</div>
          <ol className="parts">{p.parts.map((t, i) => <li key={i} data-n={ord[i]}><span><Inline s={t} /></span></li>)}</ol>
          <p className="noprint" style={{ fontSize: 13.5, color: 'var(--muted)', margin: '0 0 4px' }}>
            المصدر: {lesson.unit} – {lesson.name} (ص <Num v={lesson.pages} />) · الرمز <M t="F" /> يدل دائماً على المحصلة.
          </p>
          {nav}
        </section>

        <section className="card striped labcard">
          <h3><FlaskConical /> {p.labTitle}</h3>
          <Lab key={p.id} k={p.lab} />
        </section>
      </div>

      <div className="extras">
        <details className="card lessoncard wide" key={'l' + p.lesson}>
          <summary><BookOpen /> بطاقة الدرس: {lesson.name} <span className="chip">ص {lesson.pages}</span><ChevronDown className="chev" /></summary>
          <ul>{lesson.card.map((c, i) => <li key={i}><Inline s={c} /></li>)}</ul>
        </details>
        <div className="card striped">
          <h3><Zap /> الفكرة الأساسية</h3>
          <p><Inline s={p.concept} /></p>
        </div>
        <Hints key={'h' + p.id} p={p} />
        <div className="card warn">
          <h3><TriangleAlert /> خطأ شائع</h3>
          <p><Inline s={p.mistake} /></p>
        </div>
        <div className="card sport">
          <h3><Trophy /> من الملعب إلى الفيزياء</h3>
          <p><Inline s={p.sport} /></p>
        </div>
        <Quiz key={'q' + p.id} p={p} />
        <div className="card wide cta noprint">
          <div>
            <h3><GraduationCap /> هل حلّلت المسألة؟</h3>
            <p style={{ margin: '4px 0 0' }}>الحل التفصيلي خطوة بخطوة متاح للمعلم فقط داخل «منطقة المعلم».</p>
          </div>
          <button className="primary" onClick={openTeacher}>منطقة المعلم</button>
        </div>
      </div>
    </main>
  )
}
