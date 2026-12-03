/**
 * أدوات هندسية متجهية دقيقة تُستخدم داخلياً لبناء الرسومات والتحقق منها.
 * الإحداثيات أداة برمجية فقط؛ لا تُعرض للطالب على شكل مستوى إحداثي.
 * المحور y يتجه نحو الأعلى (اتجاه رياضي)، ويُقلب عند الرسم في SVG.
 */
export type Vec = readonly [number, number];

export const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1]];
export const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1]];
export const scale = (v: Vec, k: number): Vec => [v[0] * k, v[1] * k];
export const dot = (a: Vec, b: Vec): number => a[0] * b[0] + a[1] * b[1];
export const cross = (a: Vec, b: Vec): number => a[0] * b[1] - a[1] * b[0];
export const norm = (v: Vec): number => Math.hypot(v[0], v[1]);
export const dist = (a: Vec, b: Vec): number => norm(sub(b, a));
export const mid = (a: Vec, b: Vec): Vec => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
export const unit = (v: Vec): Vec => {
  const n = norm(v);
  return n < 1e-12 ? [0, 0] : [v[0] / n, v[1] / n];
};
export const translate = (p: Vec, v: Vec): Vec => add(p, v);

const RAD = Math.PI / 180;
export const toRad = (deg: number): number => deg * RAD;
export const toDeg = (rad: number): number => (rad * 180) / Math.PI;

export const direction = (deg: number, length = 1): Vec => [
  length * Math.cos(toRad(deg)),
  length * Math.sin(toRad(deg)),
];

/** قياس الزاوية ABC بالدرجات، محصور في [0, 180]. */
export function angleAt(a: Vec, b: Vec, c: Vec): number {
  const u = sub(a, b);
  const v = sub(c, b);
  const d = norm(u) * norm(v);
  if (d < 1e-12) return 0;
  const cosine = Math.max(-1, Math.min(1, dot(u, v) / d));
  return toDeg(Math.acos(cosine));
}

export const EPS = 1e-7;

export const isMidpoint = (m: Vec, a: Vec, b: Vec, tol = 1e-7): boolean =>
  Math.abs(m[0] - (a[0] + b[0]) / 2) <= tol && Math.abs(m[1] - (a[1] + b[1]) / 2) <= tol;

/** التوازي: حاصل الضرب الاتجاهي لمتجهي الاتجاه يساوي صفراً. */
export function isParallel(a1: Vec, a2: Vec, b1: Vec, b2: Vec, tol = 1e-6): boolean {
  const u = unit(sub(a2, a1));
  const v = unit(sub(b2, b1));
  return Math.abs(cross(u, v)) <= tol;
}

/** التعامد: حاصل الضرب القياسي لمتجهي الاتجاه يساوي صفراً. */
export function isPerpendicular(a1: Vec, a2: Vec, b1: Vec, b2: Vec, tol = 1e-6): boolean {
  const u = unit(sub(a2, a1));
  const v = unit(sub(b2, b1));
  return Math.abs(dot(u, v)) <= tol;
}

export const approx = (a: number, b: number, tol = 1e-6): boolean => Math.abs(a - b) <= tol;

/** نقطة تقاطع المستقيمين المارين بـ (p1,d1) و(p2,d2)، أو null إذا كانا متوازيين. */
export function lineIntersection(p1: Vec, d1: Vec, p2: Vec, d2: Vec): Vec | null {
  const den = cross(d1, d2);
  if (Math.abs(den) < 1e-12) return null;
  const t = cross(sub(p2, p1), d2) / den;
  return add(p1, scale(d1, t));
}

/** صورة نقطة وفق انسحاب معطى. */
export const imageOf = (p: Vec, v: Vec): Vec => add(p, v);

/** هل الشكل الرباعي ABCD متوازي أضلاع (بترتيب رؤوسه)؟ */
export const isParallelogram = (a: Vec, b: Vec, c: Vec, d: Vec, tol = 1e-7): boolean =>
  isMidpoint(mid(a, c), b, d, tol);

/** هل النقاط الثلاث على استقامة واحدة؟ */
export const areCollinear = (a: Vec, b: Vec, c: Vec, tol = 1e-7): boolean =>
  Math.abs(cross(sub(b, a), sub(c, a))) <= tol;

/** تقريب قيم العرض إلى منزلة عشرية واحدة عند الحاجة. */
export const round1 = (x: number): number => Math.round(x * 10) / 10;
