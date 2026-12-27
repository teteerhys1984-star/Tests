import { useState } from 'react'
import { Arrow, C, Lbl, Pills, Readout, Slider, Stage, Txt, deg, rad } from './common'
import { Num, fmt } from '../math'

/* ───────── المسألة 1: مقياس الرسم ───────── */
export function ScaleLab() {
  const [l1, setL1] = useState(4)
  const [l2, setL2] = useState(6)
  const [S, setS] = useState(5)
  const [same, setSame] = useState(true)
  const px = 24
  const ox = same ? 36 : 240
  const f1 = l1 * S, f2 = l2 * S
  const sgn2 = same ? 1 : -1
  const net = f1 + sgn2 * f2 // موجب = يمين
  const ticks = Array.from({ length: 21 }, (_, i) => i)
  return (
    <>
      <Stage>
        {/* مسطرة */}
        <rect x="14" y="252" width="452" height="30" rx="4" fill="#22384a" stroke={C.line} />
        {(same ? ticks : ticks.flatMap((i) => (i ? [i, -i] : [0]))).map((i) => (
          <g key={i}>
            <line x1={ox + i * px} x2={ox + i * px} y1="252" y2={i % 2 ? 264 : 270} stroke={C.mustard} strokeWidth="1.2" />
            {i % 2 === 0 && <Txt x={ox + i * px} y="280" size={10}>{Math.abs(i)}</Txt>}
          </g>
        ))}
        <Txt x="452" y="246" size={10} anchor="end">cm</Txt>
        <line x1={ox} x2={ox} y1="20" y2="252" stroke={C.muted} strokeDasharray="4 4" />
        <Lbl x={ox} y="18" s="O" />
        <Arrow x1={ox} y1={62} x2={ox + l1 * px} y2={62} color={C.orange} />
        <Lbl x={ox + l1 * px + 8} y="48" s="F" sub="1" anchor="start" color={C.orange} />
        <Txt x={ox + (l1 * px) / 2} y="86" size={12} color={C.orange}>{l1} cm → {fmt(f1)} N</Txt>
        <Arrow x1={ox} y1={130} x2={ox + sgn2 * l2 * px} y2={130} color={C.teal} />
        <Lbl x={ox + sgn2 * l2 * px + (same ? 8 : -8)} y="116" s="F" sub="2" anchor={same ? 'start' : 'end'} color={C.teal} />
        <Txt x={ox + (sgn2 * l2 * px) / 2} y="154" size={12} color={C.teal}>{l2} cm → {fmt(f2)} N</Txt>
        <Arrow x1={ox} y1={206} x2={ox + (net / S) * px} y2={206} color={C.mustard} w={6} />
        <Lbl x={ox + (net / S) * px + (net >= 0 ? 8 : -8)} y="196" s="F" anchor={net >= 0 ? 'start' : 'end'} color={C.mustard} size={20} />
        <Txt x={ox + (net / S) * px / 2} y="230" size={12} color={C.mustard}>{fmt(Math.abs(net))} N</Txt>
      </Stage>
      <div className="controls-grid">
        <Slider tex="L_1" value={l1} min={1} max={8} onChange={setL1} unit="cm" color={C.orange} />
        <Slider tex="L_2" value={l2} min={1} max={8} onChange={setL2} unit="cm" color={C.teal} />
        <Slider tex="S" value={S} min={1} max={10} onChange={setS} unit="N/cm" />
      </div>
      <Pills value={same ? 1 : 0} onChange={(v) => setSame(!!v)} options={[{ v: 1, label: 'بالجهة نفسها' }, { v: 0, label: 'جهة F₂ معكوسة' }]} />
      <Readout rows={[
        { tex: `F_1=${l1}\\times${S}=${fmt(f1)}\\ N` },
        { tex: `F_2=${l2}\\times${S}=${fmt(f2)}\\ N` },
        { tex: same ? `F=${fmt(f1)}+${fmt(f2)}=${fmt(f1 + f2)}\\ N` : `F=\\left|${fmt(f1)}-${fmt(f2)}\\right|=${fmt(Math.abs(net))}\\ N`, hl: true },
      ]} />
      {!same && <p className="note">{net === 0 ? 'القوتان متساويتان: المحصلة معدومة.' : `الجهة: نحو ${net > 0 ? 'اليمين (جهة F₁)' : 'اليسار (جهة F₂)'} لأنها جهة القوة الأكبر.`}</p>}
    </>
  )
}

/* ───────── المسألتان 2 و 5: مختبر المتجهات ───────── */
type VF = { sub: string; angle: number; v: number; max: number; color: string }
export function VectorLab({ init, balance = false }: { init: VF[]; balance?: boolean }) {
  const [vals, setVals] = useState(init.map((f) => f.v))
  const [chain, setChain] = useState(true)
  const [show4, setShow4] = useState(false)
  const ox = 235, oy = 200, s = 1.25
  const vs = init.map((f, i) => ({ x: vals[i] * Math.cos(rad(f.angle)), y: vals[i] * Math.sin(rad(f.angle)) }))
  const sx = vs.reduce((a, v) => a + v.x, 0), sy = vs.reduce((a, v) => a + v.y, 0)
  const F = Math.hypot(sx, sy)
  const acute = deg(Math.atan2(Math.abs(sy), Math.abs(sx)))
  const P = (x: number, y: number) => [ox + x * s, oy - y * s]
  const [tx, ty] = P(sx, sy)
  const rA = 38
  const aStart = [ox + (sx >= 0 ? rA : -rA), oy]
  const aEnd = [ox + (rA * Math.abs(sx)) / (F || 1) * (sx >= 0 ? 1 : -1), oy - (rA * sy) / (F || 1)]
  const sweep = (sx >= 0) === (sy >= 0) ? 0 : 1
  let cx = 0, cy = 0
  const ghosts = vs.map((v, i) => {
    const [a, b] = P(cx, cy)
    cx += v.x; cy += v.y
    const [c, d] = P(cx, cy)
    return i === 0 ? null : <Arrow key={i} x1={a} y1={b} x2={c} y2={d} color={init[i].color} w={2} dash="5 4" />
  })
  const dirs = [sy > 0.01 ? 'الأعلى' : sy < -0.01 ? 'الأسفل' : '', sx > 0.01 ? 'اليمين' : sx < -0.01 ? 'اليسار' : ''].filter(Boolean)
  return (
    <>
      <Stage vb="0 0 470 300">
        <line x1="10" x2="460" y1={oy} y2={oy} stroke={C.line} />
        <line x1={ox} x2={ox} y1="8" y2="292" stroke={C.line} />
        {chain && ghosts}
        {F > 0.5 && <path d={`M ${aStart[0]} ${aStart[1]} A ${rA} ${rA} 0 0 ${sweep} ${aEnd[0]} ${aEnd[1]}`} fill="none" stroke={C.cream} strokeWidth="1.5" />}
        {vs.map((v, i) => { const [x, y] = P(v.x, v.y); return <g key={i}><Arrow x1={ox} y1={oy} x2={x} y2={y} color={init[i].color} /><Lbl x={x + (v.x < 0 ? -12 : 12)} y={y - 8} s="F" sub={String(i + 1)} color={init[i].color} anchor={v.x < 0 ? 'end' : 'start'} /></g> })}
        {F > 0.5 && <Arrow x1={ox} y1={oy} x2={tx} y2={ty} color={C.mustard} w={5.5} />}
        {F > 0.5 && <Lbl x={tx + (sx >= 0 ? 10 : -10)} y={ty + (sy >= 0 ? -10 : 18)} s="F" size={22} color={C.mustard} anchor={sx >= 0 ? 'start' : 'end'} />}
        {balance && show4 && F > 0.5 && <><Arrow x1={ox} y1={oy} x2={ox - sx * s} y2={oy + sy * s} color={C.brick} w={4.5} dash="9 5" /><Lbl x={ox - sx * s + (sx > 0 ? -10 : 10)} y={oy + sy * s + 18} s="F" sub="4" color={C.brick} anchor={sx > 0 ? 'end' : 'start'} size={20} /></>}
        <circle cx={ox} cy={oy} r="5" fill={C.cream} />
        <Lbl x={ox - 14} y={oy + 20} s="O" />
      </Stage>
      <div className="controls-grid">
        {init.map((f, i) => <Slider key={i} tex={`F_${i + 1}`} value={vals[i]} min={0} max={f.max} onChange={(v) => setVals(vals.map((x, k) => (k === i ? v : x)))} unit="N" color={f.color} />)}
      </div>
      <div className="row">
        <button className={chain ? 'tgl on' : 'tgl'} onClick={() => setChain(!chain)}>رسم رأس-بذيل</button>
        {balance && <button className={show4 ? 'tgl on' : 'tgl'} onClick={() => setShow4(!show4)}>أظهر قوة الاتزان F₄</button>}
      </div>
      <Readout rows={[
        { tex: `F_x=${vs.map((v) => fmt(v.x, 2)).join('+').replace(/\+-/g, '-')}=${fmt(sx, 2)}\\ N` },
        { tex: `F_y=${vs.map((v) => fmt(v.y, 2)).filter((_, i) => Math.abs(vs[i].y) > 1e-9).join('+') || '0'}=${fmt(sy, 2)}\\ N` },
        { tex: `F=\\sqrt{(${fmt(sx, 2)})^2+(${fmt(sy, 2)})^2}=${fmt(F, 2)}\\ N`, hl: true },
        { tex: `\\theta=\\tan^{-1}\\dfrac{${fmt(Math.abs(sy), 2)}}{${fmt(Math.abs(sx), 2)}}=${fmt(acute, 2)}^\\circ` },
        ...(balance && show4 ? [{ tex: `F_4=${fmt(F, 2)}\\ N\\ ,\\ F+F_4=0` }] : []),
      ]} />
      <p className="note">المحصلة تتجه نحو {dirs.join(' و') || '—'}، وزاويتها <Num v={fmt(acute, 2) + '°'} /> مع الاتجاه الأفقي {sx >= 0 ? 'الموجب' : 'السالب'}.</p>
    </>
  )
}

/* ───────── المسألة 3: المركبات ───────── */
export function ComponentLab() {
  const [F, setF] = useState(100)
  const [th, setTh] = useState(37)
  const book = th === 37
  const cs = book ? 0.8 : Math.cos(rad(th)), sn = book ? 0.6 : Math.sin(rad(th))
  const fx = F * cs, fy = F * sn
  const s = 1.5, ox = 60, oy = 262
  const tx = ox + fx * s, ty = oy - fy * s
  const r = 46
  return (
    <>
      <Stage>
        <line x1={ox} x2="470" y1={oy} y2={oy} stroke={C.line} />
        <line x1={ox} x2={ox} y1="10" y2={oy} stroke={C.line} />
        <line x1={tx} x2={tx} y1={oy} y2={ty} stroke={C.mustard} strokeDasharray="5 4" />
        <line x1={ox} x2={tx} y1={ty} y2={ty} stroke={C.teal} strokeDasharray="5 4" />
        <path d={`M ${ox + r} ${oy} A ${r} ${r} 0 0 0 ${ox + r * cs} ${oy - r * sn}`} fill="none" stroke={C.cream} strokeWidth="1.6" />
        <Lbl x={ox + r + 12} y={oy - 8} s="θ" size={17} anchor="start" />
        {fx > 14 && fy > 14 && <path d={`M ${tx - 12} ${oy} V ${oy - 12} H ${tx}`} fill="none" stroke={C.cream} />}
        <Arrow x1={ox} y1={oy} x2={tx} y2={oy} color={C.teal} w={4} />
        <Arrow x1={tx} y1={oy} x2={tx} y2={ty} color={C.mustard} w={4} />
        <Arrow x1={ox} y1={oy} x2={tx} y2={ty} color={C.orange} w={5} />
        <Lbl x={(ox + tx) / 2} y={oy + 18 > 290 ? 290 : oy + 18} s="F" sub="x" color={C.teal} />
        <Lbl x={tx + 14} y={(oy + ty) / 2} s="F" sub="y" color={C.mustard} anchor="start" />
        <Lbl x={(ox + tx) / 2 - 12} y={(oy + ty) / 2 - 10} s="F" size={22} color={C.orange} anchor="end" />
      </Stage>
      <div className="controls-grid">
        <Slider tex="F" value={F} min={20} max={160} step={5} onChange={setF} unit="N" color={C.orange} />
        <Slider tex="\theta" value={th} min={0} max={90} onChange={setTh} unit="°" />
      </div>
      <Pills value={th} onChange={setTh} options={[30, 37, 45, 53, 60].map((v) => ({ v, label: `${v}°` }))} />
      <Readout rows={[
        { tex: `F_x=F\\cos\\theta=${fmt(F)}\\times${fmt(cs, 3)}=${fmt(fx, 2)}\\ N`, hl: true },
        { tex: `F_y=F\\sin\\theta=${fmt(F)}\\times${fmt(sn, 3)}=${fmt(fy, 2)}\\ N`, hl: true },
        { tex: `\\sqrt{F_x^2+F_y^2}=${fmt(Math.hypot(fx, fy), 2)}\\ N\\ =F` },
      ]} />
      <p className="note">{book ? 'عند 37° نستعمل قيم الكتاب التقريبية: جا = 0.6 وجتا = 0.8.' : 'لاحظ: كل مركبة أصغر من القوة الأصلية دائماً، ومجموعهما الاتجاهي يعيد القوة الأصلية.'}</p>
    </>
  )
}

/* ───────── المسألة 4: المستوى المائل ───────── */
export function InclineLab() {
  const [W, setW] = useState(100)
  const [th, setTh] = useState(30)
  const [P, setP] = useState(50)
  const H = 300, ax = 40, ay = 268, k = 0.85
  const c = th === 30 ? 0.866 : Math.cos(rad(th)), sn = th === 30 ? 0.5 : Math.sin(rad(th))
  const bx = ax + H * Math.cos(rad(th)), by = ay - H * Math.sin(rad(th))
  const t = 190
  const px = ax + t * Math.cos(rad(th)), py = ay - t * Math.sin(rad(th))
  const cx = px - 22 * Math.sin(rad(th)), cy = py - 22 * Math.cos(rad(th))
  const wpar = W * sn, wperp = W * c
  const net = P - wpar
  const status = Math.abs(net) < 0.01 ? 'متزن على امتداد المستوى' : net > 0 ? 'ينزلق نحو أعلى المستوى' : 'ينزلق نحو أسفل المستوى'
  return (
    <>
      <Stage>
        <polygon points={`${ax},${ay} ${bx},${ay} ${bx},${by}`} fill="#1b3446" stroke={C.teal} strokeWidth="2" />
        <path d={`M ${ax + 46} ${ay} A 46 46 0 0 0 ${ax + 46 * Math.cos(rad(th))} ${ay - 46 * Math.sin(rad(th))}`} fill="none" stroke={C.cream} />
        <Lbl x={ax + 60} y={ay - 6} s="θ" anchor="start" />
        <Arrow x1={cx} y1={cy} x2={cx} y2={cy + k * W} color={C.brick} w={3} dash="7 5" />
        <Lbl x={cx + 10} y={cy + k * W} s="W" color={C.brick} anchor="start" size={19} />
        <g transform={`translate(${px},${py}) rotate(${-th})`}>
          <rect x="-30" y="-44" width="60" height="44" rx="4" fill={C.mustard} stroke="#7b5a1c" strokeWidth="2" />
          <Arrow x1={0} y1={-22} x2={-k * wpar} y2={-22} color={C.orange} w={4} />
          <Arrow x1={0} y1={-22} x2={0} y2={-22 + k * wperp} color={C.teal} w={4} />
          {P > 0 && <Arrow x1={0} y1={-22} x2={k * P} y2={-22} color={C.cream} w={4} />}
        </g>
        <Txt x="400" y="30" size={12} anchor="end" color={C.orange}>W∥ ← أسفل المستوى</Txt>
        <Txt x="400" y="48" size={12} anchor="end" color={C.teal}>W⊥ ← داخل المستوى</Txt>
        <Txt x="400" y="66" size={12} anchor="end" color={C.cream}>قوة خارجية ← أعلى المستوى</Txt>
      </Stage>
      <div className="controls-grid">
        <Slider tex="W" value={W} min={20} max={150} step={5} onChange={setW} unit="N" color={C.brick} />
        <Slider tex="\theta" value={th} min={0} max={60} onChange={setTh} unit="°" />
        <Slider tex="P" value={P} min={0} max={150} step={5} onChange={setP} unit="N" color={C.cream} />
      </div>
      <Readout rows={[
        { tex: `W_{\\parallel}=W\\sin\\theta=${fmt(W)}\\times${fmt(sn, 3)}=${fmt(wpar, 2)}\\ N`, hl: true },
        { tex: `W_{\\perp}=W\\cos\\theta=${fmt(W)}\\times${fmt(c, 3)}=${fmt(wperp, 2)}\\ N`, hl: true },
        { tex: `F=P-W_{\\parallel}=${fmt(P)}-${fmt(wpar, 2)}=${fmt(net, 2)}\\ N` },
      ]} />
      <p className="note">الحالة: {status}.</p>
    </>
  )
}
