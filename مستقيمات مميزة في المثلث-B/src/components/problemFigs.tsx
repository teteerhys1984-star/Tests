import { type Tri, pt, add, sub, mul, mid, derive, polar, unit, rad, centroid } from "../lib/geo";
import { Canvas, Poly, Seg, Ln, Pt, Ticks, Right, AngMark, Circ, Txt, fitBox } from "./svg";
import { KindFigure, AltLine, MedLine, BisLine, PerpLine } from "./TriangleLab";
import { KIND, Fig } from "./ui";
import { STD } from "../lib/std";

const INK = "#33415c";
const TEAL = KIND.perp.color;
const RED = KIND.alt.color;
const AMB = KIND.med.color;
const VIO = KIND.bis.color;
const ORG = "#c2410c";
const BLUE = "#2f6fcb";

/* ---------------------------------------------------------------- helpers */
function Grid({ x0, y0, x1, y1 }: { x0: number; y0: number; x1: number; y1: number }) {
  const xs: number[] = [];
  const ys: number[] = [];
  for (let x = Math.ceil(x0); x <= x1; x++) xs.push(x);
  for (let y = Math.ceil(y0); y <= y1; y++) ys.push(y);
  return (
    <g>
      {xs.map((x) => (
        <Seg key={"x" + x} a={pt(x, y0)} b={pt(x, y1)} c={x === 0 ? "#94a3b8" : "#e6e2d8"} w={x === 0 ? 1.6 : 1} />
      ))}
      {ys.map((y) => (
        <Seg key={"y" + y} a={pt(x0, y)} b={pt(x1, y)} c={y === 0 ? "#94a3b8" : "#e6e2d8"} w={y === 0 ? 1.6 : 1} />
      ))}
      {xs.map((x) => (x % 2 === 0 && x !== 0 ? <Txt key={"tx" + x} p={pt(x, 0)} dy={13} size={11} c="#94a3b8">{x}</Txt> : null))}
      {ys.map((y) => (y % 2 === 0 && y !== 0 ? <Txt key={"ty" + y} p={pt(0, y)} dx={-11} size={11} c="#94a3b8">{y}</Txt> : null))}
    </g>
  );
}

function triFromAngles(Bdeg: number, Cdeg: number, a: number): Tri {
  const Adeg = 180 - Bdeg - Cdeg;
  const t = (a * Math.sin(rad(Cdeg))) / Math.sin(rad(Adeg));
  return { A: polar(pt(0, 0), t, Bdeg), B: pt(0, 0), C: pt(a, 0) };
}


/* ================================================================ 1 */
export function PF1({ sol }: { sol?: boolean }) {
  const panels: { k: "bis" | "perp" | "alt" | "med"; i: number; n: string; ans: string }[] = [
    { k: "bis", i: 0, n: "أ", ans: "منصّف الزاوية Â" },
    { k: "perp", i: 1, n: "ب", ans: "محور الضلع [CA]" },
    { k: "alt", i: 2, n: "ج", ans: "الارتفاع من C" },
    { k: "med", i: 1, n: "د", ans: "المتوسط من B" },
  ];
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {panels.map((p) => (
        <Fig key={p.n} caption={sol ? `(${p.n}) ${p.ans}` : `الشكل (${p.n})`}>
          <KindFigure t={STD} kind={p.k} i={p.i} w={320} h={225} color={sol ? KIND[p.k].color : ORG} />
        </Fig>
      ))}
    </div>
  );
}

/* ================================================================ 2 */
export function PF2({ sol }: { sol?: boolean }) {
  const A = pt(5, 12);
  const B = pt(0, 0);
  const C = pt(10, 0);
  const M = pt(5, 0);
  const O = pt(5, 119 / 24);
  const G = pt(5, 4);
  const I = pt(5, 10 / 3);
  const H = pt(5, 119 / 12);
  const box = fitBox([A, B, C, pt(5 - 7.1, -2.1), pt(5 + 7.1, 12)], 0.5);
  return (
    <Canvas w={520} h={460} box={sol ? box : fitBox([A, B, C], 1.2)} center={pt(5, 5)} label="مثلث متساوي الساقين 13-13-10">
      {sol && <Circ c={O} r={169 / 24} stroke={TEAL} w={1.8} dash="7 6" />}
      {sol && <Circ c={I} r={10 / 3} stroke={VIO} w={2} fill={VIO} fillOp={0.08} />}
      <Poly pts={[A, B, C]} fill="#e5ecfa" fillOp={0.75} stroke={INK} w={2.6} />
      <Ticks a={A} b={B} n={2} c={INK} />
      <Ticks a={A} b={C} n={2} c={INK} />
      <Txt p={mid(A, B)} dx={-20} dy={-4} c="#475569">13</Txt>
      <Txt p={mid(A, C)} dx={20} dy={-4} c="#475569">13</Txt>
      <Txt p={mid(B, C)} dx={46} dy={20} c="#475569">10</Txt>
      {sol && (
        <>
          <Seg a={A} b={M} c={RED} w={2.8} />
          <Right at={M} u={pt(0, 1)} v={pt(1, 0)} c={RED} />
          <Ticks a={B} b={M} n={1} c={AMB} />
          <Ticks a={M} b={C} n={1} c={AMB} />
          <AngMark at={A} p1={B} p2={M} n={1} c={VIO} r={36} />
          <AngMark at={A} p1={M} p2={C} n={1} c={VIO} r={36} />
          <Pt p={O} l="O" c={TEAL} r={5} dir="w" off={14} />
          <Pt p={G} l="G" c={AMB} r={5} dir="e" off={14} />
          <Pt p={I} l="I" c={VIO} r={5} dir="w" off={14} />
          <Pt p={H} l="H" c={RED} r={5} dir="e" off={14} />
        </>
      )}
      <Pt p={A} l="A" dir="n" off={15} />
      <Pt p={B} l="B" dir="sw" off={15} />
      <Pt p={C} l="C" dir="se" off={15} />
      <Pt p={M} l="M" dir="s" off={15} r={3.5} />
    </Canvas>
  );
}

/* ================================================================ 3 */
export function PF3({ sol }: { sol?: boolean }) {
  const A = pt(0, 0);
  const B = pt(0, 6);
  const C = pt(8, 0);
  const M = pt(4, 3);
  const D = pt(2.88, 3.84);
  const Gp = pt(8 / 3, 2);
  const box = sol ? fitBox([pt(-1, -2), pt(9, 8)], 0.2) : fitBox([A, B, C], 1.3);
  return (
    <Canvas w={520} h={420} box={box} center={pt(3, 3)} label="مثلث قائم 6-8-10">
      {sol && <Circ c={M} r={5} stroke={TEAL} w={1.8} dash="7 6" />}
      {sol && <Circ c={pt(2, 2)} r={2} stroke={VIO} w={2} fill={VIO} fillOp={0.08} />}
      <Poly pts={[A, B, C]} fill="#e5ecfa" fillOp={0.75} stroke={INK} w={2.6} />
      <Right at={A} u={pt(1, 0)} v={pt(0, 1)} c={INK} size={13} />
      <Txt p={mid(A, B)} dx={-16} c="#475569">6</Txt>
      <Txt p={mid(A, C)} dy={18} c="#475569">8</Txt>
      {sol && (
        <>
          <Seg a={A} b={D} c={RED} w={2.6} />
          <Right at={D} u={unit(sub(A, D))} v={unit(sub(B, D))} c={RED} />
          <Seg a={A} b={M} c={AMB} w={2.6} />
          <Ticks a={B} b={M} n={2} c={AMB} />
          <Ticks a={M} b={C} n={2} c={AMB} />
          <Txt p={mid(A, D)} c={RED} dx={-18} dy={-2}>4.8</Txt>
          <Pt p={D} l="D" c={RED} r={3.5} dir="ne" off={14} />
          <Pt p={M} l="M" c={TEAL} r={5} dir="ne" off={15} />
          <Pt p={Gp} l="G" c={AMB} r={4.5} dir="n" off={14} />
          <Pt p={pt(2, 2)} l="I" c={VIO} r={4.5} dir="s" off={14} />
        </>
      )}
      <Pt p={A} l="A" dir="sw" />
      <Pt p={B} l="B" dir="nw" />
      <Pt p={C} l="C" dir="se" />
    </Canvas>
  );
}

/* ================================================================ 4 */
export function PF4({ sol }: { sol?: boolean }) {
  const t = triFromAngles(50, 70, 7);
  const g = derive(t);
  const { A, B, C } = t;
  const D = g.fa;
  const E = g.da;
  return (
    <Canvas w={520} h={430} box={fitBox([A, B, C], 1.1)} center={g.G} label="مثلث زاويتاه 50 و 70 درجة">
      <Poly pts={[A, B, C]} fill="#e5ecfa" fillOp={0.75} stroke={INK} w={2.6} />
      <Seg a={B} b={g.I} c={VIO} w={2.4} />
      <Seg a={C} b={g.I} c={VIO} w={2.4} />
      <AngMark at={B} p1={A} p2={g.I} n={1} c={VIO} r={32} />
      <AngMark at={B} p1={g.I} p2={C} n={1} c={VIO} r={32} />
      <AngMark at={C} p1={B} p2={g.I} n={2} c={VIO} r={30} />
      <AngMark at={C} p1={g.I} p2={A} n={2} c={VIO} r={30} />
      <Txt p={B} dx={58} dy={-8} c={INK} size={14}>50°</Txt>
      <Txt p={C} dx={-52} dy={-10} c={INK} size={14}>70°</Txt>
      <Seg a={A} b={D} c={RED} w={2.4} dash="6 4" />
      <Right at={D} u={unit(sub(A, D))} v={pt(1, 0)} c={RED} />
      <Pt p={D} l="D" c={RED} r={3.5} dir="s" off={14} />
      {sol && (
        <>
          <Seg a={A} b={E} c={VIO} w={2.6} />
          <AngMark at={A} p1={B} p2={E} n={3} c={VIO} r={34} />
          <AngMark at={A} p1={E} p2={C} n={3} c={VIO} r={34} />
          <Pt p={E} l="E" c={VIO} r={3.5} dir="s" off={14} />
          <Txt p={A} dx={-56} dy={42} c={VIO} size={13}>30°</Txt>
          <Txt p={A} dx={52} dy={46} c={VIO} size={13}>30°</Txt>
        </>
      )}
      <Pt p={g.I} l="I" c={VIO} r={5} dir="n" off={14} />
      <Pt p={A} l="A" dir="n" off={15} />
      <Pt p={B} l="B" dir="sw" off={15} />
      <Pt p={C} l="C" dir="se" off={15} />
    </Canvas>
  );
}

/* ================================================================ 5 */
const GA = pt(0, 0);
const GB = pt(8, 0);
const GC = pt(2, 6);
export function PF5({ sol }: { sol?: boolean }) {
  const O = pt(4, 2);
  const Dd = pt(8, 4);
  const Ee = pt(6, 5);
  return (
    <Canvas w={520} h={420} box={[-1.2, -1.4, 10.2, 7.4]} center={O} label="ثلاث قرى في معلم متجانس">
      <Grid x0={-1} y0={-1} x1={10} y1={7} />
      {sol && <Circ c={O} r={Math.sqrt(20)} stroke={TEAL} w={2} dash="7 6" fill={TEAL} fillOp={0.05} />}
      <Poly pts={[GA, GB, GC]} fill="#e5ecfa" fillOp={0.6} stroke={INK} w={2.6} />
      {sol && <Ln a={pt(4, 0)} b={pt(4, 1)} c={TEAL} w={2.4} />}
      {sol && <Ln a={pt(1, 3)} b={pt(4, 2)} c={TEAL} w={2.4} />}
      {sol && <Ln a={pt(5, 3)} b={pt(4, 2)} c={TEAL} w={1.6} dash="5 5" />}
      <Pt p={GA} l="A(0,0)" dir="sw" off={26} />
      <Pt p={GB} l="B(8,0)" dir="se" off={28} />
      <Pt p={GC} l="C(2,6)" dir="nw" off={30} />
      <Pt p={Dd} l="D" dir="e" c={BLUE} r={4} />
      <Pt p={Ee} l="E" dir="e" c={BLUE} r={4} />
      {sol && <Pt p={O} l="O" c={TEAL} r={6} dir="sw" off={15} />}
    </Canvas>
  );
}

/* ================================================================ 6 */
export function PF6({ sol }: { sol?: boolean }) {
  const t: Tri = { A: GA, B: GB, C: GC };
  const g = derive(t);
  return (
    <Canvas w={520} h={420} box={[-1.2, -1.4, 10.2, 7.4]} center={g.G} label="المتوسطات في المثلث ذي الإحداثيات">
      <Grid x0={-1} y0={-1} x1={10} y1={7} />
      <Poly pts={[GA, GB, GC]} fill="#e5ecfa" fillOp={0.6} stroke={INK} w={2.6} />
      {sol && [0, 1, 2].map((i) => <MedLine key={i} t={t} i={i} />)}
      {sol && (
        <>
          <Pt p={g.ma} l="M(5,3)" dir="e" c="#8f5f00" r={3.5} off={28} />
          <Pt p={g.mb} l="N(1,3)" dir="w" c="#8f5f00" r={3.5} off={28} />
          <Pt p={g.mc} l="L(4,0)" dir="s" c="#8f5f00" r={3.5} off={20} />
          <Pt p={g.G} l="G" c={AMB} r={6} dir="se" off={15} />
        </>
      )}
      <Pt p={GA} l="A" dir="sw" />
      <Pt p={GB} l="B" dir="se" />
      <Pt p={GC} l="C" dir="nw" />
    </Canvas>
  );
}

/* ================================================================ 7 */
export function PF7({ sol }: { sol?: boolean }) {
  const t: Tri = { A: GA, B: GB, C: GC };
  const g = derive(t);
  return (
    <Canvas w={520} h={420} box={[-1.2, -1.4, 10.2, 7.4]} center={g.G} label="الارتفاعات ومستقيم أويلر">
      <Grid x0={-1} y0={-1} x1={10} y1={7} />
      <Poly pts={[GA, GB, GC]} fill="#e5ecfa" fillOp={0.6} stroke={INK} w={2.6} />
      {sol && [0, 1, 2].map((i) => <AltLine key={i} t={t} i={i} />)}
      {sol && <Ln a={g.O} b={g.H} c="#0f172a" w={1.8} dash="2 5" />}
      {sol && (
        <>
          <Pt p={g.H} l="H" c={RED} r={5.5} dir="nw" off={15} />
          <Pt p={g.G} l="G" c={AMB} r={5.5} dir="s" off={15} />
          <Pt p={g.O} l="O" c={TEAL} r={5.5} dir="ne" off={15} />
        </>
      )}
      <Pt p={GA} l="A" dir="sw" />
      <Pt p={GB} l="B" dir="se" />
      <Pt p={GC} l="C" dir="nw" />
    </Canvas>
  );
}

/* ================================================================ 8 */
export function PF8({ sol }: { sol?: boolean }) {
  const A = pt(0, 0);
  const B = pt(6, 0);
  const Dd = pt(2, 3.6);
  const Cc = add(B, sub(Dd, A));
  const O = mid(A, Cc);
  const M = mid(A, B);
  const N = mid(Cc, Dd);
  const G = centroid(A, B, Cc);
  const G2 = centroid(A, Cc, Dd);
  return (
    <Canvas w={520} h={330} box={[-1, -1, 9.6, 4.9]} center={O} label="متوازي أضلاع وتثليث القطر">
      <Poly pts={[A, B, Cc, Dd]} fill="#e5ecfa" fillOp={0.7} stroke={INK} w={2.6} />
      <Seg a={Dd} b={B} c={sol ? "#0f172a" : "#64748b"} w={sol ? 2.8 : 1.8} dash={sol ? undefined : "6 4"} />
      <Seg a={A} b={Cc} c="#64748b" w={1.6} dash="6 4" />
      <Seg a={Cc} b={M} c={AMB} w={2.4} />
      <Seg a={A} b={N} c={VIO} w={2.4} />
      <Ticks a={A} b={M} n={2} c={INK} />
      <Ticks a={M} b={B} n={2} c={INK} />
      <Ticks a={Dd} b={N} n={3} c={INK} />
      <Ticks a={N} b={Cc} n={3} c={INK} />
      {sol && (
        <>
          <Ticks a={B} b={G} n={1} c="#0f172a" t={0.5} />
          <Ticks a={G} b={G2} n={1} c="#0f172a" t={0.5} />
          <Ticks a={G2} b={Dd} n={1} c="#0f172a" t={0.5} />
        </>
      )}
      <Pt p={A} l="A" dir="sw" />
      <Pt p={B} l="B" dir="se" />
      <Pt p={Cc} l="C" dir="ne" />
      <Pt p={Dd} l="D" dir="nw" />
      <Pt p={O} l="O" dir="n" off={15} r={3.5} />
      <Pt p={M} l="M" dir="s" off={15} r={3.5} />
      <Pt p={N} l="N" dir="n" off={15} r={3.5} />
      <Pt p={G} l="G" c={AMB} dir="se" off={14} r={5} />
      <Pt p={G2} l="G′" c={VIO} dir="nw" off={14} r={5} />
    </Canvas>
  );
}

/* ================================================================ 9 */
export function PF9({ sol }: { sol?: boolean }) {
  const B = pt(0, 0);
  const C = pt(14, 0);
  const x = (81 - 144 + 196) / 28;
  const A = pt(x, Math.sqrt(81 - x * x));
  const t: Tri = { A, B, C };
  const g = derive(t);
  const k = 1 - g.r / A.y;
  const Pp = add(B, mul(sub(A, B), 1 - k));
  const Qp = add(C, mul(sub(A, C), 1 - k));
  return (
    <Canvas w={540} h={400} box={fitBox([A, B, C], 1)} center={g.G} label="مثلث ومنصّفان ومستقيم موازٍ">
      <Poly pts={[A, B, C]} fill="#e5ecfa" fillOp={0.75} stroke={INK} w={2.6} />
      <Seg a={B} b={g.I} c={VIO} w={2.4} />
      <Seg a={C} b={g.I} c={VIO} w={2.4} />
      <AngMark at={B} p1={A} p2={g.I} n={1} c={VIO} r={34} />
      <AngMark at={B} p1={g.I} p2={C} n={1} c={VIO} r={34} />
      <AngMark at={C} p1={B} p2={g.I} n={2} c={VIO} r={32} />
      <AngMark at={C} p1={g.I} p2={A} n={2} c={VIO} r={32} />
      <Seg a={Pp} b={Qp} c={ORG} w={2.6} />
      {sol && (
        <>
          <Ticks a={Pp} b={g.I} n={1} c={RED} />
          <Ticks a={Pp} b={B} n={1} c={RED} t={0.5} />
          <Ticks a={Qp} b={g.I} n={2} c={BLUE} />
          <Ticks a={Qp} b={C} n={2} c={BLUE} t={0.5} />
          <Seg a={Pp} b={g.I} c={RED} w={3} />
          <Seg a={g.I} b={Qp} c={BLUE} w={3} />
        </>
      )}
      <Pt p={g.I} l="I" c={VIO} r={5} dir="s" off={15} />
      <Pt p={Pp} l="P" c={ORG} dir="w" off={15} r={4} />
      <Pt p={Qp} l="Q" c={ORG} dir="e" off={15} r={4} />
      <Pt p={A} l="A" dir="n" off={15} />
      <Pt p={B} l="B" dir="sw" off={15} />
      <Pt p={C} l="C" dir="se" off={15} />
      <Txt p={mid(A, B)} dx={-20} c="#475569">9</Txt>
      <Txt p={mid(A, C)} dx={20} c="#475569">12</Txt>
      <Txt p={mid(B, C)} dy={20} c="#475569">14</Txt>
    </Canvas>
  );
}

/* ================================================================ 10 */
export function PF10({ sol }: { sol?: boolean }) {
  const s = 6;
  const B = pt(0, 0);
  const C = pt(s, 0);
  const A = pt(s / 2, (s * Math.sqrt(3)) / 2);
  const t: Tri = { A, B, C };
  const g = derive(t);
  const R = 2 * Math.sqrt(3);
  const r = Math.sqrt(3);
  const M = g.ma;
  return (
    <Canvas w={520} h={470} box={sol ? fitBox([pt(3 - R, g.G.y - R), pt(3 + R, g.G.y + R)], 0.5) : fitBox([A, B, C], 1.3)} center={g.G} label="مثلث متساوي الأضلاع طول ضلعه 6">
      {sol && <Circ c={g.G} r={R} stroke={TEAL} w={2} dash="7 6" />}
      {sol && <Circ c={g.G} r={r} stroke={VIO} w={2} fill={VIO} fillOp={0.1} />}
      <Poly pts={[A, B, C]} fill="#e5ecfa" fillOp={0.75} stroke={INK} w={2.6} />
      <Ticks a={A} b={B} n={1} c={INK} />
      <Ticks a={B} b={C} n={1} c={INK} />
      <Ticks a={C} b={A} n={1} c={INK} />
      {sol && (
        <>
          <PerpLine t={t} i={0} marks={false} w={2.2} />
          <AltLine t={t} i={0} marks />
          <MedLine t={t} i={0} marks={false} />
          <BisLine t={t} i={0} marks />
          {[1, 2].map((i) => <PerpLine key={i} t={t} i={i} marks={false} w={1.4} />)}
          <Pt p={g.G} l="O=H=G=I" c="#243049" r={5.5} dir="e" off={36} />
        </>
      )}
      <Pt p={A} l="A" dir="n" off={15} />
      <Pt p={B} l="B" dir="sw" off={15} />
      <Pt p={C} l="C" dir="se" off={15} />
      <Pt p={M} l="M" dir="s" off={15} r={3.5} />
      <Txt p={mid(B, C)} dy={32} c="#475569">6</Txt>
    </Canvas>
  );
}
