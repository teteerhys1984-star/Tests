import type { ReactNode } from "react";

export type P = [number, number];
export type Fig = {
  pts: Record<string, P>;
  seg?: ([string, string] | [string, string, string])[]; // 'd' متقطع، 'a' لون مميز، 'g' خفيف
  poly?: { p: string[]; k?: 1 | 2 }[];
  rt?: [string, string, string][];
  arc?: [string, string, string, string?, number?][];
  tick?: [string, string, number?][];
  len?: [string, string, string, number?][];
  circ?: { c: string; r: number; dash?: boolean };
  grid?: { x: [number, number]; y: [number, number] };
  lab?: Record<string, [number, number]>;
  hide?: string[]; // بلا نقطة ولا اسم
  nodot?: string[]; // اسم بلا نقطة
  txt?: { at: P; t: string; dx?: number; dy?: number }[];
  scale?: number;
};

// ---------- هندسة مساعدة ----------
export const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
export const sym = (p: P, o: P): P => [2 * o[0] - p[0], 2 * o[1] - p[1]];
export const foot = (p: P, a: P, b: P): P => {
  const dx = b[0] - a[0],
    dy = b[1] - a[1];
  const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
  return [a[0] + t * dx, a[1] + t * dy];
};
export const par = (a: P, b: P, d: P): P => [b[0] + d[0] - a[0], b[1] + d[1] - a[1]]; // C = B + D - A
export const polar = (o: P, r: number, deg: number): P => [
  o[0] + r * Math.cos((deg * Math.PI) / 180),
  o[1] + r * Math.sin((deg * Math.PI) / 180),
];
/** دمج شكل الحل: يضيف عناصر إضافية فوق شكل السؤال */
export function ext(base: Fig, add: Partial<Fig>): Fig {
  return {
    ...base,
    ...add,
    pts: { ...base.pts, ...(add.pts || {}) },
    seg: [...(base.seg || []), ...(add.seg || [])],
    poly: [...(base.poly || []), ...(add.poly || [])],
    rt: [...(base.rt || []), ...(add.rt || [])],
    arc: [...(base.arc || []), ...(add.arc || [])],
    tick: [...(base.tick || []), ...(add.tick || [])],
    len: [...(base.len || []), ...(add.len || [])],
    txt: [...(base.txt || []), ...(add.txt || [])],
    hide: [...(base.hide || []), ...(add.hide || [])],
    nodot: [...(base.nodot || []), ...(add.nodot || [])],
    lab: { ...(base.lab || {}), ...(add.lab || {}) },
  };
}

const norm = (x: number, y: number): P => {
  const l = Math.hypot(x, y) || 1;
  return [x / l, y / l];
};

export function Figure({ f, caption }: { f: Fig; caption?: string }) {
  const sc = f.scale ?? 30;
  const pad = 36;
  const names = Object.keys(f.pts);
  const xs: number[] = [],
    ys: number[] = [];
  names.forEach((n) => {
    xs.push(f.pts[n][0]);
    ys.push(f.pts[n][1]);
  });
  if (f.circ) {
    const c = f.pts[f.circ.c];
    xs.push(c[0] - f.circ.r, c[0] + f.circ.r);
    ys.push(c[1] - f.circ.r, c[1] + f.circ.r);
  }
  if (f.grid) {
    xs.push(f.grid.x[0], f.grid.x[1]);
    ys.push(f.grid.y[0], f.grid.y[1]);
  }
  const minx = Math.min(...xs),
    maxx = Math.max(...xs),
    miny = Math.min(...ys),
    maxy = Math.max(...ys);
  const W = (maxx - minx) * sc + pad * 2,
    H = (maxy - miny) * sc + pad * 2;
  const X = (x: number) => (x - minx) * sc + pad;
  const Y = (y: number) => (maxy - y) * sc + pad;
  const S = (n: string): P => [X(f.pts[n][0]), Y(f.pts[n][1])];
  const shown = names.filter((n) => !(f.hide || []).includes(n));
  const cx = shown.reduce((s, n) => s + S(n)[0], 0) / shown.length;
  const cy = shown.reduce((s, n) => s + S(n)[1], 0) / shown.length;

  const els: ReactNode[] = [];
  let k = 0;
  if (f.grid) {
    const { x, y } = f.grid;
    for (let i = x[0]; i <= x[1]; i++)
      els.push(<line key={k++} x1={X(i)} y1={Y(y[0])} x2={X(i)} y2={Y(y[1])} className={i === 0 ? "fg-axis" : "fg-grid"} />);
    for (let j = y[0]; j <= y[1]; j++)
      els.push(<line key={k++} x1={X(x[0])} y1={Y(j)} x2={X(x[1])} y2={Y(j)} className={j === 0 ? "fg-axis" : "fg-grid"} />);
    for (let i = x[0]; i <= x[1]; i++)
      if (i !== 0 && i % 2 === 0)
        els.push(
          <text key={k++} x={X(i)} y={Y(0) + 14} className="fg-num" textAnchor="middle">
            {i < 0 ? "−" + -i : i}
          </text>,
        );
    for (let j = y[0]; j <= y[1]; j++)
      if (j !== 0 && j % 2 === 0)
        els.push(
          <text key={k++} x={X(0) - 7} y={Y(j) + 4} className="fg-num" textAnchor="end">
            {j < 0 ? "−" + -j : j}
          </text>,
        );
  }
  (f.poly || []).forEach((pl) =>
    els.push(
      <polygon key={k++} points={pl.p.map((n) => S(n).join(",")).join(" ")} className={pl.k === 2 ? "fg-fill2" : "fg-fill"} />,
    ),
  );
  if (f.circ) {
    const c = S(f.circ.c);
    els.push(<circle key={k++} cx={c[0]} cy={c[1]} r={f.circ.r * sc} className={f.circ.dash ? "fg-line fg-dash" : "fg-line"} fill="none" />);
  }
  (f.seg || []).forEach(([a, b, st]) => {
    const A = S(a),
      B = S(b);
    els.push(
      <line
        key={k++}
        x1={A[0]}
        y1={A[1]}
        x2={B[0]}
        y2={B[1]}
        className={"fg-line" + (st === "d" ? " fg-dash" : "") + (st === "a" ? " fg-acc" : "") + (st === "g" ? " fg-soft" : "")}
      />,
    );
  });
  (f.tick || []).forEach(([a, b, n = 1]) => {
    const A = S(a),
      B = S(b);
    const m = mid(A, B);
    const d = norm(B[0] - A[0], B[1] - A[1]);
    const nx = -d[1],
      ny = d[0];
    for (let i = 0; i < n; i++) {
      const o = (i - (n - 1) / 2) * 5;
      const px = m[0] + d[0] * o,
        py = m[1] + d[1] * o;
      els.push(<line key={k++} x1={px - nx * 5} y1={py - ny * 5} x2={px + nx * 5} y2={py + ny * 5} className="fg-line" />);
    }
  });
  (f.rt || []).forEach(([v, a, b]) => {
    const V = S(v),
      A = S(a),
      B = S(b);
    const u1 = norm(A[0] - V[0], A[1] - V[1]),
      u2 = norm(B[0] - V[0], B[1] - V[1]);
    const s = 10;
    const p1: P = [V[0] + u1[0] * s, V[1] + u1[1] * s],
      p2: P = [p1[0] + u2[0] * s, p1[1] + u2[1] * s],
      p3: P = [V[0] + u2[0] * s, V[1] + u2[1] * s];
    els.push(<polyline key={k++} points={`${p1} ${p2} ${p3}`} className="fg-line fg-thin" fill="none" />);
  });
  (f.arc || []).forEach(([v, a, b, t, r = 22]) => {
    const V = S(v),
      A = S(a),
      B = S(b);
    const u1 = norm(A[0] - V[0], A[1] - V[1]),
      u2 = norm(B[0] - V[0], B[1] - V[1]);
    const cr = u1[0] * u2[1] - u1[1] * u2[0];
    const p1: P = [V[0] + u1[0] * r, V[1] + u1[1] * r],
      p2: P = [V[0] + u2[0] * r, V[1] + u2[1] * r];
    els.push(
      <path key={k++} d={`M${p1[0]} ${p1[1]} A${r} ${r} 0 0 ${cr > 0 ? 1 : 0} ${p2[0]} ${p2[1]}`} className="fg-line fg-acc fg-thin" fill="none" />,
    );
    if (t) {
      const bi = norm(u1[0] + u2[0], u1[1] + u2[1]);
      els.push(
        <text key={k++} x={V[0] + bi[0] * (r + 13)} y={V[1] + bi[1] * (r + 13) + 4} className="fg-num fg-accfill" textAnchor="middle">
          {t}
        </text>,
      );
    }
  });
  (f.len || []).forEach(([a, b, t, off = 15]) => {
    const A = S(a),
      B = S(b);
    const m = mid(A, B);
    const d = norm(B[0] - A[0], B[1] - A[1]);
    let nx = -d[1],
      ny = d[0];
    if ((m[0] + nx - cx) ** 2 + (m[1] + ny - cy) ** 2 < (m[0] - nx - cx) ** 2 + (m[1] - ny - cy) ** 2) {
      nx = -nx;
      ny = -ny;
    }
    els.push(
      <text key={k++} x={m[0] + nx * off} y={m[1] + ny * off + 4} className="fg-num" textAnchor="middle">
        {t}
      </text>,
    );
  });
  (f.txt || []).forEach((t) =>
    els.push(
      <text key={k++} x={X(t.at[0]) + (t.dx || 0)} y={Y(t.at[1]) + (t.dy || 0)} className="fg-num" textAnchor="middle">
        {t.t}
      </text>,
    ),
  );
  shown.forEach((n) => {
    const p = S(n);
    if (!(f.nodot || []).includes(n)) els.push(<circle key={k++} cx={p[0]} cy={p[1]} r={3} className="fg-dot" />);
    let off: P;
    if (f.lab && f.lab[n]) off = f.lab[n];
    else {
      const d = norm(p[0] - cx, p[1] - cy);
      off = [d[0] * 14, d[1] * 14];
    }
    els.push(
      <text key={k++} x={p[0] + off[0]} y={p[1] + off[1] + 5} className="fg-pt" textAnchor="middle">
        {n.replace("'", "′")}
      </text>,
    );
  });

  return (
    <figure className="figure">
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: Math.min(W, 420), maxWidth: "100%" }} direction="ltr" role="img" aria-label={caption || "شكل هندسي"}>
        {els}
      </svg>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
