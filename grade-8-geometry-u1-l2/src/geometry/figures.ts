/**
 * بيانات الرسومات الهندسية.
 * كل موضع هنا مشتق من المعطيات الرياضية للدرس (طول، زاوية، منتصف، توازٍ، تعامد)
 * وليس مقاساً بالعين. تتحقق الاختبارات الآلية في `src/geometry/figures.test.ts`
 * من كل علاقة هندسية قبل عرض الرسم.
 */
import {
  add,
  direction,
  dist,
  mid,
  scale,
  sub,
  type Vec,
} from './core';

export interface Circle {
  c: Vec;
  r: number;
}

/* ------------------------------------------------------------------ */
/* ١ — أساسيات الانسحاب                                                */
/* ------------------------------------------------------------------ */

const T_A: Vec = [0, 0];
const T_B: Vec = [6, 0];
/** AC = 4.5 وقياس الزاوية BAC = 40° ⇒ C مشتقة لا مرسومة. */
const T_C: Vec = add(T_A, direction(40, 4.5));
const T_V: Vec = [4, -3]; // |v| = 5 بالضبط، والاتجاه نحو اليمين والأسفل

export const translationBasic = {
  A: T_A,
  B: T_B,
  C: T_C,
  A2: add(T_A, T_V),
  B2: add(T_B, T_V),
  C2: add(T_C, T_V),
  v: T_V,
  P: [-1.5, 7] as Vec,
  P1: add([-1.5, 7], T_V),
  P2: add([-1.5, 7], [-3.5, 3.5] as Vec),
  P3: add([-1.5, 7], [4.5, 2.5] as Vec),
  AB: dist(T_A, T_B),
  angleA: 40,
  shift: 5,
} as const;

/* ------------------------------------------------------------------ */
/* ٢ — متوازي الأضلاع وأقطاره                                          */
/* ------------------------------------------------------------------ */

/** القطران AC = 12 و BD = 8 يتناصفان في O؛ الزاوية بينهما 68°. */
const P_O: Vec = [0, 0];
const P_A: Vec = [-6, 0];
const P_C: Vec = [6, 0];
const P_B: Vec = direction(68, 4);
const P_D: Vec = scale(P_B, -1);

export const parallelogramDiagonals = {
  A: P_A,
  B: P_B,
  C: P_C,
  D: P_D,
  O: P_O,
  AC: dist(P_A, P_C),
  BD: dist(P_B, P_D),
  AO: dist(P_A, P_O),
  BO: dist(P_B, P_O),
} as const;

/* ------------------------------------------------------------------ */
/* ٣ — صور المستقيم والقطعة والدائرة                                   */
/* ------------------------------------------------------------------ */

const I_V: Vec = [2.5, 5];

export const imageOfSegment = {
  A: [0, 0] as Vec,
  B: [7, 0] as Vec,
  A2: add([0, 0], I_V),
  B2: add([7, 0], I_V),
  v: I_V,
} as const;

/** المستقيم (d) والعمودي عليه (e) وصورتاهما. */
const L_C: Vec = [-1, 0];
const L_D: Vec = [5, 2.4];
const L_G: Vec = [2, 1.2]; // نقطة من (d) تماماً
const L_DIR: Vec = sub(L_D, L_C);
const L_PERP: Vec = [-L_DIR[1], L_DIR[0]];

export const imageOfLines = {
  C: L_C,
  D: L_D,
  G: L_G,
  E: add(L_G, scale(L_PERP, 0.28)) as Vec,
  F: add(L_G, scale(L_PERP, -0.42)) as Vec,
  C2: add(L_C, I_V),
  D2: add(L_D, I_V),
  G2: add(L_G, I_V),
  E2: add(add(L_G, scale(L_PERP, 0.28)), I_V),
  F2: add(add(L_G, scale(L_PERP, -0.42)), I_V),
  v: I_V,
} as const;

export const imageOfCircle = {
  O: [2, 2] as Vec,
  O2: add([2, 2], I_V),
  r: 2.5,
  v: I_V,
} as const;

/* ------------------------------------------------------------------ */
/* ٤ — تطابق المثلثين ABC و ADC                                        */
/* ------------------------------------------------------------------ */

const K_A: Vec = [0, 0];
/** AB = AD = 5، BC = DC = 4، والزاوية BAC = 38°. */
const K_B: Vec = direction(38, 5);

/** AC مشتق من قانون جيب التمام في المثلث ABC: BC² = AB² + AC² − 2·AB·AC·cos A. */
const kAC = (() => {
  const cosA = Math.cos((38 * Math.PI) / 180);
  // x² − 10·cosA·x + (25 − 16) = 0
  const b = -10 * cosA;
  const c = 9;
  const disc = b * b - 4 * c;
  return (-b + Math.sqrt(disc)) / 2;
})();
const K_CC: Vec = [kAC, 0];
const K_D: Vec = [K_B[0], -K_B[1]];

export const congruentTriangles = {
  A: K_A,
  B: K_B,
  C: K_CC,
  D: K_D,
  AB: dist(K_A, K_B),
  AD: dist(K_A, K_D),
  BC: dist(K_B, K_CC),
  DC: dist(K_D, K_CC),
  AC: dist(K_A, K_CC),
  angleBAC: 38,
} as const;

/* ------------------------------------------------------------------ */
/* ٥ — صورة مثلث بالانسحاب والرباعي ABB′A′                             */
/* ------------------------------------------------------------------ */

const Q_A: Vec = [0, 0];
const Q_B: Vec = [7, 0];
const Q_C: Vec = [2, 4.5];
const Q_V: Vec = [3, 4]; // |v| = 5

export const translatedTriangle = {
  A: Q_A,
  B: Q_B,
  C: Q_C,
  A2: add(Q_A, Q_V),
  B2: add(Q_B, Q_V),
  C2: add(Q_C, Q_V),
  v: Q_V,
  AB: 7,
  AA2: 5,
  perimeter: 2 * (7 + 5),
} as const;

/* ------------------------------------------------------------------ */
/* ٦ — نظرية المنتصف الأولى                                            */
/* ------------------------------------------------------------------ */

const M_B: Vec = [0, 0];
const M_C: Vec = [14, 0];
const M_AB = 10;
const M_AC = 12;
/** إحداثي A مشتق من شرطي AB = 10 و AC = 12 مع BC = 14. */
const mAx = (M_AB * M_AB + 14 * 14 - M_AC * M_AC) / (2 * 14);
const M_A: Vec = [mAx, Math.sqrt(M_AB * M_AB - mAx * mAx)];

export const midlineFirst = {
  A: M_A,
  B: M_B,
  C: M_C,
  M: mid(M_A, M_B),
  N: mid(M_A, M_C),
  AB: M_AB,
  AC: M_AC,
  BC: 14,
  MN: 7,
} as const;

/* ------------------------------------------------------------------ */
/* ٧ — نظرية المنتصف الثانية                                           */
/* ------------------------------------------------------------------ */

const S_B: Vec = [0, 0];
const S_C: Vec = [12, 0];
const S_AC = 13;
const S_A: Vec = [3, Math.sqrt(S_AC * S_AC - 9 * 9)];

export const midlineSecond = {
  A: S_A,
  B: S_B,
  C: S_C,
  M: mid(S_A, S_B),
  N: mid(S_A, S_C),
  AC: S_AC,
  AN: S_AC / 2,
} as const;

/* ------------------------------------------------------------------ */
/* ٨ — البرهان: مثلث قائم في B، M منتصف [AB]، (MN) ⟂ (AB)              */
/* ------------------------------------------------------------------ */

const R_B: Vec = [0, 0];
const R_A: Vec = [0, 6];
const R_C: Vec = [8, 0];

export const midlineProof = {
  A: R_A,
  B: R_B,
  C: R_C,
  M: mid(R_A, R_B),
  N: mid(R_A, R_C),
  AB: 6,
  BC: 8,
  AC: 10,
  AN: 5,
} as const;

/* ------------------------------------------------------------------ */
/* ٩ — مستقيمان متوازيان وقاطعان                                        */
/* ------------------------------------------------------------------ */

const X_B: Vec = [0, 0];
const X_C: Vec = [9, 0];
const X_AB = 6;
const X_AC = 7.5;
const xAx = (X_AB * X_AB + 81 - X_AC * X_AC) / (2 * 9);
const X_A: Vec = [xAx, Math.sqrt(X_AB * X_AB - xAx * xAx)];
const xRatio = 4 / 6;

export const proportionality = {
  A: X_A,
  B: X_B,
  C: X_C,
  M: add(X_A, scale(sub(X_B, X_A), xRatio)),
  N: add(X_A, scale(sub(X_C, X_A), xRatio)),
  AM: 4,
  MB: 2,
  AB: 6,
  AN: 5,
  AC: 7.5,
  NC: 2.5,
  MN: 6,
  BC: 9,
} as const;

/* ------------------------------------------------------------------ */
/* ١٠ — التحدي الشامل: متوازي أضلاع ونظرية المنتصف                      */
/* ------------------------------------------------------------------ */

const Z_A: Vec = [0, 0];
const Z_B: Vec = [10, 0];
const Z_D: Vec = [2, 6];
const Z_C: Vec = add(Z_B, Z_D);
const Z_O: Vec = mid(Z_A, Z_C);

export const challenge = {
  A: Z_A,
  B: Z_B,
  C: Z_C,
  D: Z_D,
  O: Z_O,
  M: mid(Z_A, Z_B),
  N: mid(Z_A, Z_D),
  AB: 10,
  BD: dist(Z_B, Z_D),
  MN: dist(mid(Z_A, Z_B), mid(Z_A, Z_D)),
} as const;

/* ------------------------------------------------------------------ */
/* ١١ — منتصفات أضلاع المثلث (تمارين الوحدة الثانية، السؤال ٥)          */
/* ------------------------------------------------------------------ */

const D_B: Vec = [0, 0];
const D_C: Vec = [12, 0];
const D_AB = 8;
const D_AC = 10;
/** إحداثي A مشتق من AB = 8 و AC = 10 مع BC = 12. */
const dAx = (D_AB * D_AB + 144 - D_AC * D_AC) / 24;
const D_A: Vec = [dAx, Math.sqrt(D_AB * D_AB - dAx * dAx)];

export const midpointsTriangle = {
  A: D_A,
  B: D_B,
  C: D_C,
  I: mid(D_A, D_B),
  J: mid(D_A, D_C),
  K: mid(D_B, D_C),
  AB: D_AB,
  AC: D_AC,
  BC: 12,
  IJ: 6,
  IK: 5,
  JK: 4,
  perimeterABC: 30,
  perimeterIJK: 15,
} as const;

/* ------------------------------------------------------------------ */
/* ١٢ — متوازي أضلاع ونظيرة نقطة (تمارين الوحدة الثانية، السؤال ٦)       */
/* ------------------------------------------------------------------ */

/** مركز متوازي الأضلاع في O، والقطران AC = 4 و BD = 6، والزاوية بينهما 70°. */
const G_O: Vec = [0, 0];
const G_A: Vec = [-2, 0];
const G_C: Vec = [2, 0];
const G_B: Vec = direction(70, 3);
const G_D: Vec = scale(G_B, -1);
/** E نظيرة D بالنسبة إلى C، أي C منتصف [DE]. */
const G_E: Vec = sub(scale(G_C, 2), G_D);

export const parallelogramReflection = {
  A: G_A,
  B: G_B,
  C: G_C,
  D: G_D,
  O: G_O,
  E: G_E,
  OB: 3,
  OD: 3,
  OC: 2,
  OA: 2,
  BE: dist(G_B, G_E),
  angleCOB: 70,
} as const;

export const FIGURE_IDS = [
  'translation-basic',
  'parallelogram-diagonals',
  'image-segment',
  'image-lines',
  'image-circle',
  'congruent-triangles',
  'translated-triangle',
  'midline-first',
  'midline-second',
  'midline-proof',
  'proportionality',
  'challenge',
  'midpoints-triangle',
  'parallelogram-reflection',
] as const;

export type FigureId = (typeof FIGURE_IDS)[number];
