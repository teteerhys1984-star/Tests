import type { ReactNode } from 'react'
import type { FigItem, Figure, Sides } from '../data/types'
import { Rich } from './Rich'

/* رسوم علمية حتمية (SVG): كل رقم وكل نقطة محسوبة من البيانات ولا يوجد أي عشوائية. */

const INK = '#12263f'
const ELECTRON = '#1d5fd1'
const SHELL = '#9db0c6'

function Dots({ cx, cy, sides, dx, dy }: { cx: number; cy: number; sides: Sides; dx: number; dy: number }) {
  const out: ReactNode[] = []
  const put = (x: number, y: number, key: string) => out.push(<circle key={key} cx={x} cy={y} r={3.4} fill={ELECTRON} />)
  const sp = 5.5
  const t = sides.top ?? 0
  const b = sides.bottom ?? 0
  const l = sides.left ?? 0
  const r = sides.right ?? 0
  if (t === 1) put(cx, cy - dy, 't1')
  if (t === 2) {
    put(cx - sp, cy - dy, 't1')
    put(cx + sp, cy - dy, 't2')
  }
  if (b === 1) put(cx, cy + dy, 'b1')
  if (b === 2) {
    put(cx - sp, cy + dy, 'b1')
    put(cx + sp, cy + dy, 'b2')
  }
  if (l === 1) put(cx - dx, cy, 'l1')
  if (l === 2) {
    put(cx - dx, cy - sp, 'l1')
    put(cx - dx, cy + sp, 'l2')
  }
  if (r === 1) put(cx + dx, cy, 'r1')
  if (r === 2) {
    put(cx + dx, cy - sp, 'r1')
    put(cx + dx, cy + sp, 'r2')
  }
  return <>{out}</>
}

function Sym({ x, y, s, size = 26 }: { x: number; y: number; s: string; size?: number }) {
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      dominantBaseline="central"
      fontFamily="'IBM Plex Sans Arabic','Segoe UI',Arial,sans-serif"
      fontWeight={700}
      fontSize={size}
      fill={INK}
    >
      {s}
    </text>
  )
}

export function BohrAtom({ sym, shells }: { sym: string; shells: number[] }) {
  const radii = shells.map((_, i) => 22 + 15 * i)
  const R = radii[radii.length - 1] + 10
  const scale = 0.94
  const electrons: ReactNode[] = []
  shells.forEach((n, i) => {
    for (let k = 0; k < n; k++) {
      const a = (-90 + (360 / n) * k) * (Math.PI / 180)
      electrons.push(<circle key={`${i}-${k}`} cx={radii[i] * Math.cos(a)} cy={radii[i] * Math.sin(a)} r={3.7} fill={ELECTRON} />)
    }
  })
  return (
    <svg
      viewBox={`${-R} ${-R} ${2 * R} ${2 * R}`}
      width={2 * R * scale}
      height={2 * R * scale}
      style={{ maxWidth: '100%', height: 'auto' }}
      role="img"
      aria-label={`نموذج ذرة ${sym}: ${shells.join('-')}`}
    >
      {radii.map((r, i) => (
        <circle key={i} cx={0} cy={0} r={r} fill="none" stroke={SHELL} strokeWidth={1.3} />
      ))}
      <circle cx={0} cy={0} r={13} fill="#fde7b4" stroke="#d48a00" strokeWidth={1.4} />
      <Sym x={0} y={0.5} s={sym} size={sym.length > 1 ? 11 : 13} />
      {electrons}
    </svg>
  )
}

export function LewisAtom({ sym, dots }: { sym: string; dots: Sides }) {
  const dx = sym.length > 1 ? 27 : 22
  return (
    <svg viewBox="-46 -46 92 92" width={92} height={92} style={{ maxWidth: '100%', height: 'auto' }} role="img" aria-label={`تمثيل لويس للذرة ${sym}`}>
      <Sym x={0} y={0} s={sym} />
      <Dots cx={0} cy={0} sides={dots} dx={dx} dy={24} />
    </svg>
  )
}

export function LewisMolecule({ atoms, shared }: { atoms: { sym: string; dots?: Sides }[]; shared: number[] }) {
  const gap = 92
  const pad = 46
  const w = (atoms.length - 1) * gap + 2 * pad
  const cy = 50
  const parts: ReactNode[] = []
  atoms.forEach((a, i) => {
    const cx = pad + i * gap
    parts.push(<Sym key={'s' + i} x={cx} y={cy} s={a.sym} />)
    if (a.dots) parts.push(<Dots key={'d' + i} cx={cx} cy={cy} sides={a.dots} dx={a.sym.length > 1 ? 27 : 22} dy={24} />)
  })
  shared.forEach((n, i) => {
    const mx = pad + i * gap + gap / 2
    for (let r = 0; r < n; r++) {
      const y = cy + (r - (n - 1) / 2) * 10
      parts.push(<circle key={`sh${i}-${r}-a`} cx={mx - 5} cy={y} r={3.4} fill={ELECTRON} />)
      parts.push(<circle key={`sh${i}-${r}-b`} cx={mx + 5} cy={y} r={3.4} fill={ELECTRON} />)
    }
  })
  return (
    <svg
      viewBox={`0 0 ${w} 100`}
      width={w}
      height={100}
      style={{ maxWidth: '100%', height: 'auto' }}
      role="img"
      aria-label={`تمثيل لويس: ${atoms.map((a) => a.sym).join(' ')}`}
    >
      {parts}
    </svg>
  )
}

const NUC_POS: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [
    [-9, 0],
    [9, 0],
  ],
  3: [
    [-9, 6],
    [9, 6],
    [0, -10],
  ],
  4: [
    [-9, -9],
    [9, -9],
    [-9, 9],
    [9, 9],
  ],
  5: [
    [-10, -10],
    [10, -10],
    [-10, 10],
    [10, 10],
    [0, 0],
  ],
}

export function Nucleus({ p, n }: { p: number; n: number }) {
  const total = p + n
  const pos = NUC_POS[total]
  const ring = total === 1 ? 15 : total === 2 ? 21 : total === 3 ? 25 : 29
  const kinds: ('p' | 'n')[] = []
  // توزيع حتمي: يتناوب البروتون والنيوترون ليبقى الشكل غير موحٍ بالإجابة
  let pp = p
  let nn = n
  for (let i = 0; i < total; i++) {
    if ((i % 2 === 0 && pp > 0) || nn === 0) {
      kinds.push('p')
      pp--
    } else {
      kinds.push('n')
      nn--
    }
  }
  return (
    <svg viewBox="-40 -40 80 80" width={84} height={84} style={{ maxWidth: '100%', height: 'auto' }} role="img" aria-label={`نواة: ${p} بروتون و${n} نيوترون`}>
      <circle cx={0} cy={0} r={ring + 8} fill="#f3f7fb" stroke="#c4d1e0" strokeWidth={1.2} strokeDasharray="3 3" />
      {pos.map(([x, y], i) =>
        kinds[i] === 'p' ? (
          <g key={i}>
            <circle cx={x} cy={y} r={9} fill="#f59e0b" stroke="#b86e00" strokeWidth={1} />
            <text x={x} y={y + 0.5} textAnchor="middle" dominantBaseline="central" fontSize={13} fontWeight={700} fill="#fff" fontFamily="Arial,sans-serif">
              +
            </text>
          </g>
        ) : (
          <circle key={i} cx={x} cy={y} r={9} fill="#9aa8b8" stroke="#6b7a8c" strokeWidth={1} />
        ),
      )}
    </svg>
  )
}

export function BallStick({ center, outer, count }: { center: string; outer: string; count: number }) {
  const P: Record<number, [number, number][]> = {
    2: [
      [36, 80],
      [164, 80],
    ],
    3: [
      [100, 18],
      [34, 138],
      [166, 138],
    ],
    4: [
      [36, 26],
      [164, 26],
      [36, 134],
      [164, 134],
    ],
  }
  const pts = P[count]
  return (
    <svg viewBox="0 0 200 160" width={220} height={176} style={{ maxWidth: '100%', height: 'auto' }} role="img" aria-label={`نموذج جزيء: ذرة ${center} مرتبطة بـ ${count} ذرات`}>
      {pts.map(([x, y], i) => (
        <line key={'l' + i} x1={100} y1={80} x2={x} y2={y} stroke="#5b6e86" strokeWidth={5} strokeLinecap="round" />
      ))}
      {pts.map(([x, y], i) => (
        <g key={'a' + i}>
          <circle cx={x} cy={y} r={15} fill="#e9f1fb" stroke="#5b6e86" strokeWidth={1.6} />
          <Sym x={x} y={y + 0.5} s={outer} size={15} />
        </g>
      ))}
      <circle cx={100} cy={80} r={23} fill="#1c3f66" stroke="#0e2740" strokeWidth={1.6} />
      <text x={100} y={80.5} textAnchor="middle" dominantBaseline="central" fontSize={21} fontWeight={700} fill="#fff" fontFamily="'IBM Plex Sans Arabic',Arial,sans-serif">
        {center}
      </text>
    </svg>
  )
}

function DataTable({ head, rows, cap }: { head: string[]; rows: string[][]; cap?: string }) {
  return (
    <div className="tbl-wrap">
      <table className="data-table">
        {cap && <caption>{cap}</caption>}
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={i}>
                <Rich text={h} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j}>
                  <Rich text={c} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Item({ it }: { it: FigItem }) {
  switch (it.t) {
    case 'sep':
      return <div className="fig-sep" aria-hidden>{it.text}</div>
    case 'table':
      return <DataTable head={it.head} rows={it.rows} cap={it.cap} />
    default: {
      let body: ReactNode = null
      if (it.t === 'bohr') body = <BohrAtom sym={it.sym} shells={it.shells} />
      if (it.t === 'lewisAtom') body = <LewisAtom sym={it.sym} dots={it.dots} />
      if (it.t === 'lewisMol') body = <LewisMolecule atoms={it.atoms} shared={it.shared} />
      if (it.t === 'nucleus') body = <Nucleus p={it.p} n={it.n} />
      if (it.t === 'ballStick') body = <BallStick center={it.center} outer={it.outer} count={it.count} />
      return (
        <figure className="fig-item">
          <div className="fig-svg">{body}</div>
          {'cap' in it && it.cap && (
            <figcaption>
              <Rich text={it.cap} />
            </figcaption>
          )}
        </figure>
      )
    }
  }
}

export function FigureView({ figure, compact = false }: { figure: Figure; compact?: boolean }) {
  const hasTable = figure.items.some((i) => i.t === 'table')
  const grid = !hasTable && figure.items.length >= 4 && !figure.items.some((i) => i.t === 'sep')
  return (
    <div className={'figure ' + (compact ? 'figure-compact' : '')}>
      <div className={'fig-row ' + (hasTable ? 'fig-row-table' : '') + (grid ? ' fig-grid' : '')}>
        {figure.items.map((it, i) => (
          <Item key={i} it={it} />
        ))}
      </div>
      {figure.legend && (
        <p className="fig-legend">
          <Rich text={figure.legend} />
        </p>
      )}
    </div>
  )
}
