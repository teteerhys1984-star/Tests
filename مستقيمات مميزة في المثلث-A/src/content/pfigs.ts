import type { Item } from "@/components/Scene";
import { fourLinesItems } from "@/content/shared";
import {
  type P,
  add,
  centroid,
  circumcenter,
  foot,
  incenter,
  inradius,
  mid,
  orthocenter,
  sub,
  triFromAngles,
} from "@/lib/geo";
import { COL, ISOS, RIGHT, altKit, axisKit, bisKit, medKit, opp, triItems, type Tri } from "@/lib/kits";

/** Recolour every line-like item to a neutral ink (used in statements, so colours never give the answer away). */
export function neutral(items: Item[], c: string = COL.ink): Item[] {
  return items.map((it): Item => {
    switch (it.t) {
      case "seg":
      case "line":
        return { ...it, c };
      case "right":
      case "tick":
        return { ...it, c };
      case "arc":
        return { ...it, c, fill: false };
      case "pt":
        return { ...it, c };
      default:
        return it;
    }
  });
}

const edgeLabels = (T: Tri, s: [string, string, string], size = 15): Item[] => [
  { t: "slab", a: T[0], b: T[1], s: s[2], side: 1, size, off: 17 },
  { t: "slab", a: T[1], b: T[2], s: s[0], side: 1, size, off: 17 },
  { t: "slab", a: T[2], b: T[0], s: s[1], side: 1, size, off: 17 },
];

/* ---------------- P1 ---------------- */
export function p1Fig(): Item[] {
  const items = neutral(fourLinesItems());
  return [...items, { t: "txt", p: [4, 4.6], s: "(Δ)", math: true, dx: 20, size: 19 }];
}
export function p1Sol(): Item[] {
  return [...fourLinesItems(), { t: "txt", p: [4, 4.6], s: "(Δ)", math: true, dx: 20, size: 19, c: COL.axis }];
}

/* ---------------- P2 ---------------- */
export function p2Fig(): Item[] {
  const T = ISOS;
  const K = foot(T[1], T[0], T[2]);
  return [
    ...triItems(T, ["A", "B", "C"], { poss: [90, 225, 315] }),
    { t: "pt", p: [0, 0], l: "M", c: COL.ink, pos: 270 },
    { t: "seg", a: T[1], b: K, c: COL.ink, w: 2, dash: "6 4" },
    { t: "right", at: K, d1: T[1], d2: T[0], c: COL.ink },
    { t: "pt", p: K, l: "K", c: COL.ink, pos: 20 },
    ...edgeLabels(T, ["10 cm", "13 cm", "13 cm"]),
  ];
}
export function p2Sol(): Item[] {
  const T = ISOS;
  const K = foot(T[1], T[0], T[2]);
  const Bp = mid(T[0], T[2]);
  return [
    ...triItems(T, ["A", "B", "C"], { poss: [90, 225, 315] }),
    { t: "seg", a: T[0], b: [0, -1.5], c: COL.axis, w: 5, op: 0.5 },
    { t: "seg", a: T[0], b: [0, 0], c: COL.alt, w: 3.4, op: 0.9 },
    { t: "seg", a: T[0], b: [0, 0], c: COL.med, w: 2.2 },
    { t: "seg", a: T[0], b: [0, 0], c: COL.bis, w: 1, dash: "2 4" },
    { t: "right", at: [0, 0], d1: [5, 0], d2: [0, 12], c: COL.axis },
    { t: "tick", a: T[1], b: [0, 0], n: 2, c: COL.axis },
    { t: "tick", a: [0, 0], b: T[2], n: 2, c: COL.axis },
    { t: "tick", a: T[0], b: T[1], n: 1, c: COL.ink },
    { t: "tick", a: T[0], b: T[2], n: 1, c: COL.ink },
    { t: "arc", at: T[0], from: T[1], to: [0, 0], r: 30, c: COL.bis, fill: true },
    { t: "arc", at: T[0], from: [0, 0], to: T[2], r: 30, c: COL.bis, fill: true },
    { t: "pt", p: [0, 0], l: "M", c: COL.axis, pos: 270 },
    { t: "seg", a: T[1], b: K, c: COL.alt, w: 2.6 },
    { t: "right", at: K, d1: T[1], d2: T[0], c: COL.alt },
    { t: "pt", p: K, l: "K", c: COL.alt, pos: 20 },
    { t: "seg", a: T[1], b: Bp, c: COL.med, w: 2.6, dash: "7 5" },
    { t: "pt", p: Bp, l: "B'", c: COL.med, pos: 20 },
    ...edgeLabels(T, ["10 cm", "13 cm", "13 cm"]),
  ];
}

/* ---------------- P3 ---------------- */
export function p3Fig(): Item[] {
  const T = RIGHT;
  const M = mid(T[1], T[2]);
  return [
    ...triItems(T, ["A", "B", "C"], { poss: [225, 315, 135] }),
    { t: "right", at: T[0], d1: T[1], d2: T[2], c: COL.ink },
    { t: "pt", p: M, l: "M", c: COL.ink, pos: 45 },
    { t: "tick", a: T[1], b: M, n: 2, c: COL.ink },
    { t: "tick", a: M, b: T[2], n: 2, c: COL.ink },
    ...edgeLabels(T, ["", "8 cm", "6 cm"]),
  ];
}
export function p3Sol(): Item[] {
  const T = RIGHT;
  const M = mid(T[1], T[2]);
  const G = centroid(...T);
  const H = foot(T[0], T[1], T[2]);
  return [
    ...triItems(T, ["A", "B", "C"], { poss: [225, 315, 135] }),
    { t: "circ", c: M, r: 5, stroke: COL.axis, dash: "7 5", w: 1.9 },
    ...bisKit(T, { from: [], incircle: true, ilabel: "I", ipos: 225, touch: false }),
    { t: "seg", a: T[0], b: M, c: COL.med, w: 2.6 },
    { t: "seg", a: T[0], b: H, c: COL.alt, w: 2.6 },
    { t: "right", at: H, d1: T[0], d2: T[1], c: COL.alt, s: 9 },
    { t: "right", at: T[0], d1: T[1], d2: T[2], c: COL.ink },
    { t: "pt", p: M, l: "M=O", c: COL.axis, r: 5, pos: 30 },
    { t: "pt", p: H, l: "H'", c: COL.alt, r: 3.5, pos: 70 },
    { t: "pt", p: G, l: "G", c: COL.med, r: 5, pos: 20 },
    ...edgeLabels(T, ["10 cm", "8 cm", "6 cm"]),
  ];
}

/* ---------------- P4 ---------------- */
const T4: Tri = [
  [2.4, 6],
  [0, 0],
  [9, 0],
];
export function p4Fig(): Item[] {
  return [...triItems(T4, ["A", "B", "C"], { poss: [90, 225, 315] }), ...medKit(T4, { mids: ["A'", "B'", "C'"], gpos: 300 })];
}

/* ---------------- P5 ---------------- */
function p5Tri(): Tri {
  const t = triFromAngles(70, 50, 8);
  return [t.A, t.B, t.C];
}
export function p5Fig(): Item[] {
  const T = p5Tri();
  const I = incenter(...T);
  return [
    ...triItems(T, ["A", "B", "C"], { poss: [90, 225, 315] }),
    ...bisKit(T, { from: [1, 2], marks: true, point: true, ilabel: "J", ipos: 90, arcR: 28 }),
    { t: "arc", at: T[1], from: T[2], to: T[0], r: 62, c: COL.ink, l: "70°" },
    { t: "arc", at: T[2], from: T[1], to: T[0], r: 62, c: COL.ink, l: "50°" },
    { t: "pt", p: I, l: "J", c: COL.bis, r: 5, pos: 90 },
  ];
}
export function p5Sol(): Item[] {
  const T = p5Tri();
  const I = incenter(...T);
  return [
    ...triItems(T, ["A", "B", "C"], { poss: [90, 225, 315] }),
    ...bisKit(T, { from: [0, 1, 2], marks: false, point: true, ilabel: "J", ipos: 270 }),
    { t: "arc", at: T[1], from: T[2], to: I, r: 44, c: COL.bis, fill: true, l: "35°" },
    { t: "arc", at: T[2], from: T[1], to: I, r: 44, c: COL.bis, fill: true, l: "25°" },
    { t: "arc", at: T[0], from: T[1], to: I, r: 38, c: COL.alt, fill: true, l: "30°" },
    { t: "arc", at: T[0], from: I, to: T[2], r: 38, c: COL.alt, fill: true, l: "30°" },
    { t: "arc", at: I, from: T[1], to: T[2], r: 24, c: COL.axis, l: "120°" },
  ];
}

/* ---------------- P6 ---------------- */
function p6Tri(): Tri {
  const t = triFromAngles(55, 60, 8);
  return [t.A, t.B, t.C];
}
export function p6Fig(): Item[] {
  const T = p6Tri();
  return [
    ...triItems(T, ["A", "B", "C"], { poss: [90, 225, 315] }),
    ...altKit(T, { from: [0, 2], feet: ["L", "", "K"], hpos: 20 }),
    { t: "arc", at: T[1], from: T[2], to: T[0], r: 34, c: COL.ink, l: "55°" },
    { t: "arc", at: T[2], from: T[1], to: T[0], r: 34, c: COL.ink, l: "60°" },
  ];
}
export function p6Sol(): Item[] {
  const T = p6Tri();
  const H = orthocenter(...T);
  return [
    ...triItems(T, ["A", "B", "C"], { poss: [90, 225, 315] }),
    ...altKit(T, { from: [0, 1, 2], feet: ["L", "F", "K"], hpos: 20 }),
    { t: "arc", at: T[0], from: T[2], to: H, r: 30, c: COL.axis, fill: true, l: "30°" },
    { t: "arc", at: T[2], from: T[0], to: H, r: 36, c: COL.axis, fill: true, l: "25°" },
    { t: "arc", at: H, from: T[0], to: T[2], r: 20, c: COL.bis, l: "125°" },
    { t: "arc", at: T[1], from: T[2], to: T[0], r: 34, c: COL.ink, l: "55°" },
  ];
}

/* ---------------- P7 ---------------- */
const T7: Tri = [
  [2, Math.sqrt(45)],
  [0, 0],
  [8, 0],
];
export function p7Fig(): Item[] {
  const D: P = [4, Math.sqrt(45) * (1 - 2 / 6)];
  return [
    ...triItems(T7, ["A", "B", "C"], { poss: [90, 225, 315] }),
    { t: "seg", a: [4, -1.2], b: [4, 7.4], c: COL.ink, w: 2.2 },
    { t: "right", at: [4, 0], d1: T7[2], d2: [4, 7.4], c: COL.ink },
    { t: "tick", a: T7[1], b: [4, 0], n: 2, c: COL.ink },
    { t: "tick", a: [4, 0], b: T7[2], n: 2, c: COL.ink },
    { t: "pt", p: [4, 0], l: "M", c: COL.ink, pos: 270 },
    { t: "pt", p: D, l: "D", c: COL.ink, pos: 60 },
    ...edgeLabels(T7, ["8 cm", "9 cm", "7 cm"]),
  ];
}
export function p7Sol(): Item[] {
  const D: P = [4, Math.sqrt(45) * (1 - 2 / 6)];
  return [
    ...triItems(T7, ["A", "B", "C"], { poss: [90, 225, 315] }),
    { t: "line", a: [4, 0], b: [4, 1], c: COL.axis, w: 2.6 },
    { t: "right", at: [4, 0], d1: T7[2], d2: [4, 1], c: COL.axis },
    { t: "tick", a: T7[1], b: [4, 0], n: 2, c: COL.axis },
    { t: "tick", a: [4, 0], b: T7[2], n: 2, c: COL.axis },
    { t: "pt", p: [4, 0], l: "M", c: COL.axis, pos: 270 },
    { t: "seg", a: D, b: T7[1], c: COL.alt, w: 2.6 },
    { t: "tick", a: D, b: T7[1], n: 1, c: COL.alt },
    { t: "tick", a: D, b: T7[2], n: 1, c: COL.alt },
    { t: "pt", p: D, l: "D", c: COL.alt, pos: 60 },
    ...edgeLabels(T7, ["8 cm", "9 cm", "7 cm"]),
  ];
}
export function p7KiteFig(sol = false): Item[] {
  const E: P = [-3, 0];
  const F: P = [3, 0];
  const X: P = [0, 4];
  const Y: P = [0, -4];
  const c = sol ? COL.axis : COL.ink;
  const items: Item[] = [
    { t: "poly", pts: [E, X, F, Y], fill: COL.triFill, stroke: COL.tri, w: 2.6 },
    { t: "seg", a: E, b: F, c: COL.ink, w: 2.2, dash: "6 4" },
    { t: "pt", p: E, l: "E", pos: 180 },
    { t: "pt", p: F, l: "F", pos: 0 },
    { t: "pt", p: X, l: "X", pos: 90 },
    { t: "pt", p: Y, l: "Y", pos: 270 },
    { t: "tick", a: E, b: X, n: 2, c: COL.ink },
    { t: "tick", a: X, b: F, n: 2, c: COL.ink },
    { t: "tick", a: F, b: Y, n: 2, c: COL.ink },
    { t: "tick", a: Y, b: E, n: 2, c: COL.ink },
    { t: "slab", a: E, b: F, s: "6 cm", side: -1, off: 16 },
  ];
  if (sol) {
    items.push(
      { t: "seg", a: X, b: Y, c, w: 2.8 },
      { t: "pt", p: [0, 0], l: "I", c, pos: 45 },
      { t: "right", at: [0, 0], d1: F, d2: X, c },
      { t: "tick", a: E, b: [0, 0], n: 1, c },
      { t: "tick", a: [0, 0], b: F, n: 1, c },
      { t: "slab", a: X, b: [0, 0], s: "4", side: 1, off: 12, c },
    );
  }
  return items;
}

/* ---------------- P8 ---------------- */
const TINT = ["#1f9b89", "#6b5cc9", "#dd6a4f", "#d69a1c", "#335b7b", "#8f6bb3"];
export function p8Fig(): Item[] {
  const T = T4;
  const [A, B, C] = T;
  const G = centroid(...T);
  const A1 = mid(B, C);
  const B1 = mid(C, A);
  const C1 = mid(A, B);
  const tris: Tri[] = [
    [A, C1, G],
    [C1, B, G],
    [B, A1, G],
    [A1, C, G],
    [C, B1, G],
    [B1, A, G],
  ];
  return [
    ...tris.map((t, i): Item => ({ t: "poly", pts: t, fill: TINT[i], op: 0.26, stroke: "#fff", w: 2 })),
    ...triItems(T, ["A", "B", "C"], { poss: [90, 225, 315], fill: "none" }),
    ...medKit(T, { mids: ["A'", "B'", "C'"], marks: true, gpos: 270 }),
  ];
}

/* ---------------- P9 ---------------- */
const T9: Tri = [
  [5, 12],
  [0, 0],
  [14, 0],
];
export function p9Fig(): Item[] {
  return [
    ...triItems(T9, ["A", "B", "C"], { poss: [90, 225, 315] }),
    { t: "seg", a: T9[0], b: [5, 0], c: COL.ink, w: 2, dash: "6 4" },
    { t: "right", at: [5, 0], d1: T9[0], d2: T9[2], c: COL.ink },
    { t: "pt", p: [5, 0], l: "H", c: COL.ink, pos: 270 },
    ...edgeLabels(T9, ["14", "15", "13"]),
  ];
}
export function p9Sol(): Item[] {
  const O = circumcenter(...T9);
  const I = incenter(...T9);
  const r = inradius(...T9);
  const M = mid(T9[1], T9[2]);
  return [
    ...triItems(T9, ["A", "B", "C"], { poss: [90, 225, 315] }),
    { t: "circ", c: O, r: Math.hypot(O[0] - T9[0][0], O[1] - T9[0][1]), stroke: COL.axis, dash: "7 5", w: 1.7 },
    { t: "circ", c: I, r, stroke: COL.bis, dash: "7 5", w: 1.9, fill: "rgba(214,154,28,0.1)" },
    { t: "seg", a: T9[0], b: [5, 0], c: COL.alt, w: 2.6 },
    { t: "right", at: [5, 0], d1: T9[0], d2: T9[2], c: COL.alt, s: 9 },
    { t: "pt", p: [5, 0], l: "H", c: COL.alt, pos: 250, size: 16 },
    { t: "pt", p: M, l: "M", c: COL.axis, pos: 290, size: 16 },
    { t: "seg", a: O, b: M, c: COL.axis, w: 2.2 },
    { t: "right", at: M, d1: O, d2: T9[2], c: COL.axis, s: 9 },
    { t: "pt", p: O, l: "O", c: COL.axis, r: 5, pos: 90 },
    { t: "pt", p: I, l: "I", c: COL.bis, r: 5, pos: 300 },
    { t: "seg", a: I, b: [6, 0], c: COL.bis, w: 2, dash: "4 3" },
    { t: "slab", a: I, b: [6, 0], s: "r = 4", side: -1, off: 13, c: COL.bis, size: 13 },
  ];
}

/* ---------------- P10 ---------------- */
const PA: P = [0, 0];
const PB: P = [5, 0];
const PC: P = [7, 3];
const PD: P = [2, 3];
export function p10Fig(sol = false): Item[] {
  const O = mid(PA, PC);
  const E = centroid(PA, PB, PD);
  const F = centroid(PC, PB, PD);
  const items: Item[] = [
    { t: "poly", pts: [PA, PB, PC, PD], fill: COL.triFill, stroke: COL.tri, w: 2.8 },
    { t: "seg", a: PA, b: PC, c: COL.muted, w: 1.8, dash: "6 5" },
    { t: "seg", a: PB, b: PD, c: COL.muted, w: 1.8, dash: "6 5" },
    { t: "pt", p: PA, l: "A", pos: 225 },
    { t: "pt", p: PB, l: "B", pos: 315 },
    { t: "pt", p: PC, l: "C", pos: 45 },
    { t: "pt", p: PD, l: "D", pos: 135 },
    { t: "pt", p: O, l: "O", c: COL.muted, pos: 90, r: 3.5 },
    { t: "pt", p: E, l: "E", c: COL.med, r: 4.6, pos: 270 },
    { t: "pt", p: F, l: "F", c: COL.med, r: 4.6, pos: 90 },
  ];
  if (sol) {
    items.push(
      { t: "poly", pts: [PB, E, PD, F], fill: "rgba(31,155,137,0.14)", stroke: COL.med, w: 2.4 },
      { t: "tick", a: PA, b: E, n: 1, c: COL.alt },
      { t: "tick", a: E, b: F, n: 1, c: COL.alt },
      { t: "tick", a: F, b: PC, n: 1, c: COL.alt },
      { t: "tick", a: O, b: E, n: 2, c: COL.axis },
      { t: "tick", a: O, b: F, n: 2, c: COL.axis },
      { t: "tick", a: PB, b: O, n: 3, c: COL.bis },
      { t: "tick", a: O, b: PD, n: 3, c: COL.bis },
    );
  }
  return items;
}

/* handy re-exports for the solutions file */
export { add, sub, opp, axisKit };
