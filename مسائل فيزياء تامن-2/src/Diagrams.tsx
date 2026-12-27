import type { ReactNode } from 'react'
import { M } from './rich'

export const K = {
  ink: '#233443', coral: '#d0573a', teal: '#2c7a74', mustard: '#d9992b', paper: '#fbf5e6',
  grid: '#eadfc3', sage: '#8aa68a', navy: '#1d3447', muted: '#7a8a94', cream: '#f3e9d2',
}

type P = [number, number]

export function Arr({ a, b, c = K.coral, w = 4, dash = false }: { a: P; b: P; c?: string; w?: number; dash?: boolean }) {
  const th = Math.atan2(b[1] - a[1], b[0] - a[0])
  const hl = 5 + w * 2.4
  const q = (s: number): P => [b[0] - hl * Math.cos(th + s), b[1] - hl * Math.sin(th + s)]
  const p1 = q(0.42), p2 = q(-0.42)
  const e: P = [b[0] - hl * 0.7 * Math.cos(th), b[1] - hl * 0.7 * Math.sin(th)]
  return (
    <g>
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={c} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '7 6' : undefined} />
      <polygon points={`${b[0]},${b[1]} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`} fill={c} stroke={c} strokeLinejoin="round" strokeWidth="1.5" />
    </g>
  )
}

export function Lbl({ x, y, t, w = 110, h = 30, c = K.ink, size }: { x: number; y: number; t: string; w?: number; h?: number; c?: string; size?: number }) {
  return (
    <foreignObject x={x - w / 2} y={y - h / 2} width={w} height={h} style={{ overflow: 'visible' }}>
      <div className="dl" style={{ color: c, fontSize: size }}>
        <M s={t} />
      </div>
    </foreignObject>
  )
}

export function Cap({ x, y, children, w = 300, c = K.muted }: { x: number; y: number; children: ReactNode; w?: number; c?: string }) {
  return (
    <foreignObject x={x - w / 2} y={y - 14} width={w} height={28} style={{ overflow: 'visible' }}>
      <div className="dcap" dir="rtl" style={{ color: c }}>{children}</div>
    </foreignObject>
  )
}

export function Frame({ children, h = 230 }: { children: ReactNode; h?: number }) {
  return (
    <svg viewBox={`0 0 520 ${h}`} className="diagram" role="img" aria-label="رسم توضيحي للمسألة" style={{ direction: 'ltr' }}>
      <defs>
        <pattern id="gridp" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke={K.grid} strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="520" height={h} fill={K.paper} />
      <rect width="520" height={h} fill="url(#gridp)" />
      {children}
    </svg>
  )
}

/* ---------- 1: قوتان على حامل واحد مع مسطرة ---------- */
function Collinear({ solved }: { solved: boolean }) {
  const ox = 60, pc = 64
  return (
    <Frame>
      <line x1={ox} y1="28" x2={ox} y2="170" stroke={K.muted} strokeDasharray="4 5" />
      <Arr a={[ox, 60]} b={[ox + 2 * pc, 60]} c={K.coral} />
      <Arr a={[ox, 104]} b={[ox + 3 * pc, 104]} c={K.teal} />
      <Lbl x={ox + 2 * pc + 70} y={60} t="F_1=30\,N" w={110} c={K.coral} />
      <Lbl x={ox + 3 * pc + 70} y={104} t="F_2=45\,N" w={110} c={K.teal} />
      {solved && <Arr a={[ox, 148]} b={[ox + 5 * pc, 148]} c={K.mustard} w={5} />}
      {solved && <Lbl x={ox + 5 * pc + 62} y={148} t="F=75\,N" w={100} c={K.mustard} />}
      <circle cx={ox} cy="60" r="4" fill={K.ink} /><circle cx={ox} cy="104" r="4" fill={K.ink} />
      {solved && <circle cx={ox} cy="148" r="4" fill={K.ink} />}
      <Lbl x={ox - 20} y={42} t="O" w={30} />
      {solved && (
        <g>
          <line x1={ox} y1="186" x2={ox + 5 * pc} y2="186" stroke={K.ink} strokeWidth="2" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <g key={i}>
              <line x1={ox + i * pc} y1="180" x2={ox + i * pc} y2="192" stroke={K.ink} strokeWidth="2" />
              <Lbl x={ox + i * pc} y={206} t={`${i}`} w={30} h={22} size={13} />
            </g>
          ))}
          <Lbl x={ox + 5 * pc + 64} y={192} t="L=5\,cm" w={100} c={K.mustard} />
        </g>
      )}
      <Lbl x={440} y={30} t="1\,cm\leftrightarrow15\,N" w={130} c={K.navy} />
      <Cap x={440} y={218} w={160}>الصفوف للتوضيح فقط</Cap>
    </Frame>
  )
}

/* ---------- 2,3,5: متعامدتان ---------- */
function Perp({ id, solved }: { id: number; solved: boolean }) {
  const cfg: Record<number, { h: number; v: number; hl: string; vl: string; rl?: string }> = {
    2: { h: 60, v: 80, hl: 'F_1=60\\,N', vl: 'F_2=80\\,N', rl: 'F=100\\,N' },
    3: { h: 48, v: 87.73, hl: 'F_1=48\\,N', vl: 'F_2=\\,?', rl: 'F=100\\,N' },
    5: { h: 90, v: 120, hl: 'F_1=90\\,N', vl: 'F_2=120\\,N', rl: 'F=150\\,N' },
  }
  const c = cfg[id]
  const bal = id === 5
  const sc = (bal ? 88 : 150) / Math.max(c.h, c.v)
  const ox = bal ? 260 : 190, oy = bal ? 115 : 190
  const hx = ox + c.h * sc, vy = oy - c.v * sc
  const showRes = solved || id === 3
  return (
    <Frame>
      <rect x={ox} y={vy} width={hx - ox} height={oy - vy} fill={K.mustard} opacity=".12" stroke={K.muted} strokeDasharray="5 5" />
      <Arr a={[ox, oy]} b={[hx, oy]} c={K.coral} />
      <Arr a={[ox, oy]} b={[ox, vy]} c={K.teal} />
      {showRes && <Arr a={[ox, oy]} b={[hx, vy]} c={K.mustard} w={5} dash={!solved} />}
      {bal && solved && <Arr a={[ox, oy]} b={[ox - c.h * sc, oy + c.v * sc]} c={K.navy} w={4} dash />}
      <path d={`M${ox} ${oy - 14}h14v14`} fill="none" stroke={K.ink} strokeWidth="1.6" />
      <circle cx={ox} cy={oy} r="4.5" fill={K.ink} />
      <Lbl x={ox - 16} y={oy + 16} t="O" w={30} />
      <Lbl x={(ox + hx) / 2} y={oy + 20} t={c.hl} w={130} c={K.coral} />
      <Lbl x={ox - 62} y={(oy + vy) / 2} t={c.vl} w={120} c={K.teal} />
      {showRes && <Lbl x={hx + 62} y={vy - 4} t={c.rl!} w={120} c={K.mustard} />}
      {bal && solved && <Lbl x={ox - c.h * sc - 56} y={oy + c.v * sc} t="F_{b}=150\,N" w={120} c={K.navy} />}
      {bal && solved && <Cap x={420} y={210} w={170} c={K.navy}>قوة الموازنة عكس المحصلة</Cap>}
    </Frame>
  )
}

/* ---------- 4: ثلاث قوى ---------- */
function Three({ solved }: { solved: boolean }) {
  const ox = 270, oy = 150, s = 3.6
  return (
    <Frame>
      {solved && <rect x={ox - 15 * s} y={oy - 15 * s} width={15 * s} height={15 * s} fill={K.mustard} opacity=".14" stroke={K.muted} strokeDasharray="5 5" />}
      <Arr a={[ox, oy]} b={[ox + 25 * s, oy]} c={K.teal} />
      <Arr a={[ox, oy]} b={[ox - 40 * s, oy]} c={K.coral} />
      <Arr a={[ox, oy]} b={[ox, oy - 15 * s]} c={K.navy} />
      {solved && <Arr a={[ox, oy]} b={[ox - 15 * s, oy - 15 * s]} c={K.mustard} w={5} />}
      <circle cx={ox} cy={oy} r="4.5" fill={K.ink} />
      <Lbl x={ox + 14} y={oy + 18} t="O" w={30} />
      <Lbl x={ox + 25 * s + 10} y={oy + 22} t="F_1=25\,N" w={100} c={K.teal} />
      <Lbl x={ox - 40 * s + 30} y={oy + 22} t="F_2=40\,N" w={100} c={K.coral} />
      <Lbl x={ox + 50} y={oy - 15 * s + 4} t="F_3=15\,N" w={100} c={K.navy} />
      {solved && <Lbl x={ox - 15 * s - 66} y={oy - 15 * s - 6} t="F\approx21.21\,N" w={130} c={K.mustard} />}
      {solved && <Lbl x={ox - 7 * s} y={oy + 16} t="F_H=15\,N" w={90} c={K.mustard} size={13} />}
    </Frame>
  )
}

/* ---------- 6–10: القضيب ---------- */
export type BF = { x: number; f: number; dir: 'down' | 'up'; t: string; c: string }
export type DimT = { a: number; b: number; t: string; row: number }
export function Beam({ d, items, res, dims, extra }: { d: number; items: BF[]; res?: { x: number; t: string; shown: boolean; fulcrum: boolean; dir: 'down' | 'up' }; dims: DimT[]; extra?: ReactNode }) {
  const xs = [0, d, ...(res ? [res.x] : [])]
  const lo = Math.min(...xs), hi = Math.max(...xs)
  const px = (x: number) => 52 + ((x - lo) / (hi - lo || 1)) * 416
  const by = 112
  const maxF = Math.max(...items.map((i) => i.f))
  const len = (f: number) => 34 + (f / maxF) * 40
  const rows = Math.max(0, ...dims.map((x) => x.row)) + 1
  const hasUp = items.some((i) => i.dir === 'up')
  const y0 = hasUp ? 246 : 174
  const H = y0 + rows * 28 + 14
  return (
    <Frame h={H}>
      <rect x={px(0)} y={by} width={px(d) - px(0)} height="14" rx="3" fill={K.sage} stroke={K.ink} strokeWidth="2" />
      {lo < 0 && <rect x={px(lo)} y={by} width={px(0) - px(lo)} height="14" fill="none" stroke={K.muted} strokeDasharray="5 5" strokeWidth="2" />}
      {items.map((it, i) => {
        const x = px(it.x), L = len(it.f)
        return it.dir === 'down' ? (
          <g key={i}>
            <Arr a={[x, by - L]} b={[x, by - 2]} c={it.c} />
            <Lbl x={x} y={by - L - 18} t={it.t} w={120} c={it.c} />
          </g>
        ) : (
          <g key={i}>
            <Arr a={[x, by + 14 + L]} b={[x, by + 16]} c={it.c} />
            <Lbl x={x} y={by + 14 + L + 16} t={it.t} w={120} c={it.c} />
          </g>
        )
      })}
      {res && res.shown && (
        <g>
          {res.dir === 'down' ? <Arr a={[px(res.x), by - 96]} b={[px(res.x), by - 2]} c={K.mustard} w={5} /> : <Arr a={[px(res.x), by + 110]} b={[px(res.x), by + 16]} c={K.mustard} w={5} />}
          <Lbl x={px(res.x) + (res.dir === 'down' ? 0 : 0)} y={res.dir === 'down' ? by - 114 : by + 128} t={res.t} w={130} c={K.mustard} />
        </g>
      )}
      {res && res.fulcrum && <polygon points={`${px(res.x)},${by + 15} ${px(res.x) - 12},${by + 38} ${px(res.x) + 12},${by + 38}`} fill={K.mustard} stroke={K.ink} strokeWidth="2" />}
      {dims.map((m, i) => {
        const y = y0 + m.row * 28
        return (
          <g key={i} stroke={K.ink}>
            <line x1={px(m.a)} y1={y} x2={px(m.b)} y2={y} strokeWidth="1.6" />
            <line x1={px(m.a)} y1={y - 6} x2={px(m.a)} y2={y + 6} strokeWidth="1.6" />
            <line x1={px(m.b)} y1={y - 6} x2={px(m.b)} y2={y + 6} strokeWidth="1.6" />
            <foreignObject x={(px(m.a) + px(m.b)) / 2 - 60} y={y - 24} width="120" height="22" style={{ overflow: 'visible' }}>
              <div className="dl" style={{ fontSize: 14, color: K.navy, background: K.paper, borderRadius: 6 }}><M s={m.t} /></div>
            </foreignObject>
          </g>
        )
      })}
      {extra}
    </Frame>
  )
}

/* ---------- الشحنات ---------- */
export function Charge({ x, y, s, r = 24, t }: { x: number; y: number; s: '+' | '-'; r?: number; t?: string }) {
  const c = s === '+' ? K.coral : K.teal
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={c} stroke={K.ink} strokeWidth="2.5" />
      <circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.22} fill="#fff" opacity=".35" />
      <text x={x} y={y + r * 0.38} textAnchor="middle" fontSize={r * 1.1} fontWeight="800" fill="#fff">{s === '+' ? '+' : '−'}</text>
      {t && <Lbl x={x} y={y - r - 16} t={t} w={120} c={c} />}
    </g>
  )
}

export function DimLine({ x1, x2, y, t }: { x1: number; x2: number; y: number; t: string }) {
  return (
    <g stroke={K.ink} strokeWidth="1.6">
      <line x1={x1} y1={y} x2={x2} y2={y} />
      <line x1={x1} y1={y - 6} x2={x1} y2={y + 6} />
      <line x1={x2} y1={y - 6} x2={x2} y2={y + 6} />
      <foreignObject x={(x1 + x2) / 2 - 60} y={y - 26} width="120" height="22" style={{ overflow: 'visible' }}>
        <div className="dl" style={{ fontSize: 14, color: K.navy }}><M s={t} /></div>
      </foreignObject>
    </g>
  )
}

function Coulomb2({ solved }: { solved: boolean }) {
  return (
    <Frame>
      <line x1="140" y1="105" x2="380" y2="105" stroke={K.muted} strokeDasharray="4 5" />
      <Charge x={140} y={105} s="+" t="q_1=+2\,\mu C" />
      <Charge x={380} y={105} s="+" t="q_2=+5\,\mu C" />
      <DimLine x1={140} x2={380} y={170} t="d=0.3\,m" />
      {solved && (
        <g>
          <Arr a={[108, 105]} b={[40, 105]} c={K.mustard} w={5} />
          <Arr a={[412, 105]} b={[480, 105]} c={K.mustard} w={5} />
          <Lbl x={74} y={134} t="F=1\,N" w={90} c={K.mustard} />
          <Lbl x={446} y={134} t="F=1\,N" w={90} c={K.mustard} />
          <Cap x={260} y={30} w={200} c={K.coral}>تنافر (شحنتان متشابهتان)</Cap>
        </g>
      )}
    </Frame>
  )
}

function Coulomb3({ solved }: { solved: boolean }) {
  const A = 110, B = 254, C = 470, y = 105
  return (
    <Frame h={250}>
      <line x1={A - 60} y1={y} x2={C + 30} y2={y} stroke={K.muted} strokeDasharray="4 5" />
      <Charge x={A} y={y} s="+" r={22} />
      <Charge x={B} y={y} s="+" r={22} />
      <Charge x={C} y={y} s="-" r={22} />
      <Lbl x={A} y={y - 42} t="q_A=+2\,\mu C" w={120} c={K.coral} />
      <Lbl x={B} y={y - 42} t="q_B=+3\,\mu C" w={120} c={K.coral} />
      <Lbl x={C - 6} y={y - 42} t="q_C=-4\,\mu C" w={120} c={K.teal} />
      <DimLine x1={A} x2={B} y={170} t="20\,cm" />
      <DimLine x1={B} x2={C} y={170} t="30\,cm" />
      <DimLine x1={A} x2={C} y={206} t="AC=50\,cm" />
      {solved && (
        <g>
          <Arr a={[A - 26, y + 36]} b={[A - 26 - 74, y + 36]} c={K.coral} w={4} />
          <Arr a={[A + 26, y + 36]} b={[A + 26 + 22, y + 36]} c={K.teal} w={4} />
          <Lbl x={A - 80} y={y + 60} t="F_{BA}=1.35\,N" w={130} c={K.coral} size={13} />
          <Lbl x={A + 70} y={y + 60} t="F_{CA}=0.288\,N" w={130} c={K.teal} size={13} />
          <Arr a={[A, y - 70]} b={[A - 64, y - 70]} c={K.mustard} w={5} />
          <Lbl x={A + 62} y={y - 72} t="F=1.062\,N" w={110} c={K.mustard} />
        </g>
      )}
    </Frame>
  )
}

/* ---------- 11: انتقال الإلكترونات ---------- */
function Electrons({ solved }: { solved: boolean }) {
  return (
    <Frame>
      <g transform="rotate(-8 130 110)">
        <rect x="40" y="88" width="190" height="44" rx="22" fill={K.coral} stroke={K.ink} strokeWidth="2.5" />
        {[70, 105, 140, 175, 205].map((x) => (
          <text key={x} x={x} y="118" textAnchor="middle" fontSize="26" fontWeight="800" fill="#fff">+</text>
        ))}
      </g>
      <rect x="360" y="70" width="110" height="90" rx="10" fill={K.teal} stroke={K.ink} strokeWidth="2.5" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <text key={i} x={385 + (i % 3) * 32} y={108 + Math.floor(i / 3) * 34} textAnchor="middle" fontSize="26" fontWeight="800" fill="#fff">−</text>
      ))}
      <path d="M232 100 C 280 40, 320 40, 358 84" fill="none" stroke={K.muted} strokeDasharray="6 6" strokeWidth="2" />
      {[0.12, 0.38, 0.64, 0.9].map((t, i) => {
        const x = 232 + (358 - 232) * t, y = 100 - Math.sin(Math.PI * t) * 52 + (t > 0.5 ? (t - 0.5) * 20 : 0)
        return (
          <g key={i}>
            <circle cx={x} cy={y} r="11" fill={K.mustard} stroke={K.ink} strokeWidth="2" />
            <text x={x} y={y + 5} textAnchor="middle" fontSize="15" fontWeight="800" fill={K.ink}>−</text>
          </g>
        )
      })}
      <Lbl x={135} y={168} t="q=+3.2\times10^{-7}\,C" w={200} c={K.coral} />
      <Lbl x={415} y={188} t="e=1.6\times10^{-19}\,C" w={200} c={K.navy} size={14} />
      <Cap x={300} y={26} w={200}>جسم دُلك بقطعة قماش</Cap>
      {solved && <Lbl x={290} y={196} t="n=\dfrac{q}{e}=2\times10^{12}" w={220} c={K.mustard} h={44} />}
    </Frame>
  )
}

/* ---------- 12: ثلاثة أجسام ---------- */
function Objects() {
  return (
    <Frame>
      <g>
        <rect x="26" y="88" width="136" height="34" rx="17" fill={K.coral} stroke={K.ink} strokeWidth="2.5" />
        {[52, 82, 112, 142].map((x) => <text key={x} x={x} y="113" textAnchor="middle" fontSize="24" fontWeight="800" fill="#fff">−</text>)}
        <Cap x={94} y={152} w={160} c={K.coral}>ساق بلاستيكية (−)</Cap>
      </g>
      <g>
        <circle cx="260" cy="105" r="44" fill="#c7d3d8" stroke={K.ink} strokeWidth="2.5" />
        <circle cx="244" cy="88" r="10" fill="#fff" opacity=".5" />
        {[[-18, -8], [14, -18], [-4, 22], [22, 14], [-26, 14]].map(([a, b], i) => (
          <g key={i}>
            <text x={260 + a} y={105 + b + 6} textAnchor="middle" fontSize="16" fontWeight="800" fill={K.coral}>+</text>
            <text x={260 + a + 12} y={105 + b + 8} textAnchor="middle" fontSize="16" fontWeight="800" fill={K.teal}>−</text>
          </g>
        ))}
        <Cap x={260} y={170} w={170}>كرة معدنية متعادلة</Cap>
      </g>
      <g>
        <rect x="358" y="88" width="136" height="34" rx="17" fill={K.teal} stroke={K.ink} strokeWidth="2.5" />
        {[384, 414, 444, 474].map((x) => <text key={x} x={x} y="113" textAnchor="middle" fontSize="24" fontWeight="800" fill="#fff">+</text>)}
        <Cap x={426} y={152} w={160} c={K.teal}>ساق زجاجية (+)</Cap>
      </g>
      <Cap x={260} y={30} w={300} c={K.navy}>ثلاثة أجسام للتجربة</Cap>
    </Frame>
  )
}

/* ---------- 14: تغيّر القوة ---------- */
function Change({ solved }: { solved: boolean }) {
  const bar = (y: number, v: number, t: string, c: string) => (
    <g>
      <rect x="400" y={y - 9} width={v * 80} height="18" rx="5" fill={c} stroke={K.ink} strokeWidth="2" />
      <Lbl x={400 + v * 80 / 2} y={y - 26} t={t} w={110} c={c} />
    </g>
  )
  return (
    <Frame>
      <Cap x={90} y={20} w={130} c={K.navy}>قبل التعديل</Cap>
      <Charge x={110} y={72} r={20} s="+" />
      <Charge x={230} y={72} r={20} s="+" />
      <Lbl x={110} y={72 + 38} t="q_1" w={60} />
      <Lbl x={230} y={72 + 38} t="q_2" w={60} />
      <DimLine x1={110} x2={230} y={36} t="d" />
      {bar(72, 0.8, 'F=0.8\\,N', K.coral)}
      <line x1="30" y1="124" x2="490" y2="124" stroke={K.muted} strokeDasharray="5 5" />
      <Cap x={90} y={140} w={130} c={K.navy}>بعد التعديل</Cap>
      <Charge x={70} y={185} r={30} s="+" />
      <Charge x={310} y={185} r={38} s="+" />
      <Lbl x={70} y={185 + 46} t="2q_1" w={60} />
      <Lbl x={310} y={185 + 54} t="3q_2" w={60} />
      <DimLine x1={70} x2={310} y={150} t="2d" />
      {solved ? bar(185, 1.2, "F'=1.2\\,N", K.mustard) : <Lbl x={430} y={185} t="F'=\,?" w={110} c={K.mustard} />}
    </Frame>
  )
}

export function Diagram({ id, solved = false }: { id: number; solved?: boolean }) {
  const col = K.coral, tl = K.teal
  switch (id) {
    case 1: return <Collinear solved={solved} />
    case 2: case 3: case 5: return <Perp id={id} solved={solved} />
    case 4: return <Three solved={solved} />
    case 6:
      return <Beam d={100} items={[{ x: 0, f: 20, dir: 'down', t: 'F_1=20\\,N', c: col }, { x: 100, f: 30, dir: 'down', t: 'F_2=30\\,N', c: tl }]}
        res={{ x: 60, t: 'F=50\\,N', shown: solved, fulcrum: solved, dir: 'down' }}
        dims={[{ a: 0, b: 100, t: '100\\,cm', row: 0 }, ...(solved ? [{ a: 0, b: 60, t: 'd_1=60\\,cm', row: 1 }, { a: 60, b: 100, t: 'd_2=40\\,cm', row: 1 }] : [])]} />
    case 7:
      return <Beam d={120} items={[{ x: 0, f: 40, dir: 'down', t: 'F_1=40\\,N', c: col }, { x: 120, f: 80, dir: 'down', t: 'F_2=80\\,N', c: tl }]}
        res={{ x: 80, t: 'F=120\\,N', shown: solved, fulcrum: solved, dir: 'down' }}
        dims={[{ a: 0, b: 120, t: '120\\,cm', row: 0 }, ...(solved ? [{ a: 0, b: 80, t: 'd_1=80\\,cm', row: 1 }, { a: 80, b: 120, t: 'd_2=40\\,cm', row: 1 }] : [])]} />
    case 8:
      return <Beam d={60} items={[{ x: 0, f: 300, dir: 'down', t: 'F_1=300\\,N', c: col }, { x: 60, f: 200, dir: 'up', t: 'F_2=200\\,N', c: tl }]}
        res={{ x: -120, t: 'F=100\\,N', shown: solved, fulcrum: false, dir: 'down' }}
        dims={[{ a: 0, b: 60, t: '60\\,cm', row: 0 }, ...(solved ? [{ a: -120, b: 0, t: 'x=120\\,cm', row: 1 }] : [])]} />
    case 9:
      return <Beam d={90} items={[{ x: 0, f: 30, dir: 'down', t: 'F_1=30\\,N', c: col }, { x: 90, f: 45, dir: 'down', t: solved ? 'F_2=45\\,N' : 'F_2=\\,?', c: tl }]}
        res={{ x: 54, t: 'F=75\\,N', shown: true, fulcrum: solved, dir: 'down' }}
        dims={[{ a: 0, b: 54, t: '54\\,cm', row: 0 }, { a: 54, b: 90, t: solved ? 'd_2=36\\,cm' : 'd_2=\\,?', row: 0 }, { a: 0, b: 90, t: '90\\,cm', row: 1 }]} />
    case 10:
      return <Beam d={100} items={[{ x: 0, f: 10, dir: 'down', t: 'F_1=10\\,N', c: col }, { x: 40, f: 20, dir: 'down', t: 'F_2=20\\,N', c: tl }, { x: 100, f: 30, dir: 'down', t: 'F_3=30\\,N', c: K.navy }]}
        res={{ x: 63.33, t: 'F=60\\,N', shown: solved, fulcrum: solved, dir: 'down' }}
        dims={[{ a: 0, b: 40, t: '40\\,cm', row: 0 }, { a: 0, b: 100, t: '100\\,cm', row: 1 }, ...(solved ? [{ a: 0, b: 63.33, t: 'x\\approx63.33\\,cm', row: 2 }] : [])]}
        extra={<><Lbl x={36} y={150} t="A" w={30} /></>} />
    case 11: return <Electrons solved={solved} />
    case 12: return <Objects />
    case 13: return <Coulomb2 solved={solved} />
    case 14: return <Change solved={solved} />
    case 15: return <Coulomb3 solved={solved} />
  }
  return null
}
