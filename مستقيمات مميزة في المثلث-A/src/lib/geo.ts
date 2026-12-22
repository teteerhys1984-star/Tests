/* Small plane-geometry toolkit. All coordinates are mathematical (y points up). */

export type P = [number, number];

export const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
export const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
export const mul = (a: P, k: number): P => [a[0] * k, a[1] * k];
export const dot = (a: P, b: P) => a[0] * b[0] + a[1] * b[1];
export const cross = (a: P, b: P) => a[0] * b[1] - a[1] * b[0];
export const len = (a: P) => Math.hypot(a[0], a[1]);
export const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const unit = (a: P): P => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l];
};
export const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
export const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const perp = (a: P): P => [-a[1], a[0]];
export const toDeg = (r: number) => (r * 180) / Math.PI;
export const toRad = (d: number) => (d * Math.PI) / 180;
export const rot = (a: P, deg: number): P => {
  const r = toRad(deg);
  return [a[0] * Math.cos(r) - a[1] * Math.sin(r), a[0] * Math.sin(r) + a[1] * Math.cos(r)];
};
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Intersection of line p + t d with line q + s e. */
export function inter(p: P, d: P, q: P, e: P): P | null {
  const den = cross(d, e);
  if (Math.abs(den) < 1e-9) return null;
  const t = cross(sub(q, p), e) / den;
  return add(p, mul(d, t));
}

/** Intersection of two lines given by two points each. */
export function interLines(a: P, b: P, c: P, d: P): P {
  return inter(a, sub(b, a), c, sub(d, c)) ?? a;
}

/** Orthogonal projection of p on line (ab). */
export function foot(p: P, a: P, b: P): P {
  const d = sub(b, a);
  const t = dot(sub(p, a), d) / (dot(d, d) || 1);
  return add(a, mul(d, t));
}

/** Parameter of the foot along ab (0 at a, 1 at b). */
export function footT(p: P, a: P, b: P): number {
  const d = sub(b, a);
  return dot(sub(p, a), d) / (dot(d, d) || 1);
}

export function distToLine(p: P, a: P, b: P): number {
  return dist(p, foot(p, a, b));
}

export function circumcenter(a: P, b: P, c: P): P {
  const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
  if (Math.abs(d) < 1e-9) return mid(a, c);
  const a2 = dot(a, a);
  const b2 = dot(b, b);
  const c2 = dot(c, c);
  return [
    (a2 * (b[1] - c[1]) + b2 * (c[1] - a[1]) + c2 * (a[1] - b[1])) / d,
    (a2 * (c[0] - b[0]) + b2 * (a[0] - c[0]) + c2 * (b[0] - a[0])) / d,
  ];
}

export const centroid = (a: P, b: P, c: P): P => [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];

export function orthocenter(a: P, b: P, c: P): P {
  const o = circumcenter(a, b, c);
  return [a[0] + b[0] + c[0] - 2 * o[0], a[1] + b[1] + c[1] - 2 * o[1]];
}

export function incenter(a: P, b: P, c: P): P {
  const la = dist(b, c);
  const lb = dist(c, a);
  const lc = dist(a, b);
  const s = la + lb + lc || 1;
  return [(la * a[0] + lb * b[0] + lc * c[0]) / s, (la * a[1] + lb * b[1] + lc * c[1]) / s];
}

export const area = (a: P, b: P, c: P) => Math.abs(cross(sub(b, a), sub(c, a))) / 2;

export function inradius(a: P, b: P, c: P) {
  const s = (dist(a, b) + dist(b, c) + dist(c, a)) / 2 || 1;
  return area(a, b, c) / s;
}

export function circumradius(a: P, b: P, c: P) {
  return dist(circumcenter(a, b, c), a);
}

/** Angle (degrees) at vertex v between rays v→a and v→b. */
export function angleAt(a: P, v: P, b: P): number {
  const u = sub(a, v);
  const w = sub(b, v);
  const c = dot(u, w) / ((len(u) * len(w)) || 1);
  return toDeg(Math.acos(clamp(c, -1, 1)));
}

/** Foot of the bisector from v on the segment [pq]. */
export function bisectorFoot(v: P, p: P, q: P): P {
  const lp = dist(v, p);
  const lq = dist(v, q);
  return lerp(p, q, lp / (lp + lq || 1));
}

/** Triangle from two base angles and the base BC = a (B at origin, C on +x). */
export function triFromAngles(angB: number, angC: number, a: number): { A: P; B: P; C: P } {
  const angA = 180 - angB - angC;
  const ab = (a * Math.sin(toRad(angC))) / Math.sin(toRad(angA));
  return {
    B: [0, 0],
    C: [a, 0],
    A: [ab * Math.cos(toRad(angB)), ab * Math.sin(toRad(angB))],
  };
}

export type Where = "in" | "on" | "out";

export function whereInTri(p: P, a: P, b: P, c: P, eps = 0.03): Where {
  const A = area(a, b, c) || 1;
  const w1 = area(p, b, c) / A;
  const w2 = area(a, p, c) / A;
  const w3 = area(a, b, p) / A;
  const total = w1 + w2 + w3;
  if (total > 1 + 1e-6 + eps) {
    return "out";
  }
  const onSide = [w1, w2, w3].some((w) => w < eps * 0.6);
  return onSide ? "on" : "in";
}

export type TriInfo = {
  byAngle: "حاد الزوايا" | "قائم الزاوية" | "منفرج الزاوية";
  bySide: "متساوي الأضلاع" | "متساوي الساقين" | "مختلف الأضلاع";
  angles: [number, number, number];
  sides: [number, number, number];
  right: boolean;
  obtuse: boolean;
  isoscelesAt: 0 | 1 | 2 | null;
};

export function classify(a: P, b: P, c: P): TriInfo {
  const angles: [number, number, number] = [angleAt(b, a, c), angleAt(a, b, c), angleAt(a, c, b)];
  const sides: [number, number, number] = [dist(b, c), dist(c, a), dist(a, b)];
  const right = angles.some((x) => Math.abs(x - 90) < 1.2);
  const obtuse = !right && angles.some((x) => x > 90);
  const avg = (sides[0] + sides[1] + sides[2]) / 3;
  const eq = (x: number, y: number) => Math.abs(x - y) < 0.018 * avg;
  const e01 = eq(sides[0], sides[1]);
  const e12 = eq(sides[1], sides[2]);
  const e02 = eq(sides[0], sides[2]);
  let isoscelesAt: 0 | 1 | 2 | null = null;
  if (e01 && e02 && e12) isoscelesAt = 0;
  else if (e12) isoscelesAt = 0; // b=c  -> apex A
  else if (e02) isoscelesAt = 1; // a=c  -> apex B
  else if (e01) isoscelesAt = 2; // a=b  -> apex C
  const bySide = e01 && e12 ? "متساوي الأضلاع" : e01 || e12 || e02 ? "متساوي الساقين" : "مختلف الأضلاع";
  return {
    byAngle: right ? "قائم الزاوية" : obtuse ? "منفرج الزاوية" : "حاد الزوايا",
    bySide,
    angles,
    sides,
    right,
    obtuse,
    isoscelesAt,
  };
}

export const f1 = (x: number) => (Math.round(x * 10) / 10).toFixed(1);
export const f2 = (x: number) => (Math.round(x * 100) / 100).toFixed(2);
