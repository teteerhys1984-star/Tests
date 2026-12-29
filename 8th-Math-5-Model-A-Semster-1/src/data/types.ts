import type { FigSpec, Seg, P } from "../components/Fig";
import { at, mid } from "../components/Fig";

export interface MCQ { q: string; o: string[]; a: number; why: string }
export interface Fill { q: string; a: string; why: string }
export interface Part { q: string; sol: string[] }
export interface Exercise { intro?: string; fig?: FigSpec; parts: Part[] }
export interface Problem { intro: string; fig: FigSpec; parts: Part[] }
export interface ExamData {
  id: string;
  mcq: MCQ[];
  fill: Fill[];
  ex: Exercise[];
  pb: Problem[];
}

export const r = String.raw;

/** two half-segments sharing equal ticks */
export const halves = (a: string, m: string, b: string, tick: number, text?: [string?, string?]): Seg[] => [
  { a, b: m, tick, text: text?.[0] },
  { a: m, b, tick, text: text?.[1] },
];

/** Thales figure: M on [AB], N on [AC], (MN) // (BC) */
export function thalesFig(o: {
  n: [string, string, string, string, string]; // A B C M N
  A: P; B: P; C: P; t: number;
  tAM?: string; tAN?: string; tBC?: string; tMB?: string; tNC?: string; tMN?: string;
  s?: [1 | -1, 1 | -1, 1 | -1]; // sides for AM, AN, BC texts
  lab?: Record<string, P>;
}): FigSpec {
  const [a, b, c, m, n] = o.n;
  const s = o.s ?? [1, -1, 1];
  return {
    pts: { [a]: o.A, [b]: o.B, [c]: o.C, [m]: at(o.A, o.B, o.t), [n]: at(o.A, o.C, o.t) },
    poly: [{ p: [a, b, c] }],
    segs: [
      { a, b: m, text: o.tAM, side: s[0] },
      { a: m, b, text: o.tMB, side: s[0] },
      { a, b: n, text: o.tAN, side: s[1] },
      { a: n, b: c, text: o.tNC, side: s[1] },
      { a: b, b: c, text: o.tBC, side: s[2] },
      { a: m, b: n, k: "acc", text: o.tMN, side: -s[2] as 1 | -1 },
    ],
    lab: o.lab,
  };
}

/** Median / centroid / perpendicular-bisector figure. Base [PQ] horizontal. */
export function medianFig(o: {
  n: [string, string, string, string, string, string]; // V P Q M G K
  V: P; P: P; Q: P; kY: number;
  tVG?: string; tGM?: string; tVM?: string;
  sVG?: 1 | -1; sGM?: 1 | -1;
  ticks?: number; dName?: string; hideD?: boolean; lab?: Record<string, P>;
  rightMark?: boolean; dashKB?: boolean;
}): FigSpec {
  const [v, p, q, m, g, k] = o.n;
  const M = mid(o.P, o.Q);
  const G = at(o.V, M, 2 / 3);
  // K: on the perpendicular bisector, clearly outside the triangle (above the edge crossing x = M.x)
  const edge = (M[0] - o.V[0]) * (M[0] - o.P[0]) <= 0 ? o.P : o.Q;
  const tEdge = (o.V[0] - M[0]) / (o.V[0] - edge[0]);
  const yEdge = o.V[1] + tEdge * (edge[1] - o.V[1]);
  const kY = Math.max(40, yEdge - 42);
  void o.kY;
  const pts: Record<string, P> = { [v]: o.V, [p]: o.P, [q]: o.Q, [m]: M, [g]: G, [k]: [M[0], kY], _d1: [M[0], 22], _d2: [M[0], M[1] + 26] };
  const segs: Seg[] = [
    { a: v, b: p }, { a: v, b: q },
    ...halves(p, m, q, o.ticks ?? 1),
    { a: v, b: g, k: "acc", text: o.tVG, side: o.sVG ?? 1 },
    { a: g, b: m, k: "acc", text: o.tGM, side: o.sGM ?? -1 },
    { a: "_d1", b: "_d2", k: "perp" },
  ];
  if (o.dashKB) {
    segs.push({ a: k, b: p, k: "thin", text: "?" }, { a: k, b: q, k: "thin", text: "?" });
  }
  return {
    pts,
    poly: [{ p: [v, p, q] }],
    segs,
    rights: o.rightMark === false ? [] : [[m, q, "_d1"]],
    texts: o.hideD ? [] : [{ x: M[0] + 26, y: 32, t: o.dName ?? "(d)", c: 2 }],
    lab: { [g]: [-17, -6], ...(o.lab ?? {}) },
  };
}
