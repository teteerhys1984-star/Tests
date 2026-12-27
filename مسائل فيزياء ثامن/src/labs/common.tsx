import type { ReactNode } from 'react'
import { M, fmt } from '../math'

export const C = {
  orange: '#e0793f', mustard: '#e8b34d', teal: '#4fb0a5', brick: '#cf5b45',
  cream: '#f4e9d0', muted: '#9fb0ae', line: '#2f4558', bg: '#0f1c28', panel: '#14232f', blue: '#6fa8c9',
}
export const FONT = "KaTeX_Main, 'IBM Plex Sans Arabic', serif"

export function Slider({ tex, value, min, max, step = 1, onChange, unit, color }: {
  tex: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; unit?: string; color?: string
}) {
  const pct = ((value - min) / (max - min)) * 100
  return (
    <label className="slider" style={{ ['--c' as string]: color || C.mustard, ['--p' as string]: pct + '%' }}>
      <span className="slider-top"><M t={tex} /><b className="num" dir="ltr">{fmt(value)}{unit ? ' ' + unit : ''}</b></span>
      <input type="range" dir="ltr" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} />
    </label>
  )
}

export function Pills<T extends string | number>({ value, options, onChange }: { value: T; options: { v: T; label: ReactNode }[]; onChange: (v: T) => void }) {
  return (
    <div className="pills">
      {options.map((o) => (
        <button key={String(o.v)} className={o.v === value ? 'on' : ''} onClick={() => onChange(o.v)}>{o.label}</button>
      ))}
    </div>
  )
}

export function Readout({ rows }: { rows: { tex: string; hl?: boolean }[] }) {
  return (
    <div className="readout">
      {rows.map((r, i) => <div key={i} className={r.hl ? 'hl' : ''}><M t={r.tex} /></div>)}
    </div>
  )
}

export function Stage({ children, vb = '0 0 480 300' }: { children: ReactNode; vb?: string }) {
  return (
    <svg viewBox={vb} className="stage" role="img" style={{ direction: 'ltr' }}>
      <defs>
        <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" fill="none" stroke="#1d3243" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#grid)" />
      {children}
    </svg>
  )
}

export function Arrow({ x1, y1, x2, y2, color = C.orange, w = 3.5, dash }: { x1: number; y1: number; x2: number; y2: number; color?: string; w?: number; dash?: string }) {
  const len = Math.hypot(x2 - x1, y2 - y1)
  if (len < 2) return null
  const a = Math.atan2(y2 - y1, x2 - x1)
  const h = Math.min(12 + w, len * 0.6)
  const bx = x2 - Math.cos(a) * h * 0.8, by = y2 - Math.sin(a) * h * 0.8
  const p1 = [x2 - Math.cos(a - 0.4) * h, y2 - Math.sin(a - 0.4) * h]
  const p2 = [x2 - Math.cos(a + 0.4) * h, y2 - Math.sin(a + 0.4) * h]
  return (
    <g>
      <line x1={x1} y1={y1} x2={bx} y2={by} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
      <polygon points={`${x2},${y2} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`} fill={color} />
    </g>
  )
}

/** وسم رمز رياضي داخل SVG: base + subscript */
export function Lbl({ x, y, s, sub, color = C.cream, size = 17, anchor = 'middle' }: { x: number | string; y: number | string; s: string; sub?: string; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end' }) {
  return (
    <text x={x} y={y} fill={color} fontFamily={FONT} fontSize={size} fontStyle="italic" textAnchor={anchor} style={{ direction: 'ltr' }}>
      {s}
      {sub && <tspan fontSize={size * 0.68} dy={size * 0.25}>{sub}</tspan>}
    </text>
  )
}
export function Txt({ x, y, children, color = C.muted, size = 13, anchor = 'middle' }: { x: number | string; y: number | string; children: ReactNode; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end' }) {
  return <text x={x} y={y} fill={color} fontFamily={FONT} fontSize={size} textAnchor={anchor} style={{ direction: 'ltr' }}>{children}</text>
}

export const rad = (d: number) => (d * Math.PI) / 180
export const deg = (r: number) => (r * 180) / Math.PI
