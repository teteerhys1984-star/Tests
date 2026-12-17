// أدوات مساعدة لبناء بنك الأسئلة والرسوم.
import type { BlankSpec } from "../lib/types";
import type { FigSpec, Prim, Pt } from "../lib/geo";
import { polar } from "../lib/geo";
import { num, sel } from "../lib/match";
import type { Ok } from "../lib/match";

export const r = String.raw;

export const TB = (ok: Ok, show: string, o: Partial<BlankSpec> = {}): BlankSpec => ({ type: "text", ok, show, ...o });
export const NB = (v: number | string, show?: string, o: Partial<BlankSpec> = {}): BlankSpec => ({
  type: "math",
  ok: num(v),
  show: show ?? `$${v}$`,
  w: 6,
  ...o,
});
export const SB = (opts: [string, string][], correct: string, o: Partial<BlankSpec> = {}): BlankSpec => ({
  type: "select",
  options: opts.map(([id, label]) => ({ id, label })),
  ok: sel(correct),
  show: opts.find((x) => x[0] === correct)![1],
  ...o,
});

export const pt = (p: Pt, label?: string, d?: Pt, extra: Partial<Extract<Prim, { t: "pt" }>> = {}): Prim => ({ t: "pt", p, label, d, ...extra });
export const poly = (pts: Pt[]): Prim => ({ t: "poly", pts });
export const seg = (a: Pt, b: Pt, o: { dash?: boolean; color?: string } = {}): Prim => ({ t: "seg", a, b, ...o });

export const YN: [string, string][] = [
  ["y", "نعم"],
  ["n", "لا"],
];

/* ===== رسوم ثابتة وأساسية ===== */

// متوازي الأضلاع ABCD (A(1,1) B(7,1) C(9,5) D(3,5)) والمركز M(5,3)
export const PAR = { A: [1, 1] as Pt, B: [7, 1] as Pt, C: [9, 5] as Pt, D: [3, 5] as Pt, M: [5, 3] as Pt };
const parLabels = (): Prim[] => [
  pt(PAR.A, "A", [-0.35, -0.45]),
  pt(PAR.B, "B", [0.35, -0.45]),
  pt(PAR.C, "C", [0.35, 0.4]),
  pt(PAR.D, "D", [-0.35, 0.4]),
];
export const parView = { x0: 0, y0: 0, x1: 10.5, y1: 6.5 };
export const parBase = (): Prim[] => [poly([PAR.A, PAR.B, PAR.C, PAR.D]), ...parLabels()];
export const figParDiag: FigSpec = {
  view: parView,
  prims: [poly([PAR.A, PAR.B, PAR.C, PAR.D]), seg(PAR.A, PAR.C), seg(PAR.B, PAR.D), ...parLabels(), pt(PAR.M, "M", [0.4, -0.4])],
  maxW: 420,
};

// الرباعي EFGH: قطراه يتقاطعان في O ومعطى OE=OG و OF=OH
const E: Pt = [1, 2], F: Pt = [6.5, 5.5], G: Pt = [9, 4], H: Pt = [3.5, 0.5], O: Pt = [5, 3];
export const figEFGH: FigSpec = {
  view: { x0: 0, y0: -0.5, x1: 10.5, y1: 6.5 },
  prims: [
    poly([E, F, G, H]),
    seg(E, G),
    seg(F, H),
    { t: "tick", a: E, b: O, n: 1 },
    { t: "tick", a: O, b: G, n: 1 },
    { t: "tick", a: F, b: O, n: 2 },
    { t: "tick", a: O, b: H, n: 2 },
    pt(E, "E", [-0.35, 0.1]),
    pt(F, "F", [0.1, 0.45]),
    pt(G, "G", [0.4, 0.1]),
    pt(H, "H", [-0.1, -0.5]),
    pt(O, "O", [0.4, -0.4]),
  ],
  maxW: 420,
};

// مستقيمان متوازيان وقاطع: زاوية 65° عند A
const u65 = (t: number): Pt => polar([0, 0], t, 65);
const Bp: Pt = [2, 0];
const Ap: Pt = [2 + 4 / Math.tan((65 * Math.PI) / 180), 4];
export const figParallels: FigSpec = {
  view: { x0: -0.2, y0: -1.7, x1: 8.4, y1: 5.8 },
  prims: [
    { t: "line", a: [0, 4], b: [1, 4] },
    { t: "line", a: [0, 0], b: [1, 0] },
    { t: "line", a: Bp, b: Ap },
    pt([0.8, 4], "P", [0, 0.45], { hollow: true }),
    pt([7, 4], "Q", [0, 0.45], { hollow: true }),
    pt([0.2, 0], "R", [0, 0.45], { hollow: true }),
    pt([7, 0], "S", [0, 0.45], { hollow: true }),
    pt(Ap, "A", [-0.4, 0.4]),
    pt(Bp, "B", [0.45, -0.4]),
    pt([Ap[0] + u65(1.3)[0], 4 + u65(1.3)[1]], "T", [-0.4, 0.1], { hollow: true }),
    pt([Bp[0] - u65(1.1)[0], -u65(1.1)[1]], "U", [-0.4, -0.1], { hollow: true }),
    { t: "arc", c: Ap, r: 0.85, from: 0, to: 65, label: "65°", lr: 1.45 },
    { t: "txt", p: [7.9, 4.35], s: "d₁", italic: true, size: 18 },
    { t: "txt", p: [7.9, 0.35], s: "d₂", italic: true, size: 18 },
    { t: "txt", p: [Ap[0] + u65(1.8)[0] + 0.5, 4 + u65(1.8)[1]], s: "Δ", italic: true, size: 18 },
  ],
  maxW: 460,
};

// خط منكسر بين مستقيمين متوازيين: زاويتان 40° و 35° والمطلوب ∠EMF
const Mb: Pt = [6, 3];
const Eb: Pt = [6 - 3 / Math.tan((40 * Math.PI) / 180), 6];
const Fb: Pt = [6 - 3 / Math.tan((35 * Math.PI) / 180), 0];
export const figBroken: FigSpec = {
  view: { x0: 0.2, y0: -0.8, x1: 9.4, y1: 6.9 },
  prims: [
    { t: "line", a: [0, 6], b: [1, 6] },
    { t: "line", a: [0, 0], b: [1, 0] },
    seg(Eb, Mb),
    seg(Fb, Mb),
    pt(Eb, "E", [-0.1, 0.5]),
    pt(Fb, "F", [-0.1, -0.55]),
    pt(Mb, "M", [0.45, 0]),
    { t: "arc", c: Eb, r: 0.8, from: -40, to: 0, label: "40°", lr: 1.5 },
    { t: "arc", c: Fb, r: 0.8, from: 0, to: 35, label: "35°", lr: 1.5 },
    { t: "arc", c: Mb, r: 0.7, from: 140, to: 215, label: "؟", lr: 1.2 },
    { t: "txt", p: [8.8, 6.4], s: "d₃", italic: true, size: 18 },
    { t: "txt", p: [8.8, 0.4], s: "d₄", italic: true, size: 18 },
  ],
  maxW: 440,
};

// رسوم التمثيل البياني لخيارات التناسب
const graph = (pts: Pt[], withOrigin: boolean, line: boolean): FigSpec => ({
  view: { x0: -0.7, y0: -0.7, x1: 4.6, y1: 8.2 },
  axes: true,
  grid: "lines",
  maxW: 190,
  prims: [
    ...(line ? pts.slice(1).map((p, i) => seg(pts[i], p, { color: "#7c3aed" })) : []),
    ...(withOrigin ? [seg([0, 0], pts[0], { color: "#7c3aed" })] : []),
    ...pts.map((p) => pt(p, undefined, undefined, { color: "#7c3aed" })),
  ],
});
export const gThrough = graph([[1, 2], [2, 4], [3, 6]], true, true);
export const gShifted = graph([[1, 3], [2, 5], [3, 7]], false, true);
export const gCurve = graph([[1, 1], [2, 2], [3, 6]], false, true);
