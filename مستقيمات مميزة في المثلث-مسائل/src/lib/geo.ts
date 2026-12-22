export type P = [number, number];

export const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
export const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
export const mul = (a: P, k: number): P => [a[0] * k, a[1] * k];
export const len = (a: P) => Math.hypot(a[0], a[1]);
export const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
export const dot = (a: P, b: P) => a[0] * b[0] + a[1] * b[1];
export const cross = (a: P, b: P) => a[0] * b[1] - a[1] * b[0];
export const unit = (a: P): P => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l];
};
export const perp = (a: P): P => [-a[1], a[0]];
export const rad = (d: number) => (d * Math.PI) / 180;
export const deg = (r: number) => (r * 180) / Math.PI;

export function foot(p: P, a: P, b: P): P {
  const d = sub(b, a);
  const t = dot(sub(p, a), d) / dot(d, d);
  return add(a, mul(d, t));
}

export function circumcenter(a: P, b: P, c: P): P {
  const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
  const a2 = a[0] ** 2 + a[1] ** 2;
  const b2 = b[0] ** 2 + b[1] ** 2;
  const c2 = c[0] ** 2 + c[1] ** 2;
  return [
    (a2 * (b[1] - c[1]) + b2 * (c[1] - a[1]) + c2 * (a[1] - b[1])) / d,
    (a2 * (c[0] - b[0]) + b2 * (a[0] - c[0]) + c2 * (b[0] - a[0])) / d,
  ];
}

export const centroid = (a: P, b: P, c: P): P => [
  (a[0] + b[0] + c[0]) / 3,
  (a[1] + b[1] + c[1]) / 3,
];

export function incenter(a: P, b: P, c: P): P {
  const la = dist(b, c);
  const lb = dist(a, c);
  const lc = dist(a, b);
  const s = la + lb + lc;
  return [(la * a[0] + lb * b[0] + lc * c[0]) / s, (la * a[1] + lb * b[1] + lc * c[1]) / s];
}

export function inradius(a: P, b: P, c: P) {
  const area = Math.abs(cross(sub(b, a), sub(c, a))) / 2;
  const s = (dist(a, b) + dist(b, c) + dist(a, c)) / 2;
  return area / s;
}

export function orthocenter(a: P, b: P, c: P): P {
  const o = circumcenter(a, b, c);
  return sub(add(add(a, b), c), mul(o, 2));
}

/** foot of the internal bisector from a, on side bc */
export function bisectorFoot(a: P, b: P, c: P): P {
  const bb = dist(a, c);
  const cc = dist(a, b);
  return [(bb * b[0] + cc * c[0]) / (bb + cc), (bb * b[1] + cc * c[1]) / (bb + cc)];
}

/** angle at p between rays p->a and p->b, in degrees */
export function angleAt(p: P, a: P, b: P) {
  const u = unit(sub(a, p));
  const v = unit(sub(b, p));
  return deg(Math.acos(Math.max(-1, Math.min(1, dot(u, v)))));
}

/** Build triangle with BC horizontal, from angles A and B (degrees). B is given, a = |BC| */
export function triFromAngles(Adeg: number, Bdeg: number, B: P, a: number) {
  const A = rad(Adeg);
  const Bb = rad(Bdeg);
  const C = Math.PI - A - Bb;
  const c = (a * Math.sin(C)) / Math.sin(A);
  const Ap: P = [B[0] + c * Math.cos(Bb), B[1] - c * Math.sin(Bb)];
  const Cp: P = [B[0] + a, B[1]];
  return { A: Ap, B, C: Cp };
}

export const pts = (...p: P[]) => p.map((q) => `${q[0].toFixed(2)},${q[1].toFixed(2)}`).join(" ");

export function fmt(n: number, d = 2) {
  const r = Number(n.toFixed(d));
  return Object.is(r, -0) ? "0" : String(r);
}

/** fit a set of points into box w*h with padding, returns mapper */
export function fitMapper(all: P[], w: number, h: number, pad: number) {
  const xs = all.map((p) => p[0]);
  const ys = all.map((p) => p[1]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const k = Math.min((w - 2 * pad) / (maxX - minX || 1), (h - 2 * pad) / (maxY - minY || 1));
  const ox = (w - k * (maxX - minX)) / 2 - k * minX;
  const oy = (h - k * (maxY - minY)) / 2 - k * minY;
  return (p: P): P => [p[0] * k + ox, p[1] * k + oy];
}
