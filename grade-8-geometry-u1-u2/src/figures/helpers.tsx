import { useId, type ReactNode } from "react";
import { tex2html } from "../lib/math";

/* Palette for all figures — matches the app identity. */
export const FC = {
  primary: "#355C9A",
  primarySoft: "#5B7CB4",
  secondary: "#6D83B8",
  accent: "#E5A85B",
  accentDeep: "#C8873A",
  teal: "#70AAA3",
  tealDeep: "#4E8B83",
  ink: "#20283A",
  soft: "#778196",
  line: "#E6EAF1",
  fillBlue: "rgba(53,92,154,0.07)",
  fillTeal: "rgba(112,170,163,0.10)",
  fillAmber: "rgba(229,168,91,0.12)",
};

interface Pt {
  x: number;
  y: number;
}

/* ---------------- frame ---------------- */
export function Fig({
  vb = "0 0 520 400",
  children,
  className,
}: {
  vb?: string;
  children: ReactNode;
  className?: string;
}) {
  const uid = useId().replace(/[:]/g, "");
  return (
    <svg
      viewBox={vb}
      className={`w-full h-auto select-none ${className ?? ""}`}
      role="img"
      style={{ maxHeight: 430 }}
    >
      <defs>
        <radialGradient id={`wash-${uid}`} cx="50%" cy="38%" r="80%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="72%" stopColor="#F7F9FD" />
          <stop offset="100%" stopColor="#EEF2F9" />
        </radialGradient>
        <filter id={`soft-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="1.4" stdDeviation="1.6" floodColor="#355C9A" floodOpacity="0.22" />
        </filter>
      </defs>
      <rect x="1" y="1" width="99.6%" height="99.2%" rx="14" fill={`url(#wash-${uid})`} stroke={FC.line} />
      <g filter={`url(#soft-${uid})`}>{children}</g>
    </svg>
  );
}

/* ---------------- primitives ---------------- */

export function Dot({ p, color = FC.ink, r = 3.6 }: { p: Pt; color?: string; r?: number }) {
  return (
    <g>
      <circle cx={p.x} cy={p.y} r={r + 3.4} fill={color} opacity="0.14" />
      <circle cx={p.x} cy={p.y} r={r} fill={color} />
    </g>
  );
}

/** KaTeX label inside the SVG (LTR-isolated). (cx,cy) = center of the box. */
export function Lbl({
  x,
  y,
  tex,
  w = 30,
  h = 28,
  kind,
}: {
  x: number;
  y: number;
  tex: string;
  w?: number;
  h?: number;
  kind?: "small" | "muted" | "accent" | "teal";
}) {
  const html = tex2html(tex);
  return (
    <foreignObject x={x - w / 2} y={y - h / 2} width={w} height={h} style={{ overflow: "visible" }}>
      <div
        className={`fig-math ${kind ?? ""}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </foreignObject>
  );
}

export function Seg({
  a,
  b,
  color = FC.primary,
  width = 2.4,
  dash,
}: {
  a: Pt;
  b: Pt;
  color?: string;
  width?: number;
  dash?: string;
}) {
  return (
    <line
      x1={a.x}
      y1={a.y}
      x2={b.x}
      y2={b.y}
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeDasharray={dash}
    />
  );
}

export function Poly({ pts, fill, stroke, width = 2.4, dash }: { pts: Pt[]; fill?: string; stroke?: string; width?: number; dash?: string }) {
  return (
    <polygon
      points={pts.map((p) => `${p.x},${p.y}`).join(" ")}
      fill={fill ?? "none"}
      stroke={stroke ?? FC.primary}
      strokeWidth={width}
      strokeLinejoin="round"
      strokeDasharray={dash}
    />
  );
}

export function Circ({ c, r, color = FC.teal, width = 2.2, dash, fill }: { c: Pt; r: number; color?: string; width?: number; dash?: string; fill?: string }) {
  return <circle cx={c.x} cy={c.y} r={r} fill={fill ?? "none"} stroke={color} strokeWidth={width} strokeDasharray={dash} />;
}

/** n equal-length tick marks across the midpoint of segment a→b. */
export function Ticks({ a, b, n = 1, color = FC.accentDeep, len = 13, gap = 7 }: { a: Pt; b: Pt; n?: number; color?: string; len?: number; gap?: number }) {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const L = Math.hypot(dx, dy);
  const ux = dx / L;
  const uy = dy / L;
  // perpendicular
  const px = -uy;
  const py = ux;
  const marks: ReactNode[] = [];
  const start = -((n - 1) * gap) / 2;
  for (let i = 0; i < n; i++) {
    const off = start + i * gap;
    const cx = mx + ux * off;
    const cy = my + uy * off;
    marks.push(
      <line
        key={i}
        x1={cx - (px * len) / 2}
        y1={cy - (py * len) / 2}
        x2={cx + (px * len) / 2}
        y2={cy + (py * len) / 2}
        stroke={color}
        strokeWidth={2.2}
        strokeLinecap="round"
      />
    );
  }
  return <g>{marks}</g>;
}

/** n parallel chevrons » at the midpoint of segment a→b, pointing a→b. */
export function Par({ a, b, n = 1, color = FC.tealDeep, size = 8 }: { a: Pt; b: Pt; n?: number; color?: string; size?: number }) {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const L = Math.hypot(dx, dy);
  const ux = dx / L;
  const uy = dy / L;
  const marks: ReactNode[] = [];
  const start = -((n - 1) * (size + 3)) / 2;
  for (let i = 0; i < n; i++) {
    const off = start + i * (size + 3);
    const cx = mx + ux * off;
    const cy = my + uy * off;
    marks.push(
      <path
        key={i}
        d={`M ${cx - ux * size * 0.7 - -uy * size * 0.55} ${cy - uy * size * 0.7 - ux * size * 0.55}
           L ${cx + ux * size * 0.7} ${cy + uy * size * 0.7}
           L ${cx - ux * size * 0.7 + -uy * size * 0.55} ${cy - uy * size * 0.7 + ux * size * 0.55}`}
        fill="none"
        stroke={color}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  }
  return <g>{marks}</g>;
}

/** Angle arc at vertex v between rays v→p1 and v→p2. */
export function AngleArc({
  v,
  p1,
  p2,
  r = 30,
  color = FC.accentDeep,
  width = 2.2,
}: {
  v: Pt;
  p1: Pt;
  p2: Pt;
  r?: number;
  color?: string;
  width?: number;
}) {
  const a1 = Math.atan2(p1.y - v.y, p1.x - v.x);
  const a2 = Math.atan2(p2.y - v.y, p2.x - v.x);
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const sweep = d > 0 ? 1 : 0;
  const x1 = v.x + r * Math.cos(a1);
  const y1 = v.y + r * Math.sin(a1);
  const x2 = v.x + r * Math.cos(a1 + d);
  const y2 = v.y + r * Math.sin(a1 + d);
  return (
    <path
      d={`M ${x1} ${y1} A ${r} ${r} 0 0 ${sweep} ${x2} ${y2}`}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
    />
  );
}

/** Straight arrow from a toward b (with arrowhead), optional dash. */
export function Arrow({ a, b, color = FC.secondary, width = 2, dash }: { a: Pt; b: Pt; color?: string; width?: number; dash?: string }) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const L = Math.hypot(dx, dy);
  const ux = dx / L;
  const uy = dy / L;
  const hx = b.x;
  const hy = b.y;
  const s = 9;
  return (
    <g>
      <line x1={a.x} y1={a.y} x2={b.x - ux * 7} y2={b.y - uy * 7} stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinecap="round" />
      <path
        d={`M ${hx} ${hy} L ${hx - ux * s - -uy * s * 0.45} ${hy - uy * s - ux * s * 0.45} L ${hx - ux * s + -uy * s * 0.45} ${hy - uy * s + ux * s * 0.45} Z`}
        fill={color}
      />
    </g>
  );
}

/** Arc of a compass (dashed) centered at c, radius r, between screen-angles deg1..deg2. */
export function CompassArc({ c, r, deg1, deg2, color = FC.soft }: { c: Pt; r: number; deg1: number; deg2: number; color?: string }) {
  const a1 = (deg1 * Math.PI) / 180;
  const a2 = (deg2 * Math.PI) / 180;
  const x1 = c.x + r * Math.cos(a1);
  const y1 = c.y + r * Math.sin(a1);
  const x2 = c.x + r * Math.cos(a2);
  const y2 = c.y + r * Math.sin(a2);
  return (
    <path
      d={`M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`}
      fill="none"
      stroke={color}
      strokeWidth={1.6}
      strokeDasharray="4 5"
      strokeLinecap="round"
    />
  );
}
