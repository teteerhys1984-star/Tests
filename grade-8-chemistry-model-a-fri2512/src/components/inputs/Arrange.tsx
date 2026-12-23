import { useState } from 'react'
import type { ClassifyBranch, MatchBranch } from '../../exam/types'
import { richToText } from '../../lib/chem'
import { cn } from '../../utils/cn'
import { Rich } from '../Formula'
import type { InputProps } from './types'

const without = (record: Record<string, string>, id: string) => {
  const next = { ...record }
  delete next[id]
  return next
}

/** المطابقة: الخانة المظلّلة تستقبل ما يضغطه الطالب، ثم ينتقل التظليل إلى الخانة التالية الفارغة */
export function MatchInput({ branch, value = {}, onChange }: InputProps<MatchBranch, Record<string, string>>) {
  const firstEmpty = (record: Record<string, string>) => branch.prompts.find((prompt) => !record[prompt.id])?.id ?? null
  const [active, setActive] = useState<string | null>(() => firstEmpty(value))

  const place = (promptId: string, optionId: string) => {
    const next: Record<string, string> = {}
    for (const [prompt, option] of Object.entries(value)) if (option !== optionId) next[prompt] = option
    next[promptId] = optionId
    onChange(next)
    setActive(firstEmpty(next))
  }

  return (
    <div className="grid gap-4">
      <div className="surface divide-y divide-line">
        {branch.prompts.map((prompt) => {
          const option = branch.options.find((entry) => entry.id === value[prompt.id])
          const isActive = active === prompt.id
          return (
            <div key={prompt.id} className="grid items-center gap-x-5 gap-y-2 px-4 py-3 sm:grid-cols-2 sm:px-5">
              <p className="leading-relaxed">
                <Rich text={prompt.text} />
              </p>
              <button
                type="button"
                className="slot"
                data-slot={prompt.id}
                data-active={isActive}
                data-filled={Boolean(option)}
                aria-pressed={isActive}
                aria-label={`${richToText(prompt.text)}: ${option ? richToText(option.text) : 'خانة فارغة'}`}
                onClick={() => {
                  if (isActive && option) onChange(without(value, prompt.id))
                  else setActive(prompt.id)
                }}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault()
                  const dragged = event.dataTransfer.getData('text/plain')
                  if (branch.options.some((entry) => entry.id === dragged)) place(prompt.id, dragged)
                }}
              >
                {option ? <Rich text={option.text} /> : isActive ? 'اختر من الأسفل' : 'فارغ'}
              </button>
            </div>
          )
        })}
      </div>
      <div className="flex flex-wrap gap-2.5" role="group" aria-label="الخيارات">
        {branch.options.map((option) => {
          const used = Object.values(value).includes(option.id)
          return (
            <button
              key={option.id}
              type="button"
              className={cn('chip', used && 'is-used')}
              data-option={option.id}
              draggable
              onDragStart={(event) => event.dataTransfer.setData('text/plain', option.id)}
              onClick={() => {
                const target = active ?? firstEmpty(value)
                if (target) place(target, option.id)
              }}
            >
              <span>
                <Rich text={option.text} />
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** التصنيف: اضغط العنصر ثم الوعاء، أو اسحبه إليه */
export function ClassifyInput({ branch, value = {}, onChange }: InputProps<ClassifyBranch, Record<string, string>>) {
  const [held, setHeld] = useState<string | null>(null)
  const loose = branch.items.filter((item) => !value[item.id])

  const drop = (itemId: string | null, binId: string | null) => {
    if (!itemId || !branch.items.some((item) => item.id === itemId)) return
    onChange(binId ? { ...value, [itemId]: binId } : without(value, itemId))
    setHeld(null)
  }
  const chip = (item: { id: string; text: string }) => (
    <button
      key={item.id}
      type="button"
      className="chip"
      data-item={item.id}
      aria-pressed={held === item.id}
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData('text/plain', item.id)
        setHeld(item.id)
      }}
      onDragEnd={() => setHeld(null)}
      onClick={(event) => {
        event.stopPropagation()
        setHeld(held === item.id ? null : item.id)
      }}
    >
      <span>
        <Rich text={item.text} />
      </span>
    </button>
  )

  return (
    <div className="grid gap-4">
      <div
        className="flex min-h-[3.4rem] flex-wrap items-center gap-2.5"
        role="group"
        aria-label="عناصر لم تُصنَّف بعد"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => drop(event.dataTransfer.getData('text/plain'), null)}
      >
        {loose.map(chip)}
        {loose.length === 0 && !held && <p className="text-ink-3">وُزّعت العناصر كلها. لتعديل عنصر اضغطه ثم اضغط وعاءً آخر.</p>}
        {held && value[held] && (
          <button type="button" className="chip border-dashed" onClick={() => drop(held, null)}>
            أعِده إلى القائمة
          </button>
        )}
      </div>
      {loose.length > 0 && <p className="-mt-1 text-[0.95rem] text-ink-3">{held ? 'اضغط الآن الوعاء المناسب.' : 'اضغط عنصراً، ثم اضغط وعاءه.'}</p>}
      <div className={cn('grid gap-x-3 gap-y-4', branch.bins.length === 3 ? 'sm:grid-cols-3' : 'grid-cols-2')}>
        {branch.bins.map((bin) => (
          <div
            key={bin.id}
            className="bin"
            data-ready={held !== null}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault()
              drop(event.dataTransfer.getData('text/plain'), bin.id)
            }}
          >
            <button
              type="button"
              data-bin={bin.id}
              disabled={!held}
              className="mb-1.5 min-h-11 rounded-lg px-2 leading-snug font-semibold text-cobalt-900 disabled:cursor-default"
              onClick={() => drop(held, bin.id)}
            >
              {bin.label}
            </button>
            <div className={cn('bin-glass', held && 'cursor-pointer')} onClick={() => drop(held, bin.id)}>
              {branch.items.filter((item) => value[item.id] === bin.id).map(chip)}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
