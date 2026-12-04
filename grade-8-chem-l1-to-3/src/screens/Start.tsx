/* شاشة البداية — اسم الطالب هو حقل المعلومات الوحيد */
import { useState } from 'react'
import { K, R } from '../lib/tex'
import { EXAM, TOTAL_MARKS } from '../data/questions'
import { HeroAtom, MoleculeDeco } from '../components/diagrams'
import { ContactBar, ElementTile, Logo, LockIcon, SoundIcon } from '../components/ui'
import { fmtTime, remainingSec, type Progress } from '../lib/engine'

const LESSON_SYM = ['At', 'Bd', 'Fm']

export function Start({
  progress,
  muted,
  onToggleMute,
  onStart,
  onResume,
  onDiscard,
  hasResult,
  onViewResult,
}: {
  progress: Progress | null
  muted: boolean
  onToggleMute: () => void
  onStart: (name: string) => void
  onResume: () => void
  onDiscard: () => void
  hasResult: boolean
  onViewResult: () => void
}) {
  const [name, setName] = useState('')
  const [err, setErr] = useState(false)

  const start = () => {
    const n = name.trim()
    if (!n) {
      setErr(true)
      return
    }
    onStart(n)
  }

  return (
    <div className="page start-page">
      <header className="topbar">
        <span className="brand">
          <Logo />
          <span className="brand-text">
            <strong>اختبار الكيمياء التفاعلي</strong>
            <small>الصف الثامن الأساسي</small>
          </span>
        </span>
        <span className="topbar-actions">
          <button type="button" className="icon-btn" onClick={onToggleMute} aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'} title={muted ? 'تشغيل الصوت' : 'كتم الصوت'}>
            <SoundIcon muted={muted} />
          </button>
          <a className="teacher-link" href="#teacher">
            <LockIcon />
            منطقة المعلم
          </a>
        </span>
      </header>

      {progress && (
        <div className="resume-banner reveal in">
          <div className="resume-info">
            <strong>محاولة محفوظة باسم <span dir="auto">{progress.name}</span></strong>
            <span>
              الوقت المتبقي <K t={fmtTime(remainingSec(progress.startedAt))} /> — يمكنك المتابعة من حيث توقفت.
            </span>
          </div>
          <div className="resume-actions">
            <button type="button" className="btn btn-primary" onClick={onResume}>متابعة الاختبار</button>
            <button type="button" className="btn btn-ghost" onClick={onDiscard}>بدء محاولة جديدة</button>
          </div>
        </div>
      )}

      <main className="start-main">
        <section className="start-copy">
          <span className="kicker">
            <i className="kicker-dot" />
            الوحدة الأولى · الدروس الثلاثة الأولى
          </span>
          <h1 className="display-title">
            من الذرّة
            <br />
            <span className="title-accent">إلى الصيغة</span>
          </h1>
          <p className="lede">
            اختبار تفاعلي في الكيمياء يقيس الفهم والتطبيق والاستنتاج: نماذج ذرية، روابط كيميائية،
            وصيغ مركّبات — بعشرة أسئلة متفرعة تتدرج في الصعوبة.
          </p>

          <div className="lesson-tiles">
            {EXAM.lessons.map((l, i) => (
              <ElementTile
                key={l.n}
                num={String(l.n)}
                sym={LESSON_SYM[i]}
                name={l.title}
                sub={`الصفحات $${l.pages.replace('–', '\\text{–}')}$`}
                className="reveal in"
              />
            ))}
          </div>

          <div className="spec-row">
            <span className="spec"><K t="10" /> أسئلة رئيسية</span>
            <span className="spec"><K t={String(TOTAL_MARKS)} /> علامة</span>
            <span className="spec"><K t="30" /> دقيقة</span>
          </div>

          <div className="start-form">
            <label className="field-label" htmlFor="student-name">اسم الطالب</label>
            <div className="name-row">
              <input
                id="student-name"
                dir="auto"
                className={'name-input' + (err ? ' err' : '')}
                type="text"
                autoComplete="name"
                placeholder="اكتب اسمك الكامل هنا"
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  setErr(false)
                }}
                onKeyDown={(e) => e.key === 'Enter' && start()}
              />
              <button type="button" className="btn btn-primary btn-start" onClick={start}>
                ابدأ الاختبار
                <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M12 4l-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" transform="rotate(180 10 10)" /></svg>
              </button>
            </div>
            {err && <p className="field-err">اكتب اسم الطالب أولاً لبدء الاختبار.</p>}
            <p className="field-note">الاسم هو الحقل الوحيد المطلوب — يُحفظ تلقائياً على هذا الجهاز.</p>
          </div>

          {hasResult && (
            <button type="button" className="btn btn-ghost last-result" onClick={onViewResult}>
              عرض آخر نتيجة محفوظة
            </button>
          )}

          <ul className="rules-list">
            <li>يبدأ المؤقت عند الضغط على «ابدأ الاختبار» فقط، ويُسلَّم الاختبار تلقائياً عند انتهاء الوقت.</li>
            <li>لا تلميحات ولا تغذية راجعة أثناء الحل، ولا تظهر العلامة قبل التسليم.</li>
            <li>تُحفظ إجاباتك تلقائياً، ويمكنك استعادة المحاولة بعد تحديث الصفحة أو إغلاق المتصفح.</li>
            <li>يمكنك مراجعة جميع إجاباتك والتحقق من الفروع غير المجابة قبل تأكيد التسليم، وتظهر الحلول العلمية الكاملة في صفحة النتائج.</li>
          </ul>
        </section>

        <section className="start-visual" aria-hidden="true">
          <MoleculeDeco kind="ring" className="float-mol mol-1" />
          <MoleculeDeco kind="water" className="float-mol mol-2" />
          <MoleculeDeco kind="co2" className="float-mol mol-3" />
          <div className="hero-wrap">
            <HeroAtom />
            <div className="hero-tile">
              <span className="elt-num"><K t="8" /></span>
              <span className="hero-sym" dir="ltr">Ch</span>
              <span className="hero-name">اختبار الكيمياء</span>
              <span className="hero-sub"><R s="الصف الثامن الأساسي" /></span>
            </div>
          </div>
          <p className="hero-cap">
            نموذج بور لذرّة الألمنيوم <K t="\mathrm{Al}" /> — التوزيع <K t="2\text{-}8\text{-}3" />
          </p>
        </section>
      </main>

      <ContactBar />
    </div>
  )
}
