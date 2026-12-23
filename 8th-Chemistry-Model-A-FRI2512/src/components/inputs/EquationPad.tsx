import { Fragment, useState } from 'react'
import { ARROW } from '../../exam/types'
import type { EquationBranch } from '../../exam/types'
import { PadFrame } from './FormulaPad'
import type { PadInputProps } from './types'

/** سطر معادلة لفظية يُكتب من اليسار إلى اليمين. إشارة (+) تظهر وحدها بين كل مادّتين متجاورتين. */
export function EquationInput({ head, branch, value = [], onChange }: PadInputProps<EquationBranch, string[]>) {
  const [caret, setCaret] = useState(value.length)
  const at = Math.min(caret, value.length)
  const wordOf = (id: string) => branch.words.find((word) => word.id === id)?.text ?? ''

  const insert = (token: string) => {
    if (value.includes(token)) return
    onChange([...value.slice(0, at), token, ...value.slice(at)])
    setCaret(at + 1)
  }
  const removeAt = (index: number) => {
    onChange(value.filter((_, i) => i !== index))
    setCaret(index)
  }

  return (
    <div className="pad-layout">
      <div className="grid gap-5">
        {head}
        <div
          dir="ltr"
          role="group"
          aria-label="سطر المعادلة"
          data-track
          className="flex min-h-[5rem] flex-wrap items-center gap-x-2 gap-y-2 rounded-xl border-[1.5px] border-cobalt-300 bg-white px-4 py-3"
        >
          {value.length === 0 && (
            <>
              <span className="caret" aria-hidden="true" />
              <span dir="rtl" className="flex-1 text-ink-3">
                اضغط أسماء المواد والسهم لتكتب المعادلة من اليسار إلى اليمين.
              </span>
            </>
          )}
          {value.map((token, index) => (
            <Fragment key={token}>
              {index > 0 && token !== ARROW && value[index - 1] !== ARROW && <span className="font-semibold text-cobalt-600">+</span>}
              {index === at && <span className="caret" aria-hidden="true" />}
              <button
                type="button"
                data-token={token}
                aria-label={token === ARROW ? 'احذف السهم' : `احذف ${wordOf(token)}`}
                className="min-h-11 rounded-lg px-2.5 font-medium transition-colors hover:bg-cobalt-100"
                onClick={() => removeAt(index)}
              >
                {token === ARROW ? <span className="font-formula text-[1.8rem] leading-none text-cobalt-600">→</span> : <bdi dir="rtl">{wordOf(token)}</bdi>}
              </button>
            </Fragment>
          ))}
          {value.length > 0 && at === value.length && <span className="caret" aria-hidden="true" />}
        </div>
      </div>
      <PadFrame title="لوحة المعادلة">
        <div className="flex flex-wrap gap-1.5">
          {branch.words.map((word) => (
            <button key={word.id} type="button" className="pad-key is-word" data-word={word.id} disabled={value.includes(word.id)} onClick={() => insert(word.id)}>
              {word.text}
            </button>
          ))}
          <button type="button" className="pad-key px-4 text-[1.5rem]" data-word="arrow" aria-label="سهم التفاعل" disabled={value.includes(ARROW)} onClick={() => insert(ARROW)}>
            →
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5 border-t border-cobalt-200 pt-2" dir="ltr">
          <button type="button" className="pad-key is-tool is-arrow" aria-label="حرّك المؤشّر يساراً" disabled={at === 0} onClick={() => setCaret(at - 1)}>
            ‹
          </button>
          <button type="button" className="pad-key is-tool is-arrow" aria-label="حرّك المؤشّر يميناً" disabled={at === value.length} onClick={() => setCaret(at + 1)}>
            ›
          </button>
          <button type="button" className="pad-key is-tool ml-auto" data-tool="erase" disabled={at === 0} onClick={() => removeAt(at - 1)}>
            حذف
          </button>
          <button
            type="button"
            className="pad-key is-tool"
            data-tool="clear"
            disabled={value.length === 0}
            onClick={() => {
              onChange([])
              setCaret(0)
            }}
          >
            مسح السطر
          </button>
        </div>
      </PadFrame>
    </div>
  )
}
