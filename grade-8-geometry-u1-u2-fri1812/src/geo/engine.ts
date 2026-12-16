// المحرك الهندسي الحتمي: إحداثيات دقيقة + تحقق حسابي من كل علاقة + توزيع آمن للتسميات
export type P = [number, number];
export const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
export const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
export const mul = (a: P, k: number): P => [a[0] * k, a[1] * k];
export const len = (a: P) => Math.hypot(a[0], a[1]);
export const dist = (a: P, b: P) => len(sub(a, b));
export const mid = (a: P, b: P): P => mul(add(a, b), 0.5);
export const lerp = (a: P, b: P, t: number): P => add(a, mul(sub(b, a), t));
export const unit = (a: P): P => mul(a, 1 / len(a));
export const nrm = (a: P): P => [-a[1], a[0]];
export const dot = (a: P, b: P) => a[0] * b[0] + a[1] * b[1];
export const cross = (a: P, b: P) => a[0] * b[1] - a[1] * b[0];
export const sym = (p: P, c: P): P => sub(mul(c, 2), p);
export const rot = (a: P, deg: number): P => {
  const t = (deg * Math.PI) / 180;
  return [a[0] * Math.cos(t) - a[1] * Math.sin(t), a[0] * Math.sin(t) + a[1] * Math.cos(t)];
};
/** تقاطع المستقيمين (ab) و (cd) */
export function inter(a: P, b: P, c: P, d: P): P {
  const r = sub(b, a), s = sub(d, c);
  const den = cross(r, s);
  const t = cross(sub(c, a), s) / den;
  return add(a, mul(r, t));
}
export function distSeg(p: P, a: P, b: P): number {
  const ab = sub(b, a);
  const l2 = dot(ab, ab);
  if (l2 === 0) return dist(p, a);
  const t = Math.max(0, Math.min(1, dot(sub(p, a), ab) / l2));
  return dist(p, add(a, mul(ab, t)));
}
export const angleDeg = (a: P, v: P, b: P) => {
  const u = sub(a, v), w = sub(b, v);
  return (Math.acos(Math.max(-1, Math.min(1, dot(u, w) / (len(u) * len(w))))) * 180) / Math.PI;
};

export type SegStyle = 'd' | 'g' | 'h' | 't';
export type Seg = [string, string] | [string, string, SegStyle];
export type Mark =
  | { k: 'eq'; a: string; b: string; n?: number }
  | { k: 'par'; a: string; b: string; n?: number }
  | { k: 'rt'; v: string; a: string; b: string }
  | { k: 'arc'; v: string; a: string; b: string; txt?: string; n?: number }
  | { k: 'len'; a: string; b: string; txt: string; off?: number; t?: number; side?: 1 | -1 }
  | { k: 'arrow'; a: string; b: string };
export type Chk = [string, ...(string | number)[]];

export interface FigSpec {
  id: string;
  w: number;
  h: number;
  pts: Record<string, P>;
  extra?: Record<string, P>; // نقاط الحل (لا تُرسم) تُستعمل للتحقق وتصحيح الرسم
  hid?: string[]; // نقاط مساعدة لا تُرسم ولا تُسمّى
  segs: Seg[];
  fills?: string[][];
  marks: Mark[];
  lab?: Record<string, P>; // إزاحة تسمية يدوية
  grid?: { s: number; ox: number; oy: number; x0: number; x1: number; y0: number; y1: number };
  unitPx?: number;
  checks: Chk[];
  given: string[]; // المعطيات التي بُني عليها الرسم (للمعلم)
  caption: string;
}

/* ---------- توزيع التسميات ---------- */
const keyOf = (s: FigSpec) => s.id;
const cache = new Map<string, Record<string, P>>();

export function obstacles(s: FigSpec): P[] {
  const o: P[] = [];
  const g = (n: string) => s.pts[n] ?? s.extra?.[n];
  for (const m of s.marks) {
    if (m.k === 'eq' || m.k === 'par') o.push(mid(g(m.a), g(m.b)));
    if (m.k === 'len') {
      const a = g(m.a), b = g(m.b), c = lerp(a, b, m.t ?? 0.5);
      const vs = Object.keys(s.pts).filter((n) => !s.hid?.includes(n)).map((n) => s.pts[n]);
      const cen: P = [vs.reduce((x, p) => x + p[0], 0) / vs.length, vs.reduce((x, p) => x + p[1], 0) / vs.length];
      const nn = nrm(unit(sub(b, a)));
      const sign = (dot(nn, sub(c, cen)) >= 0 ? 1 : -1) * (m.side ?? 1);
      const q = add(c, mul(nn, sign * (m.off ?? 15)));
      o.push(q, add(q, [16, 0]), add(q, [-16, 0]));
    }
    if (m.k === 'rt') {
      const v = g(m.v);
      o.push(add(v, add(mul(unit(sub(g(m.a), v)), 7), mul(unit(sub(g(m.b), v)), 7))));
    }
    if (m.k === 'arc') {
      const v = g(m.v);
      o.push(add(v, mul(unit(add(unit(sub(g(m.a), v)), unit(sub(g(m.b), v)))), 26)));
    }
  }
  return o;
}

export function labelPositions(s: FigSpec): Record<string, P> {
  const k = keyOf(s);
  const hit = cache.get(k);
  if (hit) return hit;
  const names = Object.keys(s.pts).filter((n) => !s.hid?.includes(n));
  const segs = s.segs.map(([a, b]) => [s.pts[a], s.pts[b]] as [P, P]);
  const vis = names.map((n) => s.pts[n]);
  const cen: P = [vis.reduce((x, p) => x + p[0], 0) / vis.length, vis.reduce((x, p) => x + p[1], 0) / vis.length];
  const obs = obstacles(s);
  const placed: P[] = [];
  const out: Record<string, P> = {};
  const R = 17;
  for (const n of names) {
    const p = s.pts[n];
    if (s.lab?.[n]) {
      out[n] = add(p, s.lab[n]);
      placed.push(out[n]);
      continue;
    }
    let best: P = add(p, [R, 0]);
    let bs = -1e9;
    const outDir = dist(p, cen) > 1 ? unit(sub(p, cen)) : ([0, -1] as P);
    for (let a = 0; a < 360; a += 15) {
      const d: P = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
      const c = add(p, mul(d, R));
      let cl = 40;
      for (const [x, y] of segs) cl = Math.min(cl, distSeg(c, x, y));
      for (const q of vis) if (q !== p) cl = Math.min(cl, dist(c, q) - 4);
      for (const q of obs) cl = Math.min(cl, dist(c, q) * 0.75);
      for (const q of placed) cl = Math.min(cl, dist(c, q) * 0.7);
      const edge = Math.min(c[0], s.w - c[0], c[1], s.h - c[1]);
      if (edge < 12) cl -= 30;
      const sc = Math.min(cl, 18) + 4 * dot(d, outDir);
      if (sc > bs) { bs = sc; best = c; }
    }
    out[n] = best;
    placed.push(best);
  }
  cache.set(k, out);
  return out;
}

export function labelClearance(s: FigSpec): { name: string; seg: number; other: number }[] {
  const L = labelPositions(s);
  const segs = s.segs.map(([a, b]) => [s.pts[a], s.pts[b]] as [P, P]);
  const obs = obstacles(s);
  return Object.keys(L).map((n) => {
    let sg = 99, ot = 99;
    for (const [x, y] of segs) sg = Math.min(sg, distSeg(L[n], x, y));
    for (const q of obs) ot = Math.min(ot, dist(L[n], q));
    for (const m of Object.keys(L)) if (m !== n) ot = Math.min(ot, dist(L[n], L[m]));
    for (const m of Object.keys(s.pts)) if (m !== n && !s.hid?.includes(m)) ot = Math.min(ot, dist(L[n], s.pts[m]) + 3);
    return { name: n, seg: sg, other: ot };
  });
}

/* ---------- التحقق الحسابي ---------- */
export interface CheckResult { ok: boolean; desc: string }

export function runChecks(s: FigSpec): CheckResult[] {
  const res: CheckResult[] = [];
  const g = (n: string): P => {
    const p = s.pts[n] ?? s.extra?.[n];
    if (!p) throw new Error(`${s.id}: نقطة غير معرفة ${n}`);
    return p;
  };
  const D = (a: string, b: string) => dist(g(a), g(b));
  const parl = (a: string, b: string, c: string, d: string) =>
    Math.abs(cross(sub(g(b), g(a)), sub(g(d), g(c)))) / (D(a, b) * D(c, d)) < 1e-6;
  const perpl = (a: string, b: string, c: string, d: string) =>
    Math.abs(dot(sub(g(b), g(a)), sub(g(d), g(c)))) / (D(a, b) * D(c, d)) < 1e-6;
  const eqs = (a: string, b: string, c: string, d: string) => Math.abs(D(a, b) - D(c, d)) < 1e-4 * (1 + D(a, b));
  const colin = (a: string, b: string, c: string) => Math.abs(cross(sub(g(b), g(a)), sub(g(c), g(a)))) / (D(a, b) * D(a, c) || 1) < 1e-6;
  const T = (n: string | number) => `$${n}$`;
  const push = (ok: boolean, desc: string) => res.push({ ok, desc });
  for (const c of s.checks) {
    const [k, ...a] = c as [string, ...string[]];
    const A = a as string[];
    switch (k) {
      case 'mid': push(colin(A[1], A[0], A[2]) && Math.abs(D(A[1], A[0]) - D(A[0], A[2])) < 1e-4 * D(A[1], A[2]) && g(A[0]) !== undefined, `${T(A[0])} منتصف ${T(`[${A[1]}${A[2]}]`)}`); break;
      case 'nmid': push(Math.abs(D(A[1], A[0]) / D(A[0], A[2]) - 1) > 0.15, `${T(A[0])} ليست منتصف ${T(`[${A[1]}${A[2]}]`)} (الرسم لا يوحي بذلك)`); break;
      case 'on': { const t = dot(sub(g(A[0]), g(A[1])), sub(g(A[2]), g(A[1]))) / dot(sub(g(A[2]), g(A[1])), sub(g(A[2]), g(A[1]))); push(colin(A[1], A[0], A[2]) && t > 0 && t < 1, `${T(A[0])} تقع على ${T(`[${A[1]}${A[2]}]`)}`); break; }
      case 'col': push(colin(A[0], A[1], A[2]), `${T(A.join(','))} على استقامة واحدة`); break;
      case 'ncol': push(!colin(A[0], A[1], A[2]), `${T(A.join(','))} ليست على استقامة واحدة`); break;
      case 'par': push(parl(A[0], A[1], A[2], A[3]), `${T(`(${A[0]}${A[1]}) \\parallel (${A[2]}${A[3]})`)}`); break;
      case 'npar': push(!parl(A[0], A[1], A[2], A[3]) && Math.abs(cross(unit(sub(g(A[1]), g(A[0]))), unit(sub(g(A[3]), g(A[2]))))) > 0.08, `${T(`(${A[0]}${A[1]})`)} لا يوازي ${T(`(${A[2]}${A[3]})`)} (غير موحٍ بالتوازي)`); break;
      case 'perp': push(perpl(A[0], A[1], A[2], A[3]), `${T(`(${A[0]}${A[1]}) \\perp (${A[2]}${A[3]})`)}`); break;
      case 'nperp': push(Math.abs(dot(unit(sub(g(A[1]), g(A[0]))), unit(sub(g(A[3]), g(A[2]))))) > 0.08, `${T(`(${A[0]}${A[1]})`)} غير عمودي على ${T(`(${A[2]}${A[3]})`)} (غير موحٍ بالتعامد)`); break;
      case 'eq': push(eqs(A[0], A[1], A[2], A[3]), `${T(`${A[0]}${A[1]} = ${A[2]}${A[3]}`)}`); break;
      case 'neq': push(Math.abs(D(A[0], A[1]) / D(A[2], A[3]) - 1) > 0.06, `${T(`${A[0]}${A[1]} \\neq ${A[2]}${A[3]}`)} (غير موحٍ بالتساوي)`); break;
      case 'ratio': push(Math.abs(D(A[0], A[1]) / D(A[2], A[3]) - Number(a[4])) < 1e-4, `${T(`\\dfrac{${A[0]}${A[1]}}{${A[2]}${A[3]}} = ${Number(a[4]).toFixed(3).replace(/\.?0+$/, '')}`)}`); break;
      case 'len': push(Math.abs(D(A[0], A[1]) / (s.unitPx ?? 1) - Number(a[2])) < 0.005 * Number(a[2]), `${T(`${A[0]}${A[1]} = ${a[2]}\\ \\mathrm{cm}`)} (مقياس الرسم)`); break;
      case 'ang': push(Math.abs(angleDeg(g(A[0]), g(A[1]), g(A[2])) - Number(a[3])) < 0.5, `${T(`\\widehat{${A[0]}${A[1]}${A[2]}} = ${a[3]}^\\circ`)}`); break;
      case 'inter': { const p = inter(g(A[1]), g(A[2]), g(A[3]), g(A[4])); push(dist(p, g(A[0])) < 1e-3, `${T(A[0])} نقطة تقاطع ${T(`(${A[1]}${A[2]})`)} و ${T(`(${A[3]}${A[4]})`)}`); break; }
      case 'gpt': { const gr = s.grid!; const p = g(A[0]); push(Math.abs((p[0] - gr.ox) / gr.s - Number(a[1])) < 1e-6 && Math.abs((gr.oy - p[1]) / gr.s - Number(a[2])) < 1e-6, `${T(`${A[0].replace("'", "'")}(${a[1]}, ${a[2]})`)}`); break; }
      case 'vecg': { const gr = s.grid!; const p = sub(g(A[1]), g(A[0])); push(Math.abs(p[0] / gr.s - Number(a[2])) < 1e-6 && Math.abs(-p[1] / gr.s - Number(a[3])) < 1e-6, `الانسحاب ${T(`${A[0]} \\to ${A[1]}`)} هو ${T(`(${a[2]}, ${a[3]})`)}`); break; }
      default: throw new Error('check غير معروف ' + k);
    }
  }
  // تحقق آلي من كل علامة مرسومة: لا علامة بلا علاقة صحيحة
  const groups = (kind: 'eq' | 'par') => {
    const m = new Map<number, Mark[]>();
    for (const x of s.marks) if (x.k === kind) m.set(x.n ?? 1, [...(m.get(x.n ?? 1) ?? []), x]);
    return m;
  };
  for (const [n, ms] of groups('eq')) {
    const ok = ms.every((x) => x.k === 'eq' && Math.abs(D(x.a, x.b) - D((ms[0] as any).a, (ms[0] as any).b)) < 1e-4 * D(x.a, x.b));
    push(ok, `علامات التساوي (${n}) متطابقة فعلاً: ${ms.map((x: any) => `${x.a}${x.b}`).join('، ')}`);
  }
  for (const [n, ms] of groups('par')) {
    const ok = ms.every((x: any) => parl(x.a, x.b, (ms[0] as any).a, (ms[0] as any).b));
    push(ok, `علامات التوازي (${n}) صحيحة فعلاً: ${ms.map((x: any) => `${x.a}${x.b}`).join('، ')}`);
  }
  for (const x of s.marks) if (x.k === 'rt') push(perpl(x.v, x.a, x.v, x.b), `علامة التعامد عند ${x.v} صحيحة`);
  for (const [a, b] of s.segs) { g(a); g(b); }
  return res;
}

/* ---------- أدوات بناء ---------- */
export function T3(top: string, left: string, right: string, tl: number, tr: number, lr: number): Record<string, P> {
  const c = (tl * tl + lr * lr - tr * tr) / (2 * tl * lr);
  const sn = Math.sqrt(1 - c * c);
  return { [left]: [0, 0], [right]: [lr, 0], [top]: [tl * c, -tl * sn] };
}

export function fit(raw: Record<string, P>, w: number, h: number, m: [number, number, number, number] = [50, 42, 50, 42]) {
  const v = Object.values(raw);
  const x0 = Math.min(...v.map((p) => p[0])), x1 = Math.max(...v.map((p) => p[0]));
  const y0 = Math.min(...v.map((p) => p[1])), y1 = Math.max(...v.map((p) => p[1]));
  const s = Math.min((w - m[0] - m[2]) / (x1 - x0 || 1), (h - m[1] - m[3]) / (y1 - y0 || 1));
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const pts: Record<string, P> = {};
  for (const k of Object.keys(raw)) pts[k] = [w / 2 + (raw[k][0] - cx) * s + (m[0] - m[2]) / 2, h / 2 + (raw[k][1] - cy) * s + (m[1] - m[3]) / 2];
  return { pts, s };
}
