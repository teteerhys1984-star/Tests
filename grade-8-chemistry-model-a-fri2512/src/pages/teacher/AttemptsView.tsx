import { useMemo, useState } from 'react'
import { ResultDetails } from '../../components/ResultDetails'
import { StatusMark } from '../../components/Chrome'
import { SampleTube } from '../../components/Vessel'
import { gradeExam } from '../../exam/grade'
import { downloadReport } from '../../exam/report'
import { formatMark, STATUS_TEXT } from '../../exam/text'
import type { Attempt, BranchStatus, ExamKey } from '../../exam/types'
import { cn } from '../../utils/cn'

const ORDER: BranchStatus[] = ['correct', 'partial', 'wrong', 'blank']

/** حامل أنابيب: أنبوب معنون باسم كل طالب، ومنسوبه علامته */
export function AttemptsView({
  attempts,
  examKey,
  onPrint,
  onRemove,
}: {
  attempts: Attempt[]
  examKey: ExamKey
  onPrint: (attempt: Attempt) => void
  onRemove: (id: number) => void
}) {
  const [chosen, setChosen] = useState<number | null>(attempts.at(-1)?.id ?? null)
  const [removing, setRemoving] = useState(false)
  const attempt = attempts.find((entry) => entry.id === chosen) ?? null
  const result = useMemo(() => (attempt ? gradeExam(attempt.answers, examKey) : null), [attempt, examKey])

  if (attempts.length === 0)
    return (
      <div className="surface px-6 py-10 text-center">
        <p className="text-[1.150rem] font-semibold">لا توجد محاولات على هذا الجهاز بعد.</p>
        <p className="mx-auto mt-2 max-w-[34rem] leading-relaxed text-ink-2">
          تظهر هنا كل محاولة بعد أن يسلّم الطالب اختباره من هذا المتصفح. ومن يختبر على جهاز آخر يرسل إليك تقرير TXT.
        </p>
      </div>
    )

  return (
    <div className="grid gap-9">
      <div>
        <p className="mb-4 max-w-[46rem] leading-relaxed text-ink-2">
          المحاولات المسلَّمة من هذا المتصفح، ومنسوب كل أنبوب هو العلامة من 100. اختر محاولة لمراجعة إجاباتها.
        </p>
        <ul className="flex gap-1 overflow-x-auto border-b-4 border-cobalt-200 pb-0">
          {attempts.map((entry) => {
            const order = attempts.filter((other) => other.name === entry.name && other.id <= entry.id).length
            const active = entry.id === chosen
            return (
              <li key={entry.id} className="flex-none">
                <button
                  type="button"
                  data-attempt={entry.id}
                  aria-pressed={active}
                  className={cn('grid w-32 justify-items-center gap-1 rounded-t-2xl px-2 pt-3 transition-colors hover:bg-cobalt-50', active && 'bg-cobalt-100')}
                  onClick={() => {
                    setChosen(entry.id)
                    setRemoving(false)
                  }}
                >
                  <span className="line-clamp-2 min-h-[2.900rem] text-center leading-snug font-medium break-words">{entry.name}</span>
                  <span className="text-[0.900rem] text-ink-2">{order > 1 ? `المحاولة ${order}` : 'المحاولة 1'}</span>
                  <span className="font-display text-[1.250rem] leading-tight font-bold text-cobalt-800">{formatMark(entry.score)}</span>
                  <SampleTube level={entry.score / 100} className="-mb-1 h-28 w-auto" />
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      {attempt && result && (
        <section data-review={attempt.id}>
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5 pb-8">
            <div>
              <h2 className="font-display text-[1.800rem] leading-snug font-extrabold text-cobalt-900">{attempt.name}</h2>
              <p className="mt-1 text-[1.100rem]">
                العلامة {formatMark(result.score)} من 100، والنسبة المئوية <bdi dir="ltr">{formatMark(result.score)}%</bdi>
              </p>
              <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
                {ORDER.map((status) => (
                  <li key={status} className="flex items-center gap-2">
                    <StatusMark status={status} className="size-6" />
                    {STATUS_TEXT[status]}: <strong className="font-semibold">{result.counts[status]}</strong>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn btn-primary" data-print-result onClick={() => onPrint(attempt)}>
                طباعة النتيجة
              </button>
              <button type="button" className="btn btn-quiet" onClick={() => downloadReport(attempt, result, examKey)}>
                تنزيل التقرير TXT
              </button>
              {removing ? (
                <button
                  type="button"
                  className="btn bg-wrong text-white"
                  onClick={() => {
                    onRemove(attempt.id)
                    setRemoving(false)
                    setChosen(null)
                  }}
                >
                  احذفها نهائياً
                </button>
              ) : (
                <button type="button" className="btn btn-quiet" onClick={() => setRemoving(true)}>
                  حذف المحاولة
                </button>
              )}
            </div>
          </div>
          <ResultDetails answers={attempt.answers} result={result} examKey={examKey} forTeacher />
        </section>
      )}
    </div>
  )
}
