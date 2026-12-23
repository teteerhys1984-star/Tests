import type { ReactNode } from 'react'
import { QUESTIONS } from '../exam/questions'
import { formatMark, LESSON_TITLES, STATUS_TEXT } from '../exam/text'
import { ARROW } from '../exam/types'
import type { Answers, Branch, BranchResult, EquationBranch, ExamKey, ExamResult, KeyEntry, LewisDots } from '../exam/types'
import { cn } from '../utils/cn'
import { BranchMaterial } from './BranchBlock'
import { StatusMark } from './Chrome'
import { Figure, LewisAtom } from './Figures'
import { Rich, Typed, WordEquation } from './Formula'

/** المعادلة كما كتبها الطالب، برموزها المعزولة من اليسار إلى اليمين */
export function EquationLine({ branch, tokens }: { branch: EquationBranch; tokens: string[] }) {
  const name = (id: string) => branch.words.find((word) => word.id === id)?.text ?? ''
  const arrow = tokens.indexOf(ARROW)
  if (arrow < 0)
    return (
      <span className="word-eq">
        {tokens.map((token) => (
          <bdi key={token} dir="rtl">
            {name(token)}
          </bdi>
        ))}
      </span>
    )
  return <WordEquation left={tokens.slice(0, arrow).map(name)} right={tokens.slice(arrow + 1).map(name)} />
}

const Empty = () => <span className="text-ink-3">لم يُجب</span>

/** إجابتان متقابلتان لأنواع تُقرأ كتلة واحدة */
function Versus({ given, expected }: { given: ReactNode; expected: ReactNode }) {
  return (
    <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
      <div>
        <p className="mb-1 text-[0.920rem] text-ink-3">إجابة الطالب</p>
        <div className="leading-relaxed">{given}</div>
      </div>
      <div>
        <p className="mb-1 text-[0.920rem] text-ink-3">الإجابة الصحيحة</p>
        <div className="leading-relaxed font-medium">{expected}</div>
      </div>
    </div>
  )
}

function Parts({ branch, result }: { branch: Branch; result: BranchResult }) {
  const show = (text: string) => {
    if (branch.type !== 'formula') return <Rich text={text} />
    return /[A-Za-z]/.test(text) ? <Typed text={text} /> : <bdi dir={/\d/.test(text) ? 'ltr' : 'rtl'}>{text}</bdi>
  }
  return (
    <div className="overflow-hidden rounded-xl border border-line">
      <div className="hidden grid-cols-[1.500fr_1fr_1fr_4.500rem] gap-x-4 bg-cobalt-50 px-4 py-2 text-[0.920rem] font-semibold text-cobalt-900 sm:grid print:grid">
        <span>العنصر</span>
        <span>إجابة الطالب</span>
        <span>الصحيح</span>
        <span>الدرجة</span>
      </div>
      {result.parts.map((part, index) => (
        <div
          key={index}
          className="grid grid-cols-[1fr_1fr_4.200rem] gap-x-4 gap-y-1 border-t border-line px-4 py-2.5 leading-relaxed first:border-t-0 sm:grid-cols-[1.500fr_1fr_1fr_4.500rem] print:grid-cols-[1.500fr_1fr_1fr_4.500rem]"
        >
          <span className="col-span-3 sm:col-span-1 print:col-span-1">
            <Rich text={part.label} />
          </span>
          <span className={cn(part.given !== null && (part.earned > 0 ? 'text-right' : 'text-wrong'), part.given !== null && 'font-medium')}>
            <span className="block text-[0.850rem] font-normal text-ink-3 sm:hidden print:hidden">إجابة الطالب</span>
            {part.given === null ? <Empty /> : show(part.given)}
          </span>
          <span>
            <span className="block text-[0.850rem] text-ink-3 sm:hidden print:hidden">الصحيح</span>
            {show(part.expected)}
          </span>
          <span className="self-end font-semibold sm:self-auto">
            <bdi dir="ltr">
              {part.max > 0 ? `${formatMark(part.earned)} / ${formatMark(part.max)}` : formatMark(part.earned).replace('-', '−')}
            </bdi>
          </span>
        </div>
      ))}
    </div>
  )
}

function AnswerView({ branch, result, answers, entry }: { branch: Branch; result: BranchResult; answers: Answers; entry: KeyEntry }) {
  const answer = answers[branch.id]
  if (branch.type === 'mcq') {
    const pick = (id: unknown) => branch.options.find((option) => option.id === id)
    const show = (id: unknown, text: string | null) => {
      const option = pick(id)
      if (!option || text === null) return <Empty />
      return option.figure ? (
        <span className="block max-w-[13rem]">
          {text}
          <Figure id={option.figure} />
        </span>
      ) : (
        <Rich text={text} />
      )
    }
    return <Versus given={show(answer, result.parts[0].given)} expected={show(entry.answer, result.parts[0].expected)} />
  }
  if (branch.type === 'equation') {
    const target = entry.answer as { left: string[]; right: string[] }
    const tokens = Array.isArray(answer) ? answer : []
    return (
      <div className="grid gap-4">
        <Versus
          given={tokens.length ? <EquationLine branch={branch} tokens={tokens} /> : <Empty />}
          expected={<EquationLine branch={branch} tokens={[...target.left, ARROW, ...target.right]} />}
        />
        {tokens.length > 0 && <Parts branch={branch} result={result} />}
      </div>
    )
  }
  if (branch.type === 'formula' && branch.mode === 'config' && result.status !== 'blank') {
    return (
      <div className="grid gap-4">
        <Versus given={<bdi dir="ltr">{result.givenText}</bdi>} expected={<bdi dir="ltr">{result.expectedText}</bdi>} />
        <Parts branch={branch} result={result} />
      </div>
    )
  }
  if (branch.type === 'lewis') {
    const dots = answer as LewisDots | undefined
    return (
      <div className="grid gap-4">
        <Versus
          given={result.status === 'blank' || !dots ? <Empty /> : <LewisAtom symbol={branch.symbol} dots={dots} />}
          expected={<LewisAtom symbol={branch.symbol} dots={{ top: 2, right: 1, bottom: 2, left: 1 }} />}
        />
        {result.status !== 'blank' && <Parts branch={branch} result={result} />}
      </div>
    )
  }
  return <Parts branch={branch} result={result} />
}

export function SourceNote({ entry }: { entry: KeyEntry }) {
  const { source } = entry
  const lesson = LESSON_TITLES[source.lesson]
  return (
    <div className="grid gap-1 text-[0.950rem] leading-relaxed">
      <p>
        <strong className="font-semibold">المصدر:</strong> {lesson.order}، {lesson.title}، الصفحة <bdi>{source.pages}</bdi>. <Rich text={source.item} />.
      </p>
      {source.note && <p className="text-ink-2">ملاحظة: <Rich text={source.note} /></p>}
      <ul className="grid gap-0.5 text-ink-3">
        {source.files.map((file) => (
          <li key={file.path} dir="ltr" className="text-left font-formula text-[0.820rem] leading-snug break-words">
            {file.path} ({file.ids.join(', ')})
          </li>
        ))}
      </ul>
    </div>
  )
}

/** نتيجة كل سؤال وفرع: إجابة الطالب، والصحيح، وتفصيل العلامة، والشرح. المصدر والمعيار للمعلم فقط. */
export function ResultDetails({
  answers,
  result,
  examKey,
  onlyReview = false,
  forTeacher = false,
}: {
  answers: Answers
  result: ExamResult
  examKey: ExamKey
  onlyReview?: boolean
  forTeacher?: boolean
}) {
  return (
    <div className="grid gap-12">
      {QUESTIONS.map((question) => {
        const shown = question.branches
          .map((branch, index) => ({ branch, index, graded: result.branches[branch.id] }))
          .filter(({ graded }) => !onlyReview || graded.status !== 'correct')
        if (shown.length === 0) return null
        const total = result.questions[question.number - 1]
        return (
          <section key={question.number} id={`result-${question.number}`} className="scroll-mt-24">
            <header className="keep flex items-baseline justify-between gap-4 border-b-2 border-cobalt-700 pb-2">
              <h3 className="font-display text-[1.500rem] font-bold text-cobalt-800">السؤال {question.number}</h3>
              <p className="font-semibold">
                <bdi dir="ltr">
                  {formatMark(total.score)} / {total.max}
                </bdi>
              </p>
            </header>
            {(question.stem || question.figure) && (
              <div className="pt-4">
                {question.stem && (
                  <p className="leading-relaxed text-ink-2">
                    <Rich text={question.stem} />
                  </p>
                )}
                {question.figure && (
                  <details className="mt-1 print:hidden">
                    <summary className="inline-flex min-h-11 cursor-pointer items-center font-medium text-cobalt-700 underline underline-offset-[6px]">عرض الشكل</summary>
                    <div className="surface mt-2 max-w-[38rem] p-4">
                      <Figure id={question.figure} />
                    </div>
                  </details>
                )}
              </div>
            )}
            {shown.map(({ branch, index, graded }) => {
              const entry = examKey[branch.id]
              return (
                <article key={branch.id} data-result={branch.id} data-status={graded.status} className="grid gap-4 border-b border-line py-6 last:border-b-0">
                  <div className="flex gap-3.5">
                    <StatusMark status={graded.status} className="mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-baseline gap-x-3 text-[0.950rem] text-ink-2">
                        <span className="font-semibold text-ink">الفرع {index + 1}</span>
                        <span>{STATUS_TEXT[graded.status]}</span>
                        <bdi dir="ltr" className="font-semibold text-ink">
                          {formatMark(graded.score)} / {graded.max}
                        </bdi>
                      </p>
                      <p className="mt-1 text-[1.050rem] leading-[1.800] font-medium">
                        <Rich text={branch.prompt} />
                      </p>
                      <div className="max-w-[34rem]">
                        <BranchMaterial branch={branch} />
                      </div>
                    </div>
                  </div>
                  <AnswerView branch={branch} result={graded} answers={answers} entry={entry} />
                  <p className="keep rounded-xl bg-cobalt-50 px-4 py-3 leading-[1.900]">
                    <strong className="font-semibold text-cobalt-900">الشرح: </strong>
                    <Rich text={entry.explanation} />
                  </p>
                  {forTeacher && (
                    <div className="grid gap-2">
                      <p className="text-[0.950rem] leading-relaxed">
                        <strong className="font-semibold">معيار التصحيح:</strong> <Rich text={entry.rubric} />
                      </p>
                      <SourceNote entry={entry} />
                    </div>
                  )}
                </article>
              )
            })}
          </section>
        )
      })}
    </div>
  )
}
