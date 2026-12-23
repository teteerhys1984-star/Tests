import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { BranchMaterial } from '../components/BranchBlock'
import { ContactBar, SoundToggle } from '../components/Chrome'
import { Figure, LewisAtom } from '../components/Figures'
import { Rich, Typed } from '../components/Formula'
import { EquationLine } from '../components/ResultDetails'
import { completeness, progressOf } from '../exam/progress'
import type { Completeness } from '../exam/progress'
import { BRANCHES, EXAM_TITLE, OPTION_LETTERS, QUESTIONS } from '../exam/questions'
import type { Answer, Answers, Branch, LewisDots } from '../exam/types'

const STATE_TEXT: Record<Completeness, string> = { empty: 'غير مجاب', partial: 'إجابة غير مكتملة', complete: 'مجاب' }

const Empty = () => <span className="text-ink-3">لم يُجب</span>
const Rows = ({ rows }: { rows: { id: string; label: string; value: ReactNode }[] }) => (
  <div className="overflow-hidden rounded-xl border border-line bg-white">
    {rows.map((row) => (
      <div key={row.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t border-line px-4 py-2 first:border-t-0">
        <span className="leading-relaxed">
          <Rich text={row.label} />
        </span>
        <span className="font-medium">{row.value ?? <Empty />}</span>
      </div>
    ))}
  </div>
)

/** إجابة الطالب كما كتبها، دون أي حكم: مفتاح التصحيح لا يُفتح قبل التسليم */
function AnswerPreview({ branch, answer }: { branch: Branch; answer: Answer | undefined }) {
  if (completeness(branch, answer) === 'empty') return <Empty />
  const record = answer as Record<string, string | undefined>
  const textOf = (list: { id: string; text: string }[], id: string | undefined) => {
    const found = list.find((entry) => entry.id === id)
    return found && <Rich text={found.text} />
  }
  switch (branch.type) {
    case 'mcq': {
      const index = branch.options.findIndex((option) => option.id === answer)
      const option = branch.options[index]
      if (!option) return <Empty />
      return (
        <div className="flex items-center gap-3 font-medium">
          <span className="font-semibold text-cobalt-800">{OPTION_LETTERS[index]}.</span>
          {option.figure ? (
            <span className="block w-full max-w-[13rem]">
              <Figure id={option.figure} />
            </span>
          ) : (
            <Rich text={option.text ?? ''} />
          )}
        </div>
      )
    }
    case 'tf': {
      const verdicts = answer as Record<string, boolean | undefined>
      const word = (value: boolean | undefined) => (value === undefined ? undefined : value ? 'صح' : 'خطأ')
      return <Rows rows={branch.statements.map(({ id, text }) => ({ id, label: text, value: word(verdicts[id]) }))} />
    }
    case 'fill':
      return <Rows rows={branch.items.map(({ id, label }) => ({ id, label, value: record[id] || undefined }))} />
    case 'match':
      return <Rows rows={branch.prompts.map(({ id, text }) => ({ id, label: text, value: textOf(branch.options, record[id]) }))} />
    case 'classify': {
      const bins = branch.bins.map(({ id, label }) => ({ id, text: label }))
      return <Rows rows={branch.items.map(({ id, text }) => ({ id, label: text, value: textOf(bins, record[id]) }))} />
    }
    case 'formula':
      return <Rows rows={branch.fields.map(({ id, label }) => ({ id, label, value: record[id] ? <Typed text={record[id]} /> : undefined }))} />
    case 'dropdown':
      return (
        <p className="rounded-xl border border-line bg-white px-4 py-3 leading-[2.150]">
          {branch.sentence.split(/(\{b\d\})/g).map((piece, index) => {
            const blank = branch.blanks.find((item) => piece === `{${item.id}}`)
            if (!blank) return <span key={index}>{piece}</span>
            const value = record[blank.id]
            return value ? (
              <strong key={blank.id} className="font-semibold text-cobalt-800">
                <Rich text={value} />
              </strong>
            ) : (
              <span key={blank.id} className="text-ink-3">
                (فراغ)
              </span>
            )
          })}
        </p>
      )
    case 'lewis':
      return <LewisAtom symbol={branch.symbol} dots={answer as LewisDots} />
    case 'equation':
      return (
        <p className="font-medium">
          <EquationLine branch={branch} tokens={answer as string[]} />
        </p>
      )
  }
}

type Props = { name: string; answers: Answers; onEdit: (index: number) => void; onBack: () => void; onSubmit: () => void }

/** مراجعة قبل التسليم: كل فرع وإجابته وحالته، مع العودة إلى أي سؤال لتعديله */
export function ReviewPage({ name, answers, onEdit, onBack, onSubmit }: Props) {
  const progress = progressOf(answers)
  const empty = BRANCHES.length - progress.branches - progress.started
  useEffect(() => void window.scrollTo({ top: 0, behavior: 'instant' }), [])

  return (
    <div className="flex min-h-dvh flex-col" data-review-page>
      <header className="on-cobalt bg-cobalt-700 text-white">
        <div className="mx-auto flex max-w-[70rem] items-center justify-between px-5 pt-3 sm:px-8">
          <p className="font-display font-bold">{EXAM_TITLE}</p>
          <SoundToggle compact />
        </div>
        <div className="mx-auto max-w-[70rem] px-5 pt-3 pb-8 sm:px-8">
          <h1 className="font-display text-[clamp(1.700rem,5vw,2.600rem)] leading-tight font-extrabold">مراجعة الإجابات قبل التسليم</h1>
          <p className="mt-2 text-[1.150rem] break-words text-white/90">{name}</p>
          <dl className="mt-5 flex flex-wrap gap-x-10 gap-y-3">
            {[
              ['فروع مجابة', progress.branches],
              ['غير مكتملة', progress.started],
              ['غير مجابة', empty],
            ].map(([label, value]) => (
              <div key={label}>
                <dd className="font-display text-[1.900rem] leading-none font-bold">{value}</dd>
                <dt className="mt-1.5 text-white/85">{label}</dt>
              </div>
            ))}
          </dl>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" className="btn btn-sodium" data-submit onClick={onSubmit}>
              تسليم الاختبار
            </button>
            <button type="button" className="btn btn-glass" data-back onClick={onBack}>
              العودة إلى الأسئلة
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-[70rem] flex-1 gap-12 px-5 py-8 sm:px-8 lg:py-10">
        {QUESTIONS.map((question, index) => (
          <section key={question.number} data-review-question={question.number}>
            <header className="flex items-center justify-between gap-4 border-b-2 border-cobalt-700 pb-2">
              <h2 className="font-display text-[1.500rem] font-bold text-cobalt-800">السؤال {question.number}</h2>
              <button type="button" className="min-h-11 font-semibold text-cobalt-700 underline underline-offset-[6px]" data-edit={question.number} onClick={() => onEdit(index)}>
                تعديل
              </button>
            </header>
            {question.branches.map((branch, order) => {
              const state = completeness(branch, answers[branch.id])
              return (
                <article key={branch.id} data-review-branch={branch.id} data-state={state} className="grid gap-4 border-b border-line py-6 last:border-b-0">
                  <div className="flex gap-3.5">
                    <span className="level-dot mt-0.5" data-state={state} aria-hidden="true">
                      {order + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[0.950rem] text-ink-2">
                        <span className="font-semibold text-ink">الفرع {order + 1}</span> {STATE_TEXT[state]}
                      </p>
                      <p className="mt-1 text-[1.050rem] leading-[1.800] font-medium">
                        <Rich text={branch.prompt} />
                      </p>
                      <div className="max-w-[34rem]">
                        <BranchMaterial branch={branch} figure={false} />
                      </div>
                    </div>
                  </div>
                  <div className="leading-relaxed">
                    <AnswerPreview branch={branch} answer={answers[branch.id]} />
                  </div>
                </article>
              )
            })}
          </section>
        ))}
        <div className="flex flex-wrap gap-3">
          <button type="button" className="btn btn-sodium" data-submit onClick={onSubmit}>
            تسليم الاختبار
          </button>
          <button type="button" className="btn btn-quiet" onClick={onBack}>
            العودة إلى الأسئلة
          </button>
        </div>
      </main>
      <ContactBar />
    </div>
  )
}
