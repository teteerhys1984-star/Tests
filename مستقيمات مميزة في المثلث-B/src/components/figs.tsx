import { useState } from "react";
import { type P, type Tri, pt, add, sub, mul, mid, foot, dist, derive, fix, polar, unit, circumcenter, centroid } from "../lib/geo";
import { Canvas, Poly, Seg, Ln, Dot, Lab, Pt, Ticks, Right, AngMark, Circ, Arc, Txt, angOf, fitBox } from "./svg";
import { TriBase, AltLine } from "./TriangleLab";
import { KIND, Stepper, Slider } from "./ui";
import { M } from "./KMath";

const TEAL = KIND.perp.color;
const RED = KIND.alt.color;
const AMB = KIND.med.color;
const VIO = KIND.bis.color;
const INK = "#33415c";

/* ============================================================== compass: perpendicular bisector */
export function CompassPerp() {
  const B = pt(1, 3);
  const C = pt(8, 3);
  const rho = 4.2;
  const h = Math.sqrt(rho * rho - 3.5 * 3.5);
  const mm = pt(4.5, 3);
  const Pp = pt(4.5, 3 + h);
  const Qp = pt(4.5, 3 - h);
  const ang = (Math.atan2(h, 3.5) * 180) / Math.PI + 14;
  const steps = [
    { title: "ارسم القطعة", text: "ارسم القطعة المستقيمة $[BC]$ التي نريد محورها." },
    { title: "قوس من B", text: "افتح الفرجار فتحةً **أكبر من نصف** $BC$، وارسم قوسًا (أو دائرة) مركزه $B$ ، فوق القطعة وتحتها." },
    { title: "قوس من C", text: "دون أن تغيّر فتحة الفرجار، ارسم قوسًا مركزه $C$. يتقاطع القوسان في نقطتين $P$ و $Q$ ، وكلٌّ منهما تبعد المسافة نفسها عن $B$ وعن $C$." },
    { title: "ارسم المحور", text: "وصِّل $P$ بـ $Q$ بالمسطرة: المستقيم $(PQ)$ هو **محور** $[BC]$ . يقطع القطعة في منتصفها $I$ وهو عمودي عليها." },
  ];
  return (
    <Stepper
      accent={TEAL}
      steps={steps}
      figure={(s) => (
        <Canvas w={520} h={380} box={[-0.2, -0.3, 9.2, 6.6]} center={pt(4.5, 3)} label="رسم محور قطعة بالفرجار">
          {s >= 1 && <Arc c={B} r={rho} from={-ang} to={ang} stroke="#2f6fcb" w={2} />}
          {s >= 2 && <Arc c={C} r={rho} from={180 - ang} to={180 + ang} stroke="#c2527a" w={2} />}
          {s >= 3 && <Ln a={Pp} b={Qp} c={TEAL} w={3} />}
          {s >= 3 && <Right at={mm} u={pt(1, 0)} v={pt(0, 1)} c={TEAL} size={12} />}
          {s >= 3 && <Ticks a={B} b={mm} n={2} c={TEAL} />}
          {s >= 3 && <Ticks a={mm} b={C} n={2} c={TEAL} />}
          <Seg a={B} b={C} c={INK} w={3.5} />
          <Pt p={B} l="B" dir="w" />
          <Pt p={C} l="C" dir="e" />
          {s >= 2 && <Pt p={Pp} l="P" dir="n" c={TEAL} />}
          {s >= 2 && <Pt p={Qp} l="Q" dir="s" c={TEAL} />}
          {s >= 3 && <Pt p={mm} l="I" dir="se" off={15} c={TEAL} />}
        </Canvas>
      )}
    />
  );
}

/* ============================================================== compass: angle bisector */
export function CompassAngle() {
  const A = pt(1, 1);
  const r = 3.6;
  const rho = 3;
  const Bp = polar(A, 8.2, 10);
  const Cp = polar(A, 8.2, 70);
  const E = polar(A, r, 10);
  const F = polar(A, r, 70);
  const dP = r * Math.cos((30 * Math.PI) / 180) + Math.sqrt(rho * rho - (r * 0.5) ** 2);
  const Pp = polar(A, dP, 40);
  const aE = angOf(E, Pp);
  const aF = angOf(F, Pp);
  const steps = [
    { title: "الزاوية", text: "لدينا الزاوية $\\widehat{BAC}$ برأسها $A$ ." },
    { title: "قوس مركزه الرأس", text: "ضع سنّ الفرجار على $A$ وارسم قوسًا يقطع ضلعَي الزاوية في $E$ و $F$ ، فيكون $AE = AF$ ." },
    { title: "قوسان متقاطعان", text: "بالفتحة نفسها (أكبر من نصف $EF$ ) ارسم قوسًا مركزه $E$ وآخر مركزه $F$: يتقاطعان في نقطة $P$ داخل الزاوية." },
    { title: "ارسم المنصّف", text: "ارسم نصف المستقيم $[AP)$ : إنه **منصّف** الزاوية $\\widehat{BAC}$ ، فهو يقسمها إلى زاويتين متساويتين." },
  ];
  return (
    <Stepper
      accent={VIO}
      steps={steps}
      figure={(s) => (
        <Canvas w={520} h={440} box={[0, 0, 9.4, 8.2]} center={pt(4, 4)} label="رسم منصّف زاوية بالفرجار">
          {s >= 1 && <Arc c={A} r={r} from={2} to={78} stroke="#2f6fcb" w={2} />}
          {s >= 2 && <Arc c={E} r={rho} from={aE - 24} to={aE + 24} stroke="#2f6fcb" w={2} />}
          {s >= 2 && <Arc c={F} r={rho} from={aF - 24} to={aF + 24} stroke="#c2527a" w={2} />}
          {s >= 3 && <Seg a={A} b={polar(A, 7.6, 40)} c={VIO} w={3} />}
          {s >= 3 && <AngMark at={A} p1={Bp} p2={Pp} r={44} n={1} c={VIO} fill={VIO} />}
          {s >= 3 && <AngMark at={A} p1={Pp} p2={Cp} r={44} n={1} c={VIO} fill={VIO} />}
          <Seg a={A} b={Bp} c={INK} w={3} />
          <Seg a={A} b={Cp} c={INK} w={3} />
          <Pt p={A} l="A" dir="sw" />
          <Lab p={Bp} t="B" dir="e" />
          <Lab p={Cp} t="C" dir="n" />
          {s >= 1 && <Pt p={E} l="E" dir="se" off={15} c="#2f6fcb" r={3.5} />}
          {s >= 1 && <Pt p={F} l="F" dir="nw" off={15} c="#c2527a" r={3.5} />}
          {s >= 2 && <Pt p={Pp} l="P" dir="ne" c={VIO} />}
        </Canvas>
      )}
    />
  );
}

/* ============================================================== proof: altitudes concur */
export function AltProof() {
  const t: Tri = { A: pt(4.6, 5.2), B: pt(2.2, 2.4), C: pt(8.4, 2.8) };
  const { A, B, C } = t;
  const Mm = sub(add(A, B), C);
  const Pp = sub(add(A, C), B);
  const N = sub(add(B, C), A);
  const H = circumcenter(Mm, N, Pp);
  const box = fitBox([Mm, N, Pp, A], 0.9);
  const steps = [
    { title: "المثلث ABC", text: "ليكن $ABC$ مثلثًا كيفيًّا، ونريد أن نبرهن أنّ ارتفاعاته الثلاثة تتلاقى في نقطة واحدة." },
    { title: "مستقيمات موازية", text: "نرسم من كل رأس مستقيمًا **يوازي الضلع المقابل**. تتقاطع هذه المستقيمات الثلاثة في $M$ و $N$ و $P$ فيتشكّل مثلث أكبر $MNP$ ." },
    { title: "متوازيات أضلاع", text: "الرباعي $MACB$ متوازي أضلاع، إذن $MA = BC$ . والرباعي $ABCP$ متوازي أضلاع، إذن $AP = BC$ . فنستنتج $MA = AP$ : أي إنّ $A$ **منتصف** $[MP]$ . وبالمثل $B$ منتصف $[MN]$ و $C$ منتصف $[NP]$ ." },
    { title: "الارتفاعات = محاور", text: "الارتفاع من $A$ عمودي على $(BC)$ ، و $(BC)\\parallel(MP)$ ، فهو عمودي على $[MP]$ ويمرّ بمنتصفه $A$ : إذن هو **محور** $[MP]$ . وكذلك الارتفاعان الآخران محورا $[MN]$ و $[NP]$ ." },
    { title: "الخلاصة", text: "محاور أضلاع المثلث $MNP$ تتلاقى في نقطة واحدة $H$ (مركز الدائرة المحيطة به، وفق الدرس الأول). إذن **الارتفاعات الثلاثة للمثلث $ABC$ تتلاقى في $H$** ، ويسمى مركز تعامد المثلث." },
  ];
  return (
    <Stepper
      accent={RED}
      steps={steps}
      figure={(s) => (
        <Canvas w={520} h={400} box={box} center={centroid(Mm, N, Pp)} label="برهان تلاقي الارتفاعات">
          {s >= 1 && <Poly pts={[Mm, N, Pp]} fill="#94a3b8" fillOp={0.08} stroke="#64748b" w={1.8} dash="7 5" />}
          {s >= 2 && (
            <>
              <Ticks a={Mm} b={A} n={1} c={INK} />
              <Ticks a={A} b={Pp} n={1} c={INK} />
              <Ticks a={B} b={C} n={1} c={INK} t={0.3} />
              <Ticks a={Mm} b={B} n={2} c={INK} />
              <Ticks a={B} b={N} n={2} c={INK} />
              <Ticks a={N} b={C} n={3} c={INK} />
              <Ticks a={C} b={Pp} n={3} c={INK} />
            </>
          )}
          {s >= 3 && <Circ c={H} r={dist(H, Mm)} stroke={RED} w={1.6} dash="3 6" op={0.8} />}
          {s >= 3 && [0, 1, 2].map((i) => <Ln key={i} a={[A, B, C][i]} b={[derive(t).fa, derive(t).fb, derive(t).fc][i]} c={RED} w={2.2} />)}
          {s >= 3 && [0, 1, 2].map((i) => <AltLine key={"x" + i} t={t} i={i} />)}
          <Poly pts={[A, B, C]} fill="#e5ecfa" fillOp={0.7} stroke={INK} w={2.6} />
          {s >= 4 && <Pt p={H} l="H" c={RED} r={6} dir="se" off={16} />}
          <Pt p={A} l="A" dir="n" off={15} />
          <Pt p={B} l="B" dir="sw" off={15} />
          <Pt p={C} l="C" dir="se" off={15} />
          {s >= 1 && (
            <>
              <Lab p={Mm} t="M" dir="w" />
              <Lab p={N} t="N" dir="s" />
              <Lab p={Pp} t="P" dir="e" />
            </>
          )}
        </Canvas>
      )}
    />
  );
}

/* ============================================================== proof: medians concur / 2:1 */
export function CentroidProof() {
  const t: Tri = { A: pt(2.4, 6.2), B: pt(0.6, 1.2), C: pt(8.6, 2.2) };
  const g = derive(t);
  const { A, B, C } = t;
  const I = g.mb; // mid AC
  const J = g.mc; // mid AB
  const G = g.G;
  const D = sub(mul(G, 2), A);
  const K = g.ma;
  const box = fitBox([A, B, C, D], 1);
  const steps = [
    { title: "المتوسطان BI و CJ", text: "في المثلث $ABC$ : $I$ منتصف $[AC]$ و $J$ منتصف $[AB]$ . يتقاطع المتوسطان $(BI)$ و $(CJ)$ في $G$ . نريد أن نبرهن أنّ $(AG)$ هو المتوسط الثالث." },
    { title: "نظير A بالنسبة إلى G", text: "نرسم $D$ صورة $A$ وفق التناظر المركزي الذي مركزه $G$ ، أي إنّ $G$ منتصف $[AD]$ . ونسمّي $K$ نقطة تقاطع $(AD)$ و $(BC)$ ." },
    { title: "مبرهنة المستقيم المار بمنتصفين", text: "في المثلث $ABD$ : $J$ منتصف $[AB]$ و $G$ منتصف $[AD]$ ، إذن $(JG)\\parallel(BD)$ و $BD = 2JG$ ." },
    { title: "بالمثل في ACD", text: "في المثلث $ACD$ : $I$ منتصف $[AC]$ و $G$ منتصف $[AD]$ ، إذن $(IG)\\parallel(CD)$ و $CD = 2IG$ ." },
    { title: "الرباعي BGCD", text: "$(BD)\\parallel(CG)$ لأنّ $(CG)=(JG)$ ، و $(CD)\\parallel(BG)$ لأنّ $(BG)=(IG)$ . إذن $BGCD$ **متوازي أضلاع**، وقطراه $[BC]$ و $[GD]$ متناصفان في $K$ . فـ $K$ منتصف $[BC]$ و $(AK)$ هو المتوسط الثالث ✓" },
    { title: "نسبة الثلثين", text: "$AG = GD = 2\\,GK$ لأنّ $K$ منتصف $[GD]$ . أي إنّ $AG = 2GK$ . وبالطريقة نفسها $BG = 2GI$ و $CG = 2GJ$ . فمركز الثقل يبعد عن كل رأس **ثلثي** المتوسط الصادر منه." },
  ];
  return (
    <Stepper
      accent={AMB}
      steps={steps}
      figure={(s) => (
        <Canvas w={520} h={420} box={box} center={G} label="برهان خاصة الثلثين في المتوسطات">
          <Poly pts={[A, B, C]} fill="#e5ecfa" fillOp={0.7} stroke={INK} w={2.6} />
          {s >= 2 && <Poly pts={[A, B, D]} fill={AMB} fillOp={0.1} stroke="#64748b" w={1.6} dash="6 5" />}
          {s >= 3 && <Poly pts={[A, C, D]} fill="#2f6fcb" fillOp={0.08} stroke="#64748b" w={1.6} dash="6 5" />}
          {s >= 4 && <Poly pts={[B, G, C, D]} fill={AMB} fillOp={0.22} stroke={AMB} w={2.4} />}
          <Seg a={B} b={I} c={AMB} w={2.6} />
          <Seg a={C} b={J} c={AMB} w={2.6} />
          {s >= 1 && <Seg a={A} b={D} c={AMB} w={2.6} />}
          {s >= 4 && <Seg a={A} b={K} c={AMB} w={3.6} />}
          <Ticks a={A} b={J} n={1} c={INK} />
          <Ticks a={J} b={B} n={1} c={INK} />
          <Ticks a={A} b={I} n={2} c={INK} />
          <Ticks a={I} b={C} n={2} c={INK} />
          {s >= 1 && <Ticks a={A} b={G} n={3} c={INK} />}
          {s >= 1 && <Ticks a={G} b={D} n={3} c={INK} />}
          {s >= 4 && <Ticks a={B} b={K} n={4} c={INK} />}
          {s >= 4 && <Ticks a={K} b={C} n={4} c={INK} />}
          <Pt p={A} l="A" dir="n" off={15} />
          <Pt p={B} l="B" dir="sw" off={15} />
          <Pt p={C} l="C" dir="se" off={15} />
          <Pt p={I} l="I" dir="e" c="#8f5f00" r={3.5} off={15} />
          <Pt p={J} l="J" dir="w" c="#8f5f00" r={3.5} off={15} />
          <Pt p={G} l="G" c={AMB} r={6} dir="sw" off={15} />
          {s >= 1 && <Pt p={D} l="D" dir="e" off={15} />}
          {s >= 1 && <Pt p={K} l="K" dir="s" off={15} c="#8f5f00" r={3.5} />}
          {s >= 5 && <Txt p={pt(box[2] - 1.6, box[1] + 0.6)} c={AMB} size={14}>AG = 2GK</Txt>}
        </Canvas>
      )}
    />
  );
}

/* ============================================================== proof: incenter */
export function IncenterProof() {
  const t: Tri = { A: pt(4.4, 6.4), B: pt(0.8, 1), C: pt(9.4, 1.7) };
  const g = derive(t);
  const { A, B, C } = t;
  const I = g.I;
  const L = foot(I, B, C);
  const H = foot(I, A, B);
  const K = foot(I, A, C);
  const box = fitBox([A, B, C], 1.1);
  const steps = [
    { title: "منصّفا B و C", text: "ليكن $(d_1)$ منصّف $\\widehat{B}$ و $(d_2)$ منصّف $\\widehat{C}$ ، ويتقاطعان في $I$ . نريد أن نبرهن أنّ $(AI)$ هو منصّف $\\widehat{A}$ ." },
    { title: "العمودان على AB و BC", text: "نُسقط $I$ على $(BC)$ في $L$ وعلى $(AB)$ في $H$ . لأنّ $I$ تقع على منصّف الزاوية $\\widehat{B}$ فهي **متساوية البُعد** عن ضلعيها: $IH = IL$ ." },
    { title: "العمود على AC", text: "نُسقط $I$ على $(AC)$ في $K$ . لأنّ $I$ تقع على منصّف $\\widehat{C}$ ، فإنّ $IK = IL$ ." },
    { title: "المنصّف الثالث", text: "إذن $IH = IK$ ، أي إنّ $I$ متساوية البُعد عن ضلعَي الزاوية $\\widehat{A}$ ، فهي تقع على منصّفها: $(AI)$ هو منصّف $\\widehat{A}$ . **المنصّفات الثلاثة تتلاقى في $I$ .**" },
    { title: "الدائرة الداخلة", text: "ما دام $IH = IK = IL$ فالدائرة التي مركزها $I$ ونصف قطرها $IL$ تمسّ الأضلاع الثلاثة في $L$ و $H$ و $K$ : إنها **الدائرة الداخلة** (الماسّة لأضلاع المثلث داخلًا)." },
  ];
  return (
    <Stepper
      accent={VIO}
      steps={steps}
      figure={(s) => (
        <Canvas w={520} h={400} box={box} center={I} label="برهان تلاقي المنصّفات">
          {s >= 4 && <Circ c={I} r={g.r} stroke={VIO} w={2.4} fill={VIO} fillOp={0.1} />}
          <Poly pts={[A, B, C]} fill="#e5ecfa" fillOp={0.7} stroke={INK} w={2.6} />
          <Seg a={B} b={g.db} c={VIO} w={0} />
          <Seg a={B} b={I} c={VIO} w={2.6} />
          <Seg a={C} b={I} c={VIO} w={2.6} />
          <AngMark at={B} p1={A} p2={I} n={1} c={VIO} r={28} />
          <AngMark at={B} p1={I} p2={C} n={1} c={VIO} r={28} />
          <AngMark at={C} p1={B} p2={I} n={2} c={VIO} r={26} />
          <AngMark at={C} p1={I} p2={A} n={2} c={VIO} r={26} />
          {s >= 1 && (
            <>
              <Seg a={I} b={L} c={RED} w={2.2} dash="6 4" />
              <Seg a={I} b={H} c={RED} w={2.2} dash="6 4" />
              <Right at={L} u={unit(sub(I, L))} v={unit(sub(C, L))} c={RED} />
              <Right at={H} u={unit(sub(I, H))} v={unit(sub(A, H))} c={RED} />
              <Ticks a={I} b={L} n={1} c={RED} />
              <Ticks a={I} b={H} n={1} c={RED} />
              <Pt p={L} l="L" dir="s" c={RED} r={3.5} off={14} />
              <Pt p={H} l="H" dir="w" c={RED} r={3.5} off={14} />
            </>
          )}
          {s >= 2 && (
            <>
              <Seg a={I} b={K} c={RED} w={2.2} dash="6 4" />
              <Right at={K} u={unit(sub(I, K))} v={unit(sub(A, K))} c={RED} />
              <Ticks a={I} b={K} n={1} c={RED} />
              <Pt p={K} l="K" dir="e" c={RED} r={3.5} off={14} />
            </>
          )}
          {s >= 3 && (
            <>
              <Seg a={A} b={I} c={VIO} w={2.6} />
              <AngMark at={A} p1={B} p2={I} n={3} c={VIO} r={26} />
              <AngMark at={A} p1={I} p2={C} n={3} c={VIO} r={26} />
            </>
          )}
          <Pt p={A} l="A" dir="n" off={15} />
          <Pt p={B} l="B" dir="sw" off={15} />
          <Pt p={C} l="C" dir="se" off={15} />
          <Pt p={I} l="I" c={VIO} r={6} dir="ne" off={14} />
        </Canvas>
      )}
    />
  );
}

/* ============================================================== reflections of H lie on the circumcircle */
export function ReflectionFig() {
  const t: Tri = { A: pt(5, 6.1), B: pt(1.4, 1.4), C: pt(9.4, 2.1) };
  const g = derive(t);
  const refl = (p: P, a: P, b: P) => {
    const f = foot(p, a, b);
    return sub(mul(f, 2), p);
  };
  const Ha = refl(g.H, t.B, t.C);
  const Hb = refl(g.H, t.C, t.A);
  const Hc = refl(g.H, t.A, t.B);
  const box = fitBox([pt(g.O.x - g.R, g.O.y - g.R), pt(g.O.x + g.R, g.O.y + g.R)], 0.3);
  return (
    <Canvas w={520} h={440} box={box} center={g.O} label="انعكاس مركز التعامد على الأضلاع يقع على الدائرة المحيطة">
      <Circ c={g.O} r={g.R} stroke={TEAL} w={2} dash="7 6" />
      <Poly pts={[t.A, t.B, t.C]} fill="#e5ecfa" fillOp={0.7} stroke={INK} w={2.4} />
      {[0, 1, 2].map((i) => <AltLine key={i} t={t} i={i} marks={false} w={1.8} />)}
      {[Ha, Hb, Hc].map((p, i) => <Seg key={i} a={g.H} b={p} c={RED} w={1.4} dash="4 5" />)}
      <Pt p={g.H} l="H" c={RED} r={5.5} dir="se" off={15} />
      <Pt p={Ha} l="H₁" c={TEAL} dir="s" off={16} />
      <Pt p={Hb} l="H₂" c={TEAL} dir="ne" off={16} />
      <Pt p={Hc} l="H₃" c={TEAL} dir="nw" off={16} />
      <Pt p={g.O} l="O" c={TEAL} r={4} dir="n" off={14} />
      <Pt p={t.A} l="A" />
      <Pt p={t.B} l="B" />
      <Pt p={t.C} l="C" />
    </Canvas>
  );
}

/* ============================================================== bisector theorem lab */
export function BisectorRatioLab() {
  const [b, setB] = useState(5);
  const [c, setC] = useState(8);
  const a = 7;
  const B = pt(0, 0);
  const C = pt(a, 0);
  const x = (c * c - b * b + a * a) / (2 * a);
  const y2 = c * c - x * x;
  const ok = y2 > 0.25;
  const A = pt(x, ok ? Math.sqrt(y2) : 0.5);
  const BD = (a * c) / (b + c);
  const D = pt(BD, 0);
  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-4">
      <div dir="ltr" className="overflow-hidden rounded-2xl border border-slate-200 bg-[#fcfbf8]">
        <Canvas w={560} h={340} box={[-1.8, -1.2, 9.2, 8]} center={pt(3.5, 3)} label="نظرية منصّف الزاوية">
          <Poly pts={[A, B, C]} fill="#e5ecfa" fillOp={0.7} stroke={INK} w={2.6} />
          {ok && (
            <>
              <Seg a={A} b={D} c={VIO} w={3} />
              <AngMark at={A} p1={B} p2={D} n={1} c={VIO} r={26} />
              <AngMark at={A} p1={D} p2={C} n={1} c={VIO} r={26} />
              <Pt p={D} l="D" c={VIO} dir="s" off={15} r={4} />
              <Txt p={mid(B, D)} c="#4c3fa3" dy={20}>{fix(BD)}</Txt>
              <Txt p={mid(D, C)} c="#4c3fa3" dy={20}>{fix(a - BD)}</Txt>
              <Txt p={mid(A, B)} c="#475569" dx={-18}>{c}</Txt>
              <Txt p={mid(A, C)} c="#475569" dx={18}>{b}</Txt>
            </>
          )}
          <Pt p={A} l="A" dir="n" off={15} />
          <Pt p={B} l="B" dir="sw" off={15} />
          <Pt p={C} l="C" dir="se" off={15} />
        </Canvas>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Slider label="طول AB" value={c} min={3} max={10} step={0.5} onChange={setC} display={`${c}`} color={VIO} />
        <Slider label="طول AC" value={b} min={3} max={10} step={0.5} onChange={setB} display={`${b}`} color={VIO} />
      </div>
      {ok ? (
        <div className="mt-3 rounded-2xl p-3 text-center font-semibold" style={{ background: KIND.bis.soft, color: KIND.bis.dark }}>
          <M t={`\\dfrac{BD}{DC}=\\dfrac{${fix(BD)}}{${fix(a - BD)}}=${fix(BD / (a - BD))}\\qquad\\dfrac{AB}{AC}=\\dfrac{${c}}{${b}}=${fix(c / b)}`} />
          <div className="text-sm">المنصّف يقسم الضلع المقابل بنسبة الضلعين المجاورين للزاوية!</div>
        </div>
      ) : (
        <div className="mt-3 rounded-2xl bg-rose-50 p-3 text-center font-semibold text-rose-700">هذه الأطوال لا تُشكّل مثلثًا (BC = 7) — غيّرها.</div>
      )}
    </div>
  );
}

/* ============================================================== static definition figure */
export function DefFigure({ kind, i = 0, names }: { kind: "perp" | "alt" | "med" | "bis"; i?: number; names?: string[] }) {
  const t: Tri = { A: pt(4.6, 5.9), B: pt(1.2, 1), C: pt(9.6, 1.9) };
  const g = derive(t);
  const nm = names ?? ["A", "B", "C"];
  const rest = [
    { v: t.A, n: nm[0] },
    { v: t.B, n: nm[1] },
    { v: t.C, n: nm[2] },
  ];
  const mm = [g.ma, g.mb, g.mc][i];
  const ff = [g.fa, g.fb, g.fc][i];
  const dd = [g.da, g.db, g.dc][i];
  return (
    <Canvas w={520} h={360} box={[0, -0.3, 11, 7.2]} center={g.G} label={`تعريف ${KIND[kind].name}`}>
      <TriBase t={t} names={nm} />
      {kind === "perp" && (
        <>
          <Ln a={mm} b={add(mm, unit(pt(-(t.C.y - t.B.y), t.C.x - t.B.x)))} c={TEAL} w={3} />
          <Right at={mm} u={unit(sub(t.C, t.B))} v={unit(pt(-(t.C.y - t.B.y), t.C.x - t.B.x))} c={TEAL} />
          <Ticks a={t.B} b={mm} n={2} c={TEAL} />
          <Ticks a={mm} b={t.C} n={2} c={TEAL} />
          <Pt p={mm} l="I" c={TEAL} dir="s" off={15} />
          <Lab p={add(mm, mul(unit(pt(-(t.C.y - t.B.y), t.C.x - t.B.x)), 3.6))} t="(d)" c={TEAL} dir="e" off={14} />
        </>
      )}
      {kind === "alt" && (
        <>
          <Seg a={t.A} b={ff} c={RED} w={3} />
          <Right at={ff} u={unit(sub(t.A, ff))} v={unit(sub(t.B, ff))} c={RED} />
          <Pt p={ff} l="P" c={RED} dir="s" off={15} />
        </>
      )}
      {kind === "med" && (
        <>
          <Seg a={t.A} b={mm} c={AMB} w={3} />
          <Ticks a={t.B} b={mm} n={2} c={AMB} />
          <Ticks a={mm} b={t.C} n={2} c={AMB} />
          <Pt p={mm} l="M" c={AMB} dir="s" off={15} />
        </>
      )}
      {kind === "bis" && (
        <>
          <Seg a={t.A} b={dd} c={VIO} w={3} />
          <AngMark at={t.A} p1={t.B} p2={dd} n={1} c={VIO} r={32} fill={VIO} />
          <AngMark at={t.A} p1={dd} p2={t.C} n={1} c={VIO} r={32} fill={VIO} />
          <Pt p={dd} l="D" c={VIO} dir="s" off={15} />
        </>
      )}
      {rest.length === 0 && <Dot p={t.A} />}
    </Canvas>
  );
}
