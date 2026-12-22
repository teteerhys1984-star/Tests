import type { ReactNode } from "react";
import { type P, add, sub, mul, unit, cross, perp, mid, dist } from "../lib/geo";

export const COL = {
  ink: "#2b3a42",
  teal: "#3f7d74",
  tealSoft: "rgba(63,125,116,0.12)",
  sage: "#84a98c",
  clay: "#c9825b",
  sky: "#5b86a3",
  plum: "#8a7ba8",
  gold: "#d4a84b",
  grid: "#cad2c5",
};

function isolateLatin(s: string) {
  const parts = s.split(/([A-Za-z0-9°⟂∠][A-Za-z0-9°⟂∠=:·+\/.<>×\s\-–]*[A-Za-z0-9°⟂∠])/g);
  return parts.map((p, i) => (i % 2 === 1 ? <span key={i} className="ltr">{p}</span> : <span key={i}>{p}</span>));
}

export function FigFrame({
  children,
  vb = "0 0 420 280",
  caption,
  className = "",
}: {
  children: ReactNode;
  vb?: string;
  caption?: ReactNode;
  className?: string;
}) {
  return (
    <figure className={`m-0 rounded-3xl overflow-hidden border border-[#dfe6df] shadow-[0_6px_24px_-14px_rgba(43,58,66,0.35)] grid-paper ${className}`}>
      <svg style={{ direction: "ltr" }} viewBox={vb} className="w-full h-auto block select-none" role="img">
        {children}
      </svg>
      {caption && (
        <figcaption className="px-4 py-2 text-xs text-ink/60 bg-white/70 border-t border-[#e3e8e2] text-center">
          {typeof caption === "string" ? isolateLatin(caption) : caption}
        </figcaption>
      )}
    </figure>
  );
}

export function Lbl({
  p,
  t,
  dx = 0,
  dy = 0,
  color = COL.ink,
  size = 19,
  anchor = "middle",
  cls = "kx",
  weight,
}: {
  p: P;
  t: ReactNode;
  dx?: number;
  dy?: number;
  color?: string;
  size?: number;
  anchor?: "start" | "middle" | "end";
  cls?: string;
  weight?: number;
}) {
  return (
    <text
      x={p[0] + dx}
      y={p[1] + dy}
      fill={color}
      fontSize={size}
      textAnchor={anchor}
      dominantBaseline="central"
      className={cls}
      fontWeight={weight}
      style={{ paintOrder: "stroke", stroke: "#fffdf8", strokeWidth: 3.5, strokeLinejoin: "round" }}
    >
      {t}
    </text>
  );
}

export function Dot({ p, r = 4.5, color = COL.ink }: { p: P; r?: number; color?: string }) {
  return <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={1.8} />;
}

export function Seg({
  a,
  b,
  color = COL.ink,
  w = 2.5,
  dash,
  op = 1,
  animate,
}: {
  a: P;
  b: P;
  color?: string;
  w?: number;
  dash?: string;
  op?: number;
  animate?: boolean;
}) {
  return (
    <line
      x1={a[0]}
      y1={a[1]}
      x2={b[0]}
      y2={b[1]}
      stroke={color}
      strokeWidth={w}
      strokeDasharray={dash}
      strokeLinecap="round"
      opacity={op}
      className={animate ? "anim-dash" : undefined}
    />
  );
}

/** right-angle square at corner `at`, between directions toward t1 and t2 */
export function RightMark({ at, t1, t2, s = 13, color = COL.ink }: { at: P; t1: P; t2: P; s?: number; color?: string }) {
  const u = mul(unit(sub(t1, at)), s);
  const v = mul(unit(sub(t2, at)), s);
  const a = add(at, u);
  const b = add(add(at, u), v);
  const c = add(at, v);
  return (
    <path
      d={`M${a[0]},${a[1]} L${b[0]},${b[1]} L${c[0]},${c[1]}`}
      fill="none"
      stroke={color}
      strokeWidth={1.8}
    />
  );
}

/** n small tick strokes crossing segment ab at its middle (equality marks) */
export function Tick({ a, b, n = 1, color = COL.clay, size = 7 }: { a: P; b: P; n?: number; color?: string; size?: number }) {
  const m = mid(a, b);
  const d = unit(sub(b, a));
  const nrm = perp(d);
  const ticks = [];
  for (let i = 0; i < n; i++) {
    const off = (i - (n - 1) / 2) * 5;
    const c = add(m, mul(d, off));
    const p1 = add(c, mul(nrm, size));
    const p2 = sub(c, mul(nrm, size));
    ticks.push(<line key={i} x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} stroke={color} strokeWidth={2.2} strokeLinecap="round" />);
  }
  return <g>{ticks}</g>;
}

/** angular sector at `at` from direction of p1 to direction of p2 (shorter way) */
export function Arc({
  at,
  p1,
  p2,
  r = 26,
  color = COL.clay,
  fill = true,
  w = 2,
}: {
  at: P;
  p1: P;
  p2: P;
  r?: number;
  color?: string;
  fill?: boolean;
  w?: number;
}) {
  const u1 = unit(sub(p1, at));
  const u2 = unit(sub(p2, at));
  const s = add(at, mul(u1, r));
  const e = add(at, mul(u2, r));
  const sweep = cross(u1, u2) > 0 ? 1 : 0;
  const d = fill
    ? `M${at[0]},${at[1]} L${s[0]},${s[1]} A${r},${r} 0 0 ${sweep} ${e[0]},${e[1]} Z`
    : `M${s[0]},${s[1]} A${r},${r} 0 0 ${sweep} ${e[0]},${e[1]}`;
  return <path d={d} fill={fill ? color : "none"} fillOpacity={fill ? 0.22 : 0} stroke={color} strokeWidth={w} />;
}

export function ArcLabel({
  at,
  p1,
  p2,
  r = 44,
  t,
  color = COL.clay,
  size = 14,
}: {
  at: P;
  p1: P;
  p2: P;
  r?: number;
  t: ReactNode;
  color?: string;
  size?: number;
}) {
  const u1 = unit(sub(p1, at));
  const u2 = unit(sub(p2, at));
  const dir = unit(add(u1, u2));
  const p = add(at, mul(dir, r));
  return <Lbl p={p} t={t} color={color} size={size} cls="kn" weight={600} />;
}

export function Tag({
  p,
  text,
  color = COL.teal,
  size = 14,
  cls = "kn",
}: {
  p: P;
  text: string;
  color?: string;
  size?: number;
  cls?: string;
}) {
  const w = text.length * size * 0.56 + 18;
  const h = size + 12;
  return (
    <g>
      <rect x={p[0] - w / 2} y={p[1] - h / 2} width={w} height={h} rx={h / 2} fill="#fff" stroke={color} strokeWidth={1.6} />
      <text x={p[0]} y={p[1]} textAnchor="middle" dominantBaseline="central" fill={color} fontSize={size} className={cls} fontWeight={600}>
        {text}
      </text>
    </g>
  );
}

/** label placed beside the middle of a segment, offset along its normal. */
export function SegLabel({
  a,
  b,
  t,
  off = 16,
  color = COL.ink,
  size = 14,
  flip = false,
}: {
  a: P;
  b: P;
  t: ReactNode;
  off?: number;
  color?: string;
  size?: number;
  flip?: boolean;
}) {
  const m = mid(a, b);
  let n = unit(perp(sub(b, a)));
  if (flip) n = mul(n, -1);
  return <Lbl p={add(m, mul(n, off))} t={t} color={color} size={size} cls="kn" weight={600} />;
}

export function Poly({ points, fill = COL.tealSoft, stroke = COL.teal, w = 3 }: { points: P[]; fill?: string; stroke?: string; w?: number }) {
  return (
    <polygon
      points={points.map((p) => p.join(",")).join(" ")}
      fill={fill}
      stroke={stroke}
      strokeWidth={w}
      strokeLinejoin="round"
    />
  );
}

export function Seglen(a: P, b: P) {
  return dist(a, b);
}
