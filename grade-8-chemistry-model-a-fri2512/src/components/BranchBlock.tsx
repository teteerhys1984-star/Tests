import { memo } from 'react'
import type { ReactNode } from 'react'
import { completeness } from '../exam/progress'
import { marksText } from '../exam/text'
import type { Answer, Branch, LewisDots } from '../exam/types'
import { Figure } from './Figures'
import { Formula, Rich, WordEquation } from './Formula'
import { cn } from '../utils/cn'
import { ClassifyInput, MatchInput } from './inputs/Arrange'
import { McqInput, TfInput } from './inputs/Choice'
import { DropdownInput } from './inputs/Dropdown'
import { EquationInput } from './inputs/EquationPad'
import { FillInput } from './inputs/Fill'
import { FormulaInput } from './inputs/FormulaPad'
import { LewisInput } from './inputs/LewisPad'

/** ما يرافق نص الفرع: صيغة مستقلة أو معادلة لفظية أو رسم */
export function BranchMaterial({ branch, figure = true }: { branch: Branch; figure?: boolean }) {
  const drawing = figure ? branch.figure : undefined
  if (!branch.formula && !branch.wordEquation && !drawing) return null
  return (
    <div className="mt-4 grid gap-4">
      {branch.formula && (
        <p dir="ltr" className={cn('overflow-x-auto py-1 text-center', branch.formula.includes('->') ? 'text-[1.02rem]' : 'text-[2.2rem]')}>
          <Formula ce={branch.formula} />
        </p>
      )}
      {branch.wordEquation && (
        <p className="text-center text-[1.15rem] font-medium">
          <WordEquation {...branch.wordEquation} />
        </p>
      )}
      {drawing && <Figure id={drawing} />}
    </div>
  )
}

type Props = { branch: Branch; index: number; value: Answer | undefined; onAnswer: (id: string, value: Answer) => void }

export const BranchBlock = memo(function BranchBlock({ branch, index, value, onAnswer }: Props) {
  const set = (next: Answer) => onAnswer(branch.id, next)
  /* النماذج الجزيئية تحتاج عرضاً أكبر، فتوضع في عمود العمل فوق الإجابة */
  const wide = branch.figure === 'models'
  const head = (
    <div className="flex gap-4">
      <span className="level-dot mt-0.5" data-state={completeness(branch, value)} aria-hidden="true">
        {index + 1}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="text-[1.08rem] leading-[1.75] font-medium text-pretty">
          <span className="sr-only">الفرع {index + 1}: </span>
          <Rich text={branch.prompt} />
        </h3>
        <p className="mt-1 text-[0.92rem] text-ink-3">{marksText(branch.marks)}</p>
        <BranchMaterial branch={branch} figure={!wide} />
      </div>
    </div>
  )
  const split = (input: ReactNode) => (
    <section className="branch branch-split" data-branch={branch.id}>
      {head}
      <div className="grid min-w-0 gap-4">
        {wide && branch.figure && (
          <div className="surface px-4 py-5">
            <Figure id={branch.figure} />
          </div>
        )}
        {input}
      </div>
    </section>
  )

  switch (branch.type) {
    case 'mcq':
      return split(<McqInput branch={branch} value={value as string | undefined} onChange={set} />)
    case 'tf':
      return split(<TfInput branch={branch} value={value as Record<string, boolean> | undefined} onChange={set} />)
    case 'fill':
      return split(<FillInput branch={branch} value={value as Record<string, string> | undefined} onChange={set} />)
    case 'dropdown':
      return split(<DropdownInput branch={branch} value={value as Record<string, string> | undefined} onChange={set} />)
    case 'match':
      return split(<MatchInput branch={branch} value={value as Record<string, string> | undefined} onChange={set} />)
    case 'classify':
      return split(<ClassifyInput branch={branch} value={value as Record<string, string> | undefined} onChange={set} />)
    case 'lewis':
      return split(<LewisInput branch={branch} value={value as LewisDots | undefined} onChange={set} />)
    case 'formula':
      return (
        <section className="branch" data-branch={branch.id}>
          <FormulaInput head={head} branch={branch} value={value as Record<string, string> | undefined} onChange={set} />
        </section>
      )
    case 'equation':
      return (
        <section className="branch" data-branch={branch.id}>
          <EquationInput head={head} branch={branch} value={value as string[] | undefined} onChange={set} />
        </section>
      )
  }
})
