import { useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { cn } from '../utils/cn'

/** ينتقل بالقيمة تدريجياً كما يرتفع السائل في الوعاء */
export function useLevel(target: number, from = target, duration = 900): number {
  const [value, setValue] = useState(from)
  const now = useRef(from)
  useEffect(() => {
    const start = now.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (start === target) return
    let frame = 0
    let origin: number | null = null
    const step = (time: number) => {
      origin ??= time
      const p = reduced ? 1 : Math.min(1, (time - origin) / duration)
      now.current = start + (target - start) * (1 - Math.pow(1 - p, 3))
      setValue(now.current)
      if (p < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [target, duration])
  return value
}

type Scale = { majors: number; minors: number; label: (major: number) => string }

const INNER = 'M40 40V404Q40 444 80 444H340Q380 444 380 404V40Z'
const GLASS = 'M16 20C32 20 40 26 40 42V404Q40 444 80 444H340Q380 444 380 404V42C380 26 388 20 404 20'

/** كأس مدرّجة: منسوب السائل يساوي ما أُنجز (أو العلامة). تحمل بطاقة عليها اسم الطالب. */
export function Beaker({
  level,
  scale,
  children,
  className,
}: {
  level: number
  scale: Scale
  children?: ReactNode
  className?: string
}) {
  const id = useId().replace(/:/g, '')
  const value = useLevel(level, 0, 1300)
  const top = 74
  const bottom = 426
  const y = bottom - (bottom - top) * value
  const steps = scale.majors * scale.minors
  const marks = (color: string) => (
    <g stroke={color} fill={color} strokeLinecap="round">
      {Array.from({ length: steps }, (_, i) => {
        const major = (i + 1) % scale.minors === 0
        const at = bottom - ((bottom - top) * (i + 1)) / steps
        return (
          <g key={i}>
            <line x1="58" x2={major ? 88 : 74} y1={at} y2={at} strokeWidth={major ? 2.5 : 1.5} />
            {major && (
              <text x="96" y={at + 5} fontSize="14" fontWeight="600" stroke="none" direction="ltr" textAnchor="start">
                {scale.label((i + 1) / scale.minors)}
              </text>
            )}
          </g>
        )
      })}
    </g>
  )
  return (
    <div className={cn('relative', className)}>
      <svg viewBox="0 0 420 462" className="block w-full" aria-hidden="true">
        <defs>
          <clipPath id={`${id}g`}>
            <path d={INNER} />
          </clipPath>
          <clipPath id={`${id}w`}>
            <rect width="420" height="470" y={y} />
          </clipPath>
          <clipPath id={`${id}d`}>
            <rect width="420" height={Math.max(0, y)} />
          </clipPath>
        </defs>
        <path d={INNER} fill="#fff" opacity="0.08" />
        <g clipPath={`url(#${id}g)`}>
          <path d={`M0 ${y - 5}Q210 ${y + 9} 420 ${y - 5}V470H0Z`} fill="var(--color-sodium-400)" />
        </g>
        <g clipPath={`url(#${id}d)`}>{marks('#ffffff')}</g>
        <g clipPath={`url(#${id}w)`}>{marks('var(--color-cobalt-900)')}</g>
        <path d={GLASS} fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {children && <div className="absolute inset-y-0 right-[13%] left-[32%] flex flex-col justify-center">{children}</div>}
    </div>
  )
}

/** أنبوب مدرّج عمودي يرافق الطالب أثناء الاختبار: 36 تدريجة، تدريجة لكل فرع */
export function GraduatedTube({ level, className }: { level: number; className?: string }) {
  const id = useId().replace(/:/g, '')
  const value = useLevel(level)
  const top = 26
  const bottom = 286
  const y = bottom - (bottom - top) * value
  return (
    <svg viewBox="0 0 84 306" className={className} aria-hidden="true">
      <defs>
        <clipPath id={`${id}t`}>
          <path d="M15 12V284A11 11 0 0 0 37 284V12Z" />
        </clipPath>
      </defs>
      <path d="M15 12V284A11 11 0 0 0 37 284V12Z" fill="#fff" opacity="0.1" />
      <g clipPath={`url(#${id}t)`}>
        {value > 0.001 && <path d={`M10 ${y - 2}Q26 ${y + 4} 42 ${y - 2}V310H10Z`} fill="var(--color-sodium-400)" />}
      </g>
      <path
        d="M8 10C13 10 13.500 12 13.500 16V284A12.500 12.500 0 0 0 38.500 284V16C38.500 12 39 10 44 10"
        fill="none"
        stroke="#fff"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <g stroke="#fff" fill="#fff" strokeLinecap="round">
        {Array.from({ length: 36 }, (_, i) => {
          const n = i + 1
          const major = n % 3 === 0
          const at = bottom - ((bottom - top) * n) / 36
          return (
            <g key={n} opacity={n <= Math.round(level * 36) ? 1 : 0.55}>
              <line x1="46" x2={major ? 58 : 52} y1={at} y2={at} strokeWidth={major ? 1.8 : 1.2} />
              {major && (
                <text x="63" y={at + 4} fontSize="11.500" fontWeight="600" stroke="none" direction="ltr">
                  {n}
                </text>
              )}
            </g>
          )
        })}
      </g>
    </svg>
  )
}

/** الأنبوب نفسه أفقياً لأعلى شاشة الهاتف */
export function FlatTube({ done, total }: { done: number; total: number }) {
  return (
    <div className="relative h-3.5 overflow-hidden rounded-full border-[1.5px] border-white/80" aria-hidden="true">
      <div
        className="absolute inset-y-0 right-0 bg-sodium-400 transition-[width] duration-500 ease-out"
        style={{ width: `${(done / total) * 100}%` }}
      />
      <div className="absolute inset-0 flex">
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            className={cn('flex-1', i < total - 1 && 'border-l', (i + 1) % 3 === 0 ? 'border-white/70' : 'border-white/20', i < done && 'border-cobalt-900/30')}
          />
        ))}
      </div>
    </div>
  )
}

/** أنبوب عيّنة صغير لحامل المحاولات في منطقة المعلم */
export function SampleTube({ level, className }: { level: number; className?: string }) {
  const id = useId().replace(/:/g, '')
  const value = useLevel(level, 0)
  const y = 132 - 112 * value
  return (
    <svg viewBox="0 0 56 150" className={className} aria-hidden="true">
      <defs>
        <clipPath id={`${id}s`}>
          <path d="M14 12V124A14 14 0 0 0 42 124V12Z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}s)`}>
        <rect width="56" height="150" fill="var(--color-cobalt-50)" />
        {value > 0.001 && <path d={`M8 ${y - 2}Q28 ${y + 5} 48 ${y - 2}V150H8Z`} fill="var(--color-sodium-400)" />}
      </g>
      <path
        d="M7 10C12 10 12.500 12 12.500 16V124A15.500 15.500 0 0 0 43.500 124V16C43.500 12 44 10 49 10"
        fill="none"
        stroke="var(--color-cobalt-700)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  )
}
