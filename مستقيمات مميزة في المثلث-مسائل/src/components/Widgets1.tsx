import { useState } from "react";
import { type P, dist, angleAt, foot, fmt, add, mul } from "../lib/geo";
import { COL, FigFrame, Lbl, Dot, Seg, RightMark, Tick, Arc, ArcLabel, Tag, Poly } from "./svgkit";
import { M } from "./Maths";
import { Chip, Slider, Seg as SegCtl } from "./ui";

const V = ({ p, t, dx = 0, dy = 0, color = COL.ink }: { p: P; t: string; dx?: number; dy?: number; color?: string }) => (
  <Lbl p={p} t={t} dx={dx} dy={dy} color={color} size={21} weight={500} />
);

/* ================= 1 : probe the line ================= */
export function W1() {
  const [s, setS] = useState(70);
  const B: P = [60, 232], C: P = [360, 232], Mp: P = [210, 232];
  const A: P = [210 + s, 50];
  const F: P = [A[0], 232];
  const ab = dist(A, B) / 30;
  const ac = dist(A, C) / 30;
  const ang = angleAt(Mp, A, B);
  const perfect = Math.abs(s) < 1;
  return (
    <div className="grid md:grid-cols-[1.25fr_1fr] gap-5 items-center">
      <FigFrame>
        <Poly points={[A, B, C]} fill={perfect ? "rgba(63,125,116,0.2)" : COL.tealSoft} />
        {!perfect && (
          <>
            <Seg a={A} b={F} color={COL.sky} w={2.4} dash="6 5" />
            <RightMark at={F} t1={A} t2={C} s={11} color={COL.sky} />
            <Dot p={F} r={3.5} color={COL.sky} />
          </>
        )}
        <Seg a={A} b={Mp} color={COL.clay} w={3.6} />
        {perfect && <RightMark at={Mp} t1={A} t2={C} />}
        <Tick a={B} b={Mp} />
        <Tick a={Mp} b={C} />
        {perfect && (
          <>
            <Tick a={A} b={B} n={2} color={COL.sky} />
            <Tick a={A} b={C} n={2} color={COL.sky} />
          </>
        )}
        {[A, B, C].map((p, i) => <Dot key={i} p={p} />)}
        <Dot p={Mp} color={COL.clay} />
        <V p={A} t="A" dy={-18} />
        <V p={B} t="B" dx={-16} dy={6} />
        <V p={C} t="C" dx={16} dy={6} />
        <V p={Mp} t="M" dy={20} color={COL.clay} dx={perfect ? 0 : 0} />
      </FigFrame>
      <div className="space-y-4">
        <Slider label="حرّك الرأس A أفقياً" value={s} min={-100} max={100} step={1} onChange={setS} />
        <div className="flex flex-wrap gap-2">
          <Chip ok>متوسط ✓</Chip>
          <Chip ok={perfect}>ارتفاع {perfect ? "✓" : "✗"}</Chip>
          <Chip ok={perfect}>محور الضلع BC {perfect ? "✓" : "✗"}</Chip>
          <Chip ok={perfect}>منصف للزاوية A {perfect ? "✓" : "✗"}</Chip>
        </div>
        <div className="rounded-2xl bg-white/80 border border-[#e3e8e2] p-3 grid grid-cols-3 gap-2 text-center">
          <div>
            <div className="text-xs text-ink/55">AB</div>
            <M tex={fmt(ab, 2)} />
          </div>
          <div>
            <div className="text-xs text-ink/55">AC</div>
            <M tex={fmt(ac, 2)} />
          </div>
          <div>
            <div className="text-xs text-ink/55">∠AMB</div>
            <M tex={fmt(ang, 0) + "^\\circ"} />
          </div>
        </div>
        <p className="text-sm text-ink/70 leading-relaxed">
          ماذا تلاحظ عندما يصبح <M tex="AM\perp BC" />؟ حاول أن تجعل المتوسط ينطبق على الارتفاع (الخط الأزرق المتقطع) ثم فكّر: ما الذي تغيّر في الضلعين{" "}
          <M tex="AB" /> و <M tex="AC" />؟
        </p>
      </div>
    </div>
  );
}

/* ================= 2 : centroid calculator ================= */
export function W2() {
  const [mode, setMode] = useState<"AM" | "AG" | "GM">("AM");
  const [v, setV] = useState(12);
  const AM = mode === "AM" ? v : mode === "AG" ? (v * 3) / 2 : v * 3;
  const AG = (2 * AM) / 3;
  const GM = AM / 3;
  const x0 = 30, x1 = 390, y = 120;
  const unitW = (x1 - x0) / 3;
  const Gx = x0 + 2 * unitW;
  const eqs: Record<string, string[]> = {
    AM: [`AG=\\frac{2}{3}\\times ${fmt(v)}=${fmt(AG)}`, `GM=\\frac{1}{3}\\times ${fmt(v)}=${fmt(GM)}`],
    AG: [`GM=\\frac{${fmt(v)}}{2}=${fmt(GM)}`, `AM=\\frac{3}{2}\\times ${fmt(v)}=${fmt(AM)}`],
    GM: [`AG=2\\times ${fmt(v)}=${fmt(AG)}`, `AM=3\\times ${fmt(v)}=${fmt(AM)}`],
  };
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm font-medium text-ink/70">المعطى عندي هو:</span>
        <SegCtl
          value={mode}
          onChange={setMode}
          options={[
            { v: "AM", label: <span className="ltr">AM</span> },
            { v: "AG", label: <span className="ltr">AG</span> },
            { v: "GM", label: <span className="ltr">GM</span> },
          ]}
        />
      </div>
      <FigFrame vb="0 0 420 200">
        {/* three equal parts */}
        {[0, 1, 2].map((i) => (
          <rect
            key={i}
            x={x0 + i * unitW + 1}
            y={y - 16}
            width={unitW - 2}
            height={32}
            rx={10}
            fill={i < 2 ? "rgba(201,130,91,0.28)" : "rgba(63,125,116,0.32)"}
            stroke={i < 2 ? COL.clay : COL.teal}
            strokeWidth={2}
          />
        ))}
        <text x={x0 + unitW} y={y + 1} textAnchor="middle" dominantBaseline="central" className="kn" fontSize={15} fill={COL.clay} fontWeight={700}>
          AG = {fmt(AG)}
        </text>
        <text x={x0 + 2.5 * unitW} y={y + 1} textAnchor="middle" dominantBaseline="central" className="kn" fontSize={15} fill={COL.teal} fontWeight={700}>
          GM = {fmt(GM)}
        </text>
        <path d={`M${x0},${y - 30} q0,-10 10,-10 H${x1 - 10} q10,0 10,10`} fill="none" stroke={COL.ink} strokeWidth={2} />
        <Tag p={[210, 58]} text={`AM = ${fmt(AM)}`} color={COL.ink} />
        <Dot p={[x0, y]} r={6} />
        <Dot p={[Gx, y]} r={7.5} color={COL.gold} />
        <Dot p={[x1, y]} r={6} />
        <V p={[x0, y]} t="A" dy={42} />
        <V p={[Gx, y]} t="G" dy={42} color="#a47d1d" />
        <V p={[x1, y]} t="M" dy={42} />
        <Lbl p={[x0 + unitW / 2, 168]} t="جزء" size={12} cls="ar" color={COL.ink} />
        <Lbl p={[x0 + 1.5 * unitW, 168]} t="جزء" size={12} cls="ar" color={COL.ink} />
        <Lbl p={[x0 + 2.5 * unitW, 168]} t="جزء" size={12} cls="ar" color={COL.ink} />
      </FigFrame>
      <Slider label="قيمة المعطى (cm)" value={v} min={1} max={30} step={0.5} onChange={setV} unit=" cm" />
      <div className="grid sm:grid-cols-2 gap-3">
        {eqs[mode].map((e, i) => (
          <div key={i} className="rounded-2xl bg-white/80 border border-[#e3e8e2] p-3 text-center">
            <M tex={e} />
          </div>
        ))}
      </div>
      <p className="text-sm text-ink/70">
        لاحظ: المتوسط يُقسَّم إلى <b>3 أجزاء متساوية</b>؛ جزءان من جهة الرأس وجزء واحد من جهة منتصف الضلع.
      </p>
    </div>
  );
}

/* ================= 3 : perpendicular bisector ================= */
export function W3() {
  const [h, setH] = useState(110);
  const [off, setOff] = useState(40);
  const A: P = [110, 230], B: P = [310, 230], N: P = [210, 230];
  const Pp: P = [210 + off, 230 - h];
  const pa = dist(Pp, A) / 20;
  const pb = dist(Pp, B) / 20;
  const on = Math.abs(off) < 1;
  const mx = Math.max(pa, pb, 1);
  return (
    <div className="grid md:grid-cols-[1.25fr_1fr] gap-5 items-center">
      <FigFrame>
        <Seg a={[210, 20]} b={[210, 268]} color={COL.plum} w={2} dash="7 6" />
        <Seg a={A} b={B} color={COL.ink} w={3.5} />
        <Seg a={Pp} b={A} color={COL.clay} w={3} />
        <Seg a={Pp} b={B} color={COL.sky} w={3} />
        <Tick a={A} b={N} />
        <Tick a={N} b={B} />
        <RightMark at={N} t1={[210, 100]} t2={B} />
        <Dot p={A} />
        <Dot p={B} />
        <Dot p={N} r={4} color={COL.plum} />
        <Dot p={Pp} r={6.5} color={on ? COL.teal : COL.gold} />
        <V p={A} t="A" dx={-16} dy={4} />
        <V p={B} t="B" dx={16} dy={4} />
        <V p={N} t="N" dy={20} color={COL.plum} />
        <V p={Pp} t="P" dy={-18} dx={off >= 0 ? 12 : -12} />
      </FigFrame>
      <div className="space-y-4">
        <Slider label="ارتفاع P فوق القطعة" value={h} min={20} max={190} onChange={setH} />
        <Slider label="ابتعاد P عن المحور (يميناً / يساراً)" value={off} min={-90} max={90} onChange={setOff} />
        <div className="space-y-2">
          {[
            { n: "PA", v: pa, c: COL.clay },
            { n: "PB", v: pb, c: COL.sky },
          ].map((b) => (
            <div key={b.n} className="flex items-center gap-3">
              <span className="w-10 text-sm font-semibold ltr">{b.n}</span>
              <div className="flex-1 h-4 rounded-full bg-white border border-[#e3e8e2] overflow-hidden" dir="ltr">
                <div className="h-full rounded-full transition-all" style={{ width: `${(b.v / mx) * 100}%`, background: b.c }} />
              </div>
              <span className="w-14 text-sm tabular-nums ltr text-end">{fmt(b.v, 2)}</span>
            </div>
          ))}
        </div>
        <Chip ok={on}>{on ? "P على المحور، إذن PA = PB ✓" : "P خارج المحور، إذن PA ≠ PB"}</Chip>
      </div>
    </div>
  );
}

/* ================= 4 : altitude may fall outside ================= */
export function W4() {
  const [al, setAl] = useState(120);
  const A: P = [210, 205], C: P = [370, 205];
  const a = (al * Math.PI) / 180;
  const B: P = [A[0] + 130 * Math.cos(a), A[1] - 130 * Math.sin(a)];
  const H: P = [B[0], 205];
  const angB = angleAt(B, A, C);
  const angC = angleAt(C, A, B);
  const maxA = Math.max(al, angB, angC);
  const kind = Math.abs(maxA - 90) < 0.8 ? "قائم الزاوية" : maxA > 90 ? "منفرج الزاوية" : "حاد الزوايا";
  const outside = H[0] < A[0] - 0.5 || H[0] > C[0] + 0.5;
  return (
    <div className="grid md:grid-cols-[1.25fr_1fr] gap-5 items-center">
      <FigFrame>
        <Seg a={[30, 205]} b={[410, 205]} color={COL.sky} w={1.8} dash="7 6" op={0.8} />
        <Poly points={[A, B, C]} />
        <Seg a={B} b={H} color={COL.clay} w={3.2} dash="8 5" />
        {Math.abs(H[0] - A[0]) > 1 && <RightMark at={H} t1={B} t2={H[0] < A[0] ? C : A} s={11} />}
        <Arc at={A} p1={B} p2={C} r={28} color={COL.plum} />
        <ArcLabel at={A} p1={B} p2={C} r={50} t={`${Math.round(al)}°`} color={COL.plum} size={13} />
        {[A, B, C].map((p, i) => <Dot key={i} p={p} />)}
        <Dot p={H} color={outside ? COL.clay : COL.teal} r={5.5} />
        <V p={A} t="A" dx={-6} dy={22} />
        <V p={B} t="B" dy={-18} />
        <V p={C} t="C" dx={16} dy={4} />
        <V p={H} t="H" dy={22} color={COL.clay} />
      </FigFrame>
      <div className="space-y-4">
        <Slider label="قياس الزاوية A" value={al} min={30} max={150} onChange={setAl} unit="°" />
        <div className="flex flex-wrap gap-2">
          <Chip>{kind}</Chip>
          <Chip ok={!outside}>القدم H {outside ? "خارج القطعة AC" : "على القطعة AC"}</Chip>
          <Chip ok>BH ⟂ AC دائماً ✓</Chip>
        </div>
        <p className="text-sm text-ink/70 leading-relaxed">
          حرّك الزاوية <M tex="A" /> فوق <M tex="90^\circ" /> ولاحظ أين يسقط العمود <M tex="BH" />. هل ما زال ارتفاعاً؟
        </p>
      </div>
    </div>
  );
}

/* ================= 5 : angle bisector ================= */
export function W5() {
  const [th, setTh] = useState(70);
  const [t, setT] = useState(180);
  const [u, setU] = useState(0);
  const V0: P = [30, 140];
  const h = (th * Math.PI) / 360;
  const d1: P = [Math.cos(h), -Math.sin(h)];
  const d2: P = [Math.cos(h), Math.sin(h)];
  const R1 = add(V0, mul(d1, 380));
  const R2 = add(V0, mul(d2, 380));
  const Pp: P = [V0[0] + t, V0[1] + u];
  const f1 = foot(Pp, V0, R1);
  const f2 = foot(Pp, V0, R2);
  const e1 = dist(Pp, f1) / 20;
  const e2 = dist(Pp, f2) / 20;
  const onB = Math.abs(u) < 1;
  return (
    <div className="grid md:grid-cols-[1.25fr_1fr] gap-5 items-center">
      <FigFrame>
        <Poly points={[V0, R1, R2]} fill="rgba(63,125,116,0.07)" stroke="transparent" />
        <Seg a={V0} b={R1} color={COL.ink} w={3} />
        <Seg a={V0} b={R2} color={COL.ink} w={3} />
        <Seg a={V0} b={[V0[0] + 390, V0[1]]} color={COL.clay} w={2.4} dash="8 5" />
        <Arc at={V0} p1={R1} p2={[V0[0] + 100, V0[1]]} r={44} color={COL.sky} />
        <Arc at={V0} p1={[V0[0] + 100, V0[1]]} p2={R2} r={54} color={COL.teal} />
        <Seg a={Pp} b={f1} color={COL.sky} w={2.8} />
        <Seg a={Pp} b={f2} color={COL.teal} w={2.8} />
        <RightMark at={f1} t1={Pp} t2={V0} s={9} />
        <RightMark at={f2} t1={Pp} t2={V0} s={9} />
        <Dot p={V0} />
        <Dot p={Pp} r={6.5} color={onB ? COL.teal : COL.gold} />
        <Dot p={f1} r={3.5} color={COL.sky} />
        <Dot p={f2} r={3.5} color={COL.teal} />
        <V p={V0} t="A" dx={-16} />
        <V p={Pp} t="P" dy={-17} dx={6} />
      </FigFrame>
      <div className="space-y-4">
        <Slider label="قياس الزاوية A" value={th} min={30} max={140} onChange={setTh} unit="°" />
        <Slider label="موضع P على المنصف" value={t} min={90} max={340} onChange={setT} />
        <Slider label="إزاحة P عن المنصف" value={u} min={-40} max={40} onChange={setU} />
        <div className="rounded-2xl bg-white/80 border border-[#e3e8e2] p-3 grid grid-cols-3 gap-2 text-center">
          <div>
            <div className="text-xs text-ink/55">كل نصف</div>
            <M tex={fmt(th / 2, 1) + "^\\circ"} />
          </div>
          <div>
            <div className="text-xs text-ink/55">d₁</div>
            <M tex={fmt(e1, 2)} />
          </div>
          <div>
            <div className="text-xs text-ink/55">d₂</div>
            <M tex={fmt(e2, 2)} />
          </div>
        </div>
        <Chip ok={onB}>{onB ? "P على المنصف، إذن d₁ = d₂ ✓" : "P خارج المنصف، إذن d₁ ≠ d₂"}</Chip>
      </div>
    </div>
  );
}
