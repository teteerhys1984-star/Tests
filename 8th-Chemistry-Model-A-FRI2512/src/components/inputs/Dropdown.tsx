import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import type { DropdownBranch } from '../../exam/types'
import { richToText } from '../../lib/chem'
import { cn } from '../../utils/cn'
import { Rich } from '../Formula'
import type { InputProps } from './types'

type Place = { sheet: true } | { sheet: false; left: number; width: number; top?: number; bottom?: number }

/** قائمة منسدلة واحدة لفراغ واحد. قائمة مثبّتة قرب الفراغ على الحاسوب، ولوح سفلي على الهاتف. */
function BlankSelect({
  order,
  name,
  options,
  value,
  onChange,
}: {
  order: number
  name: string
  options: string[]
  value: string | undefined
  onChange: (value: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [place, setPlace] = useState<Place>({ sheet: true })
  const button = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const id = useId()

  const locate = useCallback(() => {
    const box = button.current?.getBoundingClientRect()
    if (!box) return
    if (window.innerWidth < 640) return setPlace({ sheet: true })
    const width = Math.max(box.width, 232)
    const left = Math.min(Math.max(12, box.right - width), window.innerWidth - width - 12)
    const need = options.length * 48 + 20
    const below = window.innerHeight - box.bottom
    setPlace(
      below < need && box.top > below
        ? { sheet: false, left, width, bottom: window.innerHeight - box.top + 6 }
        : { sheet: false, left, width, top: box.bottom + 6 },
    )
  }, [options.length])

  const show = () => {
    setActive(Math.max(0, options.indexOf(value ?? '')))
    locate()
    setOpen(true)
  }
  const close = (refocus = true) => {
    setOpen(false)
    if (refocus) button.current?.focus({ preventScroll: true })
  }
  const pick = (index: number) => {
    onChange(options[index])
    close()
  }

  useLayoutEffect(() => {
    if (open) list.current?.focus({ preventScroll: true })
  }, [open])
  useEffect(() => {
    if (!open) return
    window.addEventListener('resize', locate)
    window.addEventListener('scroll', locate, true)
    return () => {
      window.removeEventListener('resize', locate)
      window.removeEventListener('scroll', locate, true)
    }
  }, [open, locate])

  const onListKey = (event: KeyboardEvent) => {
    const step = (next: number) => {
      event.preventDefault()
      setActive((next + options.length) % options.length)
    }
    if (event.key === 'ArrowDown') step(active + 1)
    else if (event.key === 'ArrowUp') step(active - 1)
    else if (event.key === 'Home') step(0)
    else if (event.key === 'End') step(options.length - 1)
    else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      pick(active)
    } else if (event.key === 'Escape' || event.key === 'Tab') {
      event.preventDefault()
      close()
    }
  }

  return (
    <>
      <button
        ref={button}
        type="button"
        className="blank"
        data-blank={name}
        data-filled={Boolean(value)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`الفراغ ${order}: ${value ? richToText(value) : 'لم تختر بعد'}`}
        onClick={() => (open ? close() : show())}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            show()
          }
        }}
      >
        <span>{value ? <Rich text={value} /> : 'اختر'}</span>
        <svg viewBox="0 0 12 8" className={cn('w-3 flex-none text-cobalt-600 transition-transform', open && 'rotate-180')} aria-hidden="true">
          <path d="M1.500 1.500L6 6L10.500 1.500" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open &&
        createPortal(
          <div
            className={cn('fixed inset-0 z-50', place.sheet && 'flex items-end bg-cobalt-950/45')}
            onPointerDown={(event) => {
              if (event.target === event.currentTarget) {
                event.preventDefault()
                close()
              }
            }}
          >
            <div
              className={cn(
                'overflow-hidden bg-white',
                place.sheet
                  ? 'sheet w-full rounded-t-3xl px-3 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]'
                  : 'pop absolute rounded-2xl border border-line p-1.5 shadow-[0_12px_32px_rgb(7_28_66/0.16)]',
              )}
              style={place.sheet ? undefined : { left: place.left, width: place.width, top: place.top, bottom: place.bottom }}
            >
              {place.sheet && <p className="px-3 pb-2 font-semibold text-ink-2">الفراغ {order}</p>}
              <ul
                ref={list}
                role="listbox"
                tabIndex={-1}
                aria-label={`خيارات الفراغ ${order}`}
                aria-activedescendant={`${id}-${active}`}
                className="outline-none"
                onKeyDown={onListKey}
              >
                {options.map((option, index) => (
                  <li
                    key={option}
                    id={`${id}-${index}`}
                    role="option"
                    aria-selected={option === value}
                    className={cn(
                      'flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 leading-relaxed',
                      index === active && 'bg-cobalt-50',
                      option === value && 'font-semibold text-cobalt-800',
                    )}
                    onPointerMove={() => setActive(index)}
                    onClick={() => pick(index)}
                  >
                    <Rich text={option} />
                    {option === value && <span className="size-2.5 flex-none rounded-full bg-cobalt-700" aria-hidden="true" />}
                  </li>
                ))}
              </ul>
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}

export function DropdownInput({ branch, value = {}, onChange }: InputProps<DropdownBranch, Record<string, string>>) {
  return (
    <div className="surface px-5 py-5 leading-[2.75] sm:px-7">
      {branch.sentence.split(/(\{b\d\})/g).map((piece, index) => {
        const order = branch.blanks.findIndex((blank) => piece === `{${blank.id}}`)
        if (order < 0) return <span key={index}>{piece}</span>
        const blank = branch.blanks[order]
        return (
          <BlankSelect
            key={blank.id}
            order={order + 1}
            name={`${branch.id}-${blank.id}`}
            options={blank.options}
            value={value[blank.id]}
            onChange={(next) => onChange({ ...value, [blank.id]: next })}
          />
        )
      })}
    </div>
  )
}
