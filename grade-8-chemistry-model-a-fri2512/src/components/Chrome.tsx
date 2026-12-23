import { useState } from 'react'
import { completeness } from '../exam/progress'
import { QUESTIONS } from '../exam/questions'
import { loadMuted, saveMuted } from '../exam/store'
import type { Answers, BranchStatus } from '../exam/types'
import { STATUS_TEXT } from '../exam/text'
import { cn } from '../utils/cn'

/** زر كتم الصوت، ويُحفظ الاختيار على الجهاز */
export function SoundToggle({ className, compact }: { className?: string; compact?: boolean }) {
  const [muted, setMuted] = useState(loadMuted)
  const label = muted ? 'تشغيل الصوت' : 'كتم الصوت'
  return (
    <button
      type="button"
      data-sound={muted ? 'off' : 'on'}
      aria-pressed={muted}
      aria-label={compact ? label : undefined}
      className={cn('inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 text-[0.95rem] font-medium transition-colors hover:bg-white/10', compact && 'size-11 px-0', className)}
      onClick={() => {
        saveMuted(!muted)
        setMuted(!muted)
      }}
    >
      <svg viewBox="0 0 24 24" className="size-5 flex-none" fill="none" stroke="currentColor" strokeWidth="1.900" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9.500V14.500H7.500L12 18.500V5.500L7.500 9.500Z" fill="currentColor" />
        {muted ? <path d="M16 9.500L21 14.500M21 9.500L16 14.500" /> : <path d="M15.500 9A4.200 4.200 0 0 1 15.500 15M18.300 6.500A8 8 0 0 1 18.300 17.500" />}
      </svg>
      {!compact && label}
    </button>
  )
}

/** خريطة الأسئلة: ثلاث نقاط حول كل رقم، نقطة لكل فرع مجاب */
export function QuestionMap({
  answers,
  current,
  onGo,
  className,
}: {
  answers: Answers
  current: number
  onGo: (index: number) => void
  className?: string
}) {
  return (
    <nav aria-label="خريطة الأسئلة" className={cn('grid gap-1.5', className)}>
      {QUESTIONS.map((question, index) => {
        const states = question.branches.map((branch) => completeness(branch, answers[branch.id]))
        const done = states.filter((state) => state === 'complete').length
        return (
          <button
            key={question.number}
            type="button"
            className="atom"
            aria-current={index === current ? 'true' : undefined}
            aria-label={`السؤال ${question.number}، الفروع المجابة ${done} من 3`}
            onClick={() => onGo(index)}
          >
            {question.number}
            {states.map((state, i) => (
              <i key={i} data-state={state} />
            ))}
          </button>
        )
      })}
    </nav>
  )
}

export function ContactBar({ className }: { className?: string }) {
  return (
    <footer className={cn('on-cobalt bg-cobalt-950 text-white', className)}>
      <div className="mx-auto flex max-w-[70rem] flex-wrap items-center justify-between gap-x-8 gap-y-1 px-5 py-3 sm:px-8 lg:px-12">
        <p className="font-semibold">المهندس سومر شاهين</p>
        <div className="flex items-center gap-4">
          <a href="tel:0930215022" className="inline-flex min-h-11 items-center gap-2 rounded-lg px-1 hover:underline">
            <span className="text-white/80">رقم الهاتف:</span>
            <bdi dir="ltr" className="font-formula text-[1.08rem] font-semibold tracking-wide">
              0930215022
            </bdi>
          </a>
          <a
            href="https://wa.me/963930215022"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="مراسلة المهندس سومر شاهين عبر WhatsApp"
            className="grid size-11 flex-none place-items-center rounded-full border border-white/35 transition-colors hover:bg-white hover:text-cobalt-900"
          >
            <svg viewBox="0 0 24 24" className="size-[1.4rem]" fill="currentColor" aria-hidden="true">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
            </svg>
          </a>
        </div>
      </div>
    </footer>
  )
}

const TONE: Record<BranchStatus, string> = {
  correct: 'bg-right text-white',
  partial: 'bg-part text-white',
  wrong: 'bg-wrong text-white',
  blank: 'bg-none text-white',
}
const MARK: Record<BranchStatus, string> = {
  correct: 'M6 12.500L10.500 17L18.500 8',
  partial: 'M6.500 9.500H17.500M6.500 14.500H13',
  wrong: 'M7.500 7.500L16.500 16.500M16.500 7.500L7.500 16.500',
  blank: 'M7 12H17',
}
/** علامة الحكم بعد التسليم: شكل ولون واسم، لا لون وحده */
export function StatusMark({ status, className }: { status: BranchStatus; className?: string }) {
  return (
    <span className={cn('grid size-7 flex-none place-items-center rounded-full', TONE[status], className)} title={STATUS_TEXT[status]}>
      <svg viewBox="0 0 24 24" className="size-[82%]" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={MARK[status]} />
      </svg>
      <span className="sr-only">{STATUS_TEXT[status]}</span>
    </span>
  )
}
