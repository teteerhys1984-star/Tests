import type { LewisBranch, LewisDots } from '../../exam/types'
import { cn } from '../../utils/cn'
import type { InputProps } from './types'

const SIDES: { id: keyof LewisDots; label: string; area: string; upright: boolean }[] = [
  { id: 'top', label: 'الجهة العليا', area: 'col-start-2 row-start-1', upright: false },
  { id: 'left', label: 'الجهة اليسرى', area: 'col-start-1 row-start-2', upright: true },
  { id: 'right', label: 'الجهة اليمنى', area: 'col-start-3 row-start-2', upright: true },
  { id: 'bottom', label: 'الجهة السفلى', area: 'col-start-2 row-start-3', upright: false },
]
const EMPTY: LewisDots = { top: 0, right: 0, bottom: 0, left: 0 }

/** لوحة لويس: كل ضغطة على جهة تضيف نقطة، والضغطة الثالثة تفرّغها */
export function LewisInput({ branch, value = EMPTY, onChange }: InputProps<LewisBranch, LewisDots>) {
  const total = value.top + value.right + value.bottom + value.left
  return (
    <div className="surface flex flex-col items-center gap-5 px-5 py-6 sm:flex-row sm:justify-center sm:gap-10">
      <div dir="ltr" className="grid grid-cols-[72px_88px_72px] grid-rows-[60px_88px_60px] place-items-center gap-1.5">
        {SIDES.map((side) => (
          <button
            key={side.id}
            type="button"
            data-side={side.id}
            aria-label={`${side.label}، عدد النقاط ${value[side.id]}. اضغط للتغيير`}
            className={cn(
              side.area,
              'flex items-center justify-center gap-2.5 rounded-xl border-[1.5px] border-dashed border-cobalt-300 bg-cobalt-50 transition-colors hover:border-cobalt-600 hover:bg-cobalt-100',
              side.upright ? 'h-20 w-14 flex-col' : 'h-14 w-20',
            )}
            onClick={() => onChange({ ...value, [side.id]: (value[side.id] + 1) % 3 })}
          >
            {Array.from({ length: value[side.id] }, (_, i) => (
              <span key={i} className="pop size-3 rounded-full bg-ink" />
            ))}
          </button>
        ))}
        <span className="col-start-2 row-start-2 text-[4rem] leading-none" style={{ fontFamily: 'KaTeX_Main, serif' }}>
          {branch.symbol}
        </span>
      </div>
      <div className="grid justify-items-center gap-3 sm:justify-items-start">
        <p className="max-w-[15rem] text-center text-[0.95rem] leading-relaxed text-ink-3 sm:text-start">كل ضغطة على جهة تضيف نقطة، والضغطة الثالثة تفرغها.</p>
        <p className="text-ink-2">
          النقاط الموضوعة: <span className="font-formula text-[1.25rem] font-semibold text-ink">{total}</span>
        </p>
        <button type="button" className="btn btn-quiet" disabled={total === 0} onClick={() => onChange(EMPTY)}>
          مسح النقاط
        </button>
      </div>
    </div>
  )
}
