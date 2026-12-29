import type { ReactElement } from "react";

export type P = [number, number];
export interface Seg {
  a: string;
  b: string;
  k?: "main" | "acc" | "dash" | "thin" | "perp";
  tick?: number;
  text?: string;
  side?: 1 | -1;
  off?: number;
}
export interface FigSpec {
  w?: number;
  h?: number;
  pts: Record<string, P>;
  lab?: Record<string, P>; // absolute offset override for point labels
  poly?: { p: string[]; tone?: 1 | 2 | 3; op?: number }[];
  segs: Seg[];
  rights?: [string, string, string][]; // [vertex, rayA, rayB]
  arcs?: { at: string; a: string; b: string; n?: number; r?: number }[];
  hide?: string[]; // points whose label is hidden
  texts?: { x: number; y: number; t: string; c?: 1 | 2 }[];
  caption?: string;
}

const col = (k?: Seg["k"]) =>
  k === "acc" ? "var(--fig2)" : k === "perp" ? "var(--fig3)" : k === "thin" ? "var(--fig1)" : "var(--fig1)";

const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
const len = (v: P) => Math.hypot(v[0], v[1]) || 1;
const unit = (v: P): P => [v[0] / len(v), v[1] / len(v)];

export function Fig({ spec }: { spec: FigSpec }) {
  const W = spec.w ?? 420;
  const H = spec.h ?? 300;
  const allIds = Object.keys(spec.pts);
  const ids = allIds.filter((k) => !k.startsWith("_"));
  const cx = ids.reduce((s, k) => s + spec.pts[k][0], 0) / ids.length;
  const cy = ids.reduce((s, k) => s + spec.pts[k][1], 0) / ids.length;
  const el: ReactElement[] = [];
  let key = 0;

  (spec.poly ?? []).forEach((pl) => {
    const d = pl.p.map((id) => spec.pts[id].join(",")).join(" ");
    const fill = pl.tone === 2 ? "var(--fig2)" : pl.tone === 3 ? "var(--fig3)" : "var(--fig1)";
    el.push(<polygon key={key++} points={d} fill={fill} opacity={pl.op ?? 0.12} />);
  });

  spec.segs.forEach((s) => {
    const A = spec.pts[s.a];
    const B = spec.pts[s.b];
    const stroke = col(s.k);
    const w = s.k === "thin" ? 1.4 : s.k === "acc" ? 2.8 : 2.4;
    el.push(
      <line
        key={key++}
        x1={A[0]}
        y1={A[1]}
        x2={B[0]}
        y2={B[1]}
        stroke={stroke}
        strokeWidth={w}
        strokeLinecap="round"
        strokeDasharray={s.k === "dash" || s.k === "perp" ? "7 6" : undefined}
      />
    );
    const d = unit(sub(B, A));
    const n: P = [-d[1], d[0]];
    const mid: P = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
    if (s.tick) {
      for (let i = 0; i < s.tick; i++) {
        const o = (i - (s.tick - 1) / 2) * 6;
        const c: P = [mid[0] + d[0] * o, mid[1] + d[1] * o];
        el.push(
          <line
            key={key++}
            x1={c[0] - n[0] * 6}
            y1={c[1] - n[1] * 6}
            x2={c[0] + n[0] * 6}
            y2={c[1] + n[1] * 6}
            stroke="var(--fig2)"
            strokeWidth={2.2}
            strokeLinecap="round"
          />
        );
      }
    }
    if (s.text) {
      const sd = s.side ?? 1;
      const off = s.off ?? (s.text.length > 3 ? 31 : 19);
      el.push(
        <text
          key={key++}
          x={mid[0] + n[0] * off * sd}
          y={mid[1] + n[1] * off * sd + 5}
          textAnchor="middle"
          className="fig-n"
        >
          {s.text}
        </text>
      );
    }
  });

  (spec.rights ?? []).forEach(([v, a, b]) => {
    const V = spec.pts[v];
    const u1 = unit(sub(spec.pts[a], V));
    const u2 = unit(sub(spec.pts[b], V));
    const sz = 13;
    const p1: P = [V[0] + u1[0] * sz, V[1] + u1[1] * sz];
    const p2: P = [V[0] + (u1[0] + u2[0]) * sz, V[1] + (u1[1] + u2[1]) * sz];
    const p3: P = [V[0] + u2[0] * sz, V[1] + u2[1] * sz];
    el.push(
      <polyline
        key={key++}
        points={`${p1} ${p2} ${p3}`}
        fill="none"
        stroke="var(--fig2)"
        strokeWidth={2}
      />
    );
  });

  (spec.arcs ?? []).forEach((ar) => {
    const V = spec.pts[ar.at];
    const u1 = unit(sub(spec.pts[ar.a], V));
    const u2 = unit(sub(spec.pts[ar.b], V));
    const cross = u1[0] * u2[1] - u1[1] * u2[0];
    const n = ar.n ?? 1;
    for (let i = 0; i < n; i++) {
      const r = (ar.r ?? 26) + i * 6;
      const p1: P = [V[0] + u1[0] * r, V[1] + u1[1] * r];
      const p2: P = [V[0] + u2[0] * r, V[1] + u2[1] * r];
      el.push(
        <path
          key={key++}
          d={`M ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${p2[0]} ${p2[1]}`}
          fill="none"
          stroke="var(--fig2)"
          strokeWidth={2}
        />
      );
    }
  });

  ids.forEach((id) => {
    const p = spec.pts[id];
    el.push(<circle key={key++} cx={p[0]} cy={p[1]} r={4.2} fill="var(--paper)" stroke="var(--fig1)" strokeWidth={2.2} />);
  });

  ids.forEach((id) => {
    if (spec.hide?.includes(id)) return;
    const p = spec.pts[id];
    let dx: number, dy: number;
    if (spec.lab?.[id]) {
      [dx, dy] = spec.lab[id];
    } else {
      const u = unit([p[0] - cx, p[1] - cy]);
      dx = u[0] * 19;
      dy = u[1] * 19;
    }
    el.push(
      <text key={key++} x={p[0] + dx} y={p[1] + dy + 6} textAnchor="middle" className="fig-l">
        {id.replace("'", "′")}
      </text>
    );
  });

  (spec.texts ?? []).forEach((t) =>
    el.push(
      <text key={key++} x={t.x} y={t.y} textAnchor="middle" className={t.c === 2 ? "fig-n fig-n2" : "fig-n"}>
        {t.t}
      </text>
    )
  );

  return (
    <figure className="fig">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={spec.caption ?? "شكل هندسي"} direction="ltr" style={{ direction: "ltr" }}>
        <defs>
          <pattern id="gridp" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M20 0H0V20" fill="none" stroke="var(--dot)" strokeWidth="0.8" />
          </pattern>
        </defs>
        <rect x="0" y="0" width={W} height={H} rx="16" fill="var(--paper)" />
        <rect x="0" y="0" width={W} height={H} rx="16" fill="url(#gridp)" opacity="0.7" />
        {el}
      </svg>
      {spec.caption && <figcaption>{spec.caption}</figcaption>}
    </figure>
  );
}

/* ---------- helpers to build common figure specs ---------- */
export const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
export const at = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
