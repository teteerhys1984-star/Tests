import { useId, type ReactNode } from 'react'
import { Tex } from './math'

export const C = { a: '#f4b942', b: '#4cc2a8', f: '#ee7b3b', g: '#7d9aa5', c: '#f3e6c4', r: '#e0604a' }

export function Frame({ children, h = 220, cap }: { children: ReactNode; h?: number; cap?: string }) {
  const id = useId().replace(/:/g, '')
  return (
    <div className="fig-wrap">
      <svg viewBox={`0 0 400 ${h}`} className="diagram" role="img" aria-label="رسم توضيحي للمسألة" style={{ direction: 'ltr' }}>
        <defs>
          <pattern id={id} width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M20 0H0V20" fill="none" stroke="#f3e6c4" strokeOpacity=".06" />
          </pattern>
          <linearGradient id={id + 'b'} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f6ead0" />
            <stop offset="1" stopColor="#c9b88f" />
          </linearGradient>
        </defs>
        <rect width="400" height={h} fill={`url(#${id})`} />
        <g>{children}</g>
      </svg>
      {cap && <div className="fig-cap">{cap}</div>}
    </div>
  )
}

export function Arrow({ x1, y1, x2, y2, color = C.a, w = 3, dash }: { x1: number; y1: number; x2: number; y2: number; color?: string; w?: number; dash?: string }) {
  const a = Math.atan2(y2 - y1, x2 - x1)
  const L = Math.hypot(x2 - x1, y2 - y1)
  const hs = Math.min(12, L * 0.5)
  const ca = Math.cos(a)
  const sa = Math.sin(a)
  const bx = x2 - ca * hs * 0.75
  const by = y2 - sa * hs * 0.75
  const pts = [
    [x2, y2],
    [x2 - ca * hs + sa * hs * 0.45, y2 - sa * hs - ca * hs * 0.45],
    [x2 - ca * hs - sa * hs * 0.45, y2 - sa * hs + ca * hs * 0.45],
  ]
  return (
    <g>
      <line x1={x1} y1={y1} x2={bx} y2={by} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
      <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} />
    </g>
  )
}

export function Lbl({ x, y, s, color = '#f6efdc', w = 96, size = 15 }: { x: number; y: number; s: string; color?: string; w?: number; size?: number }) {
  return (
    <foreignObject x={x - w / 2} y={y - 14} width={w} height={28}>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 28, color, fontSize: size, whiteSpace: 'nowrap' }}>
        <Tex s={s} />
      </div>
    </foreignObject>
  )
}

export function Txt({ x, y, s, color = '#b5c0b3', size = 12.5 }: { x: number; y: number; s: string; color?: string; size?: number }) {
  return (
    <text x={x} y={y} textAnchor="middle" fill={color} fontSize={size} fontWeight={600} style={{ direction: 'rtl' }}>
      {s}
    </text>
  )
}

/* ---------- مثلث القوى المتعامدة ---------- */
function Tri({ ox, oy, w, h, l1, l2, lf, dashed2 }: { ox: number; oy: number; w: number; h: number; l1: string; l2: string; lf: string; dashed2?: boolean }) {
  return (
    <g>
      <path d={`M${ox + w} ${oy}V${oy - h}H${ox}`} stroke={C.g} strokeDasharray="5 4" fill="none" />
      <path d={`M${ox} ${oy - 12}h12v12`} stroke={C.c} strokeOpacity=".7" fill="none" />
      <Arrow x1={ox} y1={oy} x2={ox + w} y2={oy} color={C.a} />
      <Arrow x1={ox} y1={oy} x2={ox} y2={oy - h} color={C.b} dash={dashed2 ? '6 5' : undefined} />
      <Arrow x1={ox} y1={oy} x2={ox + w} y2={oy - h} color={C.f} w={3.6} />
      <circle cx={ox} cy={oy} r={4.5} fill={C.c} />
      <Lbl x={ox - 14} y={oy + 16} s="O" w={30} />
      <Lbl x={ox + w / 2} y={oy + 18} s={l1} color={C.a} />
      <Lbl x={ox - 48} y={oy - h / 2} s={l2} color={C.b} />
      <Lbl x={ox + w + 36} y={oy - h - 6} s={lf} color={C.f} w={72} />
    </g>
  )
}

/* ---------- قوتان على حامل واحد ---------- */
function CollinearFig({ a, b, la, lb, lf }: { a: number; b: number; la: string; lb: string; lf: string }) {
  return (
    <Frame h={200}>
      <rect x="165" y="82" width="70" height="46" rx="10" fill="#1d3a46" stroke={C.c} strokeWidth="2" />
      <Txt x={200} y={110} s="الجسم" color={C.c} size={14} />
      <Arrow x1={235} y1={105} x2={235 + a * 1.5} y2={105} color={C.a} />
      <Arrow x1={165} y1={105} x2={165 - b * 1.5} y2={105} color={C.b} />
      <Lbl x={235 + (a * 1.5) / 2} y={78} s={la} color={C.a} />
      <Lbl x={165 - (b * 1.5) / 2} y={78} s={lb} color={C.b} />
      <line x1="30" y1="150" x2="370" y2="150" stroke={C.g} strokeDasharray="4 5" opacity=".6" />
      <Txt x={200} y={146} s="الحامل نفسه" size={11.5} />
      <Lbl x={200} y={178} s={lf} color={C.f} />
    </Frame>
  )
}

/* ---------- ثلاث قوى في حلقة ---------- */
function RingFig({ solved }: { solved?: boolean }) {
  const cx = 200, cy = 112
  return (
    <Frame>
      <circle cx={cx} cy={cy} r="12" fill="#1d3a46" stroke={C.c} strokeWidth="3" />
      <Lbl x={cx + 22} y={cy + 20} s="O" w={30} />
      <Arrow x1={cx + 14} y1={cy} x2={cx + 14 + 48} y2={cy} color={C.a} />
      <Arrow x1={cx - 14} y1={cy} x2={cx - 14 - 48} y2={cy} color={C.b} />
      <Arrow x1={cx} y1={cy - 14} x2={cx} y2={cy - 14 - 90} color={C.f} w={3.6} />
      <Arrow x1={cx} y1={cy + 14} x2={cx} y2={cy + 14 + 90} color={C.r} dash="6 5" />
      <Lbl x={cx + 14 + 24} y={cy - 18} s={'40\\un{N}'} color={C.a} w={74} />
      <Lbl x={cx - 14 - 24} y={cy - 18} s={'40\\un{N}'} color={C.b} w={74} />
      <Lbl x={cx + 46} y={cy - 60} s={'75\\un{N}'} color={C.f} w={74} />
      <Lbl x={cx + 56} y={cy + 70} s={solved ? "F'=75\\un{N}" : "F'=\\,?"} color={C.r} w={90} />
      <Txt x={cx - 70} y={cy + 70} s="القوة الموازِنة" color={C.r} />
    </Frame>
  )
}

/* ---------- ساق وقوى متوازية ---------- */
type BF = { pos: number; mag: number; dir: 'down' | 'up'; label: string; color: string }
export function BeamFig({ forces, res, dims = true, markA }: { forces: BF[]; res?: { pos: number; mag: number; dir: 'down' | 'up'; label: string }; dims?: boolean; markA?: boolean }) {
  const ps = forces.map((f) => f.pos)
  const beamLo = Math.min(...ps), beamHi = Math.max(...ps)
  const all = res ? [...ps, res.pos] : ps
  let lo = Math.min(...all), hi = Math.max(...all)
  const span = Math.max(hi - lo, 1)
  lo -= span * 0.1
  hi += span * 0.1
  const X = (p: number) => 40 + ((p - lo) / (hi - lo)) * 320
  const maxMag = Math.max(...forces.map((f) => f.mag), res?.mag || 0)
  const len = (m: number) => 28 + (m / maxMag) * 46
  const y0 = 120
  const sorted = [...forces].sort((p, q) => p.pos - q.pos)
  const arrow = (f: { pos: number; mag: number; dir: 'down' | 'up'; label: string }, color: string, key: string, big = false) => {
    const x = X(f.pos), L = len(f.mag)
    return f.dir === 'down' ? (
      <g key={key}>
        <Arrow x1={x} y1={y0 - 8 - L} x2={x} y2={y0 - 8} color={color} w={big ? 4 : 3} />
        <Lbl x={x} y={y0 - 8 - L - 14} s={f.label} color={color} w={100} />
      </g>
    ) : (
      <g key={key}>
        <Arrow x1={x} y1={y0 + 8 + L} x2={x} y2={y0 + 8} color={color} w={big ? 4 : 3} />
        <Lbl x={x} y={y0 + 8 + L + 16} s={f.label} color={color} w={100} />
      </g>
    )
  }
  return (
    <Frame h={236}>
      <rect x={X(beamLo) - 26} y={y0 - 8} width={X(beamHi) - X(beamLo) + 52} height="16" rx="4" fill="#d9c9a0" stroke="#7a6a45" strokeWidth="1.5" />
      {res && (res.pos < beamLo || res.pos > beamHi) && (
        <line x1={X(res.pos)} x2={res.pos < beamLo ? X(beamLo) - 26 : X(beamHi) + 26} y1={y0} y2={y0} stroke="#d9c9a0" strokeWidth="3" strokeDasharray="5 5" />
      )}
      {forces.map((f, i) => arrow(f, f.color, 'f' + i))}
      {res && (
        <g>
          <path d={`M${X(res.pos)} ${y0 + 8} l-10 16 h20z`} fill="none" stroke={C.f} strokeWidth="2" />
          {arrow(res, C.f, 'res', true)}
        </g>
      )}
      {markA && (
        <g>
          <circle cx={X(beamLo)} cy={y0} r="4" fill="#0f1b22" stroke={C.c} strokeWidth="2" />
          <Lbl x={X(beamLo) - 20} y={y0 + 22} s="A" w={30} />
        </g>
      )}
      {dims &&
        sorted.slice(1).map((f, i) => {
          const p = sorted[i]
          const xa = X(p.pos), xb = X(f.pos), yy = 162
          return (
            <g key={'d' + i} stroke={C.g} strokeWidth="1.5">
              <line x1={xa} y1={yy} x2={xb} y2={yy} />
              <line x1={xa} y1={yy - 6} x2={xa} y2={yy + 6} />
              <line x1={xb} y1={yy - 6} x2={xb} y2={yy + 6} />
              <foreignObject x={(xa + xb) / 2 - 40} y={yy + 2} width="80" height="26" style={{ overflow: 'visible' }}>
                <div style={{ display: 'flex', justifyContent: 'center', color: C.c, fontSize: 14 }}>
                  <Tex s={`${f.pos - p.pos}\\un{cm}`} />
                </div>
              </foreignObject>
            </g>
          )
        })}
    </Frame>
  )
}

/* ---------- صف من شحنتين ---------- */
export function Charge({ x, y, sign, r, color }: { x: number; y: number; sign: '+' | '-'; r: number; color?: string }) {
  const plus = sign === '+'
  const col = color || (plus ? C.a : C.b)
  return (
    <g>
      <circle cx={x} cy={y} r={r + 7} fill={col} opacity=".1" />
      <circle cx={x} cy={y} r={r} fill={plus ? '#3a2d13' : '#12302b'} stroke={col} strokeWidth="3" />
      <Lbl x={x} y={y} s={plus ? '+' : '-'} color={col} w={40} size={r > 20 ? 20 : 16} />
    </g>
  )
}
function ChargeRow({ y, x1, x2, a, b, r1 = 25, r2 = 25, la, lb, d, force, fl = 'F' }: { y: number; x1: number; x2: number; a: '+' | '-'; b: '+' | '-'; r1?: number; r2?: number; la: string; lb: string; d: string; force: 'repel' | 'attract' | 'unknown'; fl?: string }) {
  const gap = x2 - x1
  const arrowLen = Math.min(46, (gap - r1 - r2) / 2 - 8)
  const unknown = force === 'unknown'
  const out = force === 'repel' || unknown
  return (
    <g>
      <line x1={x1} y1={y} x2={x2} y2={y} stroke={C.g} strokeDasharray="4 5" />
      {out ? (
        <>
          <Arrow x1={x1 - r1 - 6} y1={y} x2={x1 - r1 - 6 - 46} y2={y} color={C.f} w={3.5} dash={unknown ? '6 5' : undefined} />
          <Arrow x1={x2 + r2 + 6} y1={y} x2={x2 + r2 + 6 + 46} y2={y} color={C.f} w={3.5} dash={unknown ? '6 5' : undefined} />
          <Lbl x={x1 - r1 - 38} y={y - 18} s={fl} color={C.f} w={70} />
          <Lbl x={x2 + r2 + 38} y={y - 18} s={fl} color={C.f} w={70} />
        </>
      ) : (
        <>
          <Arrow x1={x1 + r1 + 6} y1={y} x2={x1 + r1 + 6 + arrowLen} y2={y} color={C.f} w={3.5} />
          <Arrow x1={x2 - r2 - 6} y1={y} x2={x2 - r2 - 6 - arrowLen} y2={y} color={C.f} w={3.5} />
        </>
      )}
      <Charge x={x1} y={y} sign={a} r={r1} />
      <Charge x={x2} y={y} sign={b} r={r2} />
      <Lbl x={x1} y={y - r1 - 17} s={la} color={C.a} w={110} />
      <Lbl x={x2} y={y - r2 - 17} s={lb} color={C.b} w={110} />
      <g stroke={C.g} strokeWidth="1.5">
        <line x1={x1} y1={y + 44} x2={x2} y2={y + 44} />
        <line x1={x1} y1={y + 38} x2={x1} y2={y + 50} />
        <line x1={x2} y1={y + 38} x2={x2} y2={y + 50} />
      </g>
      <Lbl x={(x1 + x2) / 2} y={y + 62} s={d} color={C.c} />
    </g>
  )
}

function ElectronFig() {
  const body = (x: number, plus: number, minus: number, title: string) => (
    <g>
      <rect x={x} y={52} width="130" height="104" rx="22" fill="#1d3a46" stroke={C.c} strokeWidth="2" />
      {Array.from({ length: plus }).map((_, i) => (
        <g key={'p' + i}>
          <circle cx={x + 24 + (i % 4) * 27} cy={78} r="10.5" fill="#3a2d13" stroke={C.a} strokeWidth="2" />
          <Lbl x={x + 24 + (i % 4) * 27} y={78} s="+" color={C.a} w={24} size={14} />
        </g>
      ))}
      {Array.from({ length: minus }).map((_, i) => (
        <g key={'m' + i}>
          <circle cx={x + 24 + (i % 4) * 27} cy={134} r="10.5" fill="#12302b" stroke={C.b} strokeWidth="2" />
          <Lbl x={x + 24 + (i % 4) * 27} y={134} s="-" color={C.b} w={24} size={14} />
        </g>
      ))}
      <Txt x={x + 65} y={42} s={title} color={C.c} size={13.5} />
    </g>
  )
  return (
    <Frame h={190}>
      {body(20, 4, 4, 'جسم متعادل')}
      {body(250, 4, 1, 'جسم موجب الشحنة')}
      <Arrow x1={158} y1={104} x2={242} y2={104} color={C.f} w={3.5} />
      <Lbl x={200} y={82} s={'e^{-}'} color={C.b} w={50} />
      <Txt x={200} y={128} s="فقد 3 إلكترونات" color={C.f} size={11.5} />
      <Lbl x={200} y={178} s={'q=+4.8\\times10^{-7}\\un{C}'} color={C.c} w={200} />
    </Frame>
  )
}

/* ---------- التجميع حسب رقم السؤال ---------- */
export function Diagram({ n, solved = false }: { n: number; solved?: boolean }) {
  switch (n) {
    case 1:
      return (
        <Frame>
          <Txt x={100} y={24} s="الحالة الأولى" />
          <Txt x={280} y={24} s="الحالة الثانية" />
          <Tri ox={100} oy={170} w={60} h={80} l1={'F_1=60\\un{N}'} l2={'F_2=80\\un{N}'} lf={solved ? 'F=100\\un{N}' : 'F=\\,?'} />
          <Tri ox={262} oy={170} w={60} h={60} l1={'F_1=60\\un{N}'} l2={'F_2=60\\un{N}'} lf={solved ? 'F\\approx84.9\\un{N}' : "F'=\\,?"} />
        </Frame>
      )
    case 2:
      return (
        <Frame>
          <Tri ox={150} oy={186} w={58} h={132} l1={'F_1=50\\un{N}'} l2={solved ? 'F_2=120\\un{N}' : 'F_2=\\,?'} lf={'F=130\\un{N}'} dashed2={!solved} />
          <Txt x={310} y={120} s="المثلث قائم الزاوية عند O" />
          <Txt x={310} y={140} s="والمحصلة F هي الوتر" color={C.f} />
        </Frame>
      )
    case 3:
      return <RingFig solved={solved} />
    case 4:
      return (
        <Frame>
          <Tri ox={150} oy={170} w={72} h={96} l1={'F_1=30\\un{N}'} l2={'F_2=40\\un{N}'} lf={solved ? 'F=50\\un{N}' : 'F=\\,?'} />
        </Frame>
      )
    case 5:
      return <CollinearFig a={90} b={35} la={'90\\un{N}'} lb={'35\\un{N}'} lf={solved ? 'F=55\\un{N}' : 'F=\\,?'} />
    case 7:
      return (
        <BeamFig
          forces={[
            { pos: 0, mag: 20, dir: 'down', label: 'F_1=20\\un{N}', color: C.a },
            { pos: 90, mag: 40, dir: 'down', label: 'F_2=40\\un{N}', color: C.b },
          ]}
          res={solved ? { pos: 60, mag: 60, dir: 'down', label: 'F=60\\un{N}' } : undefined}
        />
      )
    case 8:
      return (
        <BeamFig
          forces={[
            { pos: 0, mag: 180, dir: 'down', label: 'F_1=180\\un{N}', color: C.a },
            { pos: 50, mag: 120, dir: 'up', label: 'F_2=120\\un{N}', color: C.b },
          ]}
          res={solved ? { pos: -100, mag: 60, dir: 'down', label: 'F=60\\un{N}' } : undefined}
        />
      )
    case 9:
      return (
        <BeamFig
          markA
          forces={[
            { pos: 0, mag: 10, dir: 'down', label: 'F_1=10\\un{N}', color: C.a },
            { pos: 40, mag: 20, dir: 'down', label: 'F_2=20\\un{N}', color: C.b },
            { pos: 100, mag: 30, dir: 'down', label: 'F_3=30\\un{N}', color: '#e8e0c8' },
          ]}
          res={solved ? { pos: 63.33, mag: 60, dir: 'down', label: 'F=60\\un{N}' } : undefined}
        />
      )
    case 10:
      return (
        <BeamFig
          dims={false}
          forces={[
            { pos: 0, mag: 25, dir: 'down', label: 'F_1=25\\un{N}', color: C.a },
            { pos: 80, mag: 35, dir: 'down', label: 'F_2=35\\un{N}', color: C.b },
          ]}
          res={solved ? { pos: 47, mag: 60, dir: 'down', label: 'F=60\\un{N}' } : undefined}
        />
      )
    case 12:
      return (
        <BeamFig
          dims={false}
          forces={[
            { pos: 0, mag: 100, dir: 'down', label: 'F_1=100\\un{N}', color: C.a },
            { pos: 50, mag: 60, dir: 'up', label: 'F_2=60\\un{N}', color: C.b },
          ]}
        />
      )
    case 13:
      return <ElectronFig />
    case 14:
      return (
        <Frame h={190}>
          <ChargeRow y={84} x1={130} x2={270} a="+" b="+" la={'q_1=+3\\mC'} lb={'q_2=+4\\mC'} d={'d=0.2\\un{m}'} force="unknown" fl={solved ? 'F=2.7\\un{N}' : 'F=\\,?'} />
        </Frame>
      )
    case 15:
      return (
        <Frame h={284}>
          <Txt x={44} y={22} s="قبل" color={C.c} size={13} />
          <ChargeRow y={74} x1={130} x2={270} a="+" b="+" la={'q_1'} lb={'q_2'} d={'d'} force="repel" fl={'F=2.4\\un{N}'} />
          <line x1="24" y1="146" x2="376" y2="146" stroke={C.g} strokeDasharray="3 6" opacity=".5" />
          <Txt x={44} y={166} s="بعد" color={C.c} size={13} />
          <ChargeRow y={210} x1={155} x2={245} a="+" b="+" r1={31} r2={18} la={'2q_1'} lb={'q_2/2'} d={'d/2'} force="unknown" fl={solved ? "F'=9.6\\un{N}" : "F'=\\,?"} />
        </Frame>
      )
    case 17:
      return (
        <Frame h={190}>
          <ChargeRow y={84} x1={130} x2={270} a="+" b="+" la={'q_1'} lb={'q_2'} d={'d'} force="unknown" fl={'?'} />
        </Frame>
      )
    case 18:
      return (
        <Frame h={284}>
          <ChargeRow y={64} x1={140} x2={260} a="+" b="-" r1={22} r2={22} la={'q_1'} lb={'q_2'} d={'d'} force="attract" />
          <line x1="24" y1="146" x2="376" y2="146" stroke={C.g} strokeDasharray="3 6" opacity=".5" />
          <ChargeRow y={210} x1={100} x2={300} a="+" b="-" r1={22} r2={22} la={'q_1'} lb={'q_2'} d={'2d'} force="attract" />
        </Frame>
      )
    default:
      return null
  }
}
