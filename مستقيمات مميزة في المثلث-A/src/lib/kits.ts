import type { Item, Pos } from "@/components/Scene";
import {
  type P,
  add,
  sub,
  mul,
  mid,
  unit,
  perp,
  foot,
  footT,
  dist,
  circumcenter,
  orthocenter,
  centroid,
  incenter,
  inradius,
  bisectorFoot,
} from "@/lib/geo";

export const COL = {
  axis: "#6b5cc9",
  alt: "#dd6a4f",
  med: "#1f9b89",
  bis: "#d69a1c",
  ink: "#233446",
  muted: "#66768a",
  tri: "#335b7b",
  triFill: "rgba(51,91,123,0.07)",
  good: "#2e9a5f",
  bad: "#c9503e",
};

export type Tri = [P, P, P];
export type Kind = "axis" | "alt" | "med" | "bis";

/** side i is the side opposite to vertex i */
export const opp = (T: Tri, i: number): [P, P] => [T[(i + 1) % 3], T[(i + 2) % 3]];

export function triItems(
  T: Tri,
  names: string[] = ["A", "B", "C"],
  o: { fill?: string; stroke?: string; poss?: Pos[]; w?: number; dash?: string } = {},
): Item[] {
  const items: Item[] = [
    { t: "poly", pts: T, fill: o.fill ?? COL.triFill, stroke: o.stroke ?? COL.tri, w: o.w ?? 2.8, dash: o.dash },
  ];
  T.forEach((p, i) => {
    if (names[i]) items.push({ t: "pt", p, l: names[i], pos: o.poss?.[i], c: COL.ink });
  });
  return items;
}

type AxisOpts = {
  sides?: number[];
  marks?: boolean;
  circle?: boolean;
  radii?: boolean;
  center?: boolean;
  w?: number;
  opos?: Pos;
  olabel?: string;
};

export function axisKit(T: Tri, o: AxisOpts = {}): Item[] {
  const { sides = [0, 1, 2], marks = true, circle = false, radii = false, center = true } = o;
  const c = COL.axis;
  const items: Item[] = [];
  for (const i of sides) {
    const [P1, P2] = opp(T, i);
    const M = mid(P1, P2);
    const d = unit(perp(sub(P2, P1)));
    items.push({ t: "line", a: add(M, mul(d, -60)), b: add(M, mul(d, 60)), c, w: o.w ?? 2.4 });
    if (marks) {
      items.push({ t: "right", at: M, d1: P2, d2: add(M, d), c });
      items.push({ t: "tick", a: P1, b: M, n: i + 1, c }, { t: "tick", a: M, b: P2, n: i + 1, c });
    }
    items.push({ t: "pt", p: M, c, r: 3 });
  }
  const O = circumcenter(...T);
  if (circle) items.push({ t: "circ", c: O, r: dist(O, T[0]), stroke: c, dash: "7 5", w: 1.9 });
  if (radii) T.forEach((V) => items.push({ t: "seg", a: O, b: V, c, dash: "4 4", w: 1.8 }));
  if (center) items.push({ t: "pt", p: O, l: o.olabel ?? "O", c, r: 5, pos: o.opos ?? "se" });
  return items;
}

type AltOpts = { from?: number[]; marks?: boolean; point?: boolean; feet?: string[]; hpos?: Pos; w?: number };

export function altKit(T: Tri, o: AltOpts = {}): Item[] {
  const { from = [0, 1, 2], marks = true, point = true } = o;
  const c = COL.alt;
  const items: Item[] = [];
  for (const i of from) {
    const V = T[i];
    const [P1, P2] = opp(T, i);
    const F = foot(V, P1, P2);
    const t = footT(V, P1, P2);
    items.push({ t: "line", a: V, b: F, c, w: 1.4, dash: "5 5", op: 0.5 });
    items.push({ t: "seg", a: V, b: F, c, w: o.w ?? 2.7 });
    if (t < -0.001 || t > 1.001) {
      items.push({ t: "seg", a: t < 0 ? P1 : P2, b: F, c: COL.muted, dash: "5 4", w: 1.7 });
    }
    if (marks) {
      const toward = t < 0 ? P1 : t > 1 ? P2 : t < 0.5 ? P2 : P1;
      items.push({ t: "right", at: F, d1: V, d2: toward, c });
    }
    if (o.feet?.[i]) items.push({ t: "pt", p: F, l: o.feet[i], c, r: 3.2 });
  }
  if (point) items.push({ t: "pt", p: orthocenter(...T), l: "H", c, r: 5, pos: o.hpos ?? "ne" });
  return items;
}

type MedOpts = { from?: number[]; marks?: boolean; point?: boolean; mids?: string[]; gpos?: Pos; w?: number };

export function medKit(T: Tri, o: MedOpts = {}): Item[] {
  const { from = [0, 1, 2], marks = true, point = true } = o;
  const c = COL.med;
  const items: Item[] = [];
  for (const i of from) {
    const V = T[i];
    const [P1, P2] = opp(T, i);
    const M = mid(P1, P2);
    items.push({ t: "seg", a: V, b: M, c, w: o.w ?? 2.7 });
    if (marks) {
      items.push({ t: "tick", a: P1, b: M, n: i + 1, c }, { t: "tick", a: M, b: P2, n: i + 1, c });
    }
    items.push({ t: "pt", p: M, l: o.mids?.[i], c, r: 3.4 });
  }
  if (point) items.push({ t: "pt", p: centroid(...T), l: "G", c, r: 5, pos: o.gpos ?? "se" });
  return items;
}

type BisOpts = {
  from?: number[];
  marks?: boolean;
  point?: boolean;
  incircle?: boolean;
  touch?: boolean;
  ipos?: Pos;
  ilabel?: string;
  w?: number;
  arcR?: number;
  feet?: string[];
};

export function bisKit(T: Tri, o: BisOpts = {}): Item[] {
  const { from = [0, 1, 2], marks = true, point = true } = o;
  const c = COL.bis;
  const items: Item[] = [];
  for (const i of from) {
    const V = T[i];
    const [P1, P2] = opp(T, i);
    const D = bisectorFoot(V, P1, P2);
    items.push({ t: "line", a: V, b: D, c, w: 1.4, dash: "5 5", op: 0.5 });
    items.push({ t: "seg", a: V, b: D, c, w: o.w ?? 2.7 });
    if (marks) {
      items.push({ t: "arc", at: V, from: P1, to: D, r: o.arcR ?? 24, n: i + 1, c, fill: true });
      items.push({ t: "arc", at: V, from: D, to: P2, r: o.arcR ?? 24, n: i + 1, c, fill: true });
    }
    if (o.feet?.[i]) items.push({ t: "pt", p: D, l: o.feet[i], c, r: 3.2 });
  }
  const I = incenter(...T);
  if (o.incircle) {
    const r = inradius(...T);
    items.push({ t: "circ", c: I, r, stroke: c, dash: "7 5", w: 1.9, fill: "rgba(214,154,28,0.08)" });
    if (o.touch !== false) {
      for (let i = 0; i < 3; i++) {
        const [P1, P2] = opp(T, i);
        const F = foot(I, P1, P2);
        items.push({ t: "seg", a: I, b: F, c, dash: "3 3", w: 1.6 });
        items.push({ t: "right", at: F, d1: I, d2: footT(I, P1, P2) < 0.5 ? P2 : P1, c, s: 9 });
      }
    }
  }
  if (point) items.push({ t: "pt", p: I, l: o.ilabel ?? "I", c, r: 5, pos: o.ipos ?? "s" });
  return items;
}

/* Reference triangles (A, B, C) -------------------------------------- */
export const ACUTE: Tri = [
  [2.6, 5.2],
  [0, 0],
  [8, 0],
];
export const OBTUSE: Tri = [
  [2.2, 1.8],
  [0, 0],
  [8, 0],
];
export const RIGHT: Tri = [
  [0, 0],
  [6, 0],
  [0, 8],
];
export const ISOS: Tri = [
  [0, 12],
  [-5, 0],
  [5, 0],
];
