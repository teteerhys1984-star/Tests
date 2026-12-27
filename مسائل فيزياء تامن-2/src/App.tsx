import { useEffect, useState } from 'react'
import { Atom, Volume2, VolumeX, GraduationCap, UserRound, ArrowLeft, ArrowRight, Layers, ClipboardList, FlaskConical, CloudCheck, LockKeyhole, Printer } from 'lucide-react'
import Platform, { type Work } from './Platform'
import Teacher, { PrintSheet } from './Teacher'
import { ContactBar, WaLogo, WA } from './ui'
import { M } from './rich'
import { problems } from './data'
import hero from './hero.jpg'

const KEY = 'physics8-sports'

function read<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback } catch { return fallback }
}
function write(key: string, v: unknown) {
  try { localStorage.setItem(key, JSON.stringify(v)) } catch { /* storage unavailable */ }
}

function Home({ start }: { start: (name: string) => void }) {
  const [name, setName] = useState('')
  return (
    <main className="home wrap">
      <div className="welcome">
        <div className="eyebrow"><span />ورقة مسائل تفاعلية</div>
        <h1>ملعب <em>الفيزياء</em></h1>
        <p className="lead">خمس عشرة مسألة في القوى والكهرباء الساكنة للصف الثامن، كل مسألة في تبويب مستقل، مع تلميحات من المدرب ومختبر تفاعلي.</p>
        <div className="facts">
          <div><ClipboardList /><strong>15</strong> مسألة</div>
          <div><Layers /><strong>3</strong> جولات</div>
          <div><FlaskConical /><strong>3</strong> مختبرات</div>
        </div>
        <form className="entry" onSubmit={(e) => { e.preventDefault(); if (name.trim()) start(name.trim()) }}>
          <label htmlFor="name">اسم اللاعب (الطالب)</label>
          <div className="namebox">
            <UserRound size={21} />
            <input id="name" value={name} onChange={(e) => setName(e.target.value)} required pattern=".*\S.*" maxLength={65} placeholder="أدخل اسمك الكامل" autoComplete="name" />
          </div>
          <button className="primary">انطلق إلى الملعب <ArrowLeft size={22} /></button>
        </form>
        <div className="saved"><CloudCheck size={18} /> يُحفظ تقدّمك تلقائياً على هذا الجهاز</div>
      </div>
      <div className="art" aria-hidden="true">
        <div className="sunburst" />
        <img src={hero} alt="" />
        <div className="banner"><M s="F=F_1+F_2" /></div>
        <span className="chipf f1"><M s="q_1" /></span>
        <span className="chipf f2"><M s="F_1d_1=F_2d_2" /></span>
        <span className="chipf f3"><M s="F^2=F_1^2+F_2^2" /></span>
        <span className="chipf f4"><M s="q_2" /></span>
      </div>
    </main>
  )
}

function beep(done = false) {
  try {
    const ctx = new AudioContext()
    ;(done ? [523, 659, 784] : [440, 660]).forEach((f, i, arr) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), at = ctx.currentTime + i * 0.1
      o.type = 'triangle'
      o.frequency.value = f
      g.gain.setValueAtTime(0.06, at)
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.3)
      o.connect(g).connect(ctx.destination)
      o.start(at)
      o.stop(at + 0.32)
      if (i === arr.length - 1) o.onended = () => ctx.close()
    })
  } catch { /* audio unavailable */ }
}

export default function App() {
  const [name, setName] = useState<string>(() => read(KEY + '-name', ''))
  const [work, setWork] = useState<Work>(() => read(KEY + '-work', {}))
  const [pid, setPid] = useState<number>(() => read(KEY + '-pid', 1))
  const [muted, setMuted] = useState<boolean>(() => read(KEY + '-muted', false))
  const [teacher, setTeacher] = useState(0) // 0 خارج، 1 كلمة المرور، 2 داخل
  const [err, setErr] = useState(false)
  const [printMode, setPrintMode] = useState<'problems' | 'solutions' | null>(null)

  useEffect(() => { write(KEY + '-pid', pid) }, [pid])

  const click = (done = false) => { if (!muted) beep(done) }
  const saveWork = (w: Work) => { setWork(w); write(KEY + '-work', w) }
  const printNow = (m: 'problems' | 'solutions') => {
    setPrintMode(m)
    setTimeout(() => { window.print(); setPrintMode(null) }, 150)
  }
  const toggleTeacher = () => { setTeacher(teacher ? 0 : 1); setErr(false); window.scrollTo(0, 0) }

  const page =
    teacher === 1 ? (
      <main className="auth">
        <form className="card" onSubmit={(e) => {
          e.preventDefault()
          if (new FormData(e.currentTarget).get('pass') === 'somer173') { setTeacher(2); click(true); window.scrollTo(0, 0) } else setErr(true)
        }}>
          <div className="lockBadge"><LockKeyhole size={34} /></div>
          <h2>منطقة المعلم</h2>
          <p className="authp">الحلول التفصيلية محمية بكلمة سر. أدخلها للمتابعة.</p>
          <label>كلمة المرور<input type="password" name="pass" autoFocus required autoComplete="off" /></label>
          {err && <p role="alert">كلمة المرور غير صحيحة</p>}
          <button className="primary">دخول</button>
        </form>
      </main>
    ) : teacher === 2 ? (
      <Teacher print={() => printNow('solutions')} />
    ) : !name ? (
      <Home start={(n) => { setName(n); write(KEY + '-name', n); click(); window.scrollTo(0, 0) }} />
    ) : (
      <Platform name={name} work={work} save={saveWork} pid={pid} go={(n) => { setPid(n); click() }} print={() => printNow('problems')} />
    )

  return (
    <>
      <div className="shell noprint">
        <ContactBar variant="top" />
        <header>
          <div className="wrap">
            <div className="brand">
              <span className="logoBadge"><Atom strokeWidth={2} /></span>
              ملعب الفيزياء<i /> <span>الصف الثامن</span>
            </div>
            <div className="controls">
              <button aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'} onClick={() => { setMuted(!muted); write(KEY + '-muted', !muted) }}>{muted ? <VolumeX /> : <Volume2 />}</button>
              {name && teacher === 0 && (
                <button className="ghostHide" onClick={() => { setName(''); write(KEY + '-name', '') }}><UserRound /> تبديل اللاعب</button>
              )}
              <button onClick={toggleTeacher}>
                {teacher ? <><ArrowRight />{name ? 'العودة للمسائل' : 'رجوع'}</> : <><GraduationCap />منطقة المعلم</>}
              </button>
            </div>
          </div>
          <div className="stripes" aria-hidden="true"><i /><i /><i /></div>
        </header>
        {page}
        <footer>
          <div className="stripes" aria-hidden="true"><i /><i /><i /></div>
          <div className="foot wrap">
            <p>{problems.length} مسألة • الوحدة الأولى: القوى • الوحدة الثانية: الكهرباء الساكنة</p>
            <button className="linkbtn" onClick={() => printNow('problems')}><Printer size={15} /> نسخة للطباعة</button>
          </div>
          <ContactBar variant="bottom" />
          <a className="floatWa" href={WA} target="_blank" rel="noreferrer" aria-label="واتساب"><WaLogo size={54} /></a>
        </footer>
      </div>
      <PrintSheet mode={printMode} />
    </>
  )
}
