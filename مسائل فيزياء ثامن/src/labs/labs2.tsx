import { useState } from 'react'
import { Arrow, C, Lbl, Pills, Readout, Slider, Stage, Txt } from './common'
import { M, fmt } from '../math'

/* ───────── القوى المتوازية: 6 و7 و8 و10 ───────── */
function calc(F1: number, F2: number, L: number, same: boolean) {
  const s2 = same ? F2 : -F2
  const R = F1 + s2
  const couple = Math.abs(R) < 1e-9
  const x = couple ? NaN : (s2 * L) / R // بعد الحامل عن F1 (يمين موجب)
  return { R, couple, x, d1: Math.abs(x), d2: Math.abs(x - L) }
}

export function ParallelLab({ f1 = 25, f2 = 35, L = 100, same: s0 = true, lock = false, compare = false }: { f1?: number; f2?: number; L?: number; same?: boolean; lock?: boolean; compare?: boolean }) {
  const [F1, setF1] = useState(f1)
  const [F2, setF2] = useState(f2)
  const [len, setLen] = useState(L)
  const [same, setSame] = useState(s0)
  const { R, couple, x, d1, d2 } = calc(F1, F2, len, same)
  const pts = [0, len, couple ? 0 : x]
  const mn = Math.min(...pts), mx = Math.max(...pts)
  const X = (c: number) => 50 + ((c - mn) / (mx - mn || 1)) * 380
  const by = 150
  const al = (f: number) => 14 + f * 0.75
  const dirDown2 = same
  const force = (xp: number, f: number, down: boolean, color: string, sub: string, w = 3.5) => {
    const l = al(f)
    const y0 = down ? by - l : by + l
    return (
      <g key={sub}>
        <Arrow x1={xp} y1={y0} x2={xp} y2={by} color={color} w={w} />
        <Lbl x={xp + 12} y={down ? y0 + 4 : y0 + 4} s="F" sub={sub} color={color} anchor="start" size={sub === '' ? 22 : 17} />
      </g>
    )
  }
  const resDown = R >= 0
  const outside = !couple && (x < -1e-9 || x > len + 1e-9)
  return (
    <>
      <Stage>
        {outside && <line x1={X(mn)} x2={X(mx)} y1={by} y2={by} stroke={C.muted} strokeDasharray="5 5" />}
        <rect x={X(0)} y={by - 7} width={X(len) - X(0)} height="14" rx="3" fill="#3a5266" stroke={C.cream} strokeWidth="1.2" />
        {force(X(0), F1, true, C.orange, '1')}
        {force(X(len), F2, dirDown2, C.teal, '2')}
        {!couple && <>
          <line x1={X(x)} x2={X(x)} y1="34" y2="268" stroke={C.mustard} strokeDasharray="3 5" opacity=".7" />
          {force(X(x), Math.abs(R), resDown, C.mustard, '', 6)}
        </>}
        {/* خطوط الأبعاد */}
        {!couple && <>
          <line x1={X(0)} x2={X(x)} y1="238" y2="238" stroke={C.orange} strokeWidth="2" />
          <Txt x={(X(0) + X(x)) / 2} y="254" color={C.orange}>d₁ = {fmt(d1, 2)} cm</Txt>
          <line x1={X(len)} x2={X(x)} y1="270" y2="270" stroke={C.teal} strokeWidth="2" />
          <Txt x={(X(len) + X(x)) / 2} y="286" color={C.teal}>d₂ = {fmt(d2, 2)} cm</Txt>
        </>}
        {couple && <Txt x="240" y="40" color={C.brick} size={15}>قوتان متساويتان ومتعاكستان: لا محصلة (ازدواج يُدير الجسم)</Txt>}
      </Stage>
      <div className="controls-grid">
        <Slider tex="F_1" value={F1} min={5} max={100} onChange={setF1} unit="N" color={C.orange} />
        <Slider tex="F_2" value={F2} min={5} max={100} onChange={setF2} unit="N" color={C.teal} />
        <Slider tex="L" value={len} min={20} max={150} onChange={setLen} unit="cm" />
      </div>
      {!lock && <Pills value={same ? 1 : 0} onChange={(v) => setSame(!!v)} options={[{ v: 1, label: 'بالجهة نفسها' }, { v: 0, label: 'متعاكستان' }]} />}
      <Readout rows={couple ? [{ tex: `F=F_1-F_2=0` }] : [
        { tex: same ? `F=F_1+F_2=${fmt(F1)}+${fmt(F2)}=${fmt(R)}\\ N` : `F=\\left|F_1-F_2\\right|=${fmt(Math.abs(R))}\\ N`, hl: true },
        { tex: `d_1=${fmt(d1, 2)}\\ cm\\ ,\\ \\ d_2=${fmt(d2, 2)}\\ cm` },
        { tex: `F_1d_1=${fmt(F1 * d1, 1)}\\ ,\\ \\ F_2d_2=${fmt(F2 * d2, 1)}`, hl: true },
      ]} />
      {!couple && <p className="note">جهة المحصلة: جهة {Math.abs(F1) >= F2 || same ? (same ? 'القوتين' : 'F₁ (الأكبر)') : 'F₂ (الأكبر)'} — حاملها {outside ? 'خارج الحاملين وأقرب إلى القوة الأكبر' : 'بين الحاملين وأقرب إلى القوة الأكبر'}.</p>}
      {compare && <Compare F1={F1} F2={F2} L={len} />}
    </>
  )
}

function Compare({ F1, F2, L }: { F1: number; F2: number; L: number }) {
  const a = calc(F1, F2, L, true), b = calc(F1, F2, L, false)
  const dir = F2 > F1 ? 'جهة F₂' : F2 < F1 ? 'جهة F₁' : '—'
  return (
    <div className="scroll">
      <table className="mini">
        <thead><tr><th>وجه المقارنة</th><th>الجهة نفسها</th><th>متعاكستان</th></tr></thead>
        <tbody>
          <tr><td>الشدة</td><td><M t={`${fmt(a.R)}\\ N`} /></td><td><M t={`${fmt(Math.abs(b.R))}\\ N`} /></td></tr>
          <tr><td>الجهة</td><td>جهة القوتين</td><td>{dir}</td></tr>
          <tr><td>الحامل</td><td>بين الحاملين</td><td>{b.couple ? '—' : 'خارجهما'}</td></tr>
          <tr><td>بعده عن F₁</td><td><M t={`${fmt(a.d1, 1)}\\ cm`} /></td><td>{b.couple ? '—' : <M t={`${fmt(b.d1, 1)}\\ cm`} />}</td></tr>
        </tbody>
      </table>
    </div>
  )
}

/* ───────── المسألة 9: الاتزان ───────── */
export function BalanceLab() {
  const [F1, setF1] = useState(40)
  const [F2, setF2] = useState(80)
  const [Ln, setLn] = useState(120)
  const [c0, setC] = useState(60)
  const c = Math.min(c0, Ln)
  const T = F2 * (Ln - c) - F1 * c
  const ok = Math.abs(T) <= (F1 + F2) * 0.5
  const ang = ok ? 0 : Math.max(-10, Math.min(10, (T / ((F1 + F2) * Ln)) * 60))
  const x0 = 60, W = 360
  const X = (v: number) => x0 + (v / Ln) * W
  const cx = X(c), by = 150
  const ideal = Math.round((F2 * Ln) / (F1 + F2))
  const box = (xp: number, f: number, col: string, sub: string) => (
    <g>
      <line x1={xp} x2={xp} y1={by + 6} y2={by + 40} stroke={C.muted} />
      <rect x={xp - 24} y={by + 40} width="48" height={22 + f * 0.25} rx="5" fill={col} stroke="#1c2b36" strokeWidth="2" />
      <Txt x={xp} y={by + 58} color="#10202b" size={13}>{f} N</Txt>
      <Lbl x={xp} y={by + 40 + 22 + f * 0.25 + 18} s="F" sub={sub} color={col} />
    </g>
  )
  return (
    <>
      <Stage vb="0 0 480 300">
        {/* ربيعة */}
        <rect x={cx - 26} y="14" width="52" height="46" rx="8" fill="#22384a" stroke={C.mustard} strokeWidth="2" />
        <Txt x={cx} y="43" color={C.cream} size={16}>{F1 + F2} N</Txt>
        <path d={`M ${cx} 60 l 8 7 l -16 7 l 16 7 l -16 7 l 16 7 l -8 7`} fill="none" stroke={C.mustard} strokeWidth="2" />
        <line x1={cx} x2={cx} y1="106" y2={by} stroke={C.mustard} strokeWidth="2" />
        <g transform={`rotate(${ang} ${cx} ${by})`} style={{ transition: 'transform .35s' }}>
          <rect x={x0 - 8} y={by - 6} width={W + 16} height="12" rx="3" fill="#3a5266" stroke={C.cream} />
          {box(x0, F1, C.orange, '1')}
          {box(x0 + W, F2, C.teal, '2')}
        </g>
        <circle cx={cx} cy={by} r="7" fill={ok ? C.teal : C.mustard} stroke="#10202b" strokeWidth="2" />
        <Lbl x={cx + 14} y="100" s="C" anchor="start" color={C.mustard} />
        <Txt x="240" y="292" color={ok ? C.teal : C.brick} size={15}>{ok ? '✓ المسطرة أفقية ومتوازنة' : T > 0 ? 'الطرف الأيمن (F₂) يهبط' : 'الطرف الأيسر (F₁) يهبط'}</Txt>
      </Stage>
      <div className="controls-grid">
        <Slider tex="d_1" value={c} min={0} max={Ln} onChange={setC} unit="cm" color={C.mustard} />
        <Slider tex="F_1" value={F1} min={10} max={100} onChange={setF1} unit="N" color={C.orange} />
        <Slider tex="F_2" value={F2} min={10} max={100} onChange={setF2} unit="N" color={C.teal} />
        <Slider tex="L" value={Ln} min={60} max={160} step={10} onChange={setLn} unit="cm" />
      </div>
      <div className="row"><button className="tgl" onClick={() => setC(ideal)}>أرِني نقطة التوازن</button></div>
      <Readout rows={[
        { tex: `F_3=F_1+F_2=${F1}+${F2}=${F1 + F2}\\ N`, hl: true },
        { tex: `d_1=${c}\\ cm\\ ,\\ \\ d_2=${Ln - c}\\ cm` },
        { tex: `F_1d_1=${F1 * c}\\ ,\\ \\ F_2d_2=${F2 * (Ln - c)}`, hl: ok },
      ]} />
    </>
  )
}
