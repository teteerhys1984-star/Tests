import { Fig, Dot, Lbl, Seg, Poly, Ticks, Par, AngleArc, FC } from "./helpers";

/* ---- الشكل 6: المبرهنة الثانية — مارٌّ من M منتصف AB يوازي BC يقطع AC في N ---- */
export function Figure6() {
  const A = { x: 280, y: 60 };
  const B = { x: 40, y: 330 };
  const C = { x: 440, y: 330 };
  const M = { x: 160, y: 195 };
  const N = { x: 360, y: 195 };
  return (
    <Fig>
      <Poly pts={[A, B, C]} fill={FC.fillBlue} stroke={FC.primary} />
      <Seg a={M} b={N} color={FC.tealDeep} width={3} />
      <Ticks a={A} b={M} n={1} />
      <Ticks a={M} b={B} n={1} />
      <Par a={M} b={N} n={1} />
      <Par a={B} b={C} n={1} />
      <AngleArc v={C} p1={B} p2={A} r={34} />
      <Dot p={A} color={FC.primary} />
      <Dot p={B} color={FC.primary} />
      <Dot p={C} color={FC.primary} />
      <Dot p={M} color={FC.accentDeep} />
      <Dot p={N} color={FC.accentDeep} />
      <Lbl x={290} y={38} tex="A" />
      <Lbl x={24} y={350} tex="B" />
      <Lbl x={458} y={350} tex="C" />
      <Lbl x={136} y={182} tex="M" />
      <Lbl x={376} y={178} tex="N" />
      <Lbl x={390} y={300} tex="62^\circ" w={54} kind="accent" />
    </Fig>
  );
}

/* ---- الشكل 7: مستقيم يوازي ضلعاً — AM=4, MB=2, AN=6, NC=? ---- */
export function Figure7() {
  const A = { x: 240, y: 60 };
  const B = { x: 60, y: 340 };
  const C = { x: 460, y: 340 };
  const M = { x: 120, y: 246.7 };
  const N = { x: 386.7, y: 246.7 };
  return (
    <Fig>
      <Poly pts={[A, B, C]} fill={FC.fillTeal} stroke={FC.primary} />
      <Seg a={M} b={N} color={FC.tealDeep} width={3} />
      <Par a={M} b={N} n={1} />
      <Par a={B} b={C} n={1} />
      <Dot p={A} color={FC.primary} />
      <Dot p={B} color={FC.primary} />
      <Dot p={C} color={FC.primary} />
      <Dot p={M} color={FC.accentDeep} />
      <Dot p={N} color={FC.accentDeep} />
      <Lbl x={240} y={36} tex="A" />
      <Lbl x={40} y={360} tex="B" />
      <Lbl x={480} y={360} tex="C" />
      <Lbl x={94} y={260} tex="M" />
      <Lbl x={402} y={230} tex="N" />
    </Fig>
  );
}

/* ---- الشكل 8: تساوي ثلاث نسب — AM/AB = 1/3 بالضبط ---- */
export function Figure8() {
  const A = { x: 250, y: 60 };
  const B = { x: 70, y: 330 };
  const C = { x: 450, y: 330 };
  const M = { x: 190, y: 150 };
  const N = { x: 316.7, y: 150 };
  return (
    <Fig>
      <Poly pts={[A, B, C]} fill={FC.fillAmber} stroke={FC.primary} />
      <Poly pts={[A, M, N]} fill={FC.fillBlue} stroke="none" />
      <Seg a={M} b={N} color={FC.accentDeep} width={3} />
      <Par a={M} b={N} n={1} color={FC.accentDeep} />
      <Par a={B} b={C} n={1} />
      <Dot p={A} color={FC.primary} />
      <Dot p={B} color={FC.primary} />
      <Dot p={C} color={FC.primary} />
      <Dot p={M} color={FC.accentDeep} />
      <Dot p={N} color={FC.accentDeep} />
      <Lbl x={252} y={36} tex="A" />
      <Lbl x={48} y={350} tex="B" />
      <Lbl x={472} y={350} tex="C" />
      <Lbl x={164} y={142} tex="M" />
      <Lbl x={334} y={134} tex="N" />
    </Fig>
  );
}

/* ---- الشكل 9: متوازي أضلاع + مارٌّ من منتصف AB يوازي AD يقطع القطر في P ----
   AB=10, AD=8, BD=12 — المثلث ABD أضلاعه 10,8,12؛ P منتصف BD و N منتصف DC
   برهانياً؛ MP = PN = 4 و MN = 8 = AD. ---- */
export function Figure9() {
  const A = { x: 70, y: 320 };
  const B = { x: 370, y: 320 };
  const D = { x: 100, y: 81.9 };
  const C = { x: 400, y: 81.9 };
  const M = { x: 220, y: 320 };
  const N = { x: 250, y: 81.9 };
  const P = { x: 235, y: 200.95 };
  return (
    <Fig>
      <Poly pts={[A, B, C, D]} fill={FC.fillBlue} stroke={FC.primary} />
      <Seg a={B} b={D} color={FC.secondary} width={2} />
      <Seg a={M} b={N} color={FC.tealDeep} width={3} />
      <Ticks a={A} b={M} n={1} />
      <Ticks a={M} b={B} n={1} />
      <Ticks a={D} b={N} n={2} color={FC.tealDeep} />
      <Ticks a={N} b={C} n={2} color={FC.tealDeep} />
      <Ticks a={B} b={P} n={3} color={FC.accentDeep} />
      <Ticks a={P} b={D} n={3} color={FC.accentDeep} />
      <Par a={A} b={D} n={1} />
      <Par a={M} b={N} n={1} />
      <Par a={B} b={C} n={1} />
      <Par a={A} b={B} n={2} color={FC.secondary} />
      <Par a={D} b={C} n={2} color={FC.secondary} />
      <Dot p={A} color={FC.primary} />
      <Dot p={B} color={FC.primary} />
      <Dot p={C} color={FC.primary} />
      <Dot p={D} color={FC.primary} />
      <Dot p={M} color={FC.accentDeep} />
      <Dot p={N} color={FC.accentDeep} />
      <Dot p={P} color={FC.tealDeep} />
      <Lbl x={46} y={338} tex="A" />
      <Lbl x={392} y={338} tex="B" />
      <Lbl x={78} y={64} tex="D" />
      <Lbl x={422} y={64} tex="C" />
      <Lbl x={208} y={346} tex="M" />
      <Lbl x={254} y={58} tex="N" />
      <Lbl x={266} y={192} tex="P" />
    </Fig>
  );
}

/* ---- الشكل 10: مثلث شامل — M منتصف AB، MN∥BC، NP∥AB ----
   AB=12, AC=10, BC=14 — P منتصف BC برهانياً (لا تُظهره علامات الشكل)،
   △AMN ≅ △NPC بالأضلاع الثلاثة (6,5,7). ---- */
export function Figure10() {
  // A.y = 340 − √55296 (exact solution of |AB|=336px, |AC|=280px)
  const A = { x: 300, y: 104.849 };
  const B = { x: 60, y: 340 };
  const C = { x: 452, y: 340 };
  const M = { x: 180, y: 222.4245 };
  const N = { x: 376, y: 222.4245 };
  const P = { x: 256, y: 340 };
  return (
    <Fig>
      <Poly pts={[A, B, C]} fill={FC.fillTeal} stroke={FC.primary} />
      <Poly pts={[M, B, P]} fill={FC.fillBlue} stroke="none" />
      <Poly pts={[A, M, N]} fill={FC.fillAmber} stroke="none" />
      <Seg a={M} b={N} color={FC.tealDeep} width={3} />
      <Seg a={N} b={P} color={FC.accentDeep} width={3} />
      <Ticks a={A} b={M} n={1} />
      <Ticks a={M} b={B} n={1} />
      <Par a={M} b={N} n={1} />
      <Par a={B} b={C} n={1} />
      <Par a={N} b={P} n={2} color={FC.accentDeep} />
      <Par a={A} b={B} n={2} />
      <Dot p={A} color={FC.primary} />
      <Dot p={B} color={FC.primary} />
      <Dot p={C} color={FC.primary} />
      <Dot p={M} color={FC.accentDeep} />
      <Dot p={N} color={FC.accentDeep} />
      <Dot p={P} color={FC.tealDeep} />
      <Lbl x={310} y={82} tex="A" />
      <Lbl x={38} y={358} tex="B" />
      <Lbl x={474} y={358} tex="C" />
      <Lbl x={152} y={214} tex="M" />
      <Lbl x={396} y={206} tex="N" />
      <Lbl x={256} y={368} tex="P" />
    </Fig>
  );
}
