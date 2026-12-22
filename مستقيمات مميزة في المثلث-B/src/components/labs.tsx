import { useMemo, useState } from "react";
import { type P, type Tri, pt, add, sub, mul, unit, mid, foot, dist, fix, polar, derive, angleAt, rad } from "../lib/geo";
import { Canvas, Poly, Seg, Ln, Dot, Lab, Pt, Ticks, Right, AngMark, Circ, Txt, fitBox, useCv } from "./svg";
import { Drawing, TriBase, AltLine } from "./TriangleLab";
import { KIND, KINDS, type Kind, Slider, Toggle, Chip, Btn, Card } from "./ui";
import { R } from "./KMath";

/* =================================================================== 1. line playground (perp bisector) */
export function LinePlayground() {
  const [t, setT] = useState(0.27);
  const [th, setTh] = useState(64);
  const B = pt(1.4, 1.5);
  const C = pt(8.6, 1.5);
  const ts = Math.abs(t - 0.5) < 0.012 ? 0.5 : t;
  const ths = Math.abs(th - 90) < 1.3 ? 90 : th;
  const Pp = add(B, mul(sub(C, B), ts));
  const dir = pt(Math.cos(rad(ths)), Math.sin(rad(ths)));
  const isPerp = ths === 90;
  const isMid = ts === 0.5;
  const both = isPerp && isMid;
  const col = both ? KIND.perp.color : "#c2410c";
  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-4">
      <div dir="ltr" className="overflow-hidden rounded-2xl border border-slate-200 bg-[#fcfbf8]">
        <Canvas w={560} h={330} box={[0, 0, 10, 5.9]} center={pt(5, 1.5)} label="مستقيم يقطع القطعة [BC]">
          <Seg a={B} b={C} c="#33415c" w={4} />
          <Ln a={Pp} b={add(Pp, dir)} c={col} w={3} />
          {isMid && (
            <>
              <Ticks a={B} b={Pp} n={2} c={col} />
              <Ticks a={Pp} b={C} n={2} c={col} />
            </>
          )}
          {isPerp && <Right at={Pp} u={pt(1, 0)} v={pt(0, 1)} c={col} size={13} />}
          {!isPerp && <AngMark at={Pp} p1={C} p2={add(Pp, dir)} r={30} c="#c2410c" fill="#c2410c" />}
          {!isPerp && (
            <Txt p={add(Pp, pt(0.95, 0.5))} c="#c2410c" size={14}>
              {fix(ths > 90 ? 180 - ths : ths, 0)}°
            </Txt>
          )}
          <Pt p={B} l="B" dir="sw" />
          <Pt p={C} l="C" dir="se" />
          <Pt p={Pp} l="P" c={col} dir="s" off={19} />
          <Lab p={add(Pp, mul(dir, 3.4))} t="(d)" c={col} dir="e" off={14} />
        </Canvas>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Slider label="موضع النقطة P على القطعة [BC]" value={t} min={0.08} max={0.92} step={0.002} onChange={setT} display={`BP ≈ ${fix(ts * 100, 0)}% من BC`} color="#c2410c" />
        <Slider label="ميل المستقيم (d)" value={th} min={30} max={150} step={0.5} onChange={setTh} display={`${fix(ths, 0)}°`} color="#c2410c" />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Chip color="#2f6fcb" active={isPerp}>{isPerp ? "✓" : "✗"} (d) عمودي على [BC]</Chip>
        <Chip color="#d89212" active={isMid}>{isMid ? "✓" : "✗"} (d) يمرّ بمنتصف [BC]</Chip>
      </div>
      <div className="mt-3 rounded-2xl p-3 text-[1rem] font-semibold leading-8" style={{ background: both ? KIND.perp.soft : "#fdf1e8", color: both ? KIND.perp.dark : "#9a3412" }}>
        {both && "🎉 تحقق الشرطان معًا: (d) هو محور القطعة [BC]."}
        {!both && isPerp && "عمودي على [BC] لكنه لا يمرّ بمنتصفها ← ليس محورًا (فقط «عمود» على القطعة)."}
        {!both && isMid && "يمرّ بمنتصف [BC] لكنه مائل ← ليس محورًا (إنه يشبه «متوسطًا» لو مرّ برأس)."}
        {!both && !isPerp && !isMid && "لا عمودي ولا يمرّ بالمنتصف — جرّب المنزلق الأول ثم الثاني حتى يتحقق الشرطان."}
      </div>
    </div>
  );
}

/* =================================================================== 2. point on the bisector lab */
export function BisectorPointLab() {
  const [s, setS] = useState(1.6);
  const [e, setE] = useState(0);
  const [circ, setCirc] = useState(true);
  const B = pt(2, 2.4);
  const C = pt(8, 2.4);
  const mm = mid(B, C);
  const Mp = pt(mm.x + e, mm.y + s);
  const mb = dist(Mp, B);
  const mc = dist(Mp, C);
  const eq = Math.abs(e) < 0.02;
  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-4">
      <div className="mb-3 flex flex-wrap gap-2">
        <Toggle on={circ} onClick={() => setCirc(!circ)} color={KIND.perp.color}>إظهار الدائرتين (مركزاهما B و C)</Toggle>
      </div>
      <div dir="ltr" className="overflow-hidden rounded-2xl border border-slate-200 bg-[#fcfbf8]">
        <Canvas w={560} h={380} box={[0, -2.4, 10, 6.2]} center={pt(5, 2.4)} label="نقطة على محور قطعة">
          {circ && <Circ c={B} r={mb} stroke="#2f6fcb" w={1.6} dash="6 5" op={0.7} />}
          {circ && <Circ c={C} r={mc} stroke="#c2527a" w={1.6} dash="6 5" op={0.7} />}
          <Seg a={B} b={C} c="#33415c" w={3.5} />
          <Ln a={mm} b={add(mm, pt(0, 1))} c={KIND.perp.color} w={3} />
          <Right at={mm} u={pt(1, 0)} v={pt(0, 1)} c={KIND.perp.color} size={12} />
          <Ticks a={B} b={mm} n={2} c={KIND.perp.color} />
          <Ticks a={mm} b={C} n={2} c={KIND.perp.color} />
          <Seg a={Mp} b={B} c="#2f6fcb" w={2.4} dash="7 5" />
          <Seg a={Mp} b={C} c="#c2527a" w={2.4} dash="7 5" />
          <Txt p={mid(Mp, B)} c="#2f6fcb" dx={-4} dy={-12}>MB = {fix(mb)}</Txt>
          <Txt p={mid(Mp, C)} c="#c2527a" dx={4} dy={-12}>MC = {fix(mc)}</Txt>
          <Pt p={B} l="B" dir="sw" />
          <Pt p={C} l="C" dir="se" />
          <Pt p={mm} l="I" dir="s" off={16} />
          <Pt p={Mp} l="M" c={eq ? KIND.perp.color : "#c2410c"} r={6} dir="n" />
          <Lab p={pt(mm.x, 5.6)} t="(d)" c={KIND.perp.color} dir="e" off={14} />
        </Canvas>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Slider label="حرّك M صعودًا ونزولًا" value={s} min={-2.2} max={3.6} step={0.02} onChange={setS} color={KIND.perp.color} />
        <Slider label="أبعد M عن المحور (يمينًا/يسارًا)" value={e} min={-2.5} max={2.5} step={0.02} onChange={setE} color="#c2410c" display={eq ? "على المحور" : fix(e)} />
      </div>
      <div className="mt-3 rounded-2xl p-3 text-[1rem] font-semibold leading-8" style={{ background: eq ? KIND.perp.soft : "#fdf1e8", color: eq ? KIND.perp.dark : "#9a3412" }}>
        {eq ? `M على المحور ⇒ MB = MC = ${fix(mb)} ✓ (مهما حرّكتها صعودًا أو نزولًا)` : `M ليست على المحور ⇒ ${mb < mc ? "M أقرب إلى B" : "M أقرب إلى C"}: MB = ${fix(mb)} و MC = ${fix(mc)} (متفاوتتان)`}
      </div>
    </div>
  );
}

/* =================================================================== 3. shortest distance (altitude intro) */
export function ShortestDistanceLab() {
  const [x, setX] = useState(2.1);
  const A = pt(6.2, 4.6);
  const Fp = pt(6.2, 1);
  const Pp = pt(x, 1);
  const d = dist(A, Pp);
  const best = dist(A, Fp);
  const isMin = Math.abs(x - 6.2) < 0.06;
  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-4">
      <div dir="ltr" className="overflow-hidden rounded-2xl border border-slate-200 bg-[#fcfbf8]">
        <Canvas w={560} h={330} box={[0, 0, 11, 6]} center={pt(5.5, 3)} label="أقصر مسافة من نقطة إلى مستقيم">
          {[1, 2.5, 4, 8.5, 10].map((xx) => (
            <Seg key={xx} a={A} b={pt(xx, 1)} c="#cbd5e1" w={1.3} />
          ))}
          <Ln a={pt(0, 1)} b={pt(1, 1)} c="#33415c" w={3.5} />
          <Seg a={A} b={Fp} c={KIND.alt.color} w={2.4} dash={isMin ? undefined : "5 5"} op={isMin ? 1 : 0.55} />
          <Right at={Fp} u={pt(0, 1)} v={pt(1, 0)} c={KIND.alt.color} size={12} />
          <Seg a={A} b={Pp} c={isMin ? KIND.alt.color : "#c2410c"} w={3.2} />
          <Pt p={A} l="A" dir="n" />
          <Pt p={Fp} l="H" c={KIND.alt.color} dir="s" off={17} />
          <Pt p={Pp} l="P" c="#c2410c" r={6} dir="s" off={17} />
          <Txt p={pt(10.2, 1)} dy={22} c="#33415c">(BC)</Txt>
          <Txt p={mid(A, Pp)} c="#9a3412" dx={x < 6.2 ? -34 : 34} dy={-6}>AP = {fix(d)}</Txt>
        </Canvas>
      </div>
      <div className="mt-4">
        <Slider label="حرّك النقطة P على المستقيم (BC)" value={x} min={0.6} max={10.4} step={0.02} onChange={setX} color={KIND.alt.color} display={`AP = ${fix(d)}`} />
      </div>
      <div className="mt-3 rounded-2xl p-3 font-semibold leading-8" style={{ background: isMin ? KIND.alt.soft : "#f1f5f9", color: isMin ? KIND.alt.dark : "#475569" }}>
        {isMin ? `✓ أقصر مسافة ممكنة AP = AH = ${fix(best)} — عندما يكون (AP) عموديًا على (BC). هذا هو «الارتفاع».` : `AP = ${fix(d)} أطول من AH = ${fix(best)} بمقدار ${fix(d - best)} — اقترب من القدم H لتصغر المسافة.`}
      </div>
    </div>
  );
}

/* =================================================================== 4. angle bisector lab */
export function AngleBisectorLab({ focus = "angles" }: { focus?: "angles" | "dist" }) {
  const [phi, setPhi] = useState(30);
  const [s, setS] = useState(5.5);
  const a1 = 12;
  const a2 = 78;
  const A = pt(1, 0.8);
  const L = 8.6;
  const Bp = polar(A, L, a1);
  const Cp = polar(A, L, a2);
  const snap = Math.abs(phi - 45) < 1 ? 45 : phi;
  const ray = polar(A, L, snap);
  const Pp = polar(A, s, snap);
  const f1 = foot(Pp, A, Bp);
  const f2 = foot(Pp, A, Cp);
  const d1 = dist(Pp, f1);
  const d2 = dist(Pp, f2);
  const al1 = snap - a1;
  const al2 = a2 - snap;
  const eq = snap === 45;
  const col = eq ? KIND.bis.color : "#c2410c";
  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-4">
      <div dir="ltr" className="overflow-hidden rounded-2xl border border-slate-200 bg-[#fcfbf8]">
        <Canvas w={560} h={440} box={[0, 0, 10.6, 8.4]} center={pt(4, 4)} label="مختبر منصّف الزاوية">
          <Poly pts={[A, polar(A, 3.3, a1), polar(A, 3.3, snap)]} fill="#2f6fcb" fillOp={0.08} stroke="none" w={0} />
          <AngMark at={A} p1={Bp} p2={ray} r={50} c="#2f6fcb" fill="#2f6fcb" n={1} />
          <AngMark at={A} p1={ray} p2={Cp} r={62} c="#c2527a" fill="#c2527a" n={2} />
          <Seg a={A} b={Bp} c="#33415c" w={3.2} />
          <Seg a={A} b={Cp} c="#33415c" w={3.2} />
          <Seg a={A} b={ray} c={col} w={3} />
          {focus === "dist" && (
            <>
              <Seg a={Pp} b={f1} c="#2f6fcb" w={2.2} dash="6 4" />
              <Seg a={Pp} b={f2} c="#c2527a" w={2.2} dash="6 4" />
              <Right at={f1} u={unit(sub(Pp, f1))} v={unit(sub(A, f1))} c="#2f6fcb" size={11} />
              <Right at={f2} u={unit(sub(Pp, f2))} v={unit(sub(A, f2))} c="#c2527a" size={11} />
              <Pt p={f1} dir="se" c="#2f6fcb" r={3.5} />
              <Pt p={f2} dir="nw" c="#c2527a" r={3.5} />
              <Pt p={Pp} l="P" c={col} r={6} dir="n" />
            </>
          )}
          <Pt p={A} l="A" dir="sw" />
          <Lab p={Bp} t="B" dir="e" />
          <Lab p={Cp} t="C" dir="n" />
          <Txt p={polar(A, 5.2, (a1 + snap) / 2 - 3)} c="#2f6fcb" size={14} dy={-14}>{fix(al1, 1)}°</Txt>
          <Txt p={polar(A, 5.8, (a2 + snap) / 2 + 4)} c="#c2527a" size={14} dx={-18}>{fix(al2, 1)}°</Txt>
        </Canvas>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Slider label="دوّر نصف المستقيم [AX)" value={phi} min={14} max={76} step={0.5} onChange={setPhi} color={col} display={`${fix(snap, 1)}° عن [AB)`} />
        {focus === "dist" ? <Slider label="مكان P على نصف المستقيم" value={s} min={1.5} max={8} step={0.05} onChange={setS} color={KIND.bis.color} /> : <div />}
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <div className="rounded-2xl bg-slate-50 p-3 text-sm">
          <b>الزاويتان الناتجتان:</b> <span className="num-ltr" style={{ color: "#2f6fcb" }}>{fix(al1, 1)}°</span> و <span className="num-ltr" style={{ color: "#c2527a" }}>{fix(al2, 1)}°</span>
        </div>
        {focus === "dist" && (
          <div className="rounded-2xl bg-slate-50 p-3 text-sm">
            <b>بُعد P عن الضلعين:</b> <span className="num-ltr" style={{ color: "#2f6fcb" }}>{fix(d1)}</span> و <span className="num-ltr" style={{ color: "#c2527a" }}>{fix(d2)}</span>
          </div>
        )}
      </div>
      <div className="mt-3 rounded-2xl p-3 font-semibold leading-8" style={{ background: eq ? KIND.bis.soft : "#fdf1e8", color: eq ? KIND.bis.dark : "#9a3412" }}>
        {eq ? (focus === "dist" ? "✓ المستقيم هو المنصّف: الزاويتان متساويتان، والنقطة P متساوية البُعد عن ضلعَي الزاوية." : "✓ هذا هو المنصّف: الزاويتان الناتجتان متساويتان.") : focus === "dist" ? "المستقيم ليس منصّفًا: لاحظ أن البُعدين مختلفان — الأقرب إلى الضلع الأصغر زاويةً." : "الزاويتان غير متساويتين — دوّر حتى تتساويا تمامًا."}
      </div>
    </div>
  );
}

/* =================================================================== 5. plumb / balance lab */
const PX = { A: pt(150, 305), B: pt(405, 335), C: pt(300, 160) };
export function PlumbLab() {
  const [hang, setHang] = useState<number | null>(null);
  const [showMed, setShowMed] = useState(true);
  const verts = [PX.A, PX.B, PX.C];
  const names = ["A", "B", "C"];
  const G = pt((PX.A.x + PX.B.x + PX.C.x) / 3, (PX.A.y + PX.B.y + PX.C.y) / 3);
  const pin = pt(280, 66);
  let transform = "translate(0px,0px) rotate(0deg)";
  let ox = 0,
    oy = 0;
  let th = 0;
  if (hang !== null) {
    const v = verts[hang];
    ox = v.x;
    oy = v.y;
    const phi = (Math.atan2(G.y - v.y, G.x - v.x) * 180) / Math.PI;
    th = 90 - phi;
    transform = `translate(${pin.x - v.x}px,${pin.y - v.y}px) rotate(${th}deg)`;
  }
  const place = (p: P) => {
    if (hang === null) return p;
    const v = verts[hang];
    const c = Math.cos(rad(th));
    const s = Math.sin(rad(th));
    const dx = p.x - v.x;
    const dy = p.y - v.y;
    return pt(pin.x + dx * c - dy * s, pin.y + dx * s + dy * c);
  };
  const meds = [
    [PX.A, mid(PX.B, PX.C)],
    [PX.B, mid(PX.C, PX.A)],
    [PX.C, mid(PX.A, PX.B)],
  ];
  const labelOffset = (p: P) => {
    const v = pt(p.x - G.x, p.y - G.y);
    const l = Math.hypot(v.x, v.y);
    return pt((v.x / l) * 22, (v.y / l) * 22);
  };
  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-4">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {names.map((n, i) => (
          <Btn key={n} color={KIND.med.dark} ghost={hang !== i} onClick={() => setHang(i)}>
            علّق من {n}
          </Btn>
        ))}
        <Btn color="#64748b" ghost onClick={() => setHang(null)}>أنزل الصفيحة</Btn>
        <Toggle on={showMed} onClick={() => setShowMed(!showMed)} color={KIND.med.color}>إظهار المتوسطات</Toggle>
      </div>
      <div dir="ltr" className="overflow-hidden rounded-2xl border border-slate-200 bg-[#fcfbf8]">
        <svg viewBox="0 0 560 450" width="100%" style={{ maxWidth: 560, display: "block" }} role="img" aria-label="صفيحة مثلثية معلّقة وشاقول يمر بمركز الثقل">
          <rect x="150" y="14" width="260" height="10" rx="5" fill="#94a3b8" />
          {hang !== null && (
            <>
              <line x1={pin.x} y1={24} x2={pin.x} y2={pin.y} stroke="#64748b" strokeWidth={2} />
              <line x1={pin.x} y1={pin.y} x2={pin.x} y2={440} stroke="#d4503a" strokeWidth={2} strokeDasharray="7 6" className="layer-in" />
              <text x={pin.x + 10} y={430} className="svg-num" fill="#d4503a" style={{ fontSize: 13 }}>الشاقول</text>
            </>
          )}
          <g style={{ transform, transformOrigin: `${ox}px ${oy}px`, transition: "transform 1.1s cubic-bezier(.3,.7,.3,1)" }}>
            <polygon points={verts.map((v) => `${v.x},${v.y}`).join(" ")} fill="#fbe9c4" stroke="#8f5f00" strokeWidth={2.5} strokeLinejoin="round" />
            {showMed &&
              meds.map(([a, b], i) => (
                <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={KIND.med.color} strokeWidth={1.8} strokeDasharray="5 4" />
              ))}
            <circle cx={G.x} cy={G.y} r={7} fill={KIND.med.color} stroke="#fff" strokeWidth={2} />
          </g>
          {verts.map((v, i) => {
            const o = labelOffset(v);
            const p = place(pt(v.x + o.x, v.y + o.y));
            return (
              <text key={i} className="svg-label" textAnchor="middle" dominantBaseline="central" fill="#1a2440" x={0} y={0} style={{ transform: `translate(${p.x}px,${p.y}px)`, transition: "transform 1.1s cubic-bezier(.3,.7,.3,1)", fontSize: 19 }}>
                {names[i]}
              </text>
            );
          })}
          {(() => {
            const p = place(pt(G.x + 14, G.y + 8));
            return (
              <text className="svg-label" textAnchor="middle" dominantBaseline="central" fill={KIND.med.dark} x={0} y={0} style={{ transform: `translate(${p.x}px,${p.y}px)`, transition: "transform 1.1s cubic-bezier(.3,.7,.3,1)", fontSize: 19 }}>
                G
              </text>
            );
          })()}
          {hang !== null && <circle cx={pin.x} cy={pin.y} r={5} fill="#475569" />}
        </svg>
      </div>
      <div className="mt-3 rounded-2xl p-3 font-semibold leading-8" style={{ background: KIND.med.soft, color: KIND.med.dark }}>
        {hang === null ? "اختر رأسًا لتعليق الصفيحة المثلثية منه — ثم راقب الشاقول." : `عُلّقت الصفيحة من ${names[hang]}: الشاقول (الخط الأحمر المقطّع) يمرّ تمامًا بالنقطة G — جرّب الرؤوس الثلاثة: النتيجة نفسها!`}
      </div>
    </div>
  );
}

/* =================================================================== 6. six equal triangles */
function SixInner({ explode }: { explode: boolean }) {
  const { m } = useCv();
  const t: Tri = { A: pt(4.2, 6.4), B: pt(0.8, 0.8), C: pt(9.6, 1.6) };
  const g = derive(t);
  const tris: [P, P, P][] = [
    [t.A, g.mc, g.G],
    [g.mc, t.B, g.G],
    [t.B, g.ma, g.G],
    [g.ma, t.C, g.G],
    [t.C, g.mb, g.G],
    [g.mb, t.A, g.G],
  ];
  const cols = ["#f6c9b9", "#f9dfa6", "#cfe8cf", "#bfe0e8", "#cfc9f1", "#f1c6dc"];
  const gp = m(g.G);
  return (
    <>
      {tris.map((tr, i) => {
        const cx = (tr[0].x + tr[1].x + tr[2].x) / 3;
        const cy = (tr[0].y + tr[1].y + tr[2].y) / 3;
        const c = m(pt(cx, cy));
        const dx = c[0] - gp[0];
        const dy = c[1] - gp[1];
        const l = Math.hypot(dx, dy) || 1;
        const k = explode ? 26 : 0;
        return (
          <g key={i} style={{ transform: `translate(${(dx / l) * k}px,${(dy / l) * k}px)`, transition: "transform .8s cubic-bezier(.3,.7,.3,1)" }}>
            <Poly pts={tr} fill={cols[i]} stroke="#33415c" w={2} />
            <Txt p={pt(cx, cy)} size={15} c="#33415c">S/6</Txt>
          </g>
        );
      })}
      {!explode && (
        <>
          <Seg a={t.A} b={g.ma} c={KIND.med.color} w={2.4} />
          <Seg a={t.B} b={g.mb} c={KIND.med.color} w={2.4} />
          <Seg a={t.C} b={g.mc} c={KIND.med.color} w={2.4} />
          <Pt p={g.G} l="G" c={KIND.med.dark} dir="s" off={15} />
        </>
      )}
      {!explode && [t.A, t.B, t.C].map((p, i) => <Lab key={i} p={p} t={["A", "B", "C"][i]} off={19} />)}
    </>
  );
}
export function SixTriangles() {
  const [ex, setEx] = useState(false);
  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-4">
      <div className="mb-3">
        <Toggle on={ex} onClick={() => setEx(!ex)} color={KIND.med.color}>فكّك المثلث إلى ستة مثلثات</Toggle>
      </div>
      <div dir="ltr" className="overflow-hidden rounded-2xl border border-slate-200 bg-[#fcfbf8]">
        <Canvas w={560} h={360} box={[-0.6, -0.6, 10.8, 7.4]} center={pt(5, 3)} label="المتوسطات تقسم المثلث إلى ستة مثلثات متساوية المساحة">
          <SixInner explode={ex} />
        </Canvas>
      </div>
    </div>
  );
}

/* =================================================================== 7. orthocentric system */
export function OrthocentricSystem() {
  const [miss, setMiss] = useState(3);
  const base: Tri = { A: pt(5, 6.2), B: pt(1.5, 1.2), C: pt(9.2, 1.8) };
  const H = derive(base).H;
  const names = ["A", "B", "C", "H"];
  const pts = [base.A, base.B, base.C, H];
  const idx = [0, 1, 2, 3].filter((i) => i !== miss);
  const tri: Tri = { A: pts[idx[0]], B: pts[idx[1]], C: pts[idx[2]] };
  const triNames = idx.map((i) => names[i]);
  const box = useMemo(() => fitBox(pts, 1.1), []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-4">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-slate-500">اختر المثلث:</span>
        {[3, 2, 1, 0].map((mi) => {
          const nm = [0, 1, 2, 3].filter((i) => i !== mi).map((i) => names[i]).join("");
          return (
            <button key={mi} onClick={() => setMiss(mi)} className="rounded-full border px-4 py-1 font-semibold transition-all hover:-translate-y-0.5" style={miss === mi ? { background: KIND.alt.color, color: "#fff", borderColor: KIND.alt.color } : { background: "#fff", color: "#475569", borderColor: "#d5dbe7" }}>
              <span className="svg-label" style={{ stroke: "none", fontSize: 17 }}>{nm}</span>
            </button>
          );
        })}
      </div>
      <div dir="ltr" className="overflow-hidden rounded-2xl border border-slate-200 bg-[#fcfbf8]">
        <Canvas w={560} h={400} box={box} center={derive(base).G} label="المنظومة المتعامدة">
          <Poly pts={[tri.A, tri.B, tri.C]} fill={KIND.alt.color} fillOp={0.1} stroke="#33415c" w={2.6} />
          {[0, 1, 2].map((i) => <AltLine key={i} t={tri} i={i} marks />)}
          {pts.map((p, i) => (
            <g key={i}>
              <Dot p={p} c={i === miss ? KIND.alt.dark : "#243049"} r={i === miss ? 7 : 4.5} />
              <Lab p={p} t={names[i]} c={i === miss ? KIND.alt.dark : "#243049"} off={17} />
            </g>
          ))}
          <Circ c={pts[miss]} r={0.28} stroke={KIND.alt.color} w={2.5} />
        </Canvas>
      </div>
      <div className="mt-3 rounded-2xl p-3 font-semibold leading-8" style={{ background: KIND.alt.soft, color: KIND.alt.dark }}>
        مركز تعامد المثلث <span className="num-ltr">{triNames.join("")}</span> هو النقطة <span className="num-ltr">{names[miss]}</span> — أي النقطة الرابعة المتبقية!
      </div>
    </div>
  );
}

/* =================================================================== 8. detective game */
function randomTri(): Tri {
  for (let n = 0; n < 400; n++) {
    const A = pt(2 + Math.random() * 8, 4.6 + Math.random() * 2.2);
    const B = pt(0.8 + Math.random() * 3, 0.5 + Math.random() * 1.6);
    const C = pt(7.5 + Math.random() * 3.4, 0.5 + Math.random() * 2.2);
    const t = { A, B, C };
    const a = [angleAt(A, B, C), angleAt(B, C, A), angleAt(C, A, B)];
    const s = [dist(B, C), dist(C, A), dist(A, B)];
    if (Math.min(...a) > 40 && Math.max(...a) < 80 && Math.min(...s) > 3.8 && Math.max(...s) - Math.min(...s) > 0.9) return t;
  }
  return { A: pt(5, 6), B: pt(1.5, 1), C: pt(10, 1.8) };
}
type Q = { t: Tri; kind: Kind; i: number };
const newQ = (): Q => ({ t: randomTri(), kind: KINDS[Math.floor(Math.random() * 4)], i: Math.floor(Math.random() * 3) });
const WHY: Record<Kind, string> = {
  perp: "عمودي على الضلع (مربّع الزاوية القائمة) ويمرّ بمنتصفه (علامتا التساوي) ولا يمرّ برأس ← محور ضلع.",
  alt: "يمرّ برأس وعمودي على الضلع المقابل (مربّع الزاوية القائمة) ولا علامات تساوٍ على الضلع ← ارتفاع.",
  med: "يمرّ برأس وبمنتصف الضلع المقابل (علامات تساوي القطعتين) ولا يوجد تعامد ← متوسط.",
  bis: "يمرّ برأس ويقسم الزاوية إلى زاويتين متساويتين (أقواس متطابقة) ← منصّف.",
};
export function DetectiveGame() {
  const TOTAL = 8;
  const [q, setQ] = useState<Q>(newQ);
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [pick, setPick] = useState<Kind | null>(null);
  const [done, setDone] = useState(false);
  const answer = (k: Kind) => {
    if (pick) return;
    setPick(k);
    if (k === q.kind) setScore((s) => s + 1);
  };
  const next = () => {
    if (round >= TOTAL) return setDone(true);
    setRound(round + 1);
    setPick(null);
    setQ(newQ());
  };
  const restart = () => {
    setRound(1);
    setScore(0);
    setPick(null);
    setDone(false);
    setQ(newQ());
  };
  if (done)
    return (
      <Card className="text-center">
        <div className="text-6xl">{score >= 7 ? "🏆" : score >= 5 ? "🌟" : "💪"}</div>
        <h4 className="mt-2 text-2xl font-bold text-[#1a2440]">نتيجتك: {score} من {TOTAL}</h4>
        <p className="mt-1 text-slate-600">{score >= 7 ? "محقّق ماهر! تميّز الخطوط الأربعة بسهولة." : score >= 5 ? "جيد جدًا — راجع جدول المقارنة وأعد المحاولة." : "لا بأس! ارجع إلى «أسئلة التمييز الأربعة» وحاول من جديد."}</p>
        <div className="mt-4"><Btn onClick={restart} color="#7b6bd6">↺ جولة جديدة</Btn></div>
      </Card>
    );
  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-4">
      <div className="mb-3 flex items-center justify-between text-sm font-bold text-slate-600">
        <span>الجولة {round} / {TOTAL}</span>
        <span className="rounded-full bg-[#ece9fa] px-3 py-1 text-[#4c3fa3]">النقاط: {score}</span>
      </div>
      <div className="mb-2 text-center font-semibold text-[#243049]">ما اسم الخط المرسوم باللون البرتقالي الداكن؟</div>
      <div dir="ltr" className="overflow-hidden rounded-2xl border border-slate-200 bg-[#fcfbf8]">
        <Canvas w={560} h={330} box={[0, -0.4, 12, 7.8]} center={derive(q.t).G} label="خط في مثلث — حدّد نوعه">
          <Drawing t={q.t} kind={q.kind} i={q.i} color={pick ? KIND[q.kind].color : "#c2410c"} />
        </Canvas>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {KINDS.map((k) => {
          const right = pick && k === q.kind;
          const wrong = pick === k && k !== q.kind;
          return (
            <button key={k} disabled={!!pick} onClick={() => answer(k)} className="rounded-2xl border-2 px-3 py-3 font-bold transition-all enabled:hover:-translate-y-1 enabled:hover:shadow-lg" style={right ? { background: KIND[k].color, color: "#fff", borderColor: KIND[k].color } : wrong ? { background: "#fde8e4", color: "#9b2c1a", borderColor: "#d4503a" } : { background: KIND[k].soft, color: KIND[k].dark, borderColor: KIND[k].color + "55" }}>
              {KIND[k].name}
            </button>
          );
        })}
      </div>
      {pick && (
        <div className="fade-up mt-4 rounded-2xl p-3 leading-8" style={{ background: pick === q.kind ? "#e3f6ea" : "#fde8e4" }}>
          <b>{pick === q.kind ? "✓ إجابة صحيحة! " : `✗ الإجابة الصحيحة: ${KIND[q.kind].name}. `}</b>
          <R t={WHY[q.kind]} />
          <div className="mt-3"><Btn onClick={next} color="#7b6bd6">{round >= TOTAL ? "عرض النتيجة" : "الجولة التالية ←"}</Btn></div>
        </div>
      )}
    </div>
  );
}

/* =================================================================== 9. decision tool */
const PROPS = [
  { id: "vertex", label: "يمرّ برأس المثلث" },
  { id: "perp", label: "عمودي على الضلع" },
  { id: "mid", label: "يمرّ بمنتصف الضلع" },
  { id: "bis", label: "يقسم الزاوية إلى زاويتين متساويتين" },
];
const REQ: Record<Kind, string[]> = { perp: ["perp", "mid"], alt: ["vertex", "perp"], med: ["vertex", "mid"], bis: ["vertex", "bis"] };
export function DecisionTool() {
  const [on, setOn] = useState<string[]>([]);
  const tog = (id: string) => setOn((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));
  const match = KINDS.filter((k) => REQ[k].every((r) => on.includes(r)));
  const iso = ["vertex", "perp", "mid"].every((r) => on.includes(r));
  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-4 md:p-6">
      <div className="mb-3 font-semibold text-slate-600">فعّل الصفات التي يملكها الخط الذي تتأمّله:</div>
      <div className="grid gap-2 sm:grid-cols-2">
        {PROPS.map((p) => (
          <button key={p.id} onClick={() => tog(p.id)} className="flex items-center gap-3 rounded-2xl border-2 p-3 text-right font-semibold transition-all hover:-translate-y-0.5" style={on.includes(p.id) ? { background: "#243049", color: "#fff", borderColor: "#243049" } : { background: "#fff", color: "#475569", borderColor: "#e2e8f0" }}>
            <span className="flex h-7 w-7 items-center justify-center rounded-full text-sm" style={{ background: on.includes(p.id) ? "#fff" : "#f1f5f9", color: "#243049" }}>{on.includes(p.id) ? "✓" : ""}</span>
            {p.label}
          </button>
        ))}
      </div>
      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        {KINDS.map((k) => {
          const ok = REQ[k].every((r) => on.includes(r));
          const missing = REQ[k].filter((r) => !on.includes(r)).map((r) => PROPS.find((p) => p.id === r)!.label);
          return (
            <div key={k} className="rounded-2xl border-2 p-3 transition-all" style={ok ? { background: KIND[k].color, color: "#fff", borderColor: KIND[k].color, boxShadow: `0 8px 22px ${KIND[k].color}55` } : { background: "#fff", borderColor: "#e2e8f0", color: "#94a3b8" }}>
              <div className="text-lg font-bold">{ok ? "✓ " : ""}{KIND[k].name}</div>
              <div className="text-sm">{ok ? "جميع شروط تعريفه متحققة" : `ينقصه: ${missing.join(" + ")}`}</div>
            </div>
          );
        })}
      </div>
      <div className="mt-4 rounded-2xl bg-slate-50 p-3 leading-8 text-slate-700">
        {on.length === 0 && "ابدأ بتفعيل صفة أو أكثر…"}
        {on.length > 0 && match.length === 0 && "الصفات المختارة لا تكفي لتحديد خط مميز: لكل خط من الأربعة صفتان أساسيتان (انظر البطاقات أعلاه)."}
        {match.length === 1 && `الخط هو «${KIND[match[0]].name}».`}
        {match.length > 1 && !iso && `هذه الصفات تحقق تعريف أكثر من خط: ${match.map((k) => KIND[k].name).join(" و")}.`}
        {iso && (
          <>
            <b>🎯 حالة خاصة جميلة:</b> الخط يمرّ برأس ويكون عموديًا على الضلع المقابل وفي منتصفه — فهو ارتفاع ومتوسط ومحور في آن واحد، وهذا لا يحدث إلا في المثلث <b>المتساوي الساقين</b> (على الخط الصادر من رأسه)!
          </>
        )}
      </div>
    </div>
  );
}

export { TriBase };
