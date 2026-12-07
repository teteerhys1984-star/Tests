import {
  Fig,
  Dot,
  Lbl,
  Seg,
  Poly,
  Circ,
  Ticks,
  Par,
  AngleArc,
  Arrow,
  CompassArc,
  FC,
} from "./helpers";

/* ============================================================================
 * إحداثيات كل شكل حُسبت جبرياً قبل الرسم (انظر رأس src/data/questions.ts).
 * ==========================================================================*/

/* ---- الشكل 1: متوازي أضلاع بقطريه — AB=13, AD=9, AC=20, BD=10 (محققة
       متطابقة القطرين: 400+100 = 2(169+81)) ---- */
export function Figure1() {
  const A = { x: 60, y: 300 };
  const B = { x: 320, y: 300 };
  const D = { x: 175.5, y: 161.9 };
  const C = { x: 435.5, y: 161.9 };
  const M = { x: 247.75, y: 230.95 };
  return (
    <Fig>
      <Poly pts={[A, B, C, D]} fill={FC.fillBlue} stroke={FC.primary} />
      <Seg a={A} b={C} color={FC.secondary} width={2} />
      <Seg a={B} b={D} color={FC.secondary} width={2} />
      {/* أضلاع متقابلة متساوية */}
      <Ticks a={A} b={B} n={1} />
      <Ticks a={D} b={C} n={1} />
      <Ticks a={A} b={D} n={2} />
      <Ticks a={B} b={C} n={2} />
      {/* أنصاف الأقطار المتساوية */}
      <Ticks a={A} b={M} n={3} color={FC.tealDeep} />
      <Ticks a={C} b={M} n={3} color={FC.tealDeep} />
      <Ticks a={B} b={M} n={4} color={FC.secondary} />
      <Ticks a={D} b={M} n={4} color={FC.secondary} />
      <Dot p={A} color={FC.primary} />
      <Dot p={B} color={FC.primary} />
      <Dot p={C} color={FC.primary} />
      <Dot p={D} color={FC.primary} />
      <Dot p={M} color={FC.accentDeep} />
      <Lbl x={40} y={316} tex="A" />
      <Lbl x={340} y={316} tex="B" />
      <Lbl x={456} y={150} tex="C" />
      <Lbl x={158} y={150} tex="D" />
      <Lbl x={258} y={252} tex="M" />
    </Fig>
  );
}

/* ---- الشكل 2: إنشاء صورة نقطة — AA'B'B متوازي أضلاع، AA'=6, AB=4 ---- */
export function Figure2() {
  const A = { x: 170, y: 330 };
  const Ap = { x: 362, y: 186 };
  const B = { x: 42, y: 234 };
  const Bp = { x: 234, y: 90 };
  return (
    <Fig vb="0 0 500 400">
      {/* خط الإنشاء: من B موازٍ لـ AA' */}
      <Seg a={{ x: 18, y: 252 }} b={{ x: 282, y: 54 }} color="#B9C4DA" width={1.4} dash="5 6" />
      {/* قوس الفرجار: مركزه B وفتحه AA' يمر بـ B' */}
      <CompassArc c={B} r={240} deg1={-50} deg2={-22} color={FC.soft} />
      <Poly pts={[A, Ap, Bp, B]} fill={FC.fillTeal} stroke={FC.primary} />
      <Arrow a={A} b={Ap} color={FC.accentDeep} width={2.6} />
      <Arrow a={B} b={Bp} color={FC.secondary} width={2.2} dash="6 5" />
      <Ticks a={A} b={Ap} n={1} />
      <Ticks a={B} b={Bp} n={1} />
      <Ticks a={A} b={B} n={2} color={FC.tealDeep} />
      <Ticks a={Ap} b={Bp} n={2} color={FC.tealDeep} />
      <Par a={A} b={Ap} n={1} />
      <Par a={B} b={Bp} n={1} />
      <Dot p={A} color={FC.primary} />
      <Dot p={Ap} color={FC.accentDeep} />
      <Dot p={B} color={FC.primary} />
      <Dot p={Bp} color={FC.accentDeep} />
      <Lbl x={158} y={352} tex="A" />
      <Lbl x={384} y={180} tex="A'" />
      <Lbl x={26} y={214} tex="B" />
      <Lbl x={238} y={68} tex="B'" />
    </Fig>
  );
}

/* ---- الشكل 3: صورة قطعة ودائرة وفق انسحاب واحد ---- */
export function Figure3() {
  const A = { x: 50, y: 110 };
  const B = { x: 250, y: 110 };
  const Ap = { x: 110, y: 250 };
  const Bp = { x: 310, y: 250 };
  const O = { x: 420, y: 120 };
  const Op = { x: 480, y: 260 };
  return (
    <Fig vb="0 0 560 400">
      {/* امتدادا المستقيمين (AB) و (A'B') */}
      <Seg a={{ x: 20, y: 110 }} b={{ x: 290, y: 110 }} color="#C6CFE0" width={1.4} dash="2 6" />
      <Seg a={{ x: 80, y: 250 }} b={{ x: 350, y: 250 }} color="#C6CFE0" width={1.4} dash="2 6" />
      <Arrow a={A} b={Ap} color={FC.secondary} width={1.8} dash="6 5" />
      <Arrow a={B} b={Bp} color={FC.secondary} width={1.8} dash="6 5" />
      <Seg a={A} b={B} color={FC.primary} width={3} />
      <Seg a={Ap} b={Bp} color={FC.primary} width={3} />
      <Ticks a={A} b={B} n={1} />
      <Ticks a={Ap} b={Bp} n={1} />
      <Par a={A} b={B} n={1} />
      <Par a={Ap} b={Bp} n={1} />
      {/* الدائرة وصورتها */}
      <Circ c={O} r={56} color={FC.tealDeep} fill={FC.fillTeal} />
      <Circ c={Op} r={56} color={FC.tealDeep} dash="6 5" />
      <Seg a={O} b={{ x: 476, y: 120 }} color={FC.accentDeep} width={2} />
      <Arrow a={O} b={Op} color={FC.secondary} width={1.8} dash="6 5" />
      <Dot p={A} color={FC.primary} />
      <Dot p={B} color={FC.primary} />
      <Dot p={Ap} color={FC.accentDeep} />
      <Dot p={Bp} color={FC.accentDeep} />
      <Dot p={O} color={FC.tealDeep} />
      <Dot p={Op} color={FC.tealDeep} />
      <Lbl x={38} y={92} tex="A" />
      <Lbl x={262} y={92} tex="B" />
      <Lbl x={98} y={272} tex="A'" />
      <Lbl x={322} y={272} tex="B'" />
      <Lbl x={404} y={104} tex="O" />
      <Lbl x={498} y={244} tex="O'" />
    </Fig>
  );
}

/* ---- الشكل 4: مثلثان متطابقان بـ SAS مع منتصفي قاعدتيهما ---- */
export function Figure4() {
  const A = { x: 50, y: 310 };
  const B = { x: 230, y: 310 };
  const C = { x: 164.9, y: 213.6 };
  const D = { x: 320, y: 310 };
  const E = { x: 500, y: 310 };
  const F = { x: 434.9, y: 213.6 };
  const M = { x: 140, y: 310 };
  const N = { x: 410, y: 310 };
  return (
    <Fig vb="0 0 560 380">
      <Poly pts={[A, B, C]} fill={FC.fillBlue} stroke={FC.primary} />
      <Poly pts={[D, E, F]} fill={FC.fillTeal} stroke={FC.primary} />
      <Seg a={C} b={M} color={FC.secondary} width={1.7} dash="6 5" />
      <Seg a={F} b={N} color={FC.secondary} width={1.7} dash="6 5" />
      <AngleArc v={A} p1={B} p2={C} r={32} />
      <AngleArc v={D} p1={E} p2={F} r={32} />
      <Ticks a={{ x: 95, y: 310 }} b={{ x: 95.01, y: 310 }} n={1} color={FC.tealDeep} />
      <Ticks a={{ x: 185, y: 310 }} b={{ x: 185.01, y: 310 }} n={1} color={FC.tealDeep} />
      <Ticks a={{ x: 365, y: 310 }} b={{ x: 365.01, y: 310 }} n={1} color={FC.tealDeep} />
      <Ticks a={{ x: 455, y: 310 }} b={{ x: 455.01, y: 310 }} n={1} color={FC.tealDeep} />
      <Ticks a={A} b={C} n={2} />
      <Ticks a={D} b={F} n={2} />
      <Dot p={A} color={FC.primary} />
      <Dot p={B} color={FC.primary} />
      <Dot p={C} color={FC.primary} />
      <Dot p={D} color={FC.primary} />
      <Dot p={E} color={FC.primary} />
      <Dot p={F} color={FC.primary} />
      <Dot p={M} color={FC.accentDeep} r={3} />
      <Dot p={N} color={FC.accentDeep} r={3} />
      <Lbl x={34} y={330} tex="A" />
      <Lbl x={240} y={330} tex="B" />
      <Lbl x={162} y={194} tex="C" />
      <Lbl x={304} y={330} tex="D" />
      <Lbl x={516} y={330} tex="E" />
      <Lbl x={438} y={194} tex="F" />
      <Lbl x={140} y={340} tex="M" />
      <Lbl x={410} y={340} tex="N" />
      <Lbl x={104} y={284} tex="40^\circ" w={54} kind="accent" />
      <Lbl x={374} y={284} tex="40^\circ" w={54} kind="accent" />
    </Fig>
  );
}

/* ---- الشكل 5: مبرهنة المنتصفين — M,N منتصفا AB,AC ---- */
export function Figure5() {
  const A = { x: 160, y: 80 };
  const B = { x: 60, y: 320 };
  const C = { x: 420, y: 320 };
  const M = { x: 110, y: 200 };
  const N = { x: 290, y: 200 };
  return (
    <Fig>
      <Poly pts={[A, B, C]} fill={FC.fillTeal} stroke={FC.primary} />
      <Seg a={M} b={N} color={FC.tealDeep} width={3} />
      <Ticks a={A} b={M} n={1} />
      <Ticks a={M} b={B} n={1} />
      <Ticks a={A} b={N} n={2} color={FC.tealDeep} />
      <Ticks a={N} b={C} n={2} color={FC.tealDeep} />
      <Par a={M} b={N} n={1} />
      <Par a={B} b={C} n={1} />
      <AngleArc v={B} p1={A} p2={C} r={34} />
      <Dot p={A} color={FC.primary} />
      <Dot p={B} color={FC.primary} />
      <Dot p={C} color={FC.primary} />
      <Dot p={M} color={FC.accentDeep} />
      <Dot p={N} color={FC.accentDeep} />
      <Lbl x={160} y={56} tex="A" />
      <Lbl x={40} y={340} tex="B" />
      <Lbl x={442} y={340} tex="C" />
      <Lbl x={84} y={206} tex="M" />
      <Lbl x={300} y={182} tex="N" />
      <Lbl x={112} y={286} tex="65^\circ" w={54} kind="accent" />
    </Fig>
  );
}
