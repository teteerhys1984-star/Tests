export type P = { x: number; y: number };

export const pt = (x: number, y: number): P => ({ x, y });
export const add = (a: P, b: P): P => ({ x: a.x + b.x, y: a.y + b.y });
export const sub = (a: P, b: P): P => ({ x: a.x - b.x, y: a.y - b.y });
export const mul = (a: P, k: number): P => ({ x: a.x * k, y: a.y * k });
export const dot = (a: P, b: P) => a.x * b.x + a.y * b.y;
export const cross = (a: P, b: P) => a.x * b.y - a.y * b.x;
export const len = (a: P) => Math.hypot(a.x, a.y);
export const dist = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
export const mid = (a: P, b: P): P => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
export const lerp = (a: P, b: P, t: number): P => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
export const unit = (a: P): P => {
  const l = len(a) || 1;
  return { x: a.x / l, y: a.y / l };
};
/** rotate +90° (counter-clockwise, y up) */
export const perp = (a: P): P => ({ x: -a.y, y: a.x });
export const deg = (r: number) => (r * 180) / Math.PI;
export const rad = (d: number) => (d * Math.PI) / 180;
export const polar = (c: P, r: number, d: number): P => ({ x: c.x + r * Math.cos(rad(d)), y: c.y + r * Math.sin(rad(d)) });

export function foot(p: P, a: P, b: P): P {
  const d = sub(b, a);
  const t = dot(sub(p, a), d) / dot(d, d);
  return add(a, mul(d, t));
}

export function intersect(p1: P, d1: P, p2: P, d2: P): P | null {
  const den = cross(d1, d2);
  if (Math.abs(den) < 1e-12) return null;
  const t = cross(sub(p2, p1), d2) / den;
  return add(p1, mul(d1, t));
}

export function circumcenter(a: P, b: P, c: P): P {
  const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
  const a2 = a.x * a.x + a.y * a.y;
  const b2 = b.x * b.x + b.y * b.y;
  const c2 = c.x * c.x + c.y * c.y;
  return {
    x: (a2 * (b.y - c.y) + b2 * (c.y - a.y) + c2 * (a.y - b.y)) / d,
    y: (a2 * (c.x - b.x) + b2 * (a.x - c.x) + c2 * (b.x - a.x)) / d,
  };
}
export const centroid = (a: P, b: P, c: P): P => ({ x: (a.x + b.x + c.x) / 3, y: (a.y + b.y + c.y) / 3 });
export function orthocenter(a: P, b: P, c: P): P {
  const o = circumcenter(a, b, c);
  return { x: a.x + b.x + c.x - 2 * o.x, y: a.y + b.y + c.y - 2 * o.y };
}
export function incenter(a: P, b: P, c: P): P {
  const la = dist(b, c);
  const lb = dist(c, a);
  const lc = dist(a, b);
  const s = la + lb + lc;
  return { x: (la * a.x + lb * b.x + lc * c.x) / s, y: (la * a.y + lb * b.y + lc * c.y) / s };
}
export const area = (a: P, b: P, c: P) => Math.abs(cross(sub(b, a), sub(c, a))) / 2;

/** angle at p between rays to a and b, degrees */
export function angleAt(p: P, a: P, b: P) {
  const u = sub(a, p);
  const v = sub(b, p);
  const c = dot(u, v) / (len(u) * len(v));
  return deg(Math.acos(Math.max(-1, Math.min(1, c))));
}

/** foot of the internal bisector from `a` on side [bc] */
export function bisectorFoot(a: P, b: P, c: P): P {
  const ab = dist(a, b);
  const ac = dist(a, c);
  return lerp(b, c, ab / (ab + ac));
}

export function pointInTriangle(p: P, a: P, b: P, c: P) {
  const d1 = cross(sub(b, a), sub(p, a));
  const d2 = cross(sub(c, b), sub(p, b));
  const d3 = cross(sub(a, c), sub(p, c));
  const neg = d1 < 0 || d2 < 0 || d3 < 0;
  const pos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(neg && pos);
}
export function distToSegment(p: P, a: P, b: P) {
  const d = sub(b, a);
  const t = Math.max(0, Math.min(1, dot(sub(p, a), d) / dot(d, d)));
  return dist(p, add(a, mul(d, t)));
}
export function distToLine(p: P, a: P, b: P) {
  return dist(p, foot(p, a, b));
}

export type Tri = { A: P; B: P; C: P };
export type Where = "inside" | "outside" | "on";

export function derive(t: Tri) {
  const { A, B, C } = t;
  const O = circumcenter(A, B, C);
  const G = centroid(A, B, C);
  const H = orthocenter(A, B, C);
  const I = incenter(A, B, C);
  const a = dist(B, C);
  const b = dist(C, A);
  const c = dist(A, B);
  const S = area(A, B, C);
  const s = (a + b + c) / 2;
  const R = dist(O, A);
  const r = S / s;
  const angA = angleAt(A, B, C);
  const angB = angleAt(B, C, A);
  const angC = angleAt(C, A, B);
  const maxAng = Math.max(angA, angB, angC);
  const kind: "acute" | "right" | "obtuse" = Math.abs(maxAng - 90) < 1.2 ? "right" : maxAng > 90 ? "obtuse" : "acute";
  return {
    O,
    G,
    H,
    I,
    a,
    b,
    c,
    S,
    s,
    R,
    r,
    angA,
    angB,
    angC,
    kind,
    ma: mid(B, C),
    mb: mid(C, A),
    mc: mid(A, B),
    fa: foot(A, B, C),
    fb: foot(B, C, A),
    fc: foot(C, A, B),
    da: bisectorFoot(A, B, C),
    db: bisectorFoot(B, C, A),
    dc: bisectorFoot(C, A, B),
    degenerate: S < 0.05,
  };
}
export type Derived = ReturnType<typeof derive>;

export function whereIn(p: P, t: Tri, eps = 0.07): Where {
  const { A, B, C } = t;
  const e = Math.min(distToSegment(p, A, B), distToSegment(p, B, C), distToSegment(p, C, A));
  if (e < eps) return "on";
  return pointInTriangle(p, A, B, C) ? "inside" : "outside";
}

export const fmt = (n: number, d = 2) => {
  const s = n.toFixed(d);
  return s.replace(/\.?0+$/, "") === "-0" ? "0" : s;
};
export const fix = (n: number, d = 2) => n.toFixed(d);
