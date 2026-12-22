import { useState } from "react";
import {
  type P,
  mid,
  dist,
  foot,
  fmt,
  centroid,
  incenter,
  triFromAngles,
  fitMapper,
  bisectorFoot,
} from "../lib/geo";
import { COL, FigFrame, Lbl, Dot, Seg, RightMark, Tick, Arc, ArcLabel, Poly } from "./svgkit";
import { M } from "./Maths";
import { Chip, Slider, Seg as SegCtl } from "./ui";
import Lab from "./Lab";

const V = ({ p, t, dx = 0, dy = 0, color = COL.ink }: { p: P; t: string; dx?: number; dy?: number; color?: string }) => (
  <Lbl p={p} t={t} dx={dx} dy={dy} color={color} size={21} weight={500} />
);

/* ================= 6 : isosceles ================= */
export function W6() {
  const [l, setL] = useState(10);
  const [b0, setB] = useState(12);
  const b = Math.min(b0, 2 * l - 1);
  const half = b / 2;
  const hgt = Math.sqrt(l * l - half * half);
  const k = Math.min(190 / hgt, 340 / b, 40);
  const B: P = [210 - half * k, 244], C: P = [210 + half * k, 244], Mp: P = [210, 244];
  const A: P = [210, 244 - hgt * k];
  const isInt = Math.abs(hgt - Math.round(hgt)) < 1e-9;
  return (
    <div className="grid md:grid-cols-[1.25fr_1fr] gap-5 items-center">
      <FigFrame>
        <Poly points={[A, B, C]} fill={isInt ? "rgba(212,168,75,0.2)" : COL.tealSoft} />
        <Seg a={A} b={Mp} color={COL.clay} w={3.4} />
        <RightMark at={Mp} t1={A} t2={C} />
        <Tick a={A} b={B} n={2} color={COL.sky} />
        <Tick a={A} b={C} n={2} color={COL.sky} />
        <Tick a={B} b={Mp} />
        <Tick a={Mp} b={C} />
        {[A, B, C, Mp].map((p, i) => <Dot key={i} p={p} color={i === 3 ? COL.clay : COL.ink} />)}
        <V p={A} t="A" dy={-17} />
        <V p={B} t="B" dx={-16} dy={6} />
        <V p={C} t="C" dx={16} dy={6} />
        <V p={Mp} t="M" dx={14} dy={-14} color={COL.clay} />
      </FigFrame>
      <div className="space-y-4">
        <Slider label="طول الساقين AB = AC" value={l} min={5} max={20} onChange={setL} unit=" cm" />
        <Slider label="طول القاعدة BC" value={b} min={2} max={2 * l - 1} onChange={setB} unit=" cm" />
        <div className="rounded-2xl bg-white/80 border border-[#e3e8e2] p-3 space-y-1 text-center">
          <M tex={`BM=\\frac{${fmt(b)}}{2}=${fmt(half)}`} />
          <M tex={`AM=\\sqrt{${fmt(l)}^{2}-${fmt(half)}^{2}}=\\sqrt{${fmt(l * l - half * half, 2)}}\\approx ${fmt(hgt, 2)}`} />
        </div>
        {isInt && <Chip ok>🎉 ثلاثية فيثاغورية: {fmt(half)} – {fmt(hgt)} – {fmt(l)}</Chip>}
        <p className="text-sm text-ink/70 leading-relaxed">
          جرّب أن تصل إلى ثلاثيات صحيحة أخرى مثل <span className="ltr">3–4–5</span> و <span className="ltr">8–15–17</span>.
        </p>
      </div>
    </div>
  );
}

/* ================= 7 : parallelogram ================= */
export function W7() {
  const [s, setS] = useState(40);
  const [hh, setHh] = useState(0);
  const A: P = [110 + s, 62 + hh], B: P = [330 + s, 62 + hh], C: P = [300, 224], D: P = [80, 224];
  const O = mid(A, C);
  const Mp = mid(A, B);
  const G = centroid(A, B, C);
  const u = 20;
  return (
    <div className="grid md:grid-cols-[1.25fr_1fr] gap-5 items-center">
      <FigFrame>
        <Poly points={[A, B, C, D]} fill="rgba(91,134,163,0.08)" stroke={COL.sky} w={2.5} />
        <Poly points={[A, B, C]} fill="rgba(63,125,116,0.15)" stroke={COL.teal} w={3} />
        <Seg a={B} b={D} color={COL.sky} w={2} dash="6 5" />
        <Seg a={B} b={O} color={COL.clay} w={3.4} />
        <Seg a={C} b={Mp} color={COL.plum} w={3.4} />
        <Tick a={A} b={O} color={COL.gold} />
        <Tick a={O} b={C} color={COL.gold} />
        <Tick a={B} b={O} n={2} color={COL.gold} />
        <Tick a={O} b={D} n={2} color={COL.gold} />
        {[A, B, C, D].map((p, i) => <Dot key={i} p={p} />)}
        <Dot p={O} color={COL.clay} />
        <Dot p={Mp} color={COL.plum} />
        <Dot p={G} r={6.5} color={COL.gold} />
        <V p={A} t="A" dx={-14} dy={-14} />
        <V p={B} t="B" dx={14} dy={-14} />
        <V p={C} t="C" dx={16} dy={10} />
        <V p={D} t="D" dx={-16} dy={10} />
        <V p={O} t="O" dx={-13} dy={14} color={COL.clay} />
        <V p={Mp} t="M" dy={-18} color={COL.plum} />
        <V p={G} t="G" dx={14} dy={-12} color="#a47d1d" />
      </FigFrame>
      <div className="space-y-4">
        <Slider label="ميلان متوازي الأضلاع" value={s} min={-70} max={70} onChange={setS} />
        <Slider label="ارتفاع الضلعين العلويين" value={hh} min={-30} max={60} onChange={setHh} />
        <div className="rounded-2xl bg-white/80 border border-[#e3e8e2] p-3 grid grid-cols-2 gap-x-3 gap-y-1 text-center">
          <M tex={`AO=${fmt(dist(A, O) / u, 1)}`} />
          <M tex={`OC=${fmt(dist(O, C) / u, 1)}`} />
          <M tex={`BO=${fmt(dist(B, O) / u, 1)}`} />
          <M tex={`OD=${fmt(dist(O, D) / u, 1)}`} />
          <M tex={`BG=${fmt(dist(B, G) / u, 1)}`} />
          <M tex={`GO=${fmt(dist(G, O) / u, 1)}`} />
        </div>
        <Chip ok>
          <span className="ltr">BG : GO = {fmt(dist(B, G) / dist(G, O), 2)} : 1</span>
        </Chip>
        <p className="text-sm text-ink/70 leading-relaxed">
          مهما غيّرت الشكل: القطران ينصف كل منهما الآخر، و <M tex="G" /> تبقى على بعد <M tex="\frac{2}{3}" /> من <M tex="B" /> على المتوسط <M tex="BO" />.
        </p>
      </div>
    </div>
  );
}

/* ================= 8 : median vs altitude ================= */
const SHAPES: Record<string, { name: string; pts: [P, P, P] }> = {
  scalene: { name: "مختلف الأضلاع", pts: [[300, 50], [70, 232], [350, 232]] },
  iso: { name: "متساوي الساقين", pts: [[210, 45], [80, 232], [340, 232]] },
  equi: { name: "متساوي الأضلاع", pts: [[210, 28], [85, 245], [335, 245]] },
  right: { name: "قائم الزاوية", pts: [[80, 50], [80, 232], [340, 232]] },
};
export function W8() {
  const [shape, setShape] = useState<string>("scalene");
  const [vi, setVi] = useState(0);
  const pts = SHAPES[shape].pts;
  const names = ["A", "B", "C"];
  const opp = (i: number): [P, P] => (i === 0 ? [pts[1], pts[2]] : i === 1 ? [pts[0], pts[2]] : [pts[0], pts[1]]);
  const info = [0, 1, 2].map((i) => {
    const [p, q] = opp(i);
    const m = mid(p, q);
    const f = foot(pts[i], p, q);
    return { m, f, same: dist(m, f) < 1.5, p, q };
  });
  const cur = info[vi];
  const [P1, P2] = opp(vi);
  const adj = [0, 1, 2].filter((i) => i !== vi).map((i) => names[i]);
  const equalSides = Math.abs(dist(pts[vi], P1) - dist(pts[vi], P2)) < 1.5;
  return (
    <div className="grid md:grid-cols-[1.25fr_1fr] gap-5 items-center">
      <FigFrame>
        <Poly points={pts} />
        <Seg a={pts[vi]} b={cur.m} color={COL.clay} w={3.8} />
        {!cur.same && (
          <>
            <Seg a={pts[vi]} b={cur.f} color={COL.sky} w={3.2} dash="8 5" />
            <Dot p={cur.f} r={4.5} color={COL.sky} />
          </>
        )}
        {(() => {
          const other = dist(cur.f, cur.p) < dist(cur.f, cur.q) ? cur.q : cur.p;
          return <RightMark at={cur.f} t1={pts[vi]} t2={other} s={11} color={COL.sky} />;
        })()}
        <Tick a={cur.p} b={cur.m} />
        <Tick a={cur.m} b={cur.q} />
        {pts.map((p, i) => <Dot key={i} p={p} color={i === vi ? COL.clay : COL.ink} />)}
        <Dot p={cur.m} color={COL.clay} />
        <V p={pts[0]} t="A" dy={-18} color={vi === 0 ? COL.clay : COL.ink} />
        <V p={pts[1]} t="B" dx={-16} dy={6} color={vi === 1 ? COL.clay : COL.ink} />
        <V p={pts[2]} t="C" dx={16} dy={6} color={vi === 2 ? COL.clay : COL.ink} />
      </FigFrame>
      <div className="space-y-4">
        <div>
          <div className="text-sm font-medium text-ink/70 mb-2">اختر نوع المثلث</div>
          <SegCtl value={shape} onChange={setShape} options={Object.entries(SHAPES).map(([k, v]) => ({ v: k, label: v.name }))} />
        </div>
        <div>
          <div className="text-sm font-medium text-ink/70 mb-2">اختر الرأس الذي يخرج منه المتوسط</div>
          <SegCtl value={vi} onChange={setVi} options={names.map((n, i) => ({ v: i, label: <span className="ltr">{n}</span> }))} />
        </div>
        <div className={`rounded-2xl border p-3.5 transition-colors ${cur.same ? "bg-[#e3f2e9] border-[#b5dcc4]" : "bg-[#fbeee6] border-[#f0d5c4]"}`}>
          <div className="font-bold mb-1">{cur.same ? "✅ المتوسط يطابق الارتفاع" : "❌ المتوسط ≠ الارتفاع"}</div>
          <div className="text-sm text-ink/75 leading-relaxed">
            {equalSides ? (
              <>
                لأن الضلعين الخارجين من الرأس <span className="ltr">{names[vi]}</span> متساويان ({adj.join(" و ")}) — فالمتوسط ينزل عمودياً.
              </>
            ) : (
              <>
                الضلعان الخارجان من <span className="ltr">{names[vi]}</span> غير متساويين، فالمتوسط مائل والارتفاع يسقط في موضع آخر.
              </>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          {info.map((r, i) => (
            <Chip key={i} ok={r.same}>
              <span className="ltr">{names[i]}</span> {r.same ? "✓" : "✗"}
            </Chip>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ================= 9 : lab + matching game ================= */
const POINTS = [
  { k: "O", def: "تقاطع محاور الأضلاع", color: COL.plum },
  { k: "H", def: "تقاطع حوامل الارتفاعات", color: COL.clay },
  { k: "G", def: "تقاطع المتوسطات", color: COL.teal },
  { k: "I", def: "تقاطع منصفات الزوايا", color: COL.sky },
];
const PROPS = [
  { k: "G", name: "مركز الثقل", desc: "تقسم كل متوسط بنسبة 2 : 1 من جهة الرأس" },
  { k: "I", name: "مركز الدائرة الداخلية", desc: "تبعد المسافة نفسها عن أضلاع المثلث الثلاثة" },
  { k: "H", name: "مركز التعامد", desc: "قد تقع خارج المثلث إذا كان منفرجاً" },
  { k: "O", name: "مركز الدائرة المحيطة", desc: "تبعد المسافة نفسها عن رؤوس المثلث الثلاثة" },
];
function Match() {
  const [sel, setSel] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string | null>(null);
  const pickProp = (k: string) => {
    if (!sel || done.includes(k)) return;
    if (sel === k) {
      setDone((d) => [...d, k]);
      setSel(null);
    } else {
      setWrong(k);
      setTimeout(() => setWrong(null), 500);
    }
  };
  const all = done.length === 4;
  return (
    <div>
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <p className="text-sm text-ink/70">اختر نقطة من العمود الأول ثم اضغط على خاصيتها في العمود الثاني.</p>
        <button
          onClick={() => {
            setDone([]);
            setSel(null);
          }}
          className="text-sm px-3 py-1 rounded-full bg-white border border-[#d9e3dc] hover:bg-mist cursor-pointer"
        >
          ↻ إعادة
        </button>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-5">
        <div className="space-y-2.5">
          {POINTS.map((p) => {
            const d = done.includes(p.k);
            return (
              <button
                key={p.k}
                disabled={d}
                onClick={() => setSel(p.k)}
                className={`w-full text-start rounded-2xl border p-3 flex items-center gap-3 transition-all cursor-pointer ${
                  d ? "bg-[#dcefe3] border-[#b5dcc4] opacity-80" : sel === p.k ? "bg-white shadow-lg scale-[1.02]" : "bg-white/80 border-[#e3e8e2] hover:bg-white"
                }`}
                style={sel === p.k ? { borderColor: p.color } : undefined}
              >
                <span className="w-9 h-9 shrink-0 rounded-full grid place-items-center text-white font-bold kx text-lg" style={{ background: p.color }}>
                  {p.k}
                </span>
                <span className="text-sm font-medium leading-snug">{p.def}</span>
              </button>
            );
          })}
        </div>
        <div className="space-y-2.5">
          {PROPS.map((p) => {
            const d = done.includes(p.k);
            return (
              <button
                key={p.k}
                onClick={() => pickProp(p.k)}
                className={`w-full text-start rounded-2xl border p-3 transition-all cursor-pointer ${
                  d ? "bg-[#dcefe3] border-[#b5dcc4]" : "bg-white/80 border-[#e3e8e2] hover:bg-white"
                } ${wrong === p.k ? "anim-shake !border-[#c9825b] !bg-[#fbeee6]" : ""}`}
              >
                <div className="text-sm font-bold">{p.name}</div>
                <div className="text-xs text-ink/65 leading-snug">{p.desc}</div>
              </button>
            );
          })}
        </div>
      </div>
      {all && <div className="mt-4 text-center font-bold text-[#25664a] anim-fade">🏆 أحسنت! أتممت المطابقة بنجاح</div>}
    </div>
  );
}
export function W9() {
  return (
    <div className="space-y-8">
      <Lab />
      <div className="rounded-3xl bg-[#f8f1e4]/70 border border-[#eadfc9] p-4 sm:p-6">
        <h4 className="font-bold text-lg mb-3">🎮 لعبة المطابقة: من أنا؟</h4>
        <Match />
      </div>
    </div>
  );
}

/* ================= 10 : angle AIB ================= */
export function W10() {
  const [a, setA] = useState(40);
  const [b0, setB] = useState(70);
  const b = Math.min(b0, 170 - a);
  const c = 180 - a - b;
  const raw = triFromAngles(a, b, [0, 0], 100);
  const I0 = incenter(raw.A, raw.B, raw.C);
  const DA0 = bisectorFoot(raw.A, raw.B, raw.C);
  const DB0 = bisectorFoot(raw.B, raw.A, raw.C);
  const f = fitMapper([raw.A, raw.B, raw.C], 420, 280, 42);
  const A = f(raw.A), B = f(raw.B), C = f(raw.C), I = f(I0), DA = f(DA0), DB = f(DB0);
  const aib = 90 + c / 2;
  return (
    <div className="grid md:grid-cols-[1.25fr_1fr] gap-5 items-center">
      <FigFrame>
        <Poly points={[A, B, C]} />
        <Seg a={A} b={DA} color={COL.sky} w={2} dash="7 5" op={0.8} />
        <Seg a={B} b={DB} color={COL.plum} w={2} dash="7 5" op={0.8} />
        <Seg a={A} b={I} color={COL.sky} w={3.2} />
        <Seg a={B} b={I} color={COL.plum} w={3.2} />
        <Arc at={A} p1={B} p2={I} r={26} color={COL.sky} />
        <Arc at={A} p1={I} p2={C} r={34} color={COL.sky} />
        <Arc at={B} p1={A} p2={I} r={26} color={COL.plum} />
        <Arc at={B} p1={I} p2={C} r={34} color={COL.plum} />
        <Arc at={I} p1={A} p2={B} r={22} color={COL.gold} />
        <ArcLabel at={I} p1={A} p2={B} r={45} t={`${fmt(aib, 1)}°`} color="#a47d1d" size={13} />
        <ArcLabel at={A} p1={B} p2={C} r={56} t={`${fmt(a, 0)}°`} color={COL.sky} size={12} />
        <ArcLabel at={B} p1={A} p2={C} r={52} t={`${fmt(b, 0)}°`} color={COL.plum} size={12} />
        <ArcLabel at={C} p1={A} p2={B} r={46} t={`${fmt(c, 0)}°`} color={COL.ink} size={12} />
        {[A, B, C].map((p, i) => <Dot key={i} p={p} />)}
        <Dot p={I} r={6} color={COL.gold} />
        <V p={A} t="A" dy={-17} />
        <V p={B} t="B" dx={-16} dy={6} />
        <V p={C} t="C" dx={16} dy={6} />
        <V p={I} t="I" dx={0} dy={-17} color="#a47d1d" />
      </FigFrame>
      <div className="space-y-4">
        <Slider label="الزاوية A" value={a} min={20} max={110} onChange={setA} unit="°" />
        <Slider label="الزاوية B" value={b} min={20} max={Math.max(21, 170 - a)} onChange={setB} unit="°" />
        <div className="rounded-2xl bg-white/80 border border-[#e3e8e2] p-3 space-y-1 text-center">
          <M tex={`C=180^\\circ-${fmt(a, 0)}^\\circ-${fmt(b, 0)}^\\circ=${fmt(c, 0)}^\\circ`} />
          <M tex={`\\angle IAB+\\angle IBA=\\frac{${fmt(a, 0)}^\\circ+${fmt(b, 0)}^\\circ}{2}=${fmt((a + b) / 2, 1)}^\\circ`} />
          <M tex={`\\angle AIB=180^\\circ-${fmt((a + b) / 2, 1)}^\\circ=${fmt(aib, 1)}^\\circ`} />
        </div>
        <Chip ok>
          <span className="ltr">∠AIB = 90° + C/2</span>
        </Chip>
        <p className="text-sm text-ink/70 leading-relaxed">
          غيّر <M tex="A" /> و <M tex="B" /> وتحقّق من القاعدة: <M tex="\angle AIB=90^\circ+\frac{C}{2}" />. هل يمكن أن تكون الزاوية <M tex="AIB" /> أصغر من <M tex="90^\circ" />؟
        </p>
      </div>
    </div>
  );
}
