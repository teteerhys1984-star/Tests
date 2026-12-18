import { useRef } from 'react'
import type { FigSpec, GeoAns, Tool } from '../lib/types'

type P2 = [number, number]
const INK = '#1e293b'
const FILL = '#ddd6fe'
const MARK = '#4338ca'
const USER = '#c2410c'
const NOLTR = { direction: 'ltr' as const }
const RTL = { direction: 'rtl' as const, unicodeBidi: 'isolate' as const }
export const sideId = (a: string, b: string) => [a, b].sort().join('')

export type PolySpec = {
  pts: Record<string, P2>
  polys: string[][]
  fills?: string[]
  lab?: Record<string, string>
  lo?: Record<string, P2>
  vo?: Record<string, P2>
  eq?: string[][]
  par?: string[][]
  right?: string[]
  ang?: Record<string, string>
  s?: number
  fs?: number
  names?: { t: string; at: P2 }[]
  dim?: { from: string; to: string; text: string; off: number }
}

export type Inter = {
  tool: Tool | 'p1' | 'p2' | null
  marks: GeoAns
  onSide: (id: string) => void
  onVertex: (v: string) => void
}

const sub = (a: P2, b: P2): P2 => [a[0] - b[0], a[1] - b[1]]
const len = (a: P2) => Math.hypot(a[0], a[1]) || 1
const unit = (a: P2): P2 => [a[0] / len(a), a[1] / len(a)]
const add = (a: P2, b: P2, k = 1): P2 => [a[0] + b[0] * k, a[1] + b[1] * k]

function Ticks({ a, b, n, c }: { a: P2; b: P2; n: number; c: string }) {
  const m: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const d = unit(sub(b, a))
  const nr: P2 = [-d[1], d[0]]
  return (
    <g stroke={c} strokeWidth={2.2} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const o = (i - (n - 1) / 2) * 6
        const c0 = add(m, d, o)
        const p1 = add(c0, nr, 7)
        const p2 = add(c0, nr, -7)
        return <line key={i} x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} />
      })}
    </g>
  )
}
function Arrows({ a, b, n, c, dir }: { a: P2; b: P2; n: number; c: string; dir: P2 }) {
  const m: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  let d = unit(sub(b, a))
  if (d[0] * dir[0] + d[1] * dir[1] < 0) d = [-d[0], -d[1]]
  const nr: P2 = [-d[1], d[0]]
  return (
    <g stroke={c} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {Array.from({ length: n }, (_, i) => {
        const c0 = add(m, d, (i - (n - 1) / 2) * 9)
        const tip = add(c0, d, 4)
        const b1 = add(add(c0, d, -4), nr, 6)
        const b2 = add(add(c0, d, -4), nr, -6)
        return <path key={i} d={`M${b1[0]} ${b1[1]} L${tip[0]} ${tip[1]} L${b2[0]} ${b2[1]}`} />
      })}
    </g>
  )
}
function RightMark({ v, p, q, c }: { v: P2; p: P2; q: P2; c: string }) {
  const u1 = unit(sub(p, v))
  const u2 = unit(sub(q, v))
  const k = 12
  const a = add(v, u1, k)
  const b = add(add(v, u1, k), u2, k)
  const e = add(v, u2, k)
  return <path d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]} L${e[0]} ${e[1]}`} fill="none" stroke={c} strokeWidth={2} />
}

export function Poly({ spec, inter }: { spec: PolySpec; inter?: Inter }) {
  const s = spec.s ?? 40
  const f = spec.fs ?? 1
  const nid = (x: string) => x.split('').sort().join('')
  const mapKeys = <T,>(o?: Record<string, T>) => Object.fromEntries(Object.entries(o ?? {}).map(([k, v]) => [nid(k), v])) as Record<string, T>
  const eqG = (spec.eq ?? []).map((g) => g.map(nid))
  const parG = (spec.par ?? []).map((g) => g.map(nid))
  const labN = mapKeys(spec.lab)
  const loN = mapKeys(spec.lo)
  const names = Object.keys(spec.pts)
  const xs = names.map((n) => spec.pts[n][0])
  const ys = names.map((n) => spec.pts[n][1])
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...ys)
  const maxY = Math.max(...ys)
  const M = 46
  const extraB = spec.dim ? 44 : 0
  const W = (maxX - minX) * s + 2 * M
  const H = (maxY - minY) * s + 2 * M + extraB
  const T = (n: string): P2 => [(spec.pts[n][0] - minX) * s + M, (maxY - spec.pts[n][1]) * s + M]
  const centroid = (poly: string[]): P2 => {
    const ps = poly.map(T)
    return [ps.reduce((a, p) => a + p[0], 0) / ps.length, ps.reduce((a, p) => a + p[1], 0) / ps.length]
  }
  const sides: { id: string; a: string; b: string; pi: number }[] = []
  const seen = new Set<string>()
  spec.polys.forEach((poly, pi) =>
    poly.forEach((a, i) => {
      const b = poly[(i + 1) % poly.length]
      const id = sideId(a, b)
      if (!seen.has(id)) {
        seen.add(id)
        sides.push({ id, a, b, pi })
      }
    }),
  )
  const vertexPoly = (v: string) => spec.polys.findIndex((p) => p.includes(v))
  const sidePts = (id: string): [P2, P2] => {
    const sd = sides.find((x) => x.id === id)!
    return [T(sd.a), T(sd.b)]
  }
  const rightMarks = (list: string[], c: string, keyPrefix: string) =>
    list.map((r) => {
      const pi = /^\d/.test(r) ? parseInt(r[0], 10) : Math.max(0, vertexPoly(r))
      const v = /^\d/.test(r) ? r.slice(1) : r
      const poly = spec.polys[pi]
      const i = poly.indexOf(v)
      const prev = poly[(i + poly.length - 1) % poly.length]
      const next = poly[(i + 1) % poly.length]
      return <RightMark key={keyPrefix + r} v={T(v)} p={T(prev)} q={T(next)} c={c} />
    })
  const dimPts = spec.dim ? [T(spec.dim.from), T(spec.dim.to)] : null

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={NOLTR} className="fig-svg" role="img" aria-label="شكل هندسي">
      {spec.polys.map((poly, i) => (
        <polygon key={i} points={poly.map((n) => T(n).join(',')).join(' ')} fill={spec.fills?.[i] ?? FILL} fillOpacity={0.55} stroke="none" />
      ))}
      {sides.map((sd) => {
        const [a, b] = [T(sd.a), T(sd.b)]
        return <line key={sd.id} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
      })}
      {eqG.map((g, gi) => g.map((id) => <Ticks key={id + gi} a={sidePts(id)[0]} b={sidePts(id)[1]} n={gi + 1} c={MARK} />))}
      {parG.map((g, gi) =>
        g.map((id) => {
          const first = sidePts(g[0])
          return <Arrows key={id + gi} a={sidePts(id)[0]} b={sidePts(id)[1]} n={gi + 1} c={MARK} dir={sub(first[1], first[0])} />
        }),
      )}
      {rightMarks(spec.right ?? [], MARK, 'g')}
      {/* learner marks */}
      {inter && (
        <g>
          {inter.marks.eq.map((id) => (
            <Ticks key={'e' + id} a={sidePts(id)[0]} b={sidePts(id)[1]} n={1} c={USER} />
          ))}
          {[inter.marks.p1, inter.marks.p2].map((g, gi) =>
            g.map((id) => {
              const first = sidePts((gi === 0 ? inter.marks.p1 : inter.marks.p2)[0])
              return <Arrows key={'p' + gi + id} a={sidePts(id)[0]} b={sidePts(id)[1]} n={gi + 1} c={USER} dir={sub(first[1], first[0])} />
            }),
          )}
          {rightMarks(inter.marks.right, USER, 'u')}
          {inter.marks.segs.map((id) => {
            const a = T(id[0])
            const b = T(id[1])
            return <line key={'s' + id} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={USER} strokeWidth={3} strokeDasharray="7 4" strokeLinecap="round" />
          })}
        </g>
      )}
      {spec.dim && dimPts && (
        <g stroke={INK} strokeWidth={1.6} fill={INK}>
          {(() => {
            const y = dimPts[0][1] + spec.dim.off
            const x1 = dimPts[0][0]
            const x2 = dimPts[1][0]
            return (
              <>
                <line x1={x1} y1={dimPts[0][1] + 28} x2={x1} y2={y + 6} strokeWidth={1} />
                <line x1={x2} y1={dimPts[1][1] + 28} x2={x2} y2={y + 6} strokeWidth={1} />
                <line x1={x1} y1={y} x2={x2} y2={y} />
                <path d={`M${x1} ${y} l9 -5 v10 z`} />
                <path d={`M${x2} ${y} l-9 -5 v10 z`} />
                <text x={(x1 + x2) / 2} y={y - 8} textAnchor="middle" fontSize={17 * f} stroke="none" fill="#1e3a8a" fontWeight={700} style={NOLTR}>
                  {spec.dim.text}
                </text>
              </>
            )
          })()}
        </g>
      )}
      {Object.entries(spec.ang ?? {}).map(([v, t]) => {
        const p = T(v)
        const c = centroid(spec.polys[Math.max(0, vertexPoly(v))])
        const d = unit(sub(c, p))
        const q = add(p, d, 30)
        return (
          <text key={'a' + v} x={q[0]} y={q[1]} textAnchor="middle" dominantBaseline="central" fontSize={14 * f} fill="#334155" style={NOLTR}>
            {t}
          </text>
        )
      })}
      {(spec.names ?? []).map((n, i) => {
        const p = [(n.at[0] - minX) * s + M, (maxY - n.at[1]) * s + M]
        return (
          <text key={i} x={p[0]} y={p[1]} textAnchor="middle" dominantBaseline="central" fontSize={15 * f} fill="#5b21b6" fontWeight={700}>
            {n.t}
          </text>
        )
      })}
      {sides.map((sd) => {
        const text = labN[sd.id]
        if (!text) return null
        const [a, b] = [T(sd.a), T(sd.b)]
        const m: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
        let pos: P2
        if (loN[sd.id]) pos = add(m, loN[sd.id])
        else {
          const d = unit(sub(b, a))
          let nr: P2 = [-d[1], d[0]]
          const c = centroid(spec.polys[sd.pi])
          if ((m[0] - c[0]) * nr[0] + (m[1] - c[1]) * nr[1] < 0) nr = [-nr[0], -nr[1]]
          pos = add(m, nr, 26)
        }
        return (
          <text key={'l' + sd.id} x={pos[0]} y={pos[1]} textAnchor="middle" dominantBaseline="central" fontSize={16 * f} fontWeight={700} fill="#1e3a8a" style={NOLTR}>
            {text}
          </text>
        )
      })}
      {names.map((n) => {
        const p = T(n)
        const pi = Math.max(0, vertexPoly(n))
        const c = centroid(spec.polys[pi])
        const d = unit(sub(p, c))
        const q = spec.vo?.[n] ? add(p, spec.vo[n]) : add(p, d, 17)
        const isInter = inter && (inter.tool === 'right' || inter.tool === 'segment')
        return (
          <g key={'v' + n}>
            <circle cx={p[0]} cy={p[1]} r={3.4} fill={INK} />
            <text x={q[0]} y={q[1]} textAnchor="middle" dominantBaseline="central" fontSize={18 * f} fontWeight={700} fill={INK} style={NOLTR}>
              {n}
            </text>
            {isInter && (
              <circle
                cx={p[0]}
                cy={p[1]}
                r={17}
                fill={inter!.marks.segs.some((sg) => sg.includes(n)) ? 'rgba(194,65,12,.12)' : 'transparent'}
                stroke={inter!.tool === 'segment' ? 'rgba(67,56,202,.35)' : 'rgba(67,56,202,.25)'}
                strokeDasharray="3 3"
                style={{ cursor: 'pointer' }}
                onClick={() => inter!.onVertex(n)}
              />
            )}
          </g>
        )
      })}
      {inter && (inter.tool === 'equal' || inter.tool === 'par' || inter.tool === 'p1' || inter.tool === 'p2') &&
        sides.map((sd) => {
          const [a, b] = [T(sd.a), T(sd.b)]
          return (
            <line key={'h' + sd.id} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="rgba(67,56,202,.0)" strokeWidth={26} strokeLinecap="round" style={{ cursor: 'pointer' }} onClick={() => inter.onSide(sd.id)}>
              <title>{sd.id}</title>
            </line>
          )
        })}
    </svg>
  )
}

/* ───────────────────────── coordinate grid ───────────────────────── */
export function GridFig({
  mx = 8,
  my = 6,
  pts = [],
  segs = [],
  pick,
  mine,
  lab,
}: {
  mx?: number
  my?: number
  pts?: { n: string; p: P2 }[]
  segs?: string[]
  pick?: (p: P2) => void
  mine?: P2 | null
  lab?: string | null
}) {
  const c = 38
  const L = 40
  const B = 34
  const Tp = 22
  const R = 26
  const W = L + mx * c + R
  const H = Tp + my * c + B
  const X = (x: number) => L + x * c
  const Y = (y: number) => Tp + (my - y) * c
  const ref = useRef<SVGSVGElement>(null)
  const click = (e: React.MouseEvent) => {
    if (!pick || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    const px = ((e.clientX - r.left) / r.width) * W
    const py = ((e.clientY - r.top) / r.height) * H
    const x = Math.round((px - L) / c)
    const y = Math.round(my - (py - Tp) / c)
    if (x >= 0 && x <= mx && y >= 0 && y <= my) pick([x, y])
  }
  const get = (n: string) => pts.find((p) => p.n === n)!.p
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} style={NOLTR} className="fig-svg" role="img" aria-label="شبكة إحداثيات" onClick={click}>
      <rect x={X(0)} y={Y(my)} width={mx * c} height={my * c} fill="#faf5ff" />
      {Array.from({ length: mx + 1 }, (_, i) => (
        <g key={'x' + i}>
          <line x1={X(i)} y1={Y(0)} x2={X(i)} y2={Y(my)} stroke="#cbd5e1" strokeWidth={1} />
          <text x={X(i)} y={Y(0) + 18} textAnchor="middle" fontSize={14} fill="#334155" style={NOLTR}>{i}</text>
        </g>
      ))}
      {Array.from({ length: my + 1 }, (_, i) => (
        <g key={'y' + i}>
          <line x1={X(0)} y1={Y(i)} x2={X(mx)} y2={Y(i)} stroke="#cbd5e1" strokeWidth={1} />
          <text x={X(0) - 10} y={Y(i)} textAnchor="end" dominantBaseline="central" fontSize={14} fill="#334155" style={NOLTR}>{i}</text>
        </g>
      ))}
      <line x1={X(0)} y1={Y(0)} x2={X(mx) + 14} y2={Y(0)} stroke={INK} strokeWidth={2.4} />
      <line x1={X(0)} y1={Y(0)} x2={X(0)} y2={Y(my) - 14} stroke={INK} strokeWidth={2.4} />
      <path d={`M${X(mx) + 16} ${Y(0)} l-9 -5 v10 z`} fill={INK} />
      <path d={`M${X(0)} ${Y(my) - 16} l-5 9 h10 z`} fill={INK} />
      <text x={X(mx) + 8} y={Y(0) + 20} fontSize={16} fontWeight={700} fill={INK} textAnchor="end" style={NOLTR}>X</text>
      <text x={X(0) + 12} y={Y(my) - 8} fontSize={16} fontWeight={700} fill={INK} style={NOLTR}>Y</text>
      {segs.map((sg) => {
        const a = get(sg[0])
        const b = get(sg[1])
        return <line key={sg} x1={X(a[0])} y1={Y(a[1])} x2={X(b[0])} y2={Y(b[1])} stroke="#4338ca" strokeWidth={2.6} />
      })}
      {pts.map((p) => (
        <g key={p.n}>
          <circle cx={X(p.p[0])} cy={Y(p.p[1])} r={5.5} fill="#4338ca" />
          <text x={X(p.p[0]) + 9} y={Y(p.p[1]) - 10} fontSize={17} fontWeight={700} fill="#312e81" style={NOLTR}>{p.n}</text>
        </g>
      ))}
      {mine && (
        <g>
          <circle cx={X(mine[0])} cy={Y(mine[1])} r={7} fill={USER} stroke="#fff" strokeWidth={2} />
          {lab && (
            <text x={X(mine[0]) + 10} y={Y(mine[1]) - 11} fontSize={17} fontWeight={700} fill={USER} style={NOLTR}>{lab}</text>
          )}
        </g>
      )}
    </svg>
  )
}

/* ───────────────────────── line chart ───────────────────────── */
export function LineChart({ labels, values, yMin, yMax, yStep, xT, yT }: { labels: string[]; values: number[]; yMin: number; yMax: number; yStep: number; xT: string; yT: string }) {
  const W = 400
  const H = 250
  const L = 52
  const B = 54
  const Tp = 18
  const R = 16
  const x = (i: number) => L + ((W - L - R) * (i + 0.5)) / labels.length
  const y = (v: number) => Tp + (H - Tp - B) * (1 - (v - yMin) / (yMax - yMin))
  const ticks: number[] = []
  for (let v = yMin; v <= yMax + 1e-9; v += yStep) ticks.push(v)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={NOLTR} className="fig-svg" role="img" aria-label="تمثيل بياني بالخطوط">
      {ticks.map((v) => (
        <g key={v}>
          <line x1={L} y1={y(v)} x2={W - R} y2={y(v)} stroke="#e2e8f0" />
          <text x={L - 8} y={y(v)} textAnchor="end" dominantBaseline="central" fontSize={13} fill="#334155" style={NOLTR}>{v}</text>
        </g>
      ))}
      <line x1={L} y1={Tp} x2={L} y2={H - B} stroke={INK} strokeWidth={2} />
      <line x1={L} y1={H - B} x2={W - R} y2={H - B} stroke={INK} strokeWidth={2} />
      <polyline points={values.map((v, i) => `${x(i)},${y(v)}`).join(' ')} fill="none" stroke="#4338ca" strokeWidth={3} strokeLinejoin="round" />
      {values.map((v, i) => (
        <g key={i}>
          <line x1={x(i)} y1={H - B} x2={x(i)} y2={H - B + 5} stroke={INK} />
          <circle cx={x(i)} cy={y(v)} r={5} fill="#f59e0b" stroke="#4338ca" strokeWidth={2} />
          <text x={x(i)} y={H - B + 20} textAnchor="middle" fontSize={13} fill="#334155" style={RTL}>{labels[i]}</text>
        </g>
      ))}
      <text x={(L + W - R) / 2} y={H - 8} textAnchor="middle" fontSize={14} fontWeight={700} fill="#1e3a8a" style={RTL}>{xT}</text>
      <text x={14} y={(Tp + H - B) / 2} textAnchor="middle" fontSize={14} fontWeight={700} fill="#1e3a8a" style={RTL} transform={`rotate(-90 14 ${(Tp + H - B) / 2})`}>{yT}</text>
    </svg>
  )
}

/* ───────────────────────── protractor ───────────────────────── */
export function Protractor({ deg, o = 'O', a = 'A', b = 'B' }: { deg: number; o?: string; a?: string; b?: string }) {
  const cx = 190
  const cy = 176
  const r = 150
  const pt = (ang: number, rad: number): P2 => [cx + rad * Math.cos((ang * Math.PI) / 180), cy - rad * Math.sin((ang * Math.PI) / 180)]
  const ticks = []
  for (let g = 0; g <= 180; g += 5) {
    const maj = g % 10 === 0
    const p1 = pt(g, r)
    const p2 = pt(g, r - (maj ? 13 : 7))
    ticks.push(<line key={g} x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} stroke="#475569" strokeWidth={maj ? 1.6 : 1} />)
    if (maj) {
      const t = pt(g, r - 26)
      ticks.push(
        <text key={'t' + g} x={t[0]} y={t[1]} textAnchor="middle" dominantBaseline="central" fontSize={10.5} fill="#334155" stroke="#fff" strokeWidth={3} paintOrder="stroke" style={NOLTR}>{g}</text>,
      )
    }
  }
  const e1 = pt(0, r + 14)
  const e2 = pt(deg, r + 14)
  const l2 = pt(deg, r + 30)
  return (
    <svg viewBox="0 0 380 215" style={NOLTR} className="fig-svg" role="img" aria-label="منقلة وزاوية">
      <path d={`M${cx + r} ${cy} A${r} ${r} 0 0 0 ${cx - r} ${cy} Z`} fill="#ede9fe" fillOpacity={0.7} stroke="#6d28d9" strokeWidth={2} />
      <line x1={cx - r - 8} y1={cy} x2={cx + r + 8} y2={cy} stroke="#6d28d9" strokeWidth={2} />
      <line x1={cx} y1={cy} x2={e1[0]} y2={e1[1]} stroke={INK} strokeWidth={2.4} />
      <line x1={cx} y1={cy} x2={e2[0]} y2={e2[1]} stroke={INK} strokeWidth={2.4} />
      {ticks}
      <circle cx={cx} cy={cy} r={4} fill={INK} />
      <text x={cx} y={cy + 24} textAnchor="middle" fontSize={18} fontWeight={700} fill={INK} style={NOLTR}>{o}</text>
      <text x={e1[0] + 10} y={e1[1] + 2} fontSize={18} fontWeight={700} fill={INK} style={NOLTR}>{a}</text>
      <text x={l2[0]} y={l2[1]} textAnchor="middle" fontSize={18} fontWeight={700} fill={INK} style={NOLTR}>{b}</text>
    </svg>
  )
}

/* ───────────────────────── a simple angle ───────────────────────── */
export function AngFig({ deg, v, a, b }: { deg: number; v: string; a: string; b: string }) {
  const O: P2 = [70, 130]
  const p = (ang: number, rad: number): P2 => [O[0] + rad * Math.cos((ang * Math.PI) / 180), O[1] - rad * Math.sin((ang * Math.PI) / 180)]
  const A = p(0, 190)
  const Bp = p(deg, 170)
  const a1 = p(0, 34)
  const a2 = p(deg, 34)
  return (
    <svg viewBox="0 0 300 170" style={NOLTR} className="fig-svg small" role="img" aria-label="زاوية">
      <line x1={O[0]} y1={O[1]} x2={A[0]} y2={A[1]} stroke={INK} strokeWidth={3} />
      <line x1={O[0]} y1={O[1]} x2={Bp[0]} y2={Bp[1]} stroke={INK} strokeWidth={3} />
      <path d={`M${a1[0]} ${a1[1]} A34 34 0 0 0 ${a2[0]} ${a2[1]}`} fill="none" stroke={MARK} strokeWidth={2.4} />
      <text x={O[0] - 6} y={O[1] + 22} fontSize={19} fontWeight={700} fill={INK} textAnchor="middle" style={NOLTR}>{v}</text>
      <text x={A[0] + 12} y={A[1] + 5} fontSize={19} fontWeight={700} fill={INK} style={NOLTR}>{a}</text>
      <text x={Bp[0] + 6} y={Bp[1] - 10} fontSize={19} fontWeight={700} fill={INK} textAnchor="middle" style={NOLTR}>{b}</text>
    </svg>
  )
}

/* ───────────────────────── decimal number line ───────────────────────── */
export function NumLine({ min, max, div, dec, marks }: { min: number; max: number; div: number; dec: number; marks: { at: number; n: string }[] }) {
  const L = 26
  const R = 334
  const y = 76
  const X = (v: number) => L + ((v - min) / (max - min)) * (R - L)
  const fmt = (v: number) => v.toFixed(dec)
  return (
    <svg viewBox="0 0 360 120" style={NOLTR} className="fig-svg" role="img" aria-label="خط أعداد">
      <line x1={L - 10} y1={y} x2={R + 12} y2={y} stroke={INK} strokeWidth={2.4} />
      {Array.from({ length: div + 1 }, (_, i) => {
        const v = min + ((max - min) * i) / div
        const big = i === 0 || i === div
        return (
          <g key={i}>
            <line x1={X(v)} y1={y - (big ? 11 : 7)} x2={X(v)} y2={y + (big ? 11 : 7)} stroke={INK} strokeWidth={big ? 2.4 : 1.6} />
            {big && <text x={X(v)} y={y + 30} textAnchor="middle" fontSize={16} fontWeight={700} fill="#334155" style={NOLTR}>{fmt(v)}</text>}
          </g>
        )
      })}
      {marks.map((m) => (
        <g key={m.n}>
          <path d={`M${X(m.at)} ${y - 4} l-6 -14 h12 z`} fill={USER} />
          <text x={X(m.at)} y={y - 28} textAnchor="middle" fontSize={18} fontWeight={700} fill={USER} style={NOLTR}>{m.n}</text>
        </g>
      ))}
    </svg>
  )
}

/* ───────────────────────── fraction bar / hundred grid ───────────────────────── */
export function FracBar({ parts, shaded }: { parts: number; shaded: number }) {
  const w = 300
  const cw = w / parts
  return (
    <svg viewBox={`0 0 ${w + 20} 56`} style={NOLTR} className="fig-svg small" role="img" aria-label="نموذج كسر">
      {Array.from({ length: parts }, (_, i) => (
        <rect key={i} x={10 + i * cw} y={8} width={cw} height={40} fill={i < shaded ? '#a78bfa' : '#fff'} stroke={INK} strokeWidth={2} />
      ))}
    </svg>
  )
}
export function HGrid({ shaded }: { shaded: number }) {
  const c = 20
  return (
    <svg viewBox="0 0 220 220" style={NOLTR} className="fig-svg tiny" role="img" aria-label="شبكة من مئة مربع">
      {Array.from({ length: 100 }, (_, i) => (
        <rect key={i} x={10 + (i % 10) * c} y={10 + Math.floor(i / 10) * c} width={c} height={c} fill={i < shaded ? '#a78bfa' : '#fff'} stroke="#475569" strokeWidth={1.2} />
      ))}
      <rect x={10} y={10} width={200} height={200} fill="none" stroke={INK} strokeWidth={2.6} />
    </svg>
  )
}

/* ───────────────────────── the composite geometric figure ─────────────────────────
   Drawn with 1 cm = 0.75 drawing units so the picture is faithful to the data:
   rectangle ABCD (AB = 9 cm, BC = 4 cm), square BEFC (side 4 cm),
   rhombus CFGH (side 4 cm), parallelogram FIJG (FG = 4 cm, GJ = 6 cm).          */
const k = 0.75
const lean = 1.5
const hh = Math.sqrt(9 - lean * lean)
export const COMP: PolySpec = {
  s: 31,
  fs: 1.3,
  pts: {
    A: [0, 0],
    B: [9 * k, 0],
    E: [13 * k, 0],
    F: [13 * k, 4 * k],
    C: [9 * k, 4 * k],
    D: [0, 4 * k],
    G: [13 * k + lean, 4 * k + hh],
    H: [9 * k + lean, 4 * k + hh],
    I: [13 * k + 6 * k, 4 * k],
    J: [13 * k + lean + 6 * k, 4 * k + hh],
  },
  polys: [
    ['A', 'B', 'C', 'D'],
    ['B', 'E', 'F', 'C'],
    ['C', 'F', 'G', 'H'],
    ['F', 'I', 'J', 'G'],
  ],
  fills: ['#bfdbfe', '#fde68a', '#fbcfe8', '#bbf7d0'],
  eq: [['BE', 'EF', 'CF', 'BC']],
  par: [['FG', 'IJ'], ['FI', 'GJ']],
  right: ['0A', '0B', '0C', '0D', '1B', '1E', '1F', '1C'],
  lab: { EF: '4 cm', GJ: '6 cm' },
  lo: { EF: [34, 0], GJ: [0, -17] },
  vo: { A: [-14, 14], B: [0, 18], E: [8, 18], F: [16, 15], C: [-16, -10], D: [-16, -8], H: [-14, -8], G: [0, -17], J: [14, -10], I: [16, 14] },
  dim: { from: 'A', to: 'E', text: '13 cm', off: 52 },
}

export function Figure({ f }: { f: FigSpec }) {
  switch (f.id) {
    case 'poly':
      return <Poly spec={f.spec as PolySpec} />
    case 'comp':
      return <Poly spec={COMP} />
    case 'grid':
      return <GridFig mx={f.mx} my={f.my} pts={f.pts} segs={f.segs} />
    case 'line':
      return <LineChart labels={f.labels} values={f.values} yMin={f.yMin} yMax={f.yMax} yStep={f.yStep} xT={f.xT} yT={f.yT} />
    case 'prot':
      return <Protractor deg={f.deg} o={f.o} a={f.a} b={f.b} />
    case 'ang':
      return <AngFig deg={f.deg} v={f.v} a={f.a} b={f.b} />
    case 'nl':
      return <NumLine min={f.min} max={f.max} div={f.div} dec={f.dec} marks={f.marks} />
    case 'bar':
      return <FracBar parts={f.parts} shaded={f.shaded} />
    case 'hgrid':
      return <HGrid shaded={f.shaded} />
    default:
      return null
  }
}
