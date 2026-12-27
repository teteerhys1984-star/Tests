import { useState } from 'react'
import { Arrow, C, Lbl, Pills, Readout, Slider, Stage, Txt } from './common'
import { M, Num, fmt } from '../math'

/* ───────── المسألة 11: الإلكترونات والشحنة ───────── */
export function ElectronsLab() {
  const [a, setA] = useState(5)
  const [lose, setLose] = useState(true)
  const [second, setSecond] = useState(false)
  const cx = 240, cy = 150
  const q = a * 1.6 // ×10^-7
  const net = second ? 0 : lose ? 1 : -1
  const col = net > 0 ? C.mustard : net < 0 ? C.teal : C.muted
  const pos = (i: number, r: number, n = 10) => [cx + r * Math.cos((i / n) * 2 * Math.PI - Math.PI / 2), cy + r * Math.sin((i / n) * 2 * Math.PI - Math.PI / 2)]
  const removed = !second && lose ? a : 0
  const added = !second && !lose ? a : 0
  return (
    <>
      <Stage>
        <circle cx={cx} cy={cy} r="112" fill="#17303f" stroke={col} strokeWidth="4" style={{ filter: net ? `drop-shadow(0 0 12px ${col})` : 'none' }} />
        {Array.from({ length: 10 }, (_, i) => {
          const [x, y] = pos(i, 36, 10)
          return <g key={'p' + i}><circle cx={x} cy={y} r="11" fill={C.orange} /><Txt x={x} y={y + 5} color="#10202b" size={15}>+</Txt></g>
        })}
        {Array.from({ length: 10 }, (_, i) => {
          const [x, y] = pos(i, 82, 10)
          const gone = i < removed
          if (gone) {
            const [gx, gy] = pos(i, 140, 10)
            return <g key={'e' + i}><circle cx={x} cy={y} r="10" fill="none" stroke={C.muted} strokeDasharray="3 3" /><circle cx={gx} cy={gy} r="10" fill={C.teal} opacity=".85" /><Txt x={gx} y={gy + 5} color="#10202b" size={15}>−</Txt></g>
          }
          return <g key={'e' + i}><circle cx={x} cy={y} r="10" fill={C.teal} /><Txt x={x} y={y + 5} color="#10202b" size={15}>−</Txt></g>
        })}
        {Array.from({ length: added }, (_, i) => {
          const [x, y] = pos(i, 108, 10)
          return <g key={'a' + i}><circle cx={x} cy={y} r="9" fill={C.teal} stroke={C.cream} strokeWidth="2" /><Txt x={x} y={y + 5} color="#10202b" size={14}>−</Txt></g>
        })}
        <Txt x="42" y="26" color={C.muted} size={12} anchor="start">كل رمز = 10¹² إلكترون</Txt>
        <rect x="372" y="14" width="96" height="34" rx="17" fill="#10202b" stroke={col} strokeWidth="2" />
        <Txt x="420" y="37" color={col} size={16}>{net > 0 ? '+ موجب' : net < 0 ? '− سالب' : 'متعادل'}</Txt>
      </Stage>
      <div className="controls-grid">
        <Slider tex="n/10^{12}" value={a} min={1} max={10} onChange={setA} color={C.teal} />
      </div>
      <Pills value={lose ? 1 : 0} onChange={(v) => { setLose(!!v); setSecond(false) }} options={[{ v: 1, label: 'فقد إلكترونات' }, { v: 0, label: 'اكتسب إلكترونات' }]} />
      <div className="row"><button className={second ? 'tgl on' : 'tgl'} onClick={() => setSecond(!second)}>ثم {lose ? 'اكتسب' : 'فقد'} العدد نفسه</button></div>
      <Readout rows={[
        { tex: `|q|=n\\times|e|=${a}\\times10^{12}\\times1.6\\times10^{-19}` },
        { tex: `|q|=${fmt(q)}\\times10^{-7}\\ C`, hl: true },
        { tex: second ? `q_f=+${fmt(q)}\\times10^{-7}-${fmt(q)}\\times10^{-7}=0` : `q=${lose ? '+' : '-'}${fmt(q)}\\times10^{-7}\\ C`, hl: true },
      ]} />
    </>
  )
}

/* ───────── المسألة 12: التكهرب ───────── */
const scenes = [
  { name: 'زجاج + حرير', A: 'ساق زجاجية', B: 'قطعة حرير', donor: 0, kind: 'التكهرب بالدلك', colA: '#8fc9d6', colB: '#e8b34d', note: 'الزجاج يفقد إلكترونات فيصبح موجباً، والحرير يكتسبها فيصبح سالباً.' },
  { name: 'بلاستيك + صوف', A: 'ساق بلاستيكية', B: 'قطعة صوف', donor: 1, kind: 'التكهرب بالدلك', colA: '#d96a4a', colB: '#cbb79a', note: 'الصوف يفقد إلكترونات فيصبح موجباً، والبلاستيك يكتسبها فيصبح سالباً.' },
  { name: 'كرة معدنية + ساق سالبة', A: 'ساق بلاستيكية (−)', B: 'كرة معدنية', donor: 0, kind: 'التكهرب باللمس', colA: '#d96a4a', colB: '#aab7c0', note: 'تنتقل إلكترونات من الساق السالبة إلى الكرة المتعادلة فتصبح الكرة سالبة مثلها.' },
]
export function TriboLab() {
  const [i, setI] = useState(0)
  const [done, setDone] = useState(false)
  const s = scenes[i]
  const k = i === 2 ? 2 : 3
  const ctr = [105, 375]
  const don = s.donor, rec = 1 - don
  const prot = i === 2 ? [3, 3] : [5, 5]
  const base = i === 2 ? [6, 3] : [5, 5] // عدد الإلكترونات الابتدائي
  const el = (rowY: number, cxo: number, j: number) => [cxo - 55 + j * 22, rowY]
  const movers = Array.from({ length: k }, (_, j) => {
    const slot = base[don] - 1 - j
    const [sx, sy] = el(150, ctr[don], slot)
    const [tx, ty] = el(186, ctr[rec], j)
    return { sx, sy, dx: tx - sx, dy: ty - sy }
  })
  const eNow = [base[0], base[1]]
  if (done) { eNow[don] -= k; eNow[rec] += k }
  const sign = (idx: number) => { const n = prot[idx] - eNow[idx]; return n === 0 ? 'متعادل' : n > 0 ? 'موجب (+)' : 'سالب (−)' }
  return (
    <>
      <Pills value={i} onChange={(v) => { setI(v); setDone(false) }} options={scenes.map((x, j) => ({ v: j, label: x.name }))} />
      <Stage>
        {[0, 1].map((idx) => (
          <g key={idx}>
            <rect x={ctr[idx] - 80} y="78" width="160" height="138" rx="14" fill={idx === 0 ? s.colA : s.colB} opacity=".22" stroke={idx === 0 ? s.colA : s.colB} strokeWidth="2.5" />
            <Txt x={ctr[idx]} y="68" color={C.cream} size={14}>{idx === 0 ? s.A : s.B}</Txt>
            {Array.from({ length: prot[idx] }, (_, j) => <g key={j}><circle cx={ctr[idx] - 55 + j * 22} cy="112" r="9" fill={C.orange} /><Txt x={ctr[idx] - 55 + j * 22} y="117" color="#10202b" size={14}>+</Txt></g>)}
            {Array.from({ length: base[idx] }, (_, j) => {
              if (idx === don && j >= base[idx] - k) return null
              const [x, y] = el(150, ctr[idx], j)
              return <g key={j}><circle cx={x} cy={y} r="9" fill={C.teal} /><Txt x={x} y={y + 5} color="#10202b" size={14}>−</Txt></g>
            })}
            <Txt x={ctr[idx]} y="240" color={C.mustard} size={14}>الشحنة: {sign(idx)}</Txt>
          </g>
        ))}
        {movers.map((m, j) => (
          <g key={j} style={{ transform: done ? `translate(${m.dx}px,${m.dy}px)` : 'none', transition: `transform 1.1s ease ${j * 0.15}s` }}>
            <circle cx={m.sx} cy={m.sy} r="9" fill={C.teal} stroke={C.cream} strokeWidth="1.5" />
            <Txt x={m.sx} y={m.sy + 5} color="#10202b" size={14}>−</Txt>
          </g>
        ))}
        {!done && <Arrow x1={ctr[don] + (don ? -90 : 90)} y1={30} x2={ctr[rec] + (don ? 90 : -90)} y2={30} color={C.mustard} w={2.5} dash="6 5" />}
        <Txt x="240" y="14" color={C.muted} size={12}>اتجاه انتقال الإلكترونات</Txt>
        <Txt x="240" y="276" color={C.cream} size={14}>{s.kind}</Txt>
      </Stage>
      <div className="row"><button className="tgl on" onClick={() => setDone(!done)}>{done ? 'أعد الحالة الابتدائية' : i === 2 ? 'قرّب الكرة من الساق ولامسها' : 'ابدأ الدلك'}</button></div>
      <p className="note">{done ? s.note : 'اضغط الزر وراقب انتقال الإلكترونات (السالبة) فقط. البروتونات داخل النواة ثابتة.'}</p>
      <div className="series">
        <span>يميل لفقد الإلكترونات (+)</span>
        <b>زجاج</b><i>›</i><b>صوف</b><i>›</i><b>حرير</b><i>›</i><b>بلاستيك</b>
        <span>يميل لاكتسابها (−)</span>
      </div>
    </>
  )
}

/* ───────── المسألة 13: كولوم ───────── */
export function CoulombLab() {
  const [q1, setQ1] = useState(4)
  const [q2, setQ2] = useState(-6)
  const [d, setD] = useState(30)
  const Fn = (dd: number) => (9e9 * Math.abs(q1 * q2) * 1e-12) / (dd / 100) ** 2
  const F = Fn(d)
  const attract = q1 * q2 < 0
  const x1 = 70, x2 = 70 + d * 3.3
  const al = Math.min(70, 14 + 24 * Math.log10(1 + F * 4))
  const colOf = (q: number) => (q >= 0 ? C.orange : C.teal)
  const Fmax = Math.max(Fn(10), 1e-9)
  const gx = (dd: number) => 60 + ((dd - 10) / 90) * 380, gy = (f: number) => 285 - (f / Fmax) * 130
  const path = Array.from({ length: 46 }, (_, i) => 10 + i * 2).map((dd, i) => `${i ? 'L' : 'M'} ${gx(dd)} ${gy(Fn(dd))}`).join(' ')
  const sgn = (n: number) => (n >= 0 ? '+' : '')
  return (
    <>
      <Stage>
        <line x1={x1} x2={x2} y1="62" y2="62" stroke={C.muted} strokeDasharray="4 5" />
        <Txt x={(x1 + x2) / 2} y="100" color={C.muted} size={12}>d = {d} cm</Txt>
        {[[x1, q1], [x2, q2]].map(([x, q], i) => <g key={i}><circle cx={x} cy="62" r={14 + Math.min(10, Math.abs(q))} fill={colOf(q)} stroke={C.cream} strokeWidth="2" /><Txt x={x} y="68" color="#10202b" size={18}>{q >= 0 ? '+' : '−'}</Txt></g>)}
        {F > 0 && <>
          <Arrow x1={x1} y1={62} x2={attract ? x1 + al : x1 - al} y2={62} color={C.mustard} />
          <Arrow x1={x2} y1={62} x2={attract ? x2 - al : x2 + al} y2={62} color={C.mustard} />
        </>}
        <Txt x="240" y="22" color={C.cream} size={15}>{attract ? 'تجاذب' : q1 * q2 > 0 ? 'تنافر' : 'لا قوة'}</Txt>
        {/* منحنى F-d */}
        <line x1="60" x2="450" y1="285" y2="285" stroke={C.line} />
        <line x1="60" x2="60" y1="140" y2="285" stroke={C.line} />
        <path d={path} fill="none" stroke={C.teal} strokeWidth="2.5" />
        <line x1={gx(d)} x2={gx(d)} y1={gy(F)} y2="285" stroke={C.mustard} strokeDasharray="3 4" />
        <circle cx={gx(d)} cy={gy(F)} r="6" fill={C.mustard} />
        <Txt x="455" y="298" size={11} anchor="end">d (cm)</Txt>
        <Txt x="66" y="136" size={11} anchor="start">F (N)</Txt>
        <Txt x="240" y="136" size={12} color={C.muted}>F ∝ 1/d²</Txt>
      </Stage>
      <div className="controls-grid">
        <Slider tex="q_1" value={q1} min={-10} max={10} step={0.5} onChange={setQ1} unit="μC" color={C.orange} />
        <Slider tex="q_2" value={q2} min={-10} max={10} step={0.5} onChange={setQ2} unit="μC" color={C.teal} />
        <Slider tex="d" value={d} min={10} max={100} onChange={setD} unit="cm" />
      </div>
      <div className="row"><button className="tgl" onClick={() => setD(30)}>d = 30</button><button className="tgl" onClick={() => setD(60)}>ضاعف: d = 60</button></div>
      <Readout rows={[
        { tex: `q_1=${sgn(q1)}${fmt(q1)}\\times10^{-6}\\ C\\ ,\\ \\ q_2=${sgn(q2)}${fmt(q2)}\\times10^{-6}\\ C\\ ,\\ \\ d=${fmt(d / 100)}\\ m` },
        { tex: `F=K\\dfrac{|q_1q_2|}{d^2}=\\dfrac{9\\times10^{9}\\times${fmt(Math.abs(q1 * q2))}\\times10^{-12}}{(${fmt(d / 100)})^2}` },
        { tex: `F=${fmt(F, 4)}\\ N`, hl: true },
      ]} />
    </>
  )
}

/* ───────── المسألة 14: العوامل ───────── */
const tex = (v: number) => (v === 0.5 ? '\\frac12' : v === 0.25 ? '\\frac14' : String(v))
function frac(x: number): [number, number] {
  for (let d = 1; d <= 64; d++) { const n = Math.round(x * d); if (Math.abs(n / d - x) < 1e-9) return [n, d] }
  return [Math.round(x * 100), 100]
}
export function FactorLab() {
  const [a, setA] = useState(3)
  const [b, setB] = useState(0.5)
  const [c, setC] = useState(2)
  const ratio = (a * b) / (c * c)
  const F1 = 0.8, F2 = F1 * ratio
  const [n, dn] = frac(ratio)
  const opts = (vs: number[]) => vs.map((v) => ({ v, label: <M t={tex(v)} /> }))
  const mx = Math.max(F1, F2)
  const bar = (f: number) => (f / mx) * 150
  const pair = (y: number, sa: number, sb: number, dd: number, col: number, label: string) => {
    const x1 = 90, x2 = 90 + dd * 70
    return (
      <g>
        <line x1={x1} x2={x2} y1={y} y2={y} stroke={C.muted} strokeDasharray="4 4" />
        <circle cx={x1} cy={y} r={10 + sa * 6} fill={C.orange} opacity={col} />
        <circle cx={x2} cy={y} r={10 + sb * 6} fill={C.teal} opacity={col} />
        <Txt x="26" y={y + 5} color={C.cream} size={13}>{label}</Txt>
      </g>
    )
  }
  return (
    <>
      <Stage vb="0 0 480 250">
        {pair(40, 1, 1, 1, 1, 'قبل')}
        {pair(100, a, b, c, 1, 'بعد')}
        <Txt x="26" y="150" color={C.muted} size={12} anchor="start">القوة (N)</Txt>
        <rect x="90" y="160" width={bar(F1)} height="20" rx="4" fill={C.orange} />
        <Txt x={96 + bar(F1)} y="175" color={C.cream} anchor="start" size={13}>F₁ = {fmt(F1)}</Txt>
        <rect x="90" y="195" width={Math.max(2, bar(F2))} height="20" rx="4" fill={C.mustard} />
        <Txt x={96 + bar(F2)} y="210" color={C.cream} anchor="start" size={13}>F₂ = {fmt(F2, 4)}</Txt>
      </Stage>
      <div className="factor-pick"><span><M t="q_1" /></span><Pills value={a} onChange={setA} options={opts([0.5, 1, 2, 3, 4])} /></div>
      <div className="factor-pick"><span><M t="q_2" /></span><Pills value={b} onChange={setB} options={opts([0.5, 1, 2, 3, 4])} /></div>
      <div className="factor-pick"><span><M t="d" /></span><Pills value={c} onChange={setC} options={opts([0.5, 1, 2, 3, 4])} /></div>
      <Readout rows={[
        { tex: `\\dfrac{F_2}{F_1}=\\dfrac{${tex(a)}\\times${tex(b)}}{(${tex(c)})^2}=${dn === 1 ? n : `\\dfrac{${n}}{${dn}}`}`, hl: true },
        { tex: `F_2=${fmt(F1)}\\times${fmt(ratio, 4)}=${fmt(F2, 4)}\\ N` },
      ]} />
      <p className="note">{ratio === 1 ? 'القوة لم تتغير.' : <>القوة أصبحت {ratio < 1 ? 'أصغر' : 'أكبر'} بنسبة <Num v={fmt(Math.abs(1 - ratio) * 100, 1) + '%'} /> من قيمتها الأصلية.</>}</p>
    </>
  )
}

/* ───────── المسألة 15: ثلاث شحنات ───────── */
export function ThreeChargeLab() {
  const [qA, setQA] = useState(2)
  const [qB, setQB] = useState(3)
  const [qC, setQC] = useState(-4)
  const [ab, setAB] = useState(20)
  const [bc, setBC] = useState(30)
  const K = 9e9
  const f = (q1: number, q2: number, d: number) => (K * Math.abs(q1 * q2) * 1e-12) / (d / 100) ** 2
  const fb = f(qA, qB, ab), fc = f(qA, qC, ab + bc)
  const dirB = qA * qB === 0 ? 0 : qA * qB > 0 ? -1 : 1
  const dirC = qA * qC === 0 ? 0 : qA * qC > 0 ? -1 : 1
  const net = dirB * fb + dirC * fc
  const mx = Math.max(fb, fc, Math.abs(net), 1e-9)
  const L = (v: number) => (Math.abs(v) / mx) * 110
  const span = 280, s = span / (ab + bc)
  const xa = 150, xb = xa + ab * s, xc = xa + (ab + bc) * s
  const col = (q: number) => (q > 0 ? C.orange : q < 0 ? C.teal : C.muted)
  const ch = (x: number, q: number, n: string) => (
    <g>
      <circle cx={x} cy="225" r="19" fill={col(q)} stroke={C.cream} strokeWidth="2" />
      <Txt x={x} y="231" color="#10202b" size={18}>{q > 0 ? '+' : q < 0 ? '−' : '0'}</Txt>
      <Lbl x={x} y="200" s="q" sub={n} />
    </g>
  )
  const word = (v: number) => (v > 0 ? 'نحو اليمين' : v < 0 ? 'نحو اليسار' : 'معدومة')
  return (
    <>
      <Stage>
        <line x1={xa} x2={xc} y1="225" y2="225" stroke={C.muted} strokeDasharray="4 5" />
        <line x1={xa} x2={xa} y1="60" y2="205" stroke={C.line} strokeDasharray="3 4" />
        <Arrow x1={xa} y1={60} x2={xa + dirB * L(fb)} y2={60} color={C.orange} />
        <Lbl x={xa + dirB * L(fb) + (dirB >= 0 ? 8 : -8)} y={52} s="F" sub="AB" anchor={dirB >= 0 ? 'start' : 'end'} color={C.orange} size={16} />
        <Arrow x1={xa} y1={105} x2={xa + dirC * L(fc)} y2={105} color={C.teal} />
        <Lbl x={xa + dirC * L(fc) + (dirC >= 0 ? 8 : -8)} y={97} s="F" sub="AC" anchor={dirC >= 0 ? 'start' : 'end'} color={C.teal} size={16} />
        {Math.abs(net) > 1e-9 && <Arrow x1={xa} y1={150} x2={xa + Math.sign(net) * L(net)} y2={150} color={C.mustard} w={6} />}
        <Lbl x={xa + Math.sign(net) * L(net) + (net >= 0 ? 10 : -10)} y="145" s="F" anchor={net >= 0 ? 'start' : 'end'} color={C.mustard} size={21} />
        {ch(xa, qA, 'A')}{ch(xb, qB, 'B')}{ch(xc, qC, 'C')}
        <Txt x={(xa + xb) / 2} y="268" size={12}>{ab} cm</Txt>
        <Txt x={(xb + xc) / 2} y="268" size={12}>{bc} cm</Txt>
        <Txt x="20" y="24" anchor="start" size={12} color={C.muted}>القوى المؤثرة في الشحنة اليسرى</Txt>
      </Stage>
      <div className="controls-grid">
        <Slider tex="q_A" value={qA} min={-8} max={8} onChange={setQA} unit="μC" color={col(qA)} />
        <Slider tex="q_B" value={qB} min={-8} max={8} onChange={setQB} unit="μC" color={col(qB)} />
        <Slider tex="q_C" value={qC} min={-8} max={8} onChange={setQC} unit="μC" color={col(qC)} />
        <Slider tex="AB" value={ab} min={10} max={60} onChange={setAB} unit="cm" />
        <Slider tex="BC" value={bc} min={10} max={60} onChange={setBC} unit="cm" />
      </div>
      <Readout rows={[
        { tex: `F_{AB}=${fmt(fb, 3)}\\ N` },
        { tex: `F_{AC}=${fmt(fc, 3)}\\ N\\ \\ (AC=${ab + bc}\\ cm)` },
        { tex: `F=${fmt(Math.abs(net), 3)}\\ N`, hl: true },
      ]} />
      <p className="note">من B: {word(dirB * fb)} — من C: {word(dirC * fc)} — المحصلة {word(net)}.</p>
    </>
  )
}
