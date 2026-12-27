import { useState, type ReactNode } from 'react'
import { Atom, FlaskConical, RotateCcw, Sparkles, Zap, Scale, Dices } from 'lucide-react'
import { Tex, Rich, matches } from './math'
import { Frame, Arrow, Lbl, Txt, Charge, BeamFig, C } from './diagrams'
import { lessons } from './questions'
import type { LabSpec } from './solutions'

const fmt = (n: number, d = 2) => String(Number(n.toFixed(d)))

function Slider({ label, v, set, min, max, step = 1, unit = '' }: { label: string; v: number; set: (n: number) => void; min: number; max: number; step?: number; unit?: string }) {
  return (
    <div className="ctl">
      <span>
        <Tex s={label} />
      </span>
      <input type="range" min={min} max={max} step={step} value={v} onChange={(e) => set(Number(e.target.value))} aria-label={label} />
      <span className="val">
        {fmt(v)} {unit}
      </span>
    </div>
  )
}

function Seg<T extends string>({ value, set, items }: { value: T; set: (v: T) => void; items: [T, string][] }) {
  return (
    <div className="seg">
      {items.map(([k, t]) => (
        <button key={k} className={value === k ? 'current' : ''} onClick={() => set(k)}>
          {t}
        </button>
      ))}
    </div>
  )
}

/* ======================= 1) القوى المتلاقية ======================= */
export function PerpLab({ init }: { init?: { a: number; b: number } }) {
  const [a, setA] = useState(init?.a ?? 60)
  const [b, setB] = useState(init?.b ?? 80)
  const [mode, setMode] = useState<'perp' | 'same' | 'opp'>('perp')
  const hyp = Math.sqrt(a * a + b * b)
  const F = mode === 'perp' ? hyp : mode === 'same' ? a + b : Math.abs(a - b)
  const lo = Math.abs(a - b), hi = a + b
  const triple = mode === 'perp' && a > 0 && b > 0 && Number.isInteger(hyp)
  let eq = ''
  if (mode === 'perp') eq = `F=\\sqrt{F_1^2+F_2^2}=\\sqrt{${a}^2+${b}^2}=\\sqrt{${a * a + b * b}}${Number.isInteger(hyp) ? '=' + hyp : '\\approx' + fmt(hyp)}\\un{N}`
  if (mode === 'same') eq = `F=F_1+F_2=${a}+${b}=${a + b}\\un{N}`
  if (mode === 'opp') eq = `F=|F_1-F_2|=|${a}-${b}|=${Math.abs(a - b)}\\un{N}`

  const s1 = Math.min(2.6, 200 / Math.max(a, 1), 150 / Math.max(b, 1))
  const s2 = Math.min(3, 140 / Math.max(a + b, 1))
  const s3 = Math.min(2.2, 140 / Math.max(a, b, 1))
  const ox = 110, oy = 205
  return (
    <div className="lab">
      <h3>
        <Atom size={20} /> مختبر القوى المتلاقية
      </h3>
      <Seg value={mode} set={setMode} items={[['perp', 'متعامدتان'], ['same', 'على حامل واحد · بالجهة نفسها'], ['opp', 'على حامل واحد · متعاكستان']]} />
      <Frame h={240}>
        {mode === 'perp' && (
          <g>
            <path d={`M${ox + a * s1} ${oy}V${oy - b * s1}H${ox}`} stroke={C.g} strokeDasharray="5 4" fill="none" />
            <path d={`M${ox} ${oy - 12}h12v12`} stroke={C.c} strokeOpacity=".7" fill="none" />
            {a > 0 && <Arrow x1={ox} y1={oy} x2={ox + a * s1} y2={oy} color={C.a} />}
            {b > 0 && <Arrow x1={ox} y1={oy} x2={ox} y2={oy - b * s1} color={C.b} />}
            {a > 0 && b > 0 && <Arrow x1={ox} y1={oy} x2={ox + a * s1} y2={oy - b * s1} color={C.f} w={3.8} />}
            <circle cx={ox} cy={oy} r="4.5" fill={C.c} />
            <Lbl x={ox + (a * s1) / 2} y={oy + 20} s={`F_1=${a}\\un{N}`} color={C.a} />
            <Lbl x={ox - 54} y={oy - (b * s1) / 2} s={`F_2=${b}\\un{N}`} color={C.b} w={100} />
            <Lbl x={ox + a * s1 + 42} y={oy - b * s1 - 8} s={`F=${fmt(hyp, 1)}\\un{N}`} color={C.f} w={96} />
          </g>
        )}
        {mode !== 'perp' && (
          <g>
            <rect x="170" y="62" width="60" height="76" rx="10" fill="#1d3a46" stroke={C.c} strokeWidth="2" />
            <Txt x={200} y={106} s="الجسم" color={C.c} size={13} />
            {mode === 'same' ? (
              <>
                {a > 0 && <Arrow x1={230} y1={84} x2={230 + a * s2} y2={84} color={C.a} />}
                {b > 0 && <Arrow x1={230} y1={118} x2={230 + b * s2} y2={118} color={C.b} />}
                <Lbl x={230 + a * s2 + 4} y={70} s={`F_1=${a}`} color={C.a} w={76} />
                <Lbl x={230 + b * s2 + 4} y={134} s={`F_2=${b}`} color={C.b} w={76} />
                {F > 0 && <Arrow x1={230} y1={176} x2={230 + F * s2} y2={176} color={C.f} w={4} />}
                <Lbl x={230 + (F * s2) / 2} y={199} s={`F=${a + b}\\un{N}`} color={C.f} w={110} />
              </>
            ) : (
              <>
                {a > 0 && <Arrow x1={230} y1={100} x2={230 + a * s3} y2={100} color={C.a} />}
                {b > 0 && <Arrow x1={170} y1={100} x2={170 - b * s3} y2={100} color={C.b} />}
                <Lbl x={230 + (a * s3) / 2} y={80} s={`F_1=${a}`} color={C.a} w={76} />
                <Lbl x={170 - (b * s3) / 2} y={80} s={`F_2=${b}`} color={C.b} w={76} />
                {F > 0 && (a > b ? <Arrow x1={230} y1={176} x2={230 + F * s3} y2={176} color={C.f} w={4} /> : <Arrow x1={170} y1={176} x2={170 - F * s3} y2={176} color={C.f} w={4} />)}
                <Lbl x={a > b ? 230 + (F * s3) / 2 : 170 - (F * s3) / 2} y={199} s={`F=${Math.abs(a - b)}\\un{N}`} color={C.f} w={110} />
              </>
            )}
          </g>
        )}
      </Frame>
      <Slider label="F_1" v={a} set={setA} min={0} max={150} unit="N" />
      <Slider label="F_2" v={b} set={setB} min={0} max={150} unit="N" />
      <div className="scoreboard">
        <Tex s={eq} display />
        <Tex s={`${fmt(lo, 1)}\\;\\le\\;F\\;\\le\\;${fmt(hi, 1)}\\quad\\Rightarrow\\quad ${fmt(lo, 1)}\\le${fmt(F, 2)}\\le${fmt(hi, 1)}\\;\\checkmark`} display />
      </div>
      <p className="note-line">
        {triple ? (
          <>
            <b>ثلاثية فيثاغورية!</b> الأعداد <Tex s={`${a},\\,${b},\\,${hyp}`} /> أعداد صحيحة: لا حاجة لآلة حاسبة.
          </>
        ) : mode === 'opp' ? (
          <>المحصلة بجهة القوة {a === b ? 'لا توجد: القوتان متزنتان (F=0)' : a > b ? 'الأولى (الأكبر)' : 'الثانية (الأكبر)'}.</>
        ) : mode === 'same' ? (
          <>القوتان تتجمعان لأنهما على حامل واحد وبالجهة نفسها.</>
        ) : (
          <>جرّب قيماً تعطي ثلاثية صحيحة مثل <Tex s="30,\,40,\,50" /> أو <Tex s="50,\,120,\,130" /> ، لاحظ أن المحصلة تقع دائماً بين الصغرى والعظمى.</>
        )}
      </p>
    </div>
  )
}

/* ======================= 2) القوى المتوازية ======================= */
type FS = { m: number; dir: 1 | -1; p: number }
const presets: Record<string, FS[]> = {
  '7': [{ m: 20, dir: 1, p: 0 }, { m: 40, dir: 1, p: 90 }],
  '8': [{ m: 180, dir: 1, p: 0 }, { m: 120, dir: -1, p: 50 }],
  '9': [{ m: 10, dir: 1, p: 0 }, { m: 20, dir: 1, p: 40 }, { m: 30, dir: 1, p: 100 }],
}
export function BeamLab({ init = '7' }: { init?: '7' | '8' | '9' }) {
  const [pre, setPre] = useState<string>(init)
  const [fs, setFs] = useState<FS[]>(presets[init])
  const pick = (k: string) => {
    setPre(k)
    setFs(presets[k].map((f) => ({ ...f })))
  }
  const upd = (i: number, patch: Partial<FS>) => setFs(fs.map((f, j) => (j === i ? { ...f, ...patch } : f)))
  const addThird = () => setFs([...fs, { m: 30, dir: 1, p: 100 }])
  const S = fs.map((f) => f.m * f.dir)
  const F = S.reduce((s, v) => s + v, 0)
  const M = fs.reduce((s, f) => s + f.m * f.dir * f.p, 0)
  const couple = Math.abs(F) < 1e-9
  const x = couple ? 0 : M / F
  const colors = [C.a, C.b, '#e8e0c8']
  const sg = (f: FS, i: number) => (i === 0 ? (f.dir > 0 ? '' : '-') : f.dir > 0 ? '+' : '-')
  const symF = fs.map((f, i) => sg(f, i) + `F_${i + 1}`).join('')
  const numF = fs.map((f, i) => sg(f, i) + f.m).join('')
  const numM = fs.map((f, i) => sg(f, i) + `${f.m}\\times${f.p}`).join('')
  const same = fs.every((f) => f.dir === fs[0].dir)
  const ps = fs.map((f) => f.p)
  const inside = !couple && x >= Math.min(...ps) && x <= Math.max(...ps)
  const biggest = fs.reduce((bi, f, i) => (f.m > fs[bi].m ? i : bi), 0)
  const near = fs.reduce((bi, f, i) => (Math.abs(f.p - x) < Math.abs(fs[bi].p - x) ? i : bi), 0)
  return (
    <div className="lab">
      <h3>
        <Scale size={20} /> مختبر الساق والعزوم
      </h3>
      <Seg value={pre} set={pick} items={[['7', 'نمط: جهة واحدة'], ['8', 'نمط: متعاكستان'], ['9', 'نمط: ثلاث قوى']]} />
      <BeamFig
        dims={fs.length > 1}
        forces={fs.map((f, i) => ({ pos: f.p, mag: f.m, dir: f.dir > 0 ? 'down' : 'up', label: `F_${i + 1}=${f.m}\\un{N}`, color: colors[i] }))}
        res={couple ? undefined : { pos: Math.max(-300, Math.min(450, x)), mag: Math.abs(F), dir: F > 0 ? 'down' : 'up', label: `F=${fmt(Math.abs(F), 1)}\\un{N}` }}
      />
      {fs.map((f, i) => (
        <div key={i} style={{ borderTop: i ? '1px dashed #2f4d59' : 0, paddingTop: i ? 6 : 0 }}>
          <Slider label={`F_${i + 1}`} v={f.m} set={(m) => upd(i, { m })} min={5} max={200} step={5} unit="N" />
          <Slider label={`p_${i + 1}`} v={f.p} set={(p) => upd(i, { p })} min={0} max={120} step={5} unit="cm" />
          <div className="seg" style={{ margin: '2px 0 6px' }}>
            <button className={f.dir > 0 ? 'current' : ''} onClick={() => upd(i, { dir: 1 })}>↓ للأسفل</button>
            <button className={f.dir < 0 ? 'current' : ''} onClick={() => upd(i, { dir: -1 })}>↑ للأعلى</button>
          </div>
        </div>
      ))}
      {fs.length < 3 && pre !== '8' && (
        <div className="seg">
          <button onClick={addThird}>+ أضف قوة ثالثة</button>
        </div>
      )}
      <div className="scoreboard">
        <Tex s={`F=${symF}=${numF}=${F}\\un{N}`} display />
        {couple ? (
          <Tex s={`F=0`} display />
        ) : (
          <Tex s={`x=\\frac{\\sum F_ip_i}{F}=\\frac{${numM}}{${F}}=${fmt(x)}\\un{cm}`} display />
        )}
      </div>
      <p className="note-line">
        {couple ? (
          <>المحصلة صفر لكن القوتين على حاملين مختلفين: تنتج <b>مزدوجة</b> تُدير الساق ولا يوجد حامل للمحصلة.</>
        ) : same ? (
          <>القوى بجهة واحدة: حامل المحصلة <b>{inside ? 'داخل' : 'خارج'}</b> المجال وأقرب إلى حامل <Tex s={`F_${near + 1}`} /> (بعده {fmt(Math.abs(fs[near].p - x))} cm).</>
        ) : (
          <>قوتان متعاكستان: حامل المحصلة <b>{inside ? 'داخل' : 'خارج'}</b> المسافة بينهما، من جهة القوة الأكبر <Tex s={`F_${biggest + 1}`} /> .</>
        )}{' '}
        الموضع <Tex s="x" /> مقيس من النقطة <Tex s="A" /> (الصفر) على يسار الساق.
      </p>
    </div>
  )
}

/* ======================= 3) قانون كولوم ======================= */
export function CoulombLab({ init }: { init?: { q1: number; q2: number; d: number } }) {
  const [q1, setQ1] = useState(init?.q1 ?? 3)
  const [q2, setQ2] = useState(init?.q2 ?? 4)
  const [d, setD] = useState(init?.d ?? 0.2)
  const K = 9e9
  const F = (K * Math.abs(q1 * q2) * 1e-12) / (d * d)
  const kind = q1 === 0 || q2 === 0 ? 'none' : q1 * q2 > 0 ? 'repel' : 'attract'
  const x1 = 200 - 30 - (d / 1) * 130, x2 = 200 + 30 + (d / 1) * 130
  const len = Math.min(64, 14 + 14 * Math.log10(1 + F * 4))
  const r = (q: number) => 12 + Math.min(16, Math.abs(q) * 1.6)
  const bars = [1, 1 / 4, 1 / 9]
  return (
    <div className="lab">
      <h3>
        <Zap size={20} /> مختبر قانون كولوم
      </h3>
      <Frame h={178}>
        <line x1={x1} y1="80" x2={x2} y2="80" stroke={C.g} strokeDasharray="4 5" />
        {q1 !== 0 && <Charge x={x1} y={80} sign={q1 > 0 ? '+' : '-'} r={r(q1)} />}
        {q2 !== 0 && <Charge x={x2} y={80} sign={q2 > 0 ? '+' : '-'} r={r(q2)} />}
        {q1 === 0 && <circle cx={x1} cy={80} r="12" fill="none" stroke={C.g} strokeDasharray="3 3" />}
        {q2 === 0 && <circle cx={x2} cy={80} r="12" fill="none" stroke={C.g} strokeDasharray="3 3" />}
        {kind === 'repel' && (
          <>
            <Arrow x1={x1 - r(q1) - 6} y1={80} x2={x1 - r(q1) - 6 - len} y2={80} color={C.f} w={3.6} />
            <Arrow x1={x2 + r(q2) + 6} y1={80} x2={x2 + r(q2) + 6 + len} y2={80} color={C.f} w={3.6} />
          </>
        )}
        {kind === 'attract' && (
          <>
            <Arrow x1={x1 + r(q1) + 6} y1={80} x2={x1 + r(q1) + 6 + Math.min(len, (x2 - x1) / 2 - r(q1) - 12)} y2={80} color={C.f} w={3.6} />
            <Arrow x1={x2 - r(q2) - 6} y1={80} x2={x2 - r(q2) - 6 - Math.min(len, (x2 - x1) / 2 - r(q2) - 12)} y2={80} color={C.f} w={3.6} />
          </>
        )}
        <Lbl x={x1} y={30} s={`q_1=${q1 > 0 ? '+' : ''}${fmt(q1, 1)}\\mC`} color={C.a} w={120} />
        <Lbl x={x2} y={30} s={`q_2=${q2 > 0 ? '+' : ''}${fmt(q2, 1)}\\mC`} color={C.b} w={120} />
        <g stroke={C.g} strokeWidth="1.5">
          <line x1={x1} y1="128" x2={x2} y2="128" />
          <line x1={x1} y1="122" x2={x1} y2="134" />
          <line x1={x2} y1="122" x2={x2} y2="134" />
        </g>
        <Lbl x={200} y={150} s={`d=${fmt(d)}\\un{m}`} color={C.c} />
      </Frame>
      <Slider label="q_1" v={q1} set={setQ1} min={-8} max={8} step={0.5} unit="μC" />
      <Slider label="q_2" v={q2} set={setQ2} min={-8} max={8} step={0.5} unit="μC" />
      <Slider label="d" v={d} set={setD} min={0.1} max={1} step={0.05} unit="m" />
      <div className="scoreboard">
        <Tex s={`F=K\\frac{|q_1q_2|}{d^2}=9\\times10^{9}\\times\\frac{|${fmt(q1, 1)}\\times10^{-6}\\times${fmt(q2, 1)}\\times10^{-6}|}{${fmt(d)}^2}=${fmt(F, 3)}\\un{N}`} display />
      </div>
      <p className="note-line">
        {kind === 'none' ? 'إحدى الشحنتين معدومة: لا توجد قوة كهربائية.' : kind === 'repel' ? <><b>تنافر</b>: الشحنتان من النوع نفسه.</> : <><b>تجاذب</b>: الشحنتان مختلفتان في النوع.</>} القوة تتناسب عكسياً مع <b>مربع</b> المسافة:
      </p>
      <Frame h={132}>
        {bars.map((v, i) => (
          <g key={i}>
            <rect x={70 + i * 100} y={100 - v * 70} width="60" height={v * 70} rx="6" fill={[C.f, C.a, C.b][i]} opacity=".9" />
            <Lbl x={100 + i * 100} y={110 - v * 70 - 8 > 10 ? 100 - v * 70 - 12 : 14} s={`${fmt(F * v, 3)}\\un{N}`} w={90} size={13} />
            <Lbl x={100 + i * 100} y={116} s={['d', '2d', '3d'][i]} color={C.c} w={50} />
          </g>
        ))}
      </Frame>
    </div>
  )
}

/* ======================= 4) عامل التغيّر ======================= */
const factors = [1 / 3, 1 / 2, 1, 2, 3, 4]
const ftex = (v: number) => (v === 1 / 3 ? '\\tfrac13' : v === 1 / 2 ? '\\tfrac12' : String(v))
export function ScaleLab({ init }: { init?: { a: number; b: number; c: number } }) {
  const idx = (v: number) => Math.max(0, factors.findIndex((f) => Math.abs(f - v) < 1e-9))
  const [ia, setA] = useState(idx(init?.a ?? 2))
  const [ib, setB] = useState(idx(init?.b ?? 0.5))
  const [ic, setC] = useState(idx(init?.c ?? 0.5))
  const [F0, setF0] = useState(2.4)
  const a = factors[ia], b = factors[ib], c = factors[ic]
  const ratio = (a * b) / (c * c)
  const F1 = F0 * ratio
  const hBar = (v: number) => Math.max(6, Math.min(120, v * 40))
  return (
    <div className="lab">
      <h3>
        <Sparkles size={20} /> مختبر «ماذا يحدث للقوة؟»
      </h3>
      <Frame h={170}>
        <rect x="90" y={150 - hBar(1)} width="70" height={hBar(1)} rx="8" fill={C.a} />
        <rect x="240" y={150 - hBar(ratio)} width="70" height={hBar(ratio)} rx="8" fill={ratio >= 1 ? C.f : C.b} />
        <Lbl x={125} y={150 - hBar(1) - 14} s={`F=${fmt(F0, 1)}\\un{N}`} color={C.a} w={110} />
        <Lbl x={275} y={Math.max(14, 150 - hBar(ratio) - 14)} s={`F'=${fmt(F1, 2)}\\un{N}`} color={ratio >= 1 ? C.f : C.b} w={120} />
        <Txt x={125} y={166} s="قبل" color={C.c} />
        <Txt x={275} y={166} s="بعد" color={C.c} />
      </Frame>
      {(
        [
          ['a', 'q_1 \\times', ia, setA, factors],
          ['b', 'q_2 \\times', ib, setB, factors],
          ['c', 'd \\times', ic, setC, factors],
        ] as const
      ).map(([k, lab, i, set]) => (
        <div className="ctl" key={k}>
          <span><Tex s={lab} /></span>
          <input type="range" min={0} max={factors.length - 1} step={1} value={i} onChange={(e) => set(Number(e.target.value))} aria-label={k} />
          <span className="val"><Tex s={ftex(factors[i])} /></span>
        </div>
      ))}
      <Slider label="F" v={F0} set={setF0} min={0.5} max={10} step={0.1} unit="N" />
      <div className="scoreboard">
        <Tex s={`\\frac{F'}{F}=\\frac{a\\times b}{c^2}=\\frac{${ftex(a)}\\times${ftex(b)}}{(${ftex(c)})^2}=${fmt(ratio, 3)}`} display />
        <Tex s={`F'=${fmt(ratio, 3)}\\times${fmt(F0, 1)}=${fmt(F1, 3)}\\un{N}`} display />
      </div>
      <p className="note-line">
        {Math.abs(ratio - 1) < 1e-9 ? 'القوة لم تتغير.' : ratio > 1 ? <>القوة <b>ازدادت</b> {fmt(ratio, 2)} مرة.</> : <>القوة <b>نقصت</b> إلى {fmt(ratio, 3)} من قيمتها.</>} تذكّر: المسافة تدخل <b>مربّعة</b> ، والشحنتان تدخلان <b>ضرباً</b>.
      </p>
    </div>
  )
}

/* ======================= 5) نقل الإلكترونات ======================= */
export function ElectronLab({ init }: { init?: { n: number } }) {
  const [n, setN] = useState(init?.n ?? 3)
  const q = n * 1.6e-7
  const plus = 6, minus = 6 - n
  const dots: ReactNode[] = []
  for (let i = 0; i < plus; i++) dots.push(<g key={'p' + i}><circle cx={90 + (i % 6) * 44} cy={64} r="14" fill="#3a2d13" stroke={C.a} strokeWidth="2.5" /><Lbl x={90 + (i % 6) * 44} y={64} s="+" color={C.a} w={30} size={16} /></g>)
  for (let i = 0; i < Math.max(0, minus); i++) dots.push(<g key={'m' + i}><circle cx={90 + (i % 6) * 44} cy={112 + Math.floor(i / 6) * 0} r="14" fill="#12302b" stroke={C.b} strokeWidth="2.5" /><Lbl x={90 + (i % 6) * 44} y={112} s="-" color={C.b} w={30} size={16} /></g>)
  for (let i = 6; i < minus; i++) dots.push(<g key={'x' + i}><circle cx={90 + (i - 6) * 44} cy={146} r="11" fill="#12302b" stroke={C.b} strokeWidth="2" /></g>)
  return (
    <div className="lab">
      <h3>
        <FlaskConical size={20} /> مختبر الشحنة والإلكترونات
      </h3>
      <Frame h={190}>
        <rect x="52" y="30" width="296" height="140" rx="26" fill="#1d3a46" stroke={n > 0 ? C.a : n < 0 ? C.b : C.c} strokeWidth="3" />
        {dots}
        <Txt x={200} y={22} s={n > 0 ? 'جسم موجب الشحنة' : n < 0 ? 'جسم سالب الشحنة' : 'جسم متعادل'} color={C.c} size={13.5} />
      </Frame>
      <div className="ctl">
        <span><Tex s="n" /></span>
        <input type="range" min={-5} max={5} step={1} value={n} onChange={(e) => setN(Number(e.target.value))} aria-label="n" />
        <span className="val"><Tex s={`${n}\\times10^{12}`} /></span>
      </div>
      <p className="note-line">
        القيمة الموجبة = فقد <Tex s="n" /> إلكتروناً · السالبة = اكتساب إلكترونات (الوحدة: <Tex s="10^{12}" /> إلكترون).
      </p>
      <div className="scoreboard">
        <Tex s={`q=n\\,e=${n}\\times10^{12}\\times1.6\\times10^{-19}=${n > 0 ? '+' : ''}${fmt(Math.abs(q) * 1e7, 2)}\\times10^{-7}\\un{C}`.replace('=+0.00\\times10^{-7}', '=0').replace('=0.00\\times10^{-7}', '=0')} display />
      </div>
      <button style={{ marginTop: 8 }} onClick={() => setN(0)}>
        <RotateCcw size={16} /> أعد الجسم إلى التعادل
      </button>
    </div>
  )
}

export function LabHost({ spec }: { spec: LabSpec }) {
  switch (spec.k) {
    case 'perp': return <PerpLab init={{ a: spec.a, b: spec.b }} />
    case 'beam': return <BeamLab init={spec.p} />
    case 'coulomb': return <CoulombLab init={spec} />
    case 'scale': return <ScaleLab init={spec} />
    case 'electron': return <ElectronLab init={spec} />
  }
}

/* ======================= تحديات سريعة ======================= */
type Item = { q: string; ans: number; sol: string }
const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)]
const gens: (() => Item)[] = [
  () => {
    const t = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]])
    const k = pick([1, 2, 3, 4, 5, 10].filter((k) => t[2] * k <= 200))
    return {
      q: `قوتان متلاقيتان متعامدتان: $F_1=${t[0] * k}\\un{N}$ و $F_2=${t[1] * k}\\un{N}$. احسب شدة المحصلة $F$ (بالنيوتن).`,
      ans: t[2] * k,
      sol: `F=\\sqrt{${t[0] * k}^2+${t[1] * k}^2}=\\sqrt{${(t[0] * k) ** 2 + (t[1] * k) ** 2}}=${t[2] * k}\\un{N}`,
    }
  },
  () => {
    const [p, q] = pick([[1, 2], [1, 3], [2, 3], [1, 4]])
    const u = pick([10, 20]), t = pick([10, 20, 30])
    const F1 = u * p, F2 = u * q, d = (p + q) * t, x = q * t
    return {
      q: `قوتان متوازيتان وبالجهة نفسها: $F_1=${F1}\\un{N}$ و $F_2=${F2}\\un{N}$ والمسافة بين حاملَيهما $d=${d}\\un{cm}$. احسب بعد حامل المحصلة عن حامل $F_1$ (بالسنتيمتر).`,
      ans: x,
      sol: `x=\\frac{F_2\\,d}{F_1+F_2}=\\frac{${F2}\\times${d}}{${F1 + F2}}=${x}\\un{cm}`,
    }
  },
  () => {
    const a = pick([2, 3, 4, 0.5]), b = pick([1, 2, 0.5, 3]), c = pick([2, 3, 0.5])
    const r = (a * b) / (c * c)
    const t = (v: number) => (v === 0.5 ? '\\tfrac12' : String(v))
    return {
      q: `ضُرِبت الشحنة الأولى في $${t(a)}$ والثانية في $${t(b)}$ وضُربت المسافة بينهما في $${t(c)}$. فكم مرة تصبح القوة الكهربائية قياساً إلى قيمتها الأصلية؟ (اكتب العدد أو الكسر)`,
      ans: r,
      sol: `\\frac{F'}{F}=\\frac{${t(a)}\\times${t(b)}}{(${t(c)})^2}=${fmt(r, 3)}`,
    }
  },
]
function Challenge({ g }: { g: number }) {
  const [item, setItem] = useState<Item>(() => gens[g]())
  const [val, setVal] = useState('')
  const [res, setRes] = useState<null | boolean>(null)
  const next = () => {
    setItem(gens[g]())
    setVal('')
    setRes(null)
  }
  return (
    <div className="challenge">
      <h3>
        <Dices size={20} /> تحدّي سريع (أسئلة متجددة)
      </h3>
      <div className="q">
        <Rich s={item.q} />
      </div>
      <div className="row">
        <input dir="ltr" value={val} onChange={(e) => { setVal(e.target.value); setRes(null) }} placeholder="الجواب" onKeyDown={(e) => e.key === 'Enter' && setRes(matches(val, [item.ans]))} aria-label="الجواب" />
        <button className="primary" onClick={() => setRes(matches(val, [item.ans]))}>تحقق</button>
        <button onClick={next}><RotateCcw size={16} /> سؤال جديد</button>
      </div>
      {res !== null && (
        <div className="q">
          {res ? <span className="good">أحسنت! إجابة صحيحة ✓</span> : <span className="bad">راجع حلّك وحاول مرة أخرى.</span>}
          {res && <Tex s={item.sol} display />}
        </div>
      )}
    </div>
  )
}

/* ======================= صفحة المختبر ======================= */
const content: { rules: string[]; mistakes: string[] }[] = [
  {
    rules: [
      'القوى المتلاقية: قوى تتقاطع حواملها في نقطة واحدة من الجسم.',
      String.raw`على حامل واحد وبالجهة نفسها: $F=F_1+F_2$.`,
      String.raw`على حامل واحد ومتعاكستان: $F=|F_1-F_2|$ وبجهة القوة الأكبر.`,
      String.raw`متعامدتان: $F=\sqrt{F_1^2+F_2^2}$ (المحصلة هي الوتر).`,
      'إذا كانت المحصلة صفراً فالجسم متزن، والقوة الموازِنة تساوي المحصلة في الشدة وتعاكسها في الجهة.',
    ],
    mistakes: ['جمع الشدتين مباشرة للقوتين المتعامدتين.', 'نسيان الجذر التربيعي في الخطوة الأخيرة.', 'اعتبار أحد الضلعين هو الوتر (الوتر هو الأكبر دائماً).'],
  },
  {
    rules: [
      'القوتان المتوازيتان وبالجهة نفسها: المحصلة بينهما، أقرب إلى القوة الأكبر.',
      'المتعاكستان غير المتساويتين: المحصلة خارجهما من جهة القوة الأكبر.',
      String.raw`مبدأ العزوم: $F\times x=\sum F_i d_i$ (عزم المحصلة = مجموع العزوم).`,
      String.raw`التناسب العكسي لقوتين: $F_1x_1=F_2x_2$.`,
      'المتعاكستان المتساويتان لا محصلة لهما بل مزدوجة تدير الساق.',
    ],
    mistakes: ['أخذ المتوسط العادي للمواضع بدل المتوسط الموزون.', 'جمع المسافة بدل طرحها (أو العكس) في حالة القوتين المتعاكستين.', 'نسيان إحدى القوى في جدول العزوم.'],
  },
  {
    rules: [
      'الإلكترون سالب: الفقد يجعل الجسم موجباً، والاكتساب يجعله سالباً.',
      String.raw`تكميم الشحنة: $q=n\,e$ حيث $e=1.6\times10^{-19}\un{C}$.`,
      'المتماثلتان تتنافران والمختلفتان تتجاذبان.',
      String.raw`قانون كولوم: $F=K\dfrac{|q_1q_2|}{d^2}$ ، $K=9\times10^{9}\un{N\cdot m^2/C^2}$.`,
      String.raw`التربيع العكسي: $\dfrac{F'}{F}=\dfrac{a\,b}{c^2}$.`,
    ],
    mistakes: ['ترك الشحنة بالميكروكولوم دون تحويلها إلى الكولوم ($10^{-6}$).', 'استعمال السنتيمتر بدل المتر في المسافة.', 'نسيان تربيع المسافة.'],
  },
]
export function LabPage({ lesson, setLesson }: { lesson: number; setLesson: (n: number) => void }) {
  const L = lessons[lesson]
  const c = content[lesson]
  return (
    <main className="wrap lab-page">
      <div className="card" style={{ ['--lc' as string]: L.color }}>
        <div className="lab-hero">
          <div>
            <h2>
              <FlaskConical style={{ color: 'var(--gold)' }} /> مختبر الفهم التفاعلي
            </h2>
            <p>جرّب، غيّر القيم، وراقب كيف تتغير المحصلة والقوة. هذا المختبر يشرح الأفكار ولا يحلّ مسائل الورقة.</p>
          </div>
        </div>
        <div className="lab-tabs">
          {lessons.map((l, i) => (
            <button key={i} className={lesson === i ? 'current' : ''} style={{ ['--lc' as string]: l.color }} onClick={() => setLesson(i)}>
              <Sparkles size={17} /> {l.name}
            </button>
          ))}
        </div>
        <div className="lab-grid" style={{ ['--lc' as string]: L.color }}>
          <div>
            {lesson === 0 && <PerpLab />}
            {lesson === 1 && <BeamLab />}
            {lesson === 2 && (
              <>
                <ElectronLab />
                <div style={{ height: 14 }} />
                <CoulombLab />
                <div style={{ height: 14 }} />
                <ScaleLab />
              </>
            )}
          </div>
          <div>
            <h3 style={{ color: L.color }}>القواعد الذهبية</h3>
            <div className="rules">
              {c.rules.map((t, i) => (
                <div className="rule" key={i}>
                  <b>{i + 1}</b>
                  <div>
                    <Rich s={t} />
                  </div>
                </div>
              ))}
            </div>
            <h3 style={{ color: '#ffb48c', marginTop: 18 }}>أخطاء شائعة تجنّبها</h3>
            <div className="rules">
              {c.mistakes.map((t, i) => (
                <div className="rule" key={i} style={{ borderColor: '#8a4a22', background: '#2a1a12' }}>
                  <b style={{ background: 'var(--orange)' }}>!</b>
                  <div>
                    <Rich s={t} />
                  </div>
                </div>
              ))}
            </div>
            <Challenge key={lesson} g={lesson} />
          </div>
        </div>
      </div>
    </main>
  )
}
