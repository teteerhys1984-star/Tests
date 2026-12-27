import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Atom, Award, ClipboardList, CloudCheck, FlaskConical, GraduationCap, Layers, UserRound, Volume2, VolumeX } from 'lucide-react'
import hero from './assets/hero.jpg'
import { problems } from './data'
import { M } from './math'
import { Gate, Teacher } from './Teacher'
import { ContactTop, Footer } from './ui'
import Workspace from './Workspace'

const KEY = 'physics8-iq200'
type Saved = { name: string; started: boolean; idx: number; done: number[]; muted: boolean }
function load(): Saved {
  try {
    return { name: '', started: false, idx: 0, done: [], muted: false, ...JSON.parse(localStorage.getItem(KEY) || '{}') }
  } catch {
    return { name: '', started: false, idx: 0, done: [], muted: false }
  }
}

function beep(muted: boolean, kind: 'tap' | 'ok' = 'tap') {
  if (muted) return
  try {
    const ctx = new AudioContext()
    ;(kind === 'ok' ? [523, 659, 784] : [440, 620]).forEach((f, i, arr) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), at = ctx.currentTime + i * 0.09
      o.type = 'triangle'; o.frequency.value = f
      g.gain.setValueAtTime(0.05, at); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.3)
      o.connect(g).connect(ctx.destination); o.start(at); o.stop(at + 0.32)
      if (i === arr.length - 1) o.onended = () => ctx.close()
    })
  } catch { /* لا صوت */ }
}

function Home({ start, initial }: { start: (n: string) => void; initial: string }) {
  const [name, setName] = useState(initial)
  return (
    <main className="home">
      <div className="welcome">
        <div className="eyebrow"><span />ورقة تدريب تفاعلية</div>
        <h1>مسائل <em>الفيزياء</em></h1>
        <p className="sub">الصف الثامن · <b>IQ200</b><br />قوى متلاقية، قوى متوازية، وكهرباء ساكنة — بمختبرات تفاعلية وإثراء من ملاعب الحياة.</p>
        <div className="facts">
          <div><ClipboardList /><strong>15</strong> مسألة</div>
          <div><Layers /><strong>3</strong> دروس</div>
          <div><Award /><strong>15</strong> مختبراً</div>
        </div>
        <form className="entry" onSubmit={(e) => { e.preventDefault(); start(name.trim() || 'بطل الفيزياء') }}>
          <label htmlFor="name">اسم اللاعب (اختياري)</label>
          <div className="namebox"><UserRound size={21} /><input id="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="أدخل اسمك" autoComplete="name" /></div>
          <button className="primary">ابدأ التدريب <ArrowLeft size={22} /></button>
        </form>
        <div className="saved"><CloudCheck size={18} /> يُحفظ تقدّمك تلقائياً على هذا الجهاز</div>
      </div>
      <div className="art" aria-hidden="true">
        <img src={hero} alt="" />
        <span><M t="F_1+F_2" /></span>
        <span><M t="q_1" /></span>
        <span><M t="\vec{F}" /></span>
        <span><M t="q_2" /></span>
      </div>
    </main>
  )
}

export default function App() {
  const [s, setS] = useState<Saved>(load)
  const [view, setView] = useState<'main' | 'gate' | 'teacher'>('main')
  const [unlocked, setUnlocked] = useState(() => { try { return sessionStorage.getItem('t-ok') === '1' } catch { return false } })
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* ممتلئ */ } }, [s])
  const up = (p: Partial<Saved>) => setS((x) => ({ ...x, ...p }))
  const top = () => window.scrollTo({ top: 0, behavior: 'smooth' })
  const go = (i: number) => { up({ idx: i }); beep(s.muted); top() }
  const toggle = (id: number) => {
    const has = s.done.includes(id)
    up({ done: has ? s.done.filter((d) => d !== id) : [...s.done, id] })
    if (!has) beep(s.muted, 'ok')
  }
  const inTeacher = view !== 'main'
  return (
    <div className="shell" dir="rtl">
      <ContactTop />
      <header>
        <div className="wrap">
          <button className="brand" onClick={() => { setView('main'); up({ started: false }); top() }} aria-label="الصفحة الرئيسية"><Atom strokeWidth={1.75} />الفيزياء<i /><span>الصف الثامن</span></button>
          <div className="controls">
            <button aria-label={s.muted ? 'تشغيل الصوت' : 'كتم الصوت'} onClick={() => up({ muted: !s.muted })}>{s.muted ? <VolumeX /> : <Volume2 />}</button>
            <button onClick={() => { if (inTeacher) setView('main'); else setView(unlocked ? 'teacher' : 'gate'); top() }}>
              {inTeacher ? <><ArrowRight />رجوع</> : <><GraduationCap />منطقة المعلم</>}
            </button>
            {!inTeacher && s.started && <button onClick={() => { up({ started: false }); top() }}><FlaskConical />الرئيسية</button>}
          </div>
        </div>
      </header>
      <div className="stripes thin" />

      {view === 'gate' ? <Gate onOk={() => { sessionStorage.setItem('t-ok', '1'); setUnlocked(true); setView('teacher'); beep(s.muted, 'ok') }} />
        : view === 'teacher' ? <Teacher />
        : !s.started ? <Home initial={s.name} start={(name) => { up({ name, started: true }); beep(s.muted, 'ok'); top() }} />
        : <Workspace name={s.name} idx={Math.min(s.idx, problems.length - 1)} go={go} done={s.done} toggle={toggle} openTeacher={() => { setView(unlocked ? 'teacher' : 'gate'); top() }} />}
      <Footer />
    </div>
  )
}
