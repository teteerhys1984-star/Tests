// أنواع البيانات + دوال بناء الأسئلة + مساعدات الرسم الهندسي
export type XY = [number, number];
export type Fig = {
  w?: number;
  h?: number;
  pts: Record<string, XY>;
  segs?: [string, string, string?][]; // النمط: ''=عادي، d=متقطع، c=إنشاء، b=سميك
  fill?: string[][];
  circle?: { c: string; r: number };
  right?: [string, string, string][];
  ticks?: [string, string, number][];
  arcs?: [string, string, string, string][];
  lab?: Record<string, XY>;
  hide?: string[];
  txt?: [number, number, string][];
  cap?: string;
};
export type Branch = {
  t: string;
  m: number;
  o?: string[];
  a: number | string;
  s: string[];
  l?: string;
  fig?: Fig;
  sf?: Fig;
  tip?: string;
};
export type QQ = { h: string; fig?: Fig; sf?: Fig; b: Branch[]; en: string };
export type Model = {
  id: string;
  letter: string;
  theme: string;
  palette: string;
  cover: string;
  tagline: string;
  q: QQ[];
};
export const MARKS = [
  [15, 15, 15, 15, 15, 15, 15],
  [15, 15, 15, 15],
  [30, 30, 20],
  [15, 25, 40],
  [25, 25, 25],
  [25, 25, 25, 25],
  [25, 25, 25, 25],
];
export const QTITLES = [
  "أولاً: الاختيار من متعدد",
  "ثانياً: أكمل الفراغات",
  "ثالثاً: التمرين الأول",
  "ثالثاً: التمرين الثاني",
  "ثالثاً: التمرين الثالث",
  "رابعاً: المسألة الأولى",
  "رابعاً: المسألة الثانية",
];
export const QSHORT = ["أولاً", "ثانياً", "التمرين 1", "التمرين 2", "التمرين 3", "المسألة 1", "المسألة 2"];
export const qTotal = (q: number) => MARKS[q].reduce((s, v) => s + v, 0);
export const GRAND = MARKS.flat().reduce((s, v) => s + v, 0);
export const BRANCHES = MARKS.flat().length;

type Extra = { l?: string; fig?: Fig; sf?: Fig; tip?: string };
export const mc = (t: string, o: string[], a: number, s: string[], x: Extra = {}): Branch => ({ t, m: 0, o, a, s, ...x });
export const wr = (t: string, a: string, s: string[], x: Extra = {}): Branch => ({ t, m: 0, a, s, ...x });
export const Q = (h: string, b: Branch[], en: string, fig?: Fig, sf?: Fig): QQ => ({ h, b, en, fig, sf });
export const model = (m: Omit<Model, "q"> & { q: QQ[] }): Model => {
  m.q.forEach((q, i) => q.b.forEach((b, j) => (b.m = MARKS[i][j])));
  return m;
};
export const flat = (m: Model) => m.q.flatMap((q, qi) => q.b.map((b, j) => ({ q: qi, j, b })));

// ---------- مساعدات الرسم ----------
export const polar = (c: XY, r: number, deg: number): XY => [
  c[0] + r * Math.cos((deg * Math.PI) / 180),
  c[1] - r * Math.sin((deg * Math.PI) / 180),
];
export const foot = (p: XY, a: XY, b: XY): XY => {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
  return [a[0] + t * dx, a[1] + t * dy];
};
export const mid = (a: XY, b: XY): XY => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
export const refl = (p: XY, c: XY): XY => [2 * c[0] - p[0], 2 * c[1] - p[1]]; // نظير نقطة بالنسبة لنقطة
export const reflLine = (p: XY, a: XY, b: XY): XY => {
  const f = foot(p, a, b);
  return [2 * f[0] - p[0], 2 * f[1] - p[1]];
};
/** متوازي أضلاع: AB أفقي طوله a، الارتفاع h، والانزياح الأفقي dx */
export const para = (ox: number, oy: number, a: number, h: number, dx: number) => {
  const A: XY = [ox, oy],
    B: XY = [ox + a, oy],
    D: XY = [ox + dx, oy - h],
    C: XY = [ox + a + dx, oy - h];
  return { A, B, C, D };
};
