import { useState, type ReactNode } from 'react'
import { M } from './rich'
import { Arr, Lbl, Frame, K, Beam, Charge, DimLine, Cap } from './Diagrams'

const r2 = (n: number) => Math.round(n * 100) / 100
const r3 = (n: number) => Math.round(n * 1000) / 1000

export function Sl({ tex, v, set, min, max, step = 1, unit = '', c = K.coral }: { tex: string; v: number; set: (n: number) => void; min: number; max: number; step?: number; unit?: string; c?: string }) {
  return (
    <label className="sl" style={{ ['--c' as string]: c }}>
      <span className="slh">
        <M s={tex} />
        <b dir="ltr">{r3(v)}{unit && <> <span className="u">{unit}</span></>}</b>
      </span>
      <input type="range" min={min} max={max} step={step} value={v} onChange={(e) => set(+e.target.value)} />
    </label>
  )
}

function Seg<T extends string>({ opts, v, set }: { opts: [T, string][]; v: T; set: (v: T) => void }) {
  return (
    <div className="seg" role="tablist">
      {opts.map(([k, t]) => (
        <button key={k} role="tab" aria-selected={v === k} className={v === k ? 'on' : ''} onClick={() => set(k)}>{t}</button>
      ))}
    </div>
  )
}

const Out = ({ children }: { children: ReactNode }) => <div className="labOut">{children}</div>

/* ============ مختبر القوى المتلاقية ============ */
function LineLab({ p }: { p: Record<string, any> }) {
  const [f1, setF1] = useState<number>(p.f1 ?? 20)
  const [f2, setF2] = useState<number>(p.f2 ?? 35)
  const [s, setS] = useState<number>(p.s ?? 5)
  const [same, setSame] = useState<boolean>(p.same ?? true)
  const F = same ? f1 + f2 : Math.abs(f1 - f2)
  const L1 = f1 / s, L2 = f2 / s, L = F / s
  const ox = same ? 50 : 260
  const pc = Math.min(60, (same ? 400 : 200) / Math.max(L1, L2, L, 1))
  const dirRes = same ? 1 : f1 >= f2 ? 1 : -1
  return (
    <div className="lab">
      <Seg opts={[['s', 'بجهة واحدة'], ['o', 'بجهتين متعاكستين']]} v={same ? 's' : 'o'} set={(v) => setSame(v === 's')} />
      <Frame h={205}>
        <line x1={ox} y1="20" x2={ox} y2="150" stroke={K.muted} strokeDasharray="4 5" />
        <Arr a={[ox, 45]} b={[ox + L1 * pc, 45]} c={K.coral} />
        <Arr a={[ox, 88]} b={[same ? ox + L2 * pc : ox - L2 * pc, 88]} c={K.teal} />
        {F > 0 && <Arr a={[ox, 132]} b={[ox + dirRes * L * pc, 132]} c={K.mustard} w={5} />}
        <Lbl x={ox + L1 * pc + 52} y={45} t={`F_1=${r2(f1)}`} w={100} c={K.coral} size={13} />
        <Lbl x={(same ? ox + L2 * pc + 52 : ox - L2 * pc - 52)} y={88} t={`F_2=${r2(f2)}`} w={100} c={K.teal} size={13} />
        {F > 0 && <Lbl x={ox + dirRes * (L * pc + 52)} y={132} t={`F=${r2(F)}`} w={100} c={K.mustard} size={13} />}
        <circle cx={ox} cy="45" r="4" fill={K.ink} /><circle cx={ox} cy="88" r="4" fill={K.ink} /><circle cx={ox} cy="132" r="4" fill={K.ink} />
        <line x1="20" y1="180" x2={20 + pc * 5} y2="180" stroke={K.ink} strokeWidth="3" />
        <line x1="20" y1="174" x2="20" y2="186" stroke={K.ink} strokeWidth="3" /><line x1={20 + pc * 5} y1="174" x2={20 + pc * 5} y2="186" stroke={K.ink} strokeWidth="3" />
        <Lbl x={20 + pc * 2.5} y={196} t={`5\\,cm\\leftrightarrow${r2(5 * s)}\\,N`} w={160} size={13} c={K.navy} />
      </Frame>
      <div className="sliders">
        <Sl tex="F_1" v={f1} set={setF1} min={5} max={100} step={5} unit="N" />
        <Sl tex="F_2" v={f2} set={setF2} min={5} max={100} step={5} unit="N" c={K.teal} />
        <Sl tex="S" v={s} set={setS} min={5} max={25} step={5} unit="N/cm" c={K.navy} />
      </div>
      <Out>
        <M display s={`L_1=\\frac{${r2(f1)}}{${s}}=${r2(L1)}\\,cm\\qquad L_2=\\frac{${r2(f2)}}{${s}}=${r2(L2)}\\,cm`} />
        <M display s={same ? `F=F_1+F_2=${r2(f1)}+${r2(f2)}=${r2(F)}\\,N\\;\\Rightarrow\\;L=${r2(L)}\\,cm` : `F=|F_1-F_2|=${r2(F)}\\,N\\;\\Rightarrow\\;L=${r2(L)}\\,cm`} />
        {!same && f1 === f2 && <div className="note">القوتان متساويتان ومتعاكستان: المحصلة صفر — النقطة في حالة توازن.</div>}
      </Out>
    </div>
  )
}

function QuadLab({ p }: { p: Record<string, any> }) {
  const [r, setR] = useState<number>(p.r ?? 30)
  const [l, setL] = useState<number>(p.l ?? 0)
  const [u, setU] = useState<number>(p.u ?? 40)
  const [d, setD] = useState<number>(p.d ?? 0)
  const [bal, setBal] = useState<boolean>(!!p.balance)
  const H = r - l, V = u - d
  const F = Math.hypot(H, V)
  const sc = 0.62, ox = 260, oy = 112
  const words = F === 0 ? 'توازن: المحصلة صفر' : [V > 0 ? 'الأعلى' : V < 0 ? 'الأسفل' : '', H > 0 ? 'اليمين' : H < 0 ? 'اليسار' : ''].filter(Boolean).join(' و')
  return (
    <div className="lab">
      <Frame h={224}>
        <rect x={ox} y={oy - V * sc} width={H * sc} height={V * sc} fill={K.mustard} opacity=".12" stroke={K.muted} strokeDasharray="5 5" />
        {r > 0 && <Arr a={[ox, oy]} b={[ox + r * sc, oy]} c={K.teal} />}
        {l > 0 && <Arr a={[ox, oy]} b={[ox - l * sc, oy]} c={K.coral} />}
        {u > 0 && <Arr a={[ox, oy]} b={[ox, oy - u * sc]} c={K.navy} />}
        {d > 0 && <Arr a={[ox, oy]} b={[ox, oy + d * sc]} c={K.sage} />}
        {F > 0 && <Arr a={[ox, oy]} b={[ox + H * sc, oy - V * sc]} c={K.mustard} w={5.5} />}
        {bal && F > 0 && <Arr a={[ox, oy]} b={[ox - H * sc, oy + V * sc]} c={K.ink} w={4} dash />}
        <circle cx={ox} cy={oy} r="5" fill={K.ink} />
        <Lbl x={ox + 18} y={oy + 16} t="O" w={30} />
        {F > 0 && <Lbl x={ox + H * sc + (H >= 0 ? 52 : -52)} y={oy - V * sc - 12} t={`F=${r2(F)}\\,N`} w={110} c={K.mustard} size={14} />}
        {bal && F > 0 && <Lbl x={ox - H * sc + (H >= 0 ? -56 : 56)} y={oy + V * sc + 14} t={`F_b=${r2(F)}\\,N`} w={110} c={K.ink} size={13} />}
      </Frame>
      <div className="sliders two">
        <Sl tex="\to" v={r} set={setR} min={0} max={150} unit="N" c={K.teal} />
        <Sl tex="\leftarrow" v={l} set={setL} min={0} max={150} unit="N" />
        <Sl tex="\uparrow" v={u} set={setU} min={0} max={150} unit="N" c={K.navy} />
        <Sl tex="\downarrow" v={d} set={setD} min={0} max={150} unit="N" c={K.sage} />
      </div>
      <label className="chk"><input type="checkbox" checked={bal} onChange={(e) => setBal(e.target.checked)} /> أظهر قوة الموازنة</label>
      <Out>
        <M display s={`F_H=${r2(r)}-${r2(l)}=${r2(H)}\\,N\\qquad F_V=${r2(u)}-${r2(d)}=${r2(V)}\\,N`} />
        <M display s={`F=\\sqrt{F_H^2+F_V^2}=\\sqrt{${r2(H * H)}+${r2(V * V)}}\\approx${r2(F)}\\,N`} />
        <div className="note">الجهة: نحو <b>{words}</b>{bal && F > 0 && <> — وقوة الموازنة بالشدة نفسها وبالجهة المعاكسة.</>}</div>
      </Out>
    </div>
  )
}

/* ============ مختبر القوى المتوازية ============ */
function BeamLab({ p }: { p: Record<string, any> }) {
  const [mode, setMode] = useState<'same' | 'opp' | 'three'>(p.kind === 'beam3' ? 'three' : p.mode ?? 'same')
  const [d, setD] = useState<number>(p.d ?? 100)
  const [f1, setF1] = useState<number>(p.f1 ?? 20)
  const [f2, setF2] = useState<number>(p.f2 ?? 30)
  const [f3, setF3] = useState<number>(p.f3 ?? 30)
  const [x2, setX2] = useState<number>(p.x2 ?? 40)
  const [x3, setX3] = useState<number>(p.x3 ?? 100)
  const init: 'same' | 'opp' | 'three' = p.kind === 'beam3' ? 'three' : p.mode ?? 'same'
  const choose = (m: 'same' | 'opp' | 'three') => {
    setMode(m)
    if (m === 'three') return
    if (m === init && p.kind === 'beam') { setF1(p.f1); setF2(p.f2); setD(p.d) }
    else if (m === 'opp') { setF1(250); setF2(100); setD(40) }
    else { setF1(10); setF2(30); setD(80) }
  }
  let view: ReactNode, calc: ReactNode
  if (mode === 'three') {
    const xx2 = Math.min(x2, x3 - 5)
    const F = f1 + f2 + f3
    const x = (f2 * xx2 + f3 * x3) / F
    view = (
      <Beam d={x3}
        items={[{ x: 0, f: f1, dir: 'down', t: `F_1=${f1}\\,N`, c: K.coral }, { x: xx2, f: f2, dir: 'down', t: `F_2=${f2}\\,N`, c: K.teal }, { x: x3, f: f3, dir: 'down', t: `F_3=${f3}\\,N`, c: K.navy }]}
        res={{ x, t: `F=${F}\\,N`, shown: true, fulcrum: true, dir: 'down' }}
        dims={[{ a: 0, b: x, t: `x\\approx${r2(x)}\\,cm`, row: 0 }]} />
    )
    calc = (
      <Out>
        <M display s={`F=${f1}+${f2}+${f3}=${F}\\,N`} />
        <M display s={`x=\\frac{F_1\\!\\times\\!0+F_2\\!\\times\\!${xx2}+F_3\\!\\times\\!${x3}}{${F}}=\\frac{${r2(f2 * xx2 + f3 * x3)}}{${F}}\\approx${r2(x)}\\,cm`} />
      </Out>
    )
  } else if (mode === 'same') {
    const F = f1 + f2
    const d1 = (f2 * d) / F, d2 = (f1 * d) / F
    view = (
      <Beam d={d}
        items={[{ x: 0, f: f1, dir: 'down', t: `F_1=${f1}\\,N`, c: K.coral }, { x: d, f: f2, dir: 'down', t: `F_2=${f2}\\,N`, c: K.teal }]}
        res={{ x: d1, t: `F=${F}\\,N`, shown: true, fulcrum: true, dir: 'down' }}
        dims={[{ a: 0, b: d1, t: `d_1=${r2(d1)}`, row: 0 }, { a: d1, b: d, t: `d_2=${r2(d2)}`, row: 0 }]} />
    )
    calc = (
      <Out>
        <M display s={`F=${f1}+${f2}=${F}\\,N`} />
        <M display s={`F_1d_1=${f1}\\times${r2(d1)}=${r2(f1 * d1)}\\quad=\\quad F_2d_2=${f2}\\times${r2(d2)}=${r2(f2 * d2)}`} />
        <div className="note">{f1 === f2 ? 'القوتان متساويتان: حامل المحصلة في منتصف المسافة.' : f1 > f2 ? 'القوة الأولى أكبر، فحامل المحصلة أقرب إليها.' : 'القوة الثانية أكبر، فحامل المحصلة أقرب إليها.'}</div>
      </Out>
    )
  } else {
    if (f1 === f2) {
      view = (
        <Beam d={d} items={[{ x: 0, f: f1, dir: 'down', t: `F_1=${f1}\\,N`, c: K.coral }, { x: d, f: f2, dir: 'up', t: `F_2=${f2}\\,N`, c: K.teal }]} dims={[{ a: 0, b: d, t: `${d}\\,cm`, row: 0 }]} />
      )
      calc = <Out><M display s="F=F_1-F_2=0" /><div className="note">قوتان متساويتان ومتعاكستان لا يجمعهما حامل واحد تشكّلان <b>مزدوجة</b>: لا محصلة لها لكنها تُدير الجسم.</div></Out>
    } else {
      const F = Math.abs(f1 - f2)
      const big = f1 > f2 ? f1 : f2, small = f1 > f2 ? f2 : f1
      const x = (small * d) / (big - small)
      const resX = f1 > f2 ? -x : d + x
      const dir: 'down' | 'up' = f1 > f2 ? 'down' : 'up'
      view = (
        <Beam d={d}
          items={[{ x: 0, f: f1, dir: 'down', t: `F_1=${f1}\\,N`, c: K.coral }, { x: d, f: f2, dir: 'up', t: `F_2=${f2}\\,N`, c: K.teal }]}
          res={{ x: resX, t: `F=${F}\\,N`, shown: true, fulcrum: false, dir: f1 > f2 ? 'down' : 'up' }}
          dims={[{ a: 0, b: d, t: `${d}\\,cm`, row: 0 }, { a: Math.min(0, resX), b: Math.max(0, resX), t: `x\\approx${r2(x)}\\,cm`, row: 1 }]} />
      )
      void dir
      calc = (
        <Out>
          <M display s={`F=${big}-${small}=${F}\\,N`} />
          <M display s={`${big}\\,x=${small}\\,(x+${d})\\;\\Rightarrow\\;x=\\frac{${small}\\times${d}}{${big}-${small}}\\approx${r2(x)}\\,cm`} />
          <div className="note">الحامل <b>خارج</b> المسافة بين القوتين ومن جهة القوة الأكبر.</div>
        </Out>
      )
    }
  }
  return (
    <div className="lab">
      <Seg opts={[['same', 'متوازيتان بجهة واحدة'], ['opp', 'متعاكستان'], ['three', 'ثلاث قوى']]} v={mode} set={choose} />
      {view}
      <div className="sliders two">
        {mode !== 'three' && <Sl tex="d" v={d} set={setD} min={20} max={150} step={5} unit="cm" c={K.navy} />}
        <Sl tex="F_1" v={f1} set={setF1} min={5} max={mode === 'opp' ? 400 : 100} step={5} unit="N" />
        <Sl tex="F_2" v={f2} set={setF2} min={5} max={mode === 'opp' ? 400 : 100} step={5} unit="N" c={K.teal} />
        {mode === 'three' && <Sl tex="F_3" v={f3} set={setF3} min={5} max={100} step={5} unit="N" c={K.navy} />}
        {mode === 'three' && <Sl tex="x_2" v={Math.min(x2, x3 - 5)} set={setX2} min={0} max={150} step={5} unit="cm" c={K.sage} />}
        {mode === 'three' && <Sl tex="x_3" v={x3} set={setX3} min={20} max={150} step={5} unit="cm" c={K.sage} />}
      </div>
      {calc}
    </div>
  )
}

/* ============ مختبر الكهرباء ============ */
const sci = (n: number) => {
  if (n === 0) return '0'
  const e = Math.floor(Math.log10(Math.abs(n)))
  const m = n / Math.pow(10, e)
  if (e >= -2 && e <= 3) return String(r3(n))
  return `${r2(m)}\\times10^{${e}}`
}

function CoulombLab({ p }: { p: Record<string, any> }) {
  const [q1, setQ1] = useState<number>(p.q1 ?? 1)
  const [q2, setQ2] = useState<number>(p.q2 ?? 3)
  const [d, setD] = useState<number>(p.d ?? 0.2)
  const F = (9e9 * Math.abs(q1 * q2) * 1e-12) / (d * d)
  const dist = 90 + d * 330
  const x1 = 260 - dist / 2, x2 = 260 + dist / 2
  const rep = q1 * q2 > 0
  const len = 14 + Math.min(70, Math.log10(1 + F * 5) * 22)
  const sg = (q: number): '+' | '-' => (q >= 0 ? '+' : '-')
  return (
    <div className="lab">
      <Frame h={200}>
        <line x1={x1} y1="100" x2={x2} y2="100" stroke={K.muted} strokeDasharray="4 5" />
        <Charge x={x1} y={100} s={sg(q1)} r={16 + Math.abs(q1) * 1.6} t={`q_1=${q1}\\,\\mu C`} />
        <Charge x={x2} y={100} s={sg(q2)} r={16 + Math.abs(q2) * 1.6} t={`q_2=${q2}\\,\\mu C`} />
        {F > 0 && (rep ? (
          <g>
            <Arr a={[x1 - 38, 100]} b={[x1 - 38 - len, 100]} c={K.mustard} w={5} />
            <Arr a={[x2 + 38, 100]} b={[x2 + 38 + len, 100]} c={K.mustard} w={5} />
          </g>
        ) : (
          <g>
            <Arr a={[x1 + 38, 100]} b={[x1 + 38 + Math.min(len, dist / 2 - 50), 100]} c={K.mustard} w={5} />
            <Arr a={[x2 - 38, 100]} b={[x2 - 38 - Math.min(len, dist / 2 - 50), 100]} c={K.mustard} w={5} />
          </g>
        ))}
        <DimLine x1={x1} x2={x2} y={168} t={`d=${d}\\,m`} />
        <Cap x={260} y={14} w={260} c={rep ? K.coral : K.teal}>{q1 === 0 || q2 === 0 ? 'لا توجد قوة' : rep ? 'تنافر' : 'تجاذب'}</Cap>
      </Frame>
      <div className="sliders">
        <Sl tex="q_1" v={q1} set={setQ1} min={-10} max={10} step={0.5} unit="μC" />
        <Sl tex="q_2" v={q2} set={setQ2} min={-10} max={10} step={0.5} unit="μC" c={K.teal} />
        <Sl tex="d" v={d} set={setD} min={0.1} max={1} step={0.05} unit="m" c={K.navy} />
      </div>
      <Out>
        <M display s={`F=K\\frac{|q_1q_2|}{d^2}=9\\times10^9\\times\\frac{|${q1}\\times10^{-6}\\times${q2}\\times10^{-6}|}{${d}^2}=${sci(F)}\\,N`} />
      </Out>
    </div>
  )
}

function ChangeLab({ p }: { p: Record<string, any> }) {
  const [f0, setF0] = useState<number>(p.f0 ?? 1)
  const [m1, setM1] = useState<number>(p.m1 ?? 3)
  const [m2, setM2] = useState<number>(p.m2 ?? 2)
  const [md, setMd] = useState<number>(p.md ?? 2)
  const k = (m1 * m2) / (md * md)
  const F = f0 * k
  const w = (v: number) => Math.min(380, v * 90)
  return (
    <div className="lab">
      <Frame h={150}>
        <rect x="60" y="28" width={w(f0)} height="26" rx="6" fill={K.coral} stroke={K.ink} strokeWidth="2" />
        <Lbl x={30} y={41} t="F" w={40} c={K.coral} />
        <rect x="60" y="84" width={w(F)} height="26" rx="6" fill={K.mustard} stroke={K.ink} strokeWidth="2" />
        <Lbl x={30} y={97} t="F'" w={40} c={K.mustard} />
        <Lbl x={Math.max(150, 60 + w(f0) + 70)} y={41} t={`${r2(f0)}\\,N`} w={100} c={K.coral} />
        <Lbl x={Math.max(150, 60 + w(F) + 70)} y={97} t={`${r2(F)}\\,N`} w={100} c={K.mustard} />
        <Cap x={260} y={132} w={400}>{F > f0 ? 'القوة الجديدة أكبر من الأصلية' : F < f0 ? 'القوة الجديدة أصغر من الأصلية' : 'القوة لم تتغير'}</Cap>
      </Frame>
      <div className="sliders two">
        <Sl tex="F" v={f0} set={setF0} min={0.1} max={2} step={0.1} unit="N" />
        <Sl tex="\times q_1" v={m1} set={setM1} min={1} max={6} unit="×" c={K.coral} />
        <Sl tex="\times q_2" v={m2} set={setM2} min={1} max={6} unit="×" c={K.teal} />
        <Sl tex="\times d" v={md} set={setMd} min={1} max={6} unit="×" c={K.navy} />
      </div>
      <Out>
        <M display s={`F'=F\\times\\frac{m_1\\,m_2}{m_d^{\\,2}}=${r2(f0)}\\times\\frac{${m1}\\times${m2}}{${md}^2}=${r2(f0)}\\times${r2(k)}=${r2(F)}\\,N`} />
      </Out>
    </div>
  )
}

function ThreeLab({ p }: { p: Record<string, any> }) {
  const [qa, setQa] = useState<number>(p.qa ?? 1)
  const [qb, setQb] = useState<number>(p.qb ?? 2)
  const [qc, setQc] = useState<number>(p.qc ?? -3)
  const [ab, setAb] = useState<number>(p.ab ?? 0.2)
  const [bc, setBc] = useState<number>(p.bc ?? 0.2)
  const fb = (9e9 * Math.abs(qa * qb) * 1e-12) / (ab * ab)
  const fc = (9e9 * Math.abs(qa * qc) * 1e-12) / ((ab + bc) * (ab + bc))
  const sb = qa * qb > 0 ? -1 : 1 // + نحو اليمين
  const sc = qa * qc > 0 ? -1 : 1
  const net = sb * fb + sc * fc
  const dir = (v: number) => (v < 0 ? 'اليسار' : 'اليمين')
  const A = 70, B = A + ab * 440, C = A + (ab + bc) * 440
  const sgn = (q: number): '+' | '-' => (q >= 0 ? '+' : '-')
  const ln = (f: number) => 14 + Math.min(80, f * 38)
  return (
    <div className="lab">
      <Frame h={210}>
        <line x1={30} y1="110" x2={500} y2="110" stroke={K.muted} strokeDasharray="4 5" />
        <Charge x={A} y={110} s={sgn(qa)} r={20} t={`q_A=${qa}`} />
        <Charge x={B} y={110} s={sgn(qb)} r={20} t={`q_B=${qb}`} />
        <Charge x={C} y={110} s={sgn(qc)} r={20} t={`q_C=${qc}`} />
        {fb > 0 && <Arr a={[A, 156]} b={[A + sb * ln(fb), 156]} c={K.coral} w={4} />}
        {fc > 0 && <Arr a={[A, 180]} b={[A + sc * ln(fc), 180]} c={K.teal} w={4} />}
        {Math.abs(net) > 1e-9 && <Arr a={[A, 66]} b={[A + Math.sign(net) * ln(Math.abs(net)), 66]} c={K.mustard} w={5} />}
        <Lbl x={A + 150} y={156} t={`F_{BA}=${sci(fb)}\\,N`} w={160} c={K.coral} size={13} />
        <Lbl x={A + 150} y={180} t={`F_{CA}=${sci(fc)}\\,N`} w={160} c={K.teal} size={13} />
      </Frame>
      <div className="sliders two">
        <Sl tex="q_A" v={qa} set={setQa} min={-5} max={5} step={0.5} unit="μC" />
        <Sl tex="q_B" v={qb} set={setQb} min={-5} max={5} step={0.5} unit="μC" c={K.teal} />
        <Sl tex="q_C" v={qc} set={setQc} min={-5} max={5} step={0.5} unit="μC" c={K.navy} />
        <Sl tex="AB" v={ab} set={setAb} min={0.1} max={0.5} step={0.05} unit="m" c={K.sage} />
        <Sl tex="BC" v={bc} set={setBc} min={0.1} max={0.5} step={0.05} unit="m" c={K.sage} />
      </div>
      <Out>
        <M display s={`F_{BA}=${sci(fb)}\\,N,\\qquad F_{CA}=${sci(fc)}\\,N`} />
        <div className="note">قوة B في A نحو <b>{dir(sb)}</b> — وقوة C في A نحو <b>{dir(sc)}</b>.</div>
        <M display s={`F=\\left|F_{BA}-F_{CA}\\right|=${sci(Math.abs(net))}\\,N`} />
        <div className="note">{Math.abs(net) < 1e-9 ? 'المحصلة صفر.' : <>المحصلة المؤثرة في A نحو <b>{dir(net)}</b>.</>}</div>
      </Out>
    </div>
  )
}

function ElectronsLab({ p }: { p: Record<string, any> }) {
  const [m, setM] = useState<number>(p.m ?? 6.4)
  const [e, setE] = useState<number>(p.exp ?? -8)
  const [pos, setPos] = useState(true)
  const n = (m * Math.pow(10, e)) / 1.6e-19
  const ex = Math.floor(Math.log10(n))
  return (
    <div className="lab">
      <Seg opts={[['p', 'شحنة موجبة +'], ['n', 'شحنة سالبة −']]} v={pos ? 'p' : 'n'} set={(v) => setPos(v === 'p')} />
      <div className="sliders">
        <Sl tex="m" v={m} set={setM} min={0.1} max={9.9} step={0.1} />
        <Sl tex="\text{الأس}" v={e} set={setE} min={-9} max={-5} unit="" c={K.teal} />
      </div>
      <Out>
        <M display s={`q=${pos ? '+' : '-'}${m}\\times10^{${e}}\\,C`} />
        <M display s={`n=\\frac{q}{e}=\\frac{${m}\\times10^{${e}}}{1.6\\times10^{-19}}=${r2(n / Math.pow(10, ex))}\\times10^{${ex}}`} />
        <div className="note">الجسم {pos ? <b>فقد</b> : <b>اكتسب</b>} هذا العدد من الإلكترونات.</div>
      </Out>
    </div>
  )
}

const stepsInfo: Record<string, { t: string; ground?: number }[]> = {
  contact: [
    { t: 'الكرة المعدنية متعادلة، والساق مشحونة بعيدة عنها.' },
    { t: 'نقرّب الساق إلى أن تلامس الكرة: تنتقل الإلكترونات.' },
    { t: 'نُبعد الساق: تبقى الكرة مشحونة بنوع شحنة الساق نفسه.' },
  ],
  induction: [
    { t: 'الكرة متعادلة والساق بعيدة.' },
    { t: 'نقرّب الساق دون لمس: تعيد الإلكترونات توزّعها داخل الكرة.' },
    { t: 'نُبعد الساق: تعود الشحنات إلى توزّعها الأول والكرة متعادلة.' },
  ],
  ground: [
    { t: 'الكرة متعادلة والساق بعيدة.' },
    { t: 'نقرّب الساق دون لمس: ينفصل نوعا الشحنة داخل الكرة.' },
    { t: 'نصل الكرة بالأرض: تنتقل الإلكترونات بين الكرة والأرض.', ground: 1 },
    { t: 'نقطع الأرضي ثم نُبعد الساق: تبقى الكرة مشحونة بعكس شحنة الساق.' },
  ],
}

function ElectrifyLab() {
  const [meth, setMeth] = useState<'contact' | 'induction' | 'ground'>('contact')
  const [neg, setNeg] = useState(true)
  const [step, setStep] = useState(0)
  const info = stepsInfo[meth]
  const st = Math.min(step, info.length - 1)
  // delta: صافي الإلكترونات المضافة للكرة، shift: انزياح الإلكترونات
  let delta = 0, shift = 0, rodX = 10, touching = false
  const s = neg ? -1 : 1
  if (st >= 1) rodX = meth === 'contact' ? 150 : 118
  if (meth === 'contact') {
    touching = st === 1
    if (st === 1) { delta = s < 0 ? 2 : -2; }
    if (st === 2) { delta = s < 0 ? 3 : -3; rodX = 10 }
  } else {
    if (st === 1 || (meth === 'ground' && st === 2)) shift = s < 0 ? 1 : -1 // + نحو الطرف البعيد للإلكترونات إذا الساق سالبة
    if (meth === 'ground' && st === 2) delta = s < 0 ? -3 : 3
    if (meth === 'ground' && st === 3) { delta = s < 0 ? -3 : 3; rodX = 10 }
    if (st === 2 && meth === 'induction') rodX = 10
  }
  const plus = [[-22, -22], [22, -22], [-30, 6], [30, 6], [-12, 30], [14, 32]]
  const minus = [[-10, -30], [26, -8], [-28, -8], [6, 12], [-6, 34], [34, 16], [-34, 18], [4, -10], [18, 28]]
  const baseCount = 6
  const count = Math.max(0, baseCount + delta)
  const total = Math.abs(delta) > 0 ? delta : 0
  const charge = total === 0 ? 'متعادلة' : total > 0 ? 'سالبة' : 'موجبة'
  const bx = 360, by = 110, R = 62
  const rodC = neg ? K.coral : K.teal
  const groundOn = meth === 'ground' && st === 2
  const rodEnd = rodX + 150
  return (
    <div className="lab">
      <Seg opts={[['contact', 'التكهرب باللمس'], ['induction', 'بالتأثير'], ['ground', 'بالتأثير مع التأريض']]} v={meth} set={(v) => { setMeth(v); setStep(0) }} />
      <Seg opts={[['n', 'الساق سالبة −'], ['p', 'الساق موجبة +']]} v={neg ? 'n' : 'p'} set={(v) => setNeg(v === 'n')} />
      <Frame h={230}>
        <rect x={rodX} y={by - 20} width="150" height="40" rx="20" fill={rodC} stroke={K.ink} strokeWidth="2.5" style={{ transition: 'all .5s' }} />
        {[0, 1, 2, 3].map((i) => <text key={i} x={rodX + 32 + i * 28} y={by + 9} textAnchor="middle" fontSize="26" fontWeight="800" fill="#fff" style={{ transition: 'all .5s' }}>{neg ? '−' : '+'}</text>)}
        <circle cx={bx} cy={by} r={R} fill="#cfd9dd" stroke={K.ink} strokeWidth="3" />
        <circle cx={bx - 20} cy={by - 24} r="12" fill="#fff" opacity=".45" />
        {plus.map(([x, y], i) => <text key={'p' + i} x={bx + x} y={by + y + 6} textAnchor="middle" fontSize="18" fontWeight="800" fill={K.coral}>+</text>)}
        {minus.slice(0, count).map(([x, y], i) => (
          <text key={'m' + i} x={bx + x + shift * 22 * (i % 2 === 0 ? 1 : 0.8) + 8} y={by + y + 8} textAnchor="middle" fontSize="20" fontWeight="800" fill={K.teal} style={{ transition: 'all .5s' }}>−</text>
        ))}
        {groundOn && (
          <g>
            <path d={`M${bx} ${by + R} v34 h0`} stroke={K.ink} strokeWidth="3" fill="none" />
            <line x1={bx - 24} y1={by + R + 34} x2={bx + 24} y2={by + R + 34} stroke={K.ink} strokeWidth="3" />
            <line x1={bx - 15} y1={by + R + 42} x2={bx + 15} y2={by + R + 42} stroke={K.ink} strokeWidth="3" />
            <line x1={bx - 7} y1={by + R + 50} x2={bx + 7} y2={by + R + 50} stroke={K.ink} strokeWidth="3" />
            <Arr a={neg ? [bx + 10, by + R] : [bx + 10, by + R + 30]} b={neg ? [bx + 10, by + R + 30] : [bx + 10, by + R]} c={K.mustard} w={3} />
            <Lbl x={bx + 70} y={by + R + 22} t="e^-" w={50} c={K.mustard} />
          </g>
        )}
        {touching && <circle cx={rodEnd} cy={by} r="5" fill={K.mustard} />}
        <Cap x={260} y={18} w={420} c={K.navy}>{`الخطوة ${st + 1} من ${info.length}`}</Cap>
      </Frame>
      <div className="stepper">
        <button disabled={st === 0} onClick={() => setStep(st - 1)}>السابق</button>
        <div className="dots">{info.map((_, i) => <i key={i} className={i === st ? 'on' : ''} />)}</div>
        <button className="next" disabled={st === info.length - 1} onClick={() => setStep(st + 1)}>الخطوة التالية</button>
      </div>
      <Out>
        <div className="note">{info[st].t}</div>
        <div className="note strong">شحنة الكرة الآن: <b>{charge}</b></div>
      </Out>
    </div>
  )
}

function ElectricLab({ p }: { p: Record<string, any> }) {
  const init = p.kind === 'coulomb' ? 'coulomb' : p.kind === 'change' ? 'change' : p.kind === 'three' ? 'three' : p.kind === 'electrify' ? 'electrify' : 'electrons'
  const [t, setT] = useState<string>(init)
  return (
    <div className="lab">
      <Seg opts={[['electrons', 'عدّاد الإلكترونات'], ['electrify', 'طرائق التكهرب'], ['coulomb', 'قانون كولوم'], ['change', 'تغيّر القوة'], ['three', 'ثلاث شحنات']]} v={t as any} set={setT} />
      {t === 'electrons' && <ElectronsLab p={p} />}
      {t === 'electrify' && <ElectrifyLab />}
      {t === 'coulomb' && <CoulombLab p={p.kind === 'coulomb' ? p : {}} />}
      {t === 'change' && <ChangeLab p={p.kind === 'change' ? p : {}} />}
      {t === 'three' && <ThreeLab p={p.kind === 'three' ? p : {}} />}
    </div>
  )
}

function ForcesLab({ p }: { p: Record<string, any> }) {
  const [t, setT] = useState<'line' | 'quad'>(p.kind === 'line' ? 'line' : 'quad')
  return (
    <div className="lab">
      <Seg opts={[['line', 'قوتان على حامل واحد'], ['quad', 'ملعب القوى المتعامدة']]} v={t} set={setT} />
      {t === 'line' ? <LineLab p={p.kind === 'line' ? p : {}} /> : <QuadLab p={p.kind === 'quad' ? p : {}} />}
    </div>
  )
}

export function Lab({ lesson, preset }: { lesson: 0 | 1 | 2; preset: Record<string, any> }) {
  if (lesson === 0) return <ForcesLab p={preset} />
  if (lesson === 1) return <BeamLab p={preset} />
  return <ElectricLab p={preset} />
}
