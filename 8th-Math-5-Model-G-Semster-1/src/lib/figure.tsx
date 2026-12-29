import { useId } from "react";

export type P = [number, number];
export const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
export const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const add = (a: P, v: P): P => [a[0] + v[0], a[1] + v[1]];
export const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
export const foot = (p: P, a: P, b: P): P => {
  const d = sub(b, a);
  const t = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]);
  return lerp(a, b, t);
};
/** مركز ثقل مثلث */
export const cen = (a: P, b: P, c: P): P => [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];

/** مركز الدائرة المارة برؤوس مثلث (تقاطع المحاور) */
export const circum = (a: P, b: P, c: P): P => {
  const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
  const a2 = a[0] ** 2 + a[1] ** 2, b2 = b[0] ** 2 + b[1] ** 2, c2 = c[0] ** 2 + c[1] ** 2;
  return [
    (a2 * (b[1] - c[1]) + b2 * (c[1] - a[1]) + c2 * (a[1] - b[1])) / d,
    (a2 * (c[0] - b[0]) + b2 * (a[0] - c[0]) + c2 * (b[0] - a[0])) / d,
  ];
};
export const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export interface FigSpec {
  w?: number;
  h?: number;
  pts: Record<string, P>;
  /** مضلعات مظلّلة */
  fills?: { p: string[]; c?: 1 | 2 | 3 }[];
  /** قطع: d متقطع، h مُبرز، m باهت */
  seg?: [string, string, string?][];
  ticks?: [string, string, number][];
  par?: [string, string, number][];
  len?: [string, string, string, number?][];
  ang?: { v: string; a: string; b: string; l?: string; r?: number; right?: boolean }[];
  dir?: Record<string, string>;
  hide?: string[];
  circ?: { c: string; r: number; dash?: boolean }[];
  cap?: string;
}

const DIRS: Record<string, P> = {
  n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0],
  ne: [0.7, -0.7], nw: [-0.7, -0.7], se: [0.7, 0.7], sw: [-0.7, 0.7],
};
const nm = (s: string) => s.replace(/'/g, "′");

export function Figure({ spec }: { spec: FigSpec }) {
  const uid = useId().replace(/:/g, "");
  const W = spec.w ?? 360;
  const H = spec.h ?? 250;
  const keys = Object.keys(spec.pts);
  const g: P = keys.reduce<P>((a, k) => [a[0] + spec.pts[k][0] / keys.length, a[1] + spec.pts[k][1] / keys.length], [0, 0]);
  const pt = (k: string) => {
    const p = spec.pts[k];
    if (!p) throw new Error("نقطة غير معرّفة: " + k);
    return p;
  };
  const unit = (a: P, b: P): P => {
    const d = sub(b, a);
    const l = Math.hypot(d[0], d[1]) || 1;
    return [d[0] / l, d[1] / l];
  };
  const out = (p: P, v: P, k: number): P => [p[0] + v[0] * k, p[1] + v[1] * k];
  const ink = "var(--ink)";

  return (
    <figure className="fig" style={{ margin: 0 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={spec.cap ?? "شكل هندسي"} style={{ direction: "ltr" }}>
        <defs>
          <pattern id={`g${uid}`} width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M20 0H0V20" fill="none" stroke="var(--dot)" strokeWidth="0.7" />
          </pattern>
        </defs>
        <rect width={W} height={H} fill={`url(#g${uid})`} opacity="0.75" />
        {spec.fills?.map((f, i) => (
          <polygon
            key={i}
            points={f.p.map((k) => pt(k).join(",")).join(" ")}
            style={{
              fill: f.c === 2 ? "color-mix(in srgb, var(--accent2) 22%, white)" : f.c === 3 ? "color-mix(in srgb, var(--primary) 20%, white)" : "var(--soft)",
              opacity: 0.9,
            }}
          />
        ))}
        {spec.circ?.map((c, i) => (
          <circle key={i} cx={pt(c.c)[0]} cy={pt(c.c)[1]} r={c.r} fill="none" strokeWidth="1.8" strokeDasharray={c.dash ? "6 5" : undefined} style={{ stroke: "var(--accent3)" }} />
        ))}
        {spec.seg?.map(([a, b, st], i) => {
          const A = pt(a), B = pt(b);
          const hl = st === "h", d = st === "d", m = st === "m";
          return (
            <line
              key={i}
              x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]}
              strokeLinecap="round"
              strokeWidth={hl ? 3.4 : m ? 1.4 : 2.3}
              strokeDasharray={d ? "7 5" : undefined}
              style={{ stroke: hl ? "var(--accent2)" : m ? "var(--muted)" : ink }}
            />
          );
        })}
        {spec.ticks?.map(([a, b, n], i) => {
          const A = pt(a), B = pt(b), M = mid(A, B), u = unit(A, B), v: P = [-u[1], u[0]];
          return (
            <g key={i}>
              {Array.from({ length: n }).map((_, j) => {
                const c = out(M, u, (j - (n - 1) / 2) * 6);
                const p1 = out(c, v, 6), p2 = out(c, v, -6);
                return <line key={j} x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} strokeWidth="2" style={{ stroke: "var(--accent2)" }} />;
              })}
            </g>
          );
        })}
        {spec.par?.map(([a, b, n], i) => {
          const A = pt(a), B = pt(b), M = mid(A, B), u = unit(A, B), v: P = [-u[1], u[0]];
          return (
            <g key={i}>
              {Array.from({ length: n }).map((_, j) => {
                const c = out(M, u, (j - (n - 1) / 2) * 7);
                const t1 = out(out(c, u, -4), v, 5), t2 = out(out(c, u, -4), v, -5);
                return <polyline key={j} fill="none" strokeWidth="2" points={`${t1.join(",")} ${out(c, u, 4).join(",")} ${t2.join(",")}`} style={{ stroke: "var(--primary)" }} />;
              })}
            </g>
          );
        })}
        {spec.ang?.map((an, i) => {
          const V = pt(an.v), A = pt(an.a), B = pt(an.b);
          if (an.right) {
            const ua = unit(V, A), ub = unit(V, B), s = 11;
            const p1 = out(V, ua, s), p3 = out(V, ub, s), p2 = out(p1, ub, s);
            return <polyline key={i} fill="none" strokeWidth="1.8" points={`${p1.join(",")} ${p2.join(",")} ${p3.join(",")}`} style={{ stroke: ink }} />;
          }
          const r = an.r ?? 24;
          const ta = Math.atan2(A[1] - V[1], A[0] - V[0]);
          const tb = Math.atan2(B[1] - V[1], B[0] - V[0]);
          let d = tb - ta;
          while (d > Math.PI) d -= 2 * Math.PI;
          while (d < -Math.PI) d += 2 * Math.PI;
          const s: P = [V[0] + r * Math.cos(ta), V[1] + r * Math.sin(ta)];
          const e: P = [V[0] + r * Math.cos(tb), V[1] + r * Math.sin(tb)];
          const tm = ta + d / 2;
          return (
            <g key={i}>
              <path d={`M${s[0]} ${s[1]} A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${e[0]} ${e[1]}`} fill="color-mix(in srgb, var(--accent2) 18%, transparent)" strokeWidth="2" style={{ stroke: "var(--accent2)" }} />
              {an.l && (
                <text x={V[0] + (r + 13) * Math.cos(tm)} y={V[1] + (r + 13) * Math.sin(tm) + 5} textAnchor="middle" fontSize="14" fontWeight="700" style={{ fill: "var(--accent2)", paintOrder: "stroke", stroke: "#fff", strokeWidth: 3 }}>
                  {an.l}
                </text>
              )}
            </g>
          );
        })}
        {spec.len?.map(([a, b, t, side], i) => {
          const A = pt(a), B = pt(b), u = unit(A, B);
          let v: P = [-u[1], u[0]];
          const toward = sub(mid(A, B), g);
          if (v[0] * toward[0] + v[1] * toward[1] < 0) v = [-v[0], -v[1]];
          const k = (side ?? 1) * 14;
          // نختار موضعاً على القطعة لا يزاحم أي نقطة مسمّاة
          let p: P = out(mid(A, B), v, k);
          for (const t of [0.5, 0.28, 0.72]) {
            const c = out(lerp(A, B, t), v, k);
            p = c;
            if (keys.every((q) => dist(c, pt(q)) > 26)) break;
          }
          return (
            <text key={i} x={p[0]} y={p[1] + 5} textAnchor="middle" fontSize="13.5" fontWeight="600" style={{ fill: "var(--ink)", paintOrder: "stroke", stroke: "#fff", strokeWidth: 4 }}>
              {t}
            </text>
          );
        })}
        {keys.map((k) => {
          const p = pt(k);
          return <circle key={k} cx={p[0]} cy={p[1]} r="3.8" style={{ fill: ink }} />;
        })}
        {keys.filter((k) => !spec.hide?.includes(k)).map((k) => {
          const p = pt(k);
          const dv = spec.dir?.[k];
          let v: P;
          if (dv) v = DIRS[dv];
          else {
            const d = sub(p, g);
            const l = Math.hypot(d[0], d[1]) || 1;
            v = [d[0] / l, d[1] / l];
          }
          const q = out(p, v, 15);
          return (
            <text key={k} x={q[0]} y={q[1] + 6} textAnchor="middle" fontSize="19" fontWeight="700" fontStyle="italic" style={{ fontFamily: "KaTeX_Main, 'Times New Roman', serif", fill: "var(--ink)", paintOrder: "stroke", stroke: "#fff", strokeWidth: 4 }}>
              {nm(k)}
            </text>
          );
        })}
      </svg>
      {spec.cap && <figcaption>{spec.cap}</figcaption>}
    </figure>
  );
}
