import { useState } from 'react'
import {
  Atom, Volume2, VolumeX, GraduationCap, UserRound, ArrowLeft, ArrowRight, ClipboardList, Layers, Trophy,
  CloudCheck, LockKeyhole, FlaskConical, CheckCheck, Download, RotateCcw,
} from 'lucide-react'
import Workspace, { type Attempt, answeredCount } from './Workspace'
import Teacher from './Teacher'
import { LabPage } from './Labs'
import { Hero } from './Hero'
import { TopBar, Footer } from './Brand'
import { questions, lessons, TOTAL_POINTS } from './questions'
import { abc, letters } from './math'

const KEY = 'physics8-work', ARCHIVE = 'physics8-submissions', FIN = 'physics8-finished'
function read<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback } catch { return fallback }
}

function Home({ start, openLab }: { start: (name: string) => void; openLab: () => void }) {
  const [name, setName] = useState('')
  return (
    <main className="home wrap">
      <div className="welcome">
        <div className="eyebrow"><span />ورقة تدريبية تفاعلية · IQ200</div>
        <h1>تحدّي <em>الفيزياء</em></h1>
        <p className="tagline">الصف الثامن · <b>القوى المتلاقية</b> و<b>القوى المتوازية</b> و<b>الكهرباء الساكنة</b></p>
        <div className="facts">
          <div><ClipboardList /><strong>18</strong> سؤالاً</div>
          <div><Layers /><strong>9</strong> مسائل</div>
          <div><Trophy /><strong>3</strong> دروس</div>
        </div>
        <form className="entry" onSubmit={(e) => { e.preventDefault(); if (name.trim()) start(name.trim()) }}>
          <label htmlFor="name">اسم الطالب</label>
          <div className="namebox">
            <UserRound size={21} />
            <input id="name" value={name} onChange={(e) => setName(e.target.value)} required pattern=".*\S.*" maxLength={65} placeholder="أدخل اسمك الكامل" autoComplete="name" />
          </div>
          <button className="primary">ابدأ التحدّي <ArrowLeft size={22} /></button>
        </form>
        <div className="saved"><CloudCheck size={18} /> يُحفظ تقدّمك تلقائياً على هذا الجهاز</div>
        <div className="ghost-link">
          <button onClick={openLab}><FlaskConical size={18} /> جرّب المختبر التفاعلي أولاً</button>
        </div>
      </div>
      <Hero />
    </main>
  )
}

function Done({ x, reset, openLab }: { x: Attempt; reset: () => void; openLab: () => void }) {
  const count = answeredCount(x)
  function download() {
    const out = ['تحدّي الفيزياء • الصف الثامن', `اسم الطالب: ${x.name}`, `عدد الإجابات: ${count} من ${TOTAL_POINTS}`, '']
    questions.forEach((q) => {
      out.push(`${q.kind === 'm' ? 'السؤال' : 'المسألة'} ${q.n} — ${lessons[q.lesson].name}`)
      if (q.kind === 'm') {
        const c = abc.indexOf((x.work[q.n + '-0'] || [])[0])
        out.push(`  الاختيار: ${c >= 0 ? letters[c] : '—'}`)
      } else {
        q.parts.forEach((_, j) => {
          const w = x.work[q.n + '-' + j] || []
          out.push(`  (${letters[j]}) القانون: ${w[0] || '—'} | التعويض: ${w[1] || '—'} | الخطوات: ${w[2] || '—'} | النتيجة: ${w[3] || '—'} ${w[4] || ''}`)
        })
      }
    })
    const url = URL.createObjectURL(new Blob(['\ufeff', out.join('\r\n')], { type: 'text/plain;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'الفيزياء-' + x.name.replace(/[^\p{L}\d -]/gu, '_') + '.txt'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return (
    <main className="wrap report">
      <div className="card done-card">
        <div className="big"><CheckCheck size={44} /></div>
        <h2>تم تسليم الورقة بنجاح</h2>
        <p>أحسنت يا <b style={{ color: 'var(--gold)' }}>{x.name}</b>! أجبت عن <b dir="ltr">{count} / {TOTAL_POINTS}</b> من الفقرات والأسئلة.</p>
        <p>الحلول التفصيلية والتصحيح متاحان للمعلم فقط داخل «منطقة المعلم». يمكنك في الأثناء تعميق فهمك بالمختبر التفاعلي.</p>
        <div className="actions">
          <button className="primary" onClick={openLab}><FlaskConical size={18} /> المختبر التفاعلي</button>
          <button onClick={download}><Download size={18} /> تنزيل نسخة من إجاباتي</button>
          <button onClick={reset}><RotateCcw size={18} /> ورقة جديدة</button>
        </div>
      </div>
    </main>
  )
}

export default function App() {
  const [attempt, set] = useState<Attempt | null>(() => read(KEY, null))
  const [attempts, store] = useState<Attempt[]>(() => read(ARCHIVE, []))
  const [finished, finish] = useState<boolean>(() => read(FIN, false))
  const [page, setPage] = useState<'main' | 'lab' | 'auth' | 'teacher'>('main')
  const [labLesson, setLabLesson] = useState(0)
  const [err, setErr] = useState(false)
  const [muted, mute] = useState<boolean>(() => read('physics8-muted', false))
  const [failed, warn] = useState(false)

  function write(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)) } catch { warn(true) } }
  function save(a: Attempt | null) { set(a); write(KEY, a) }
  function audio(done = false) {
    if (muted) return
    try {
      const ctx = new AudioContext()
      ;(done ? [523, 659, 784] : [440, 660]).forEach((f, i, arr) => {
        const o = ctx.createOscillator(), g = ctx.createGain(), at = ctx.currentTime + i * 0.11
        o.frequency.value = f
        g.gain.setValueAtTime(0.06, at)
        g.gain.exponentialRampToValueAtTime(0.0001, at + 0.38)
        o.connect(g).connect(ctx.destination)
        o.start(at)
        o.stop(at + 0.4)
        if (i === arr.length - 1) o.onended = () => ctx.close()
      })
    } catch { /* الصوت غير متاح */ }
  }
  function submit() {
    if (!attempt) return
    const done = { ...attempt, at: Date.now() }
    const list = [done, ...attempts]
    store(list); write(ARCHIVE, list); write(FIN, true); finish(true); audio(true); scrollTo(0, 0)
  }
  const openLab = (l?: number) => { if (l !== undefined) setLabLesson(l); setPage('lab'); scrollTo(0, 0) }
  const working = !!attempt && !finished
  const back = () => { setPage('main'); setErr(false); scrollTo(0, 0) }

  return (
    <div className="shell">
      <TopBar />
      <div className="stripes thin" />
      <header>
        <div className="wrap">
          <div className="brand">
            <div className="mark"><Atom strokeWidth={1.9} /></div>
            الفيزياء<i className="sep" /> <span>الصف الثامن</span>
          </div>
          <div className="controls">
            <button className="icon" aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'} onClick={() => { mute(!muted); write('physics8-muted', !muted) }}>
              {muted ? <VolumeX /> : <Volume2 />}
            </button>
            <button onClick={() => (page === 'lab' ? back() : openLab())}>
              {page === 'lab' ? <><ArrowRight /><span className="lbl">{working ? 'العودة للورقة' : 'رجوع'}</span></> : <><FlaskConical /><span className="lbl">المختبر</span></>}
            </button>
            <button className={'teacher-btn ' + (page === 'auth' || page === 'teacher' ? 'on' : '')} onClick={() => { if (page === 'auth' || page === 'teacher') back(); else { setPage('auth'); setErr(false); scrollTo(0, 0) } }}>
              {page === 'auth' || page === 'teacher' ? <><ArrowRight /><span className="lbl">{working ? 'العودة للورقة' : 'رجوع'}</span></> : <><GraduationCap /><span className="lbl">منطقة المعلم</span></>}
            </button>
          </div>
        </div>
      </header>
      {failed && <p role="alert">تعذر الحفظ على هذا الجهاز.</p>}

      {page === 'auth' ? (
        <main className="auth">
          <form className="card" onSubmit={(e) => { e.preventDefault(); if (new FormData(e.currentTarget).get('pass') === 'somer173') setPage('teacher'); else setErr(true) }}>
            <LockKeyhole className="lock" size={38} />
            <h2>منطقة المعلم</h2>
            <p className="hint">الحلول التفصيلية والإثراء ومفتاح الإجابات محمية بكلمة مرور.</p>
            <label>كلمة المرور<input type="password" name="pass" autoFocus required autoComplete="off" /></label>
            {err && <p role="alert">كلمة المرور غير صحيحة</p>}
            <button className="primary">دخول</button>
          </form>
        </main>
      ) : page === 'teacher' ? (
        <Teacher attempts={attempts} clear={() => { store([]); write(ARCHIVE, []) }} />
      ) : page === 'lab' ? (
        <LabPage lesson={labLesson} setLesson={setLabLesson} />
      ) : !attempt ? (
        <Home start={(name) => { save({ name, q: 0, b: 0, work: {} }); finish(false); write(FIN, false); audio(); scrollTo(0, 0) }} openLab={() => openLab()} />
      ) : finished ? (
        <Done x={attempt} openLab={() => openLab()} reset={() => { save(null); finish(false); write(FIN, false); scrollTo(0, 0) }} />
      ) : (
        <Workspace x={attempt} save={save} submit={submit} openLab={openLab} />
      )}
      <Footer />
    </div>
  )
}
