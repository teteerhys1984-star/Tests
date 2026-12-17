// نموذج هندسي حتمي: عناصر الرسم، حالة لوحة الطالبة، دوال التحقق والتحويل إلى عناصر عرض.
export type Pt = [number, number];

export type Prim =
  | { t: "poly"; pts: Pt[]; fill?: string; stroke?: string; dash?: boolean }
  | { t: "seg"; a: Pt; b: Pt; dash?: boolean; color?: string; w?: number }
  | { t: "line"; a: Pt; b: Pt; dash?: boolean; color?: string }
  | { t: "ray"; a: Pt; b: Pt; color?: string }
  | { t: "pt"; p: Pt; label?: string; d?: Pt; color?: string; hollow?: boolean }
  | { t: "txt"; p: Pt; s: string; size?: number; color?: string; anchor?: "start" | "middle" | "end"; italic?: boolean }
  | { t: "arc"; c: Pt; r: number; from: number; to: number; label?: string; n?: number; color?: string; lr?: number }
  | { t: "right"; c: Pt; d1: number; d2: number; s?: number }
  | { t: "tick"; a: Pt; b: Pt; n: number; color?: string }
  | { t: "center"; p: Pt; color?: string };

export interface FigSpec {
  view: { x0: number; y0: number; x1: number; y1: number };
  prims: Prim[];
  grid?: "dots" | "lines";
  axes?: boolean;
  maxW?: number;
}

export type ToolId =
  | "point"
  | "segment"
  | "line"
  | "ray"
  | "parallel"
  | "perp"
  | "tick"
  | "arcmark"
  | "center"
  | "measLen"
  | "measAng"
  | "triangle"
  | "parallelogram"
  | "polygon";

export interface BoardSpec extends FigSpec {
  tools: ToolId[];
  labels?: string[];
  snap?: number;
}

export type Item =
  | { k: "pt"; p: Pt; label: string }
  | { k: "seg" | "line" | "ray"; a: Pt; b: Pt; via?: "par" | "perp" }
  | { k: "poly"; pts: Pt[] }
  | { k: "tick"; a: Pt; b: Pt; n: number }
  | { k: "arcm"; c: Pt; p1: Pt; p2: Pt; n: number }
  | { k: "meas"; a: Pt; b: Pt; c?: Pt; text: string }
  | { k: "center"; p: Pt };

export interface St {
  items: Item[];
}

const EPS = 1e-6;
export const near = (p: Pt, q: Pt, e = 0.05) => Math.abs(p[0] - q[0]) < e && Math.abs(p[1] - q[1]) < e;
export const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
export const addv = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
export const cross = (a: Pt, b: Pt) => a[0] * b[1] - a[1] * b[0];
export const dot = (a: Pt, b: Pt) => a[0] * b[0] + a[1] * b[1];
export const len = (a: Pt) => Math.hypot(a[0], a[1]);
export const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
export const deg = (v: Pt) => (Math.atan2(v[1], v[0]) * 180) / Math.PI;
export const polar = (c: Pt, r: number, degs: number): Pt => [
  c[0] + r * Math.cos((degs * Math.PI) / 180),
  c[1] + r * Math.sin((degs * Math.PI) / 180),
];

export const normLabel = (s: string) =>
  s
    .toUpperCase()
    .replace(/[’‘`'′]/g, "′")
    .replace(/\s+/g, "");

/* ---------- فحوص الحالة ---------- */
const edgesOfPoly = (pts: Pt[]): [Pt, Pt][] => pts.map((p, i) => [p, pts[(i + 1) % pts.length]]);

export function segments(st: St): [Pt, Pt][] {
  const out: [Pt, Pt][] = [];
  for (const i of st.items) {
    if (i.k === "seg") out.push([i.a, i.b]);
    else if (i.k === "poly") out.push(...edgesOfPoly(i.pts));
  }
  return out;
}
export const hasPt = (st: St, p: Pt, labels?: string[]) =>
  st.items.some(
    (i) =>
      i.k === "pt" && near(i.p, p) && (!labels || labels.map(normLabel).includes(normLabel(i.label))),
  );
const onLine = (a: Pt, b: Pt, p: Pt) => Math.abs(cross(sub(b, a), sub(p, a))) < 1e-4 * Math.max(1, len(sub(b, a)));
export const hasSeg = (st: St, a: Pt, b: Pt) =>
  segments(st).some(([p, q]) => (near(p, a) && near(q, b)) || (near(p, b) && near(q, a))) ||
  st.items.some((i) => i.k === "line" && onLine(i.a, i.b, a) && onLine(i.a, i.b, b));
/** مستقيم (أو قطعة) يمر بالنقطة p ويوازي الاتجاه d */
export const hasLineThrough = (st: St, p: Pt, d: Pt) =>
  st.items.some((i) => (i.k === "line" || i.k === "seg") && onLine(i.a, i.b, p) && Math.abs(cross(sub(i.b, i.a), d)) < 1e-6 * len(d) * len(sub(i.b, i.a)) + EPS);
export const hasTick = (st: St, a: Pt, b: Pt, min = 1) =>
  st.items.some((i) => i.k === "tick" && ((near(i.a, a) && near(i.b, b)) || (near(i.a, b) && near(i.b, a))) && i.n >= min);
export const tickCount = (st: St, a: Pt, b: Pt) => {
  const t = st.items.find((i) => i.k === "tick" && ((near(i.a, a) && near(i.b, b)) || (near(i.a, b) && near(i.b, a))));
  return t && t.k === "tick" ? t.n : 0;
};
export const hasCenter = (st: St, p: Pt) => st.items.some((i) => i.k === "center" && near(i.p, p));
export const hasMeas = (st: St, a: Pt, b: Pt, r: RegExp) =>
  st.items.some((i) => i.k === "meas" && !i.c && ((near(i.a, a) && near(i.b, b)) || (near(i.a, b) && near(i.b, a))) && r.test(i.text.replace(/\s+/g, "")));
export const hasArcMark = (st: St, c: Pt, p1: Pt, p2: Pt) =>
  st.items.some((i) => i.k === "arcm" && near(i.c, c) && ((near(i.p1, p1) && near(i.p2, p2)) || (near(i.p1, p2) && near(i.p2, p1))));
export const hasPoly = (st: St, pts: Pt[]) =>
  st.items.some((i) => i.k === "poly" && i.pts.length === pts.length && pts.every((p) => i.pts.some((q) => near(p, q))));

/* ---------- تحويل عناصر الطالبة إلى عناصر عرض ---------- */
export const STUDENT = "#0d9488";
export const EXPECTED = "#db2777";

export function arcAngles(c: Pt, p1: Pt, p2: Pt): { from: number; to: number } {
  const a1 = deg(sub(p1, c));
  const a2 = deg(sub(p2, c));
  const d = ((a2 - a1 + 540) % 360) - 180;
  return d >= 0 ? { from: a1, to: a1 + d } : { from: a2, to: a2 - d };
}

export function itemsToPrims(items: Item[], color = STUDENT): Prim[] {
  const out: Prim[] = [];
  for (const i of items) {
    switch (i.k) {
      case "pt":
        out.push({ t: "pt", p: i.p, label: i.label, color });
        break;
      case "seg":
        out.push({ t: "seg", a: i.a, b: i.b, color, w: 2.6 });
        break;
      case "line":
        out.push({ t: "line", a: i.a, b: i.b, color });
        break;
      case "ray":
        out.push({ t: "ray", a: i.a, b: i.b, color });
        break;
      case "poly":
        out.push({ t: "poly", pts: i.pts, stroke: color, fill: "none" });
        break;
      case "tick":
        out.push({ t: "tick", a: i.a, b: i.b, n: i.n, color });
        break;
      case "arcm": {
        const { from, to } = arcAngles(i.c, i.p1, i.p2);
        out.push({ t: "arc", c: i.c, r: 0.8, from, to, n: i.n, color });
        break;
      }
      case "meas": {
        if (i.c) {
          const { from, to } = arcAngles(i.c, i.a, i.b);
          out.push({ t: "arc", c: i.c, r: 0.9, from, to, label: i.text, color, lr: 1.55 });
        } else {
          const m = mid(i.a, i.b);
          const v = sub(i.b, i.a);
          const n: Pt = [-v[1] / len(v), v[0] / len(v)];
          out.push({ t: "txt", p: [m[0] + n[0] * 0.5, m[1] + n[1] * 0.5], s: i.text, color, size: 15 });
        }
        break;
      }
      case "center":
        out.push({ t: "center", p: i.p, color });
        break;
    }
  }
  return out;
}

/* ---------- كائنات خطية للاختيار بالنقر ---------- */
export interface Lin {
  a: Pt;
  b: Pt;
  kind: "seg" | "line" | "ray";
}
export function linearObjects(prims: Prim[], items: Item[]): Lin[] {
  const out: Lin[] = [];
  for (const p of prims) {
    if (p.t === "seg") out.push({ a: p.a, b: p.b, kind: "seg" });
    else if (p.t === "line") out.push({ a: p.a, b: p.b, kind: "line" });
    else if (p.t === "ray") out.push({ a: p.a, b: p.b, kind: "ray" });
    else if (p.t === "poly") edgesOfPoly(p.pts).forEach(([a, b]) => out.push({ a, b, kind: "seg" }));
  }
  for (const i of items) {
    if (i.k === "seg" || i.k === "line" || i.k === "ray") out.push({ a: i.a, b: i.b, kind: i.k });
    else if (i.k === "poly") edgesOfPoly(i.pts).forEach(([a, b]) => out.push({ a, b, kind: "seg" }));
  }
  return out;
}
export function distToLin(w: Pt, l: Lin): number {
  const v = sub(l.b, l.a);
  const L2 = dot(v, v);
  let t = dot(sub(w, l.a), v) / L2;
  if (l.kind === "seg") t = Math.max(0, Math.min(1, t));
  else if (l.kind === "ray") t = Math.max(0, t);
  const q: Pt = [l.a[0] + t * v[0], l.a[1] + t * v[1]];
  return len(sub(w, q));
}
export function allPoints(prims: Prim[], items: Item[]): Pt[] {
  const out: Pt[] = [];
  for (const p of prims) {
    if (p.t === "pt") out.push(p.p);
    else if (p.t === "poly") out.push(...p.pts);
    else if (p.t === "seg") out.push(p.a, p.b);
  }
  for (const i of items) {
    if (i.k === "pt") out.push(i.p);
    else if (i.k === "seg") out.push(i.a, i.b);
    else if (i.k === "poly") out.push(...i.pts);
    else if (i.k === "center") out.push(i.p);
  }
  return out;
}

const fmt = (p: Pt) => `(${+p[0].toFixed(2)}, ${+p[1].toFixed(2)})`;
export const describeItem = (i: Item): string => {
  switch (i.k) {
    case "pt": return `نقطة ${i.label} ${fmt(i.p)}`;
    case "seg": return `قطعة ${fmt(i.a)} – ${fmt(i.b)}`;
    case "line": return i.via === "par" ? `خط موازٍ يمر بـ ${fmt(i.a)}` : i.via === "perp" ? `خط عمودي يمر بـ ${fmt(i.a)}` : `مستقيم ${fmt(i.a)} – ${fmt(i.b)}`;
    case "ray": return `نصف مستقيم من ${fmt(i.a)}`;
    case "poly": return `مضلع رؤوسه ${i.pts.map(fmt).join(" ")}`;
    case "tick": return `علامة تساوي (${i.n}) على قطعة ${fmt(i.a)} – ${fmt(i.b)}`;
    case "arcm": return `علامة زاوية عند ${fmt(i.c)}`;
    case "meas": return `قياس «${i.text}»`;
    case "center": return `مركز تناظر ${fmt(i.p)}`;
  }
};
