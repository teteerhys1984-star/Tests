import { useState } from 'react'
import { BrandMark } from '../components/AnswerDisplay'
import { HeroVectorDiagram } from '../components/Diagrams'
import {
  ALL_PARTS,
  EXAM_META,
  QUESTIONS,
  TOP_BRANCH_COUNT,
  TOTAL_MARKS,
} from '../data/questions'
import { totalAnsweredCount, type Attempt } from '../lib/engine'
import { K, Rich } from '../lib/tex'

interface StartProps {
  savedAttempt: Attempt | null
  onStart: (name: string) => void
  onResume: () => void
  onDiscard: () => void
}

export function Start({ savedAttempt, onStart, onResume, onDiscard }: StartProps) {
  const [name, setName] = useState('')
  const [showErr, setShowErr] = useState(false)

  const handleStart = () => {
    const trimmed = name.trim()
    if (trimmed.length < 3) {
      setShowErr(true)
      return
    }
    setShowErr(false)
    onStart(trimmed)
  }

  const metas: [number, string][] = [
    [QUESTIONS.length, 'أسئلة رئيسية'],
    [TOP_BRANCH_COUNT, 'فرعاً متفرعاً'],
    [TOTAL_MARKS, 'علامة'],
    [EXAM_META.durationMin, 'دقيقة'],
  ]

  const resumeAnswered = savedAttempt ? totalAnsweredCount(savedAttempt.answers) : 0

  return (
    <section id="view-start" className="view-anim">
      <header className="topband">
        <div className="max-w-5xl mx-auto px-4 py-5 relative z-10 flex items-center gap-4 flex-wrap">
          <BrandMark />
          <div className="flex-1 min-w-[220px]">
            <p className="text-[0.78rem] font-semibold tracking-wide text-[#9fc0e2] mb-0.5">
              {EXAM_META.ministry}
            </p>
            <h1 className="text-xl md:text-2xl font-black leading-tight">{EXAM_META.heading}</h1>
          </div>
          <span className="chip chip-hero">{EXAM_META.badge}</span>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 pt-8 pb-4 grid lg:grid-cols-[1.15fr_0.85fr] gap-6 items-start">
        <div>
          <div className="card p-6 md:p-8">
            <div className="flex items-center gap-2 flex-wrap mb-3">
              <span className="chip chip-teal">اختبار تفاعلي شامل</span>
              <span className="chip chip-navy">الصف الثامن — فيزياء</span>
            </div>
            <h2 className="text-2xl md:text-[1.9rem] font-black text-[var(--navy-deep)] leading-snug mb-2">
              {EXAM_META.titleMain} <span className="text-[var(--teal)]">＋</span>{' '}
              {EXAM_META.titleSecond}
            </h2>
            <p className="text-[0.95rem] text-[var(--ink-2)] leading-relaxed mb-5">
              {EXAM_META.subtitle}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-6" id="meta-chips">
              {metas.map(([val, lbl]) => (
                <div key={lbl} className="stat-tile stat-tile-compact">
                  <p className="stat-num stat-num-sm text-[var(--navy)]">
                    <K t={val} />
                  </p>
                  <p className="text-[0.72rem] font-bold text-[var(--ink-3)]">{lbl}</p>
                </div>
              ))}
            </div>

            <h3 className="font-extrabold text-[var(--navy)] mb-2.5 text-[1.02rem]">
              نطاق الاختبار
            </h3>
            <div className="space-y-2.5 mb-6">
              {EXAM_META.lessons.map((l) => (
                <div key={l.n} className="lesson-row">
                  <span className="lesson-num">{l.n}</span>
                  <div>
                    <p className="font-bold text-[0.95rem]">
                      {l.ordinal}: {l.title}
                    </p>
                    <p className="text-[0.82rem] text-[var(--ink-3)]">
                      الصفحات <K t={`\\text{${l.pages.replace('–', '-')}}`} /> —{' '}
                      <Rich text={l.summary} />
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {savedAttempt && !savedAttempt.submitted && (
              <div
                id="resume-banner"
                className="mb-4 border border-[#a9dbe0] bg-[var(--teal-soft)] rounded-xl p-4 flex flex-wrap items-center gap-3"
              >
                <p className="text-[0.9rem] font-semibold text-[var(--teal-deep)] flex-1 min-w-[180px]">
                  توجد محاولة محفوظة للطالب <b>{savedAttempt.name}</b> ({resumeAnswered} /{' '}
                  {ALL_PARTS.length} خانة مجابة).
                </p>
                <button
                  type="button"
                  className="btn btn-teal btn-sm"
                  id="btn-resume"
                  onClick={onResume}
                >
                  استئناف المحاولة
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  id="btn-discard"
                  onClick={onDiscard}
                >
                  حذف والبدء من جديد
                </button>
              </div>
            )}

            <label className="block font-bold text-[0.95rem] mb-1.5" htmlFor="inp-name">
              اسم الطالب <span className="text-[var(--red)]">*</span>{' '}
              <span className="text-[var(--ink-3)] font-normal text-[0.8rem]">
                (حقل إلزامي — لا يُطلب أي بيانات أخرى)
              </span>
            </label>
            <input
              id="inp-name"
              className="field-input"
              type="text"
              maxLength={60}
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                if (showErr && e.target.value.trim().length >= 3) setShowErr(false)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleStart()
              }}
              placeholder="اكتب اسمك الثلاثي كما هو في الدفتر"
              autoComplete="name"
            />
            {showErr && (
              <p
                id="name-err"
                className="text-[var(--red)] text-[0.82rem] font-semibold mt-1.5"
                role="alert"
              >
                يرجى إدخال الاسم أولاً (3 أحرف على الأقل) لبدء الاختبار.
              </p>
            )}
            <button
              id="btn-start"
              type="button"
              onClick={handleStart}
              className="btn btn-primary w-full sm:w-auto mt-4 px-8 py-3 text-base"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M8 5v14l11-7z" fill="currentColor" />
              </svg>
              بدء الاختبار
            </button>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="card p-5">
            <HeroVectorDiagram />
            <p className="text-center text-[0.78rem] text-[var(--ink-3)] mt-1">
              محصلة قوتين متلاقيتين — قُطر متوازي الأضلاع
            </p>
          </div>

          <div className="card p-5">
            <h3 className="font-extrabold text-[var(--navy)] mb-2">تعليمات قبل البدء</h3>
            <div className="text-[0.86rem] text-[var(--ink-2)] leading-relaxed">
              <div className="instr-item">
                <span className="instr-ic">1</span>
                <span>
                  المدة <b className="num-note">45</b> دقيقة، يبدأ المؤقت عند الضغط على زر «بدء
                  الاختبار» ولا يتوقف أثناء الحل.
                </span>
              </div>
              <div className="instr-item">
                <span className="instr-ic">2</span>
                <span>
                  تُحفظ إجاباتك تلقائياً على هذا الجهاز؛ إذا أُغلقت الصفحة تستطيع استئناف محاولتك عند
                  العودة.
                </span>
              </div>
              <div className="instr-item">
                <span className="instr-ic">3</span>
                <span>
                  الأسئلة العشرة متفرعة؛ استخدم لوحة الأرقام للتنقل بين الأسئلة، ويمكنك مراجعة
                  إجاباتك بالكامل قبل تأكيد التسليم.
                </span>
              </div>
              <div className="instr-item">
                <span className="instr-ic">4</span>
                <span>
                  في الحقول الرقمية اكتب العدد فقط، والوحدة المطلوبة موضحة بجانب كل حقل.
                </span>
              </div>
              <div className="instr-item">
                <span className="instr-ic">5</span>
                <span>
                  لا تظهر أي نتائج أو حلول أو تغذية راجعة قبل التسليم؛ التصحيح فوري للجزء الآلي (
                  <K t={43} /> علامة)، وتُراجع أسئلة التعليل والتصحيح يدوياً من المعلم (<K t={7} />{' '}
                  علامات).
                </span>
              </div>
              <div className="instr-item">
                <span className="instr-ic">6</span>
                <span>
                  الرسوم المعلَّمة «تخطيطي» ليست بمقياس دقيق ولا يُستخرج منها أي قياس بصري.
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </section>
  )
}
