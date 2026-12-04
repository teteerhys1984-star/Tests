import { BrandMark, ClockK } from '../components/AnswerDisplay'
import { QuestionDiagram } from '../components/Diagrams'
import {
  ALL_PARTS,
  LETTERS,
  QUESTIONS,
  partById,
  qMarks,
  type ExamPart,
} from '../data/questions'
import {
  isPartAnswered,
  marksWordAr,
  questionAnsweredCount,
  totalAnsweredCount,
  type AnswersMap,
  type Attempt,
} from '../lib/engine'
import { K, Rich } from '../lib/tex'

interface ExamProps {
  attempt: Attempt
  curIndex: number
  remainingSec: number
  muted: boolean
  onSelectQuestion: (idx: number) => void
  onAnswer: (partId: string, value: string) => void
  onToggleMute: () => void
  onGoReview: () => void
}

function PartInput({
  part,
  answers,
  onAnswer,
}: {
  part: ExamPart
  answers: AnswersMap
  onAnswer: (pid: string, val: string) => void
}) {
  const v = answers[part.id] ?? ''

  if (part.type === 'mcq') {
    return (
      <div className="grid sm:grid-cols-2 gap-2 mt-2.5">
        {part.options.map((o) => {
          const sel = v === o.c
          return (
            <button
              key={o.c}
              type="button"
              className={`opt-btn${sel ? ' selected' : ''}`}
              aria-pressed={sel}
              data-part={part.id}
              data-val={o.c}
              onClick={() => onAnswer(part.id, o.c)}
            >
              <span className="opt-code">{o.c}</span>
              <span className="flex-1">
                <Rich text={o.t} />
              </span>
            </button>
          )
        })}
      </div>
    )
  }

  if (part.type === 'tf') {
    return (
      <div className="flex gap-2 mt-2.5 max-w-[340px]">
        <button
          type="button"
          className={`tf-btn${v === 'T' ? ' selected' : ''}`}
          aria-pressed={v === 'T'}
          data-part={part.id}
          data-val="T"
          onClick={() => onAnswer(part.id, 'T')}
        >
          صواب ✓
        </button>
        <button
          type="button"
          className={`tf-btn${v === 'F' ? ' selected' : ''}`}
          aria-pressed={v === 'F'}
          data-part={part.id}
          data-val="F"
          onClick={() => onAnswer(part.id, 'F')}
        >
          خطأ ✗
        </button>
      </div>
    )
  }

  if (part.type === 'num') {
    return (
      <>
        <div className="num-wrap mt-2.5">
          <input
            type="text"
            inputMode="decimal"
            className="num-input"
            data-part={part.id}
            value={v}
            onChange={(e) => onAnswer(part.id, e.target.value)}
            placeholder="0"
            aria-label={`إجابة رقمية للفرع ${part.id}`}
          />
          <span className="font-bold">
            <K t={part.unit} />
          </span>
        </div>
        <p className="kbd-note mt-1.5">اكتب العدد فقط — الوحدة موضحة بجانب الحقل.</p>
      </>
    )
  }

  if (part.type === 'select') {
    return (
      <select
        className="sel-input mt-2.5"
        data-part={part.id}
        value={v}
        onChange={(e) => onAnswer(part.id, e.target.value)}
        aria-label={`اختيار للفرع ${part.id}`}
      >
        <option value="">— اختر —</option>
        {part.options.map((opt, idx) => (
          <option key={idx} value={String(idx)}>
            {opt}
          </option>
        ))}
      </select>
    )
  }

  return (
    <textarea
      className="txt-input mt-2.5"
      data-part={part.id}
      value={v}
      onChange={(e) => onAnswer(part.id, e.target.value)}
      placeholder="اكتب إجابتك هنا بجملة كاملة…"
      aria-label={`إجابة نصية للفرع ${part.id}`}
    />
  )
}

export function Exam({
  attempt,
  curIndex,
  remainingSec,
  muted,
  onSelectQuestion,
  onAnswer,
  onToggleMute,
  onGoReview,
}: ExamProps) {
  const q = QUESTIONS[curIndex]
  const answeredTotal = totalAnsweredCount(attempt.answers)
  const pct = Math.round((answeredTotal / ALL_PARTS.length) * 100)
  const lessonChip =
    q.lesson === 1 ? 'الدرس الأول' : q.lesson === 2 ? 'الدرس الثاني' : 'الدرسان معاً'
  const pagesTex = `\\text{${q.pages.replace('–', '-')}}`

  const topParts = q.parts.filter((p) => !p.childOf)

  const goTo = (idx: number) => {
    onSelectQuestion(idx)
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <section id="view-quiz" className="view-anim">
      <div className="quiz-topbar">
        <div className="max-w-5xl mx-auto px-4 py-3">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2.5 min-w-0">
              <BrandMark small />
              <div className="min-w-0">
                <p
                  className="font-extrabold text-[0.92rem] leading-tight truncate text-[var(--navy-deep)]"
                  id="quiz-student-name"
                >
                  {attempt.name}
                </p>
                <p className="text-[0.72rem] text-[var(--ink-3)] leading-tight">
                  الحركة والقوى — الدرس 1 و 2
                </p>
              </div>
            </div>

            <div className="flex-1 min-w-[120px] max-w-[260px] mx-auto hidden sm:block">
              <div className="flex justify-between text-[0.72rem] font-bold text-[var(--ink-3)] mb-1">
                <span>التقدم</span>
                <span id="progress-label">
                  <K t={answeredTotal} /> / <K t={ALL_PARTS.length} />
                </span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" id="progress-fill" style={{ width: `${pct}%` }} />
              </div>
            </div>

            <div className="flex items-center gap-2 ms-auto">
              <span
                className={`timer-pill${remainingSec <= 300 ? ' low' : ''}`}
                id="timer-pill"
                title="الزمن المتبقي"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="13" r="8" stroke="currentColor" strokeWidth="2" />
                  <path
                    d="M12 9v4l2.6 2M9 2h6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
                <span id="timer-box">
                  <ClockK sec={remainingSec} />
                </span>
              </span>

              <button
                id="btn-mute"
                type="button"
                className="btn btn-ghost btn-icon"
                onClick={onToggleMute}
                title={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
                aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
              >
                {!muted ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M4 9v6h4l5 4V5L8 9H4Z" fill="currentColor" />
                    <path
                      d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M4 9v6h4l5 4V5L8 9H4Z" fill="currentColor" />
                    <path
                      d="M16 9l6 6M22 9l-6 6"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
              </button>

              <button
                id="btn-submit-top"
                type="button"
                className="btn btn-submit btn-sm"
                onClick={onGoReview}
              >
                مراجعة وتسليم
              </button>
            </div>
          </div>
          <div className="sm:hidden mt-2">
            <div className="flex justify-between text-[0.72rem] font-bold text-[var(--ink-3)] mb-1">
              <span>التقدم</span>
              <span>
                <K t={answeredTotal} /> / <K t={ALL_PARTS.length} />
              </span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6 grid lg:grid-cols-[220px_1fr] gap-5 items-start">
        <nav className="card p-4 lg:sticky lg:top-[86px]" aria-label="التنقل بين الأسئلة">
          <p className="font-extrabold text-[0.85rem] text-[var(--navy)] mb-2.5">الأسئلة</p>
          <div id="palette" className="grid grid-cols-5 lg:grid-cols-2 gap-2">
            {QUESTIONS.map((item, i) => {
              const c = questionAnsweredCount(item, attempt.answers)
              const t = item.parts.length
              const cls = [
                'pal-btn',
                c === t ? 'done' : c > 0 ? 'part' : '',
                i === curIndex ? 'current' : '',
              ]
                .filter(Boolean)
                .join(' ')
              return (
                <button
                  key={item.id}
                  type="button"
                  className={cls}
                  id={`pal-${i}`}
                  data-qi={i}
                  title={`السؤال ${i + 1} (${c}/${t})`}
                  aria-current={i === curIndex ? 'step' : undefined}
                  onClick={() => goTo(i)}
                >
                  <K t={i + 1} />
                </button>
              )
            })}
          </div>
          <hr className="divider my-3" />
          <div className="text-[0.72rem] text-[var(--ink-3)] space-y-1.5 leading-relaxed">
            <p className="flex items-center gap-2">
              <span
                className="w-3.5 h-3.5 rounded-[5px] inline-block"
                style={{ background: 'var(--navy)' }}
              />{' '}
              مجاب بالكامل
            </p>
            <p className="flex items-center gap-2">
              <span
                className="w-3.5 h-3.5 rounded-[5px] inline-block"
                style={{ background: 'var(--teal-soft)', border: '1px solid #93d2d8' }}
              />{' '}
              مجاب جزئياً
            </p>
            <p className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-[5px] inline-block border border-[var(--line-2)] bg-white" />{' '}
              لم يُجب بعد
            </p>
          </div>
        </nav>

        <div>
          <article className="qcard" id="qcard">
            <div className="qcard-head">
              <div className="flex items-center gap-2 flex-wrap mb-2">
                <span className="chip chip-navy">
                  السؤال <K t={curIndex + 1} /> من <K t={QUESTIONS.length} />
                </span>
                <span className="chip chip-teal">{q.topic}</span>
                <span className="chip">
                  {lessonChip} · ص <K t={pagesTex} />
                </span>
                <span className="chip chip-amber">
                  <K t={qMarks(q)} /> {marksWordAr(qMarks(q))}
                </span>
              </div>
              <p className="text-[0.78rem] text-[var(--ink-3)] mb-2">{q.skill}</p>
              <p className="text-[1rem] leading-[2] text-[var(--ink)]">
                <Rich text={q.intro} />
              </p>
            </div>

            {q.diagram && (
              <div className="px-5 pt-4">
                <QuestionDiagram id={q.diagram} />
              </div>
            )}

            {topParts.map((p, idx) => {
              const letter = LETTERS[idx] ?? '•'
              const ch = p.child ? partById(p.child) : undefined
              const done =
                isPartAnswered(p, attempt.answers) && (!ch || isPartAnswered(ch, attempt.answers))
              return (
                <div
                  key={p.id}
                  className={`part-box${done ? ' answered' : ''}`}
                  id={`box-${p.id}`}
                >
                  <div className="flex items-start gap-3">
                    <span className="part-letter">{letter}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start gap-2 flex-wrap">
                        <p className="flex-1 min-w-[200px] leading-[2] text-[0.97rem]">
                          <Rich text={p.text} />
                        </p>
                        <span className="chip chip-sm">
                          <K t={p.marks} /> {marksWordAr(p.marks)}
                          {p.manual ? ' · مراجعة المعلم' : ''}
                        </span>
                      </div>

                      <PartInput part={p} answers={attempt.answers} onAnswer={onAnswer} />

                      {ch && (
                        <div className="child-box">
                          <p className="font-bold text-[0.85rem] text-[var(--amber)] mb-1 flex items-center gap-2 flex-wrap">
                            <span>
                              <Rich text={ch.text} />
                            </span>
                            <span className="chip chip-xs">
                              <K t={ch.marks} /> {marksWordAr(ch.marks)} · مراجعة المعلم
                            </span>
                          </p>
                          <PartInput part={ch} answers={attempt.answers} onAnswer={onAnswer} />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </article>

          <div className="flex items-center justify-between gap-3 mt-4">
            <button
              id="btn-prev"
              type="button"
              className="btn btn-ghost"
              style={{ visibility: curIndex === 0 ? 'hidden' : 'visible' }}
              onClick={() => curIndex > 0 && goTo(curIndex - 1)}
            >
              → السؤال السابق
            </button>
            <button
              id="btn-next"
              type="button"
              className="btn btn-primary"
              style={{ visibility: curIndex === QUESTIONS.length - 1 ? 'hidden' : 'visible' }}
              onClick={() => curIndex < QUESTIONS.length - 1 && goTo(curIndex + 1)}
            >
              السؤال التالي ←
            </button>
          </div>

          <div className="card mt-4 p-4 flex flex-wrap items-center gap-3">
            <p className="text-[0.85rem] text-[var(--ink-2)] flex-1 min-w-[200px]">
              أنهيت جميع الأسئلة؟ انتقل إلى شاشة المراجعة للتحقق من إجاباتك عن كل الفروع قبل
              تأكيد التسليم.
            </p>
            <button
              id="btn-submit-bottom"
              type="button"
              className="btn btn-submit px-7 py-3"
              onClick={onGoReview}
            >
              مراجعة قبل التسليم
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
