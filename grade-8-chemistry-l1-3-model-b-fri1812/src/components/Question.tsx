import { LETTERS, type Branch, type Letter, type Question } from '../data/types'
import { FigureView } from './Diagrams'
import { Rich } from './Rich'
import { CheckIcon, CrossIcon } from './Icons'

export type Mode = 'take' | 'review' | 'key'

interface BranchProps {
  q: Question
  b: Branch
  index: number
  mode: Mode
  selected?: Letter
  onSelect?: (l: Letter | undefined) => void
  /** عرض علامة الفرع (وزنه) بجانب رقمه */
  showMarks?: boolean
}

export function BranchView({ q, b, index, mode, selected, onSelect, showMarks = true }: BranchProps) {
  const label = `${q.no}.${index + 1}`
  const answered = !!selected
  const status = mode === 'review' ? (!selected ? 'blank' : selected === b.answer ? 'correct' : 'wrong') : null
  return (
    <section id={`branch-${b.id}`} className={`branch ${status ? 'branch--' + status : ''}`} aria-labelledby={`bl-${b.id}`}>
      <header className="branch-head">
        <span className="branch-no" id={`bl-${b.id}`} dir="ltr">
          {label}
        </span>
        {showMarks && <span className="branch-marks">{b.marks === 2 ? 'علامتان' : `${b.marks} علامات`}</span>}
        {mode === 'take' && (
          <span className={'state-chip ' + (answered ? 'state-chip--done' : '')}>{answered ? 'تمت الإجابة' : 'لم تتم الإجابة'}</span>
        )}
        {mode === 'review' && (
          <span className={'verdict verdict--' + status}>
            {status === 'correct' && (
              <>
                <CheckIcon width={16} height={16} /> صحيحة · {b.marks} من {b.marks}
              </>
            )}
            {status === 'wrong' && (
              <>
                <CrossIcon width={16} height={16} /> خاطئة · 0 من {b.marks}
              </>
            )}
            {status === 'blank' && <>غير مجابة · 0 من {b.marks}</>}
          </span>
        )}
      </header>

      <Rich as="p" className="branch-prompt" text={b.prompt} />
      {b.figure && <FigureView figure={b.figure} />}

      <div className="options" role={mode === 'take' ? 'radiogroup' : 'list'} aria-label={`خيارات ${label}`}>
        {LETTERS.map((l, i) => {
          const isSel = selected === l
          const isKey = b.answer === l
          let cls = 'opt'
          if (mode === 'take' && isSel) cls += ' opt--selected'
          if (mode === 'review') {
            if (isKey) cls += ' opt--correct'
            else if (isSel) cls += ' opt--wrong'
          }
          if (mode === 'key' && isKey) cls += ' opt--correct'
          const body = (
            <>
              <span className="opt-letter" dir="ltr">
                {l}
              </span>
              <span className="opt-body">
                {b.optionFigures && <FigureView figure={b.optionFigures[i]} compact />}
                {b.options[i] && <Rich text={b.options[i]} />}
                {mode !== 'take' && (
                  <span className="opt-reason">
                    {mode === 'review' && isSel && <b className="tag tag--you">إجابتك</b>}
                    {isKey && <b className="tag tag--key">الإجابة الصحيحة</b>}
                    <Rich text={b.reasons[i]} />
                  </span>
                )}
              </span>
            </>
          )
          return mode === 'take' ? (
            <button
              key={l}
              type="button"
              role="radio"
              aria-checked={isSel}
              className={cls}
              onClick={() => onSelect?.(isSel ? undefined : l)}
            >
              {body}
            </button>
          ) : (
            <div key={l} role="listitem" className={cls}>
              {body}
            </div>
          )
        })}
      </div>

      {mode === 'review' && (
        <div className="explain">
          <h4>التفسير العلمي</h4>
          <Rich as="p" text={b.explanation} />
        </div>
      )}
      {mode === 'key' && (
        <div className="explain">
          <h4>التفسير العلمي</h4>
          <Rich as="p" text={b.explanation} />
        </div>
      )}
    </section>
  )
}

export function QuestionStem({ q }: { q: Question }) {
  return (
    <>
      {q.stem && <Rich as="p" className="q-stem" text={q.stem} />}
      {q.figure && <FigureView figure={q.figure} />}
    </>
  )
}
