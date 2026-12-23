import { useLayoutEffect, useRef, useState } from 'react'
import type { ChangeEvent, KeyboardEvent, PointerEvent, ReactNode } from 'react'
import type { FormulaBranch, PadGroup } from '../../exam/types'
import { formatTypedConfig, formatTypedFormula } from '../../lib/chem'
import { cn } from '../../utils/cn'
import type { PadInputProps } from './types'

const GROUP_LABEL: Record<PadGroup, string> = {
  symbol: 'رموز',
  bracket: 'أقواس',
  sub: 'سفلي',
  charge: 'شحنة',
  digit: 'أعداد',
  dash: 'فاصل',
}
const PLAIN: Record<string, string> = { '₂': '2', '₃': '3', '₄': '4', '⁺': '1+', '²⁺': '2+', '³⁺': '3+', '⁻': '1-', '²⁻': '2-' }
const speak = (insert: string, group: PadGroup) =>
  group === 'sub'
    ? `رقم سفلي ${PLAIN[insert]}`
    : group === 'charge'
      ? `شحنة ${PLAIN[insert]}`
      : insert === '('
        ? 'قوس بداية'
        : insert === ')'
          ? 'قوس نهاية'
          : insert === '-'
            ? 'شرطة'
            : insert

/** إطار اللوحة: بجانب حقل الإجابة على الحاسوب، وتحته مباشرة على الهاتف مع إمكان طيّها */
export function PadFrame({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(true)
  return (
    <div className="pad" data-pad>
      <button
        type="button"
        className="flex min-h-10 w-full items-center justify-between rounded-lg px-1.5 font-semibold text-cobalt-900 lg:hidden"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {title}
        <span className="text-[0.92rem] text-cobalt-700">{open ? 'إخفاء' : 'إظهار'}</span>
      </button>
      <div className={cn('grid gap-2.5', !open && 'hidden lg:grid')}>{children}</div>
    </div>
  )
}

const keepFocus = (event: PointerEvent) => event.preventDefault()

export function FormulaInput({ head, branch, value = {}, onChange }: PadInputProps<FormulaBranch, Record<string, string>>) {
  const [activeId, setActiveId] = useState(branch.fields[0].id)
  const inputs = useRef<Record<string, HTMLInputElement | null>>({})
  const carets = useRef<Record<string, [number, number]>>({})
  const pending = useRef<{ id: string; at: number } | null>(null)
  const format = branch.mode === 'config' ? formatTypedConfig : formatTypedFormula

  useLayoutEffect(() => {
    const move = pending.current
    if (!move) return
    pending.current = null
    carets.current[move.id] = [move.at, move.at]
    const input = inputs.current[move.id]
    if (input && document.activeElement === input) input.setSelectionRange(move.at, move.at)
  })

  const commit = (id: string, text: string, at: number) => {
    if (text.length > 24) return
    pending.current = { id, at }
    onChange({ ...value, [id]: text })
  }
  const spot = (id: string): [number, number] => {
    const length = (value[id] ?? '').length
    const [from, to] = carets.current[id] ?? [length, length]
    return [Math.min(from, length), Math.min(to, length)]
  }
  /** يعمل على الحقل النشط في هذا الفرع وحده */
  const edit = (change: (text: string, from: number, to: number) => [string, number]) => {
    const text = value[activeId] ?? ''
    const [from, to] = spot(activeId)
    const [next, at] = change(text, from, to)
    inputs.current[activeId]?.focus({ preventScroll: true })
    commit(activeId, next, at)
  }
  const insert = (piece: string) => edit((text, from, to) => [text.slice(0, from) + piece + text.slice(to), from + piece.length])
  const erase = () =>
    edit((text, from, to) => (from !== to ? [text.slice(0, from) + text.slice(to), from] : [text.slice(0, Math.max(0, from - 1)) + text.slice(from), Math.max(0, from - 1)]))
  const step = (by: number) => {
    const at = Math.max(0, Math.min((value[activeId] ?? '').length, spot(activeId)[by < 0 ? 0 : 1] + by))
    carets.current[activeId] = [at, at]
    const input = inputs.current[activeId]
    input?.focus({ preventScroll: true })
    input?.setSelectionRange(at, at)
  }

  const onType = (id: string) => (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value
    const at = event.target.selectionStart ?? raw.length
    commit(id, format(raw), format(raw.slice(0, at)).length)
  }
  /** لوحة مفاتيح عربية: يُكتب الحرف اللاتيني المطبوع على المفتاح نفسه */
  const onKey = (event: KeyboardEvent<HTMLInputElement>) => {
    const letter = /^Key([A-Z])$/.exec(event.code)?.[1]
    if (branch.mode === 'config' || !letter || event.ctrlKey || event.metaKey || event.altKey) return
    if (/^[\u0600-\u06ff\ufe70-\ufeff\u064b-\u0652]+$/.test(event.key)) {
      event.preventDefault()
      insert(event.shiftKey ? letter : letter.toLowerCase())
    }
  }

  const groups = [...new Set(branch.keys.map((key) => key.group))]
  const touch = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches

  return (
    <div className="pad-layout">
      <div className="grid gap-5">
        {head}
        <div className="grid gap-4">
          {branch.fields.map((field) => (
            <label key={field.id} className="grid gap-1.5">
              <span className="font-medium text-ink-2">{field.label}</span>
              <input
                ref={(node) => {
                  inputs.current[field.id] = node
                }}
                type="text"
                className="formula-field"
                name={`${branch.id}-${field.id}`}
                data-active={activeId === field.id}
                inputMode={touch ? 'none' : 'text'}
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                value={value[field.id] ?? ''}
                onFocus={() => setActiveId(field.id)}
                onChange={onType(field.id)}
                onKeyDown={onKey}
                onSelect={(event) => {
                  const input = event.currentTarget
                  carets.current[field.id] = [input.selectionStart ?? 0, input.selectionEnd ?? 0]
                }}
              />
            </label>
          ))}
        </div>
      </div>
      <PadFrame title="لوحة الرموز">
        {branch.fields.length > 1 && (
          <p className="px-1.5 text-[0.95rem] text-ink-2">
            تكتب الآن في: <strong className="font-semibold text-cobalt-900">{branch.fields.find((field) => field.id === activeId)?.label}</strong>
          </p>
        )}
        {groups.map((group) => (
          <div key={group} className="flex items-start gap-2">
            <span className="w-12 flex-none pt-2.5 ps-1.5 text-[0.88rem] leading-none text-ink-2">{GROUP_LABEL[group]}</span>
            <div className="flex flex-wrap gap-1.5">
              {branch.keys
                .filter((key) => key.group === group)
                .map((key) => (
                  <button
                    key={key.insert}
                    type="button"
                    className={cn('pad-key', (group === 'sub' || group === 'charge') && 'is-mark')}
                    data-key={key.insert}
                    aria-label={speak(key.insert, key.group)}
                    onPointerDown={keepFocus}
                    onClick={() => insert(key.insert)}
                  >
                    <span className="inline-flex items-center gap-px">
                      {(group === 'sub' || group === 'charge') && (
                        <span className="inline-block size-3.5 rounded-[3px] border border-dashed border-cobalt-500" aria-hidden="true" />
                      )}
                      {key.insert}
                    </span>
                  </button>
                ))}
            </div>
          </div>
        ))}
        <div className="flex flex-wrap gap-1.5 border-t border-cobalt-200 pt-2" dir="ltr">
          <button type="button" className="pad-key is-tool is-arrow" aria-label="حرّك المؤشّر يساراً" onPointerDown={keepFocus} onClick={() => step(-1)}>
            ‹
          </button>
          <button type="button" className="pad-key is-tool is-arrow" aria-label="حرّك المؤشّر يميناً" onPointerDown={keepFocus} onClick={() => step(1)}>
            ›
          </button>
          <button type="button" className="pad-key is-tool ml-auto" data-tool="erase" onPointerDown={keepFocus} onClick={erase}>
            حذف
          </button>
          <button type="button" className="pad-key is-tool" data-tool="clear" onPointerDown={keepFocus} onClick={() => edit(() => ['', 0])}>
            مسح الحقل
          </button>
        </div>
      </PadFrame>
    </div>
  )
}
