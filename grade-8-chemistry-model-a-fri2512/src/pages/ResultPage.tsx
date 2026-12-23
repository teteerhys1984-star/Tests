import { useEffect, useMemo, useState } from 'react'
import { ContactBar, SoundToggle, StatusMark } from '../components/Chrome'
import { ResultDetails } from '../components/ResultDetails'
import { Beaker } from '../components/Vessel'
import { gradeExam } from '../exam/grade'
import { EXAM_TITLE } from '../exam/questions'
import { downloadReport } from '../exam/report'
import { formatMark } from '../exam/text'
import type { SendStatus } from '../exam/submit'
import type { Attempt, BranchStatus } from '../exam/types'
import { openKey } from '../exam/unseal'
import { cn } from '../utils/cn'

const COUNTS: { status: BranchStatus; label: string }[] = [
  { status: 'correct', label: 'فروع صحيحة' },
  { status: 'partial', label: 'صحيحة جزئياً' },
  { status: 'wrong', label: 'فروع خاطئة' },
  { status: 'blank', label: 'غير مجابة' },
]

const SEND_TEXT: Record<SendStatus, string> = {
  sending: 'جارٍ إرسال النتيجة إلى المعلم…',
  success: 'وصلت النتيجة إلى المعلم.',
  failed: 'تعذّر إرسال النتيجة. حُفظت على هذا الجهاز وتُرسل تلقائياً عند فتح الاختبار، أو أعد إرسالها الآن.',
}

type Props = { attempt: Attempt; sendStatus: SendStatus | null; onResend: () => void; onRestart: () => void }

export function ResultPage({ attempt, sendStatus, onResend, onRestart }: Props) {
  const key = openKey()
  const result = useMemo(() => gradeExam(attempt.answers, key), [attempt.answers, key])
  const [onlyReview, setOnlyReview] = useState(false)
  const score = formatMark(result.score)
  const needReview = 36 - result.counts.correct

  useEffect(() => void window.scrollTo({ top: 0, behavior: 'instant' }), [])

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="on-cobalt bg-cobalt-700 text-white">
        <div className="mx-auto flex max-w-[70rem] items-center justify-between px-5 pt-3 sm:px-8">
          <p className="font-display font-bold">{EXAM_TITLE}</p>
          <SoundToggle compact />
        </div>
        <div className="mx-auto grid max-w-[70rem] items-center gap-x-14 gap-y-8 px-5 pt-3 pb-10 sm:px-8 md:grid-cols-[19rem_1fr] lg:grid-cols-[23rem_1fr] lg:pb-12">
          <Beaker
            level={result.score / 100}
            scale={{ majors: 10, minors: 2, label: (major) => String(major * 10) }}
            className="mx-auto w-full max-w-[17.500rem] md:max-w-none"
          >
            <div className="rounded-xl bg-white px-3 py-4 text-center text-ink">
              <p className="line-clamp-2 leading-snug font-medium break-words text-ink-2">{attempt.name}</p>
              <p className="mt-1 font-display text-[clamp(2.300rem,8vw,3.500rem)] leading-[1.150] font-extrabold text-cobalt-800" data-score={score}>
                {score}
              </p>
              <p className="text-ink-2">من 100</p>
            </div>
          </Beaker>
          <div>
            <h1 className="font-display text-[clamp(1.700rem,5vw,2.600rem)] leading-tight font-extrabold break-words">نتيجة {attempt.name}</h1>
            <p className="mt-2 text-[1.150rem] text-white/90">
              العلامة {score} من 100، والنسبة المئوية <bdi dir="ltr">{score}%</bdi>
            </p>
            <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 lg:grid-cols-4">
              {COUNTS.map(({ status, label }) => (
                <div key={status} data-count={status}>
                  <dd className="flex items-center gap-2.5 font-display text-[1.900rem] leading-none font-bold">
                    {result.counts[status]}
                    <StatusMark status={status} className="size-6 border border-white/70" />
                  </dd>
                  <dt className="mt-1.5 text-white/85">{label}</dt>
                </div>
              ))}
            </dl>
            <div className="mt-8 flex flex-wrap gap-3">
              <button type="button" className="btn btn-sodium" data-download onClick={() => downloadReport(attempt, result, key)}>
                تنزيل التقرير TXT
              </button>
              <button type="button" className="btn btn-glass" data-restart onClick={onRestart}>
                محاولة جديدة
              </button>
              {sendStatus === 'failed' && (
                <button type="button" className="btn btn-glass" data-resend onClick={onResend}>
                  إعادة إرسال النتيجة
                </button>
              )}
            </div>
            {sendStatus && (
              <p role="status" data-send={sendStatus} className="mt-4 leading-relaxed text-white/85">
                {SEND_TEXT[sendStatus]}
              </p>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[70rem] flex-1 px-5 py-8 sm:px-8 lg:py-10">
        <nav aria-label="نتيجة كل سؤال" className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {result.questions.map((question) => (
            <a
              key={question.number}
              href={`#result-${question.number}`}
              onClick={(event) => {
                event.preventDefault()
                document.getElementById(`result-${question.number}`)?.scrollIntoView()
              }}
              className="surface flex min-h-14 items-center justify-between gap-2 rounded-xl px-3.5 transition-colors hover:border-cobalt-300 hover:bg-cobalt-50"
            >
              <span className="font-display font-bold text-cobalt-800">{question.number}</span>
              <bdi dir="ltr" className="text-[0.980rem]">
                {formatMark(question.score)} / {question.max}
              </bdi>
            </a>
          ))}
        </nav>
        <div className="mt-9 mb-7 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <h2 className="font-display text-[1.600rem] font-extrabold text-cobalt-900">مراجعة الإجابات</h2>
          {needReview > 0 && result.counts.correct > 0 && (
            <div className="toggle w-auto" role="radiogroup" aria-label="الفروع المعروضة">
              {[false, true].map((option) => (
                <label key={String(option)} className={cn('relative px-4')}>
                  <input type="radio" className="sr-only" name="review" checked={onlyReview === option} onChange={() => setOnlyReview(option)} />
                  {option ? 'ما يحتاج مراجعة' : 'كل الفروع'}
                </label>
              ))}
            </div>
          )}
        </div>
        <ResultDetails answers={attempt.answers} result={result} examKey={key} onlyReview={onlyReview} />
      </main>
      <ContactBar />
    </div>
  )
}
