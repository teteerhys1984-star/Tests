import { OPTION_LETTERS } from '../../exam/questions'
import type { McqBranch, TfBranch } from '../../exam/types'
import { cn } from '../../utils/cn'
import { Figure } from '../Figures'
import { Rich } from '../Formula'
import type { InputProps } from './types'

export function McqInput({ branch, value, onChange }: InputProps<McqBranch, string>) {
  const pictures = branch.options.some((option) => option.figure)
  return (
    <div role="radiogroup" aria-label="خيارات الإجابة" className={cn('surface', pictures && 'opt-grid')}>
      {branch.options.map((option, index) => (
        <label key={option.id} className="opt relative">
          <input
            type="radio"
            className="sr-only"
            name={branch.id}
            value={option.id}
            checked={value === option.id}
            onChange={() => onChange(option.id)}
          />
          <span className="opt-key">{OPTION_LETTERS[index]}</span>
          {option.figure ? (
            <span className="block w-full">
              <Figure id={option.figure} />
            </span>
          ) : (
            <span className="leading-relaxed">
              <Rich text={option.text ?? ''} />
            </span>
          )}
        </label>
      ))}
    </div>
  )
}

export function TfInput({ branch, value = {}, onChange }: InputProps<TfBranch, Record<string, boolean>>) {
  return (
    <div className="surface divide-y divide-line">
      {branch.statements.map((statement) => (
        <div
          key={statement.id}
          role="radiogroup"
          aria-label={statement.text}
          className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
        >
          <p className="leading-relaxed">{statement.text}</p>
          <div className="toggle">
            {[true, false].map((verdict) => (
              <label key={String(verdict)} className="relative">
                <input
                  type="radio"
                  className="sr-only"
                  name={`${branch.id}-${statement.id}`}
                  value={String(verdict)}
                  checked={value[statement.id] === verdict}
                  onChange={() => onChange({ ...value, [statement.id]: verdict })}
                />
                {verdict ? 'صح' : 'خطأ'}
              </label>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
