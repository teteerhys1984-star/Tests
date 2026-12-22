import { createContext, useContext, type ReactNode, type RefObject } from "react";
import { type P, pt, polar, rad } from "../lib/geo";

type Ctx = { m: (p: P) => [number, number]; inv: (x: number, y: number) => P; k: number; w: number; h: number; center: P };
const CvCtx = createContext<Ctx>(null as unknown as Ctx);
export const useCv = () => useContext(CvCtx);

export function fitBox(pts: P[], pad = 0.7, minAspect?: number): [number, number, number, number] {
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  for (const p of pts) {
    x0 = Math.min(x0, p.x);
    y0 = Math.min(y0, p.y);
    x1 = Math.max(x1, p.x);
    y1 = Math.max(y1, p.y);
  }
  x0 -= pad;
  y0 -= pad;
  x1 += pad;
  y1 += pad;
  if (minAspect) {
    const w = x1 - x0;
    const h = y1 - y0;
    if (w / h < minAspect) {
      const nw = h * minAspect;
      x0 -= (nw - w) / 2;
      x1 += (nw - w) / 2;
    }
  }
  return [x0, y0, x1, y1];
}

export function Canvas({
  w = 560,
  h = 380,
  box,
  center,
  children,
  svgRef,
  label = "شكل هندسي",
  onPointerMove,
  onPointerUp,
  bg,
  className = "",
}: {
  w?: number;
  h?: number;
  box: [number, number, number, number];
  center?: P;
  children: ReactNode;
  svgRef?: RefObject<SVGSVGElement | null>;
  label?: string;
  onPointerMove?: (e: React.PointerEvent<SVGSVGElement>) => void;
  onPointerUp?: (e: React.PointerEvent<SVGSVGElement>) => void;
  bg?: string;
  className?: string;
}) {
  const [x0, y0, x1, y1] = box;
  const bw = x1 - x0;
  const bh = y1 - y0;
  const k = Math.min(w / bw, h / bh);
  const ox = (w - bw * k) / 2;
  const oy = (h - bh * k) / 2;
  const ctx: Ctx = {
    k,
    w,
    h,
    m: (p) => [ox + (p.x - x0) * k, oy + (y1 - p.y) * k],
    inv: (px, py) => pt(x0 + (px - ox) / k, y1 - (py - oy) / k),
    center: center ?? pt((x0 + x1) / 2, (y0 + y1) / 2),
  };
  return (
    <CvCtx.Provider value={ctx}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${w} ${h}`}
        width="100%"
        style={{ maxWidth: w, background: bg, display: "block", margin: "0 auto" }}
        className={`select-none ${className}`}
        role="img"
        aria-label={label}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {children}
      </svg>
    </CvCtx.Provider>
  );
}

const INK = "#33415c";

export function Poly({ pts, fill = "none", stroke = INK, w = 2, dash, op = 1, fillOp = 1 }: { pts: P[]; fill?: string; stroke?: string; w?: number; dash?: string; op?: number; fillOp?: number }) {
  const { m } = useCv();
  const d = pts.map((p) => m(p).map((v) => v.toFixed(1)).join(",")).join(" ");
  return <polygon points={d} fill={fill} fillOpacity={fillOp} stroke={stroke} strokeWidth={w} strokeDasharray={dash} strokeLinejoin="round" opacity={op} />;
}

export function Path({ pts, stroke = INK, w = 2, dash, op = 1 }: { pts: P[]; stroke?: string; w?: number; dash?: string; op?: number }) {
  const { m } = useCv();
  const d = pts.map((p) => m(p).map((v) => v.toFixed(1)).join(",")).join(" ");
  return <polyline points={d} fill="none" stroke={stroke} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" strokeLinejoin="round" opacity={op} />;
}

export function Seg({ a, b, c = INK, w = 2, dash, op = 1 }: { a: P; b: P; c?: string; w?: number; dash?: string; op?: number }) {
  const { m } = useCv();
  const [x1, y1] = m(a);
  const [x2, y2] = m(b);
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={op} />;
}

/** infinite line through a and b (clipped by the svg viewport) */
export function Ln({ a, b, c = INK, w = 2, dash, op = 1 }: { a: P; b: P; c?: string; w?: number; dash?: string; op?: number }) {
  const f = (t: number) => pt(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
  const L = 80 / Math.max(0.0001, Math.hypot(b.x - a.x, b.y - a.y));
  return <Seg a={f(-L)} b={f(L)} c={c} w={w} dash={dash} op={op} />;
}

export function Dot({ p, c = "#243049", r = 4.5, hollow = false }: { p: P; c?: string; r?: number; hollow?: boolean }) {
  const { m } = useCv();
  const [x, y] = m(p);
  return <circle cx={x} cy={y} r={r} fill={hollow ? "#fff" : c} stroke={c} strokeWidth={hollow ? 2 : 1.5} />;
}

const DIRS: Record<string, [number, number]> = {
  n: [0, -1],
  s: [0, 1],
  e: [1, 0],
  w: [-1, 0],
  ne: [0.7, -0.7],
  nw: [-0.7, -0.7],
  se: [0.7, 0.7],
  sw: [-0.7, 0.7],
};

export function Lab({ p, t, dir, c = "#243049", off = 17, dx = 0, dy = 0, size }: { p: P; t: string; dir?: keyof typeof DIRS; c?: string; off?: number; dx?: number; dy?: number; size?: number }) {
  const { m, center } = useCv();
  const [x, y] = m(p);
  let vx: number, vy: number;
  if (dir) [vx, vy] = DIRS[dir];
  else {
    const [cx, cy] = m(center);
    vx = x - cx;
    vy = y - cy;
    const l = Math.hypot(vx, vy);
    if (l < 1) {
      vx = 0;
      vy = -1;
    } else {
      vx /= l;
      vy /= l;
    }
  }
  return (
    <text x={x + vx * off + dx} y={y + vy * off + dy} textAnchor="middle" dominantBaseline="central" className="svg-label" fill={c} style={size ? { fontSize: size } : undefined}>
      {t}
    </text>
  );
}

export function Pt({ p, l, c = "#243049", r = 4.5, dir, dx, dy, hollow, off }: { p: P; l?: string; c?: string; r?: number; dir?: keyof typeof DIRS; dx?: number; dy?: number; hollow?: boolean; off?: number }) {
  return (
    <>
      <Dot p={p} c={c} r={r} hollow={hollow} />
      {l && <Lab p={p} t={l} dir={dir} dx={dx} dy={dy} c={c === "#243049" ? "#243049" : c} off={off} />}
    </>
  );
}

export function Txt({ p, children, c = "#475569", size = 13, anchor = "middle", dx = 0, dy = 0, weight = 600 }: { p: P; children: ReactNode; c?: string; size?: number; anchor?: "start" | "middle" | "end"; dx?: number; dy?: number; weight?: number }) {
  const { m } = useCv();
  const [x, y] = m(p);
  return (
    <text x={x + dx} y={y + dy} textAnchor={anchor} dominantBaseline="central" className="svg-num" fill={c} style={{ fontSize: size, fontWeight: weight }}>
      {children}
    </text>
  );
}

export function Ticks({ a, b, n = 1, c = INK, size = 6, t = 0.5 }: { a: P; b: P; n?: number; c?: string; size?: number; t?: number }) {
  const { m } = useCv();
  const [x1, y1] = m(a);
  const [x2, y2] = m(b);
  const dx = x2 - x1;
  const dy = y2 - y1;
  const l = Math.hypot(dx, dy) || 1;
  const ux = dx / l;
  const uy = dy / l;
  const nx = -uy;
  const ny = ux;
  const cx = x1 + dx * t;
  const cy = y1 + dy * t;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const o = (i - (n - 1) / 2) * 5;
        const px = cx + ux * o;
        const py = cy + uy * o;
        return <line key={i} x1={px - nx * size} y1={py - ny * size} x2={px + nx * size} y2={py + ny * size} stroke={c} strokeWidth={2} strokeLinecap="round" />;
      })}
    </g>
  );
}

/** right-angle square at `at`, between directions u and v (world vectors) */
export function Right({ at, u, v, size = 11, c = INK }: { at: P; u: P; v: P; size?: number; c?: string }) {
  const { m } = useCv();
  const [x, y] = m(at);
  const [ux, uy] = m(pt(at.x + u.x, at.y + u.y));
  const [vx, vy] = m(pt(at.x + v.x, at.y + v.y));
  let a1 = ux - x,
    b1 = uy - y,
    a2 = vx - x,
    b2 = vy - y;
  const l1 = Math.hypot(a1, b1) || 1;
  const l2 = Math.hypot(a2, b2) || 1;
  a1 = (a1 / l1) * size;
  b1 = (b1 / l1) * size;
  a2 = (a2 / l2) * size;
  b2 = (b2 / l2) * size;
  return <polyline points={`${x + a1},${y + b1} ${x + a1 + a2},${y + b1 + b2} ${x + a2},${y + b2}`} fill="none" stroke={c} strokeWidth={1.8} strokeLinejoin="miter" />;
}

/** angle mark at `at` between the rays towards p1 and p2 */
export function AngMark({ at, p1, p2, r = 24, n = 1, c = INK, fill, w = 1.8 }: { at: P; p1: P; p2: P; r?: number; n?: number; c?: string; fill?: string; w?: number }) {
  const { m } = useCv();
  const [x, y] = m(at);
  const [x1, y1] = m(p1);
  const [x2, y2] = m(p2);
  const t1 = Math.atan2(y1 - y, x1 - x);
  const t2 = Math.atan2(y2 - y, x2 - x);
  let d = t2 - t1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  const sweep = d > 0 ? 1 : 0;
  const arc = (rr: number) => `M ${x + rr * Math.cos(t1)} ${y + rr * Math.sin(t1)} A ${rr} ${rr} 0 0 ${sweep} ${x + rr * Math.cos(t1 + d)} ${y + rr * Math.sin(t1 + d)}`;
  return (
    <g>
      {fill && <path d={`${arc(r)} L ${x} ${y} Z`} fill={fill} opacity={0.5} />}
      {Array.from({ length: n }).map((_, i) => (
        <path key={i} d={arc(r + i * 5)} fill="none" stroke={c} strokeWidth={w} />
      ))}
    </g>
  );
}

export function Circ({ c, r, stroke = INK, w = 2, dash, fill = "none", op = 1, fillOp = 1 }: { c: P; r: number; stroke?: string; w?: number; dash?: string; fill?: string; op?: number; fillOp?: number }) {
  const { m, k } = useCv();
  const [x, y] = m(c);
  return <circle cx={x} cy={y} r={r * k} fill={fill} fillOpacity={fillOp} stroke={stroke} strokeWidth={w} strokeDasharray={dash} opacity={op} />;
}

/** arc (world units, degrees counter-clockwise) */
export function Arc({ c, r, from, to, stroke = INK, w = 1.8, dash, op = 1 }: { c: P; r: number; from: number; to: number; stroke?: string; w?: number; dash?: string; op?: number }) {
  const pts: P[] = [];
  const N = 48;
  for (let i = 0; i <= N; i++) pts.push(polar(c, r, from + ((to - from) * i) / N));
  return <Path pts={pts} stroke={stroke} w={w} dash={dash} op={op} />;
}

export const angOf = (c: P, p: P) => (Math.atan2(p.y - c.y, p.x - c.x) * 180) / Math.PI;
export { rad };

/** inverse mapper usable outside of <Canvas> (for dragging) */
export function makeInv(w: number, h: number, box: [number, number, number, number]) {
  const [x0, y0, x1, y1] = box;
  const k = Math.min(w / (x1 - x0), h / (y1 - y0));
  const ox = (w - (x1 - x0) * k) / 2;
  const oy = (h - (y1 - y0) * k) / 2;
  return (px: number, py: number) => pt(x0 + (px - ox) / k, y1 - (py - oy) / k);
}

export function Handle({ p, onDown, c = "#243049", label }: { p: P; onDown: (e: React.PointerEvent) => void; c?: string; label?: string }) {
  const { m } = useCv();
  const [x, y] = m(p);
  return (
    <g onPointerDown={onDown} style={{ cursor: "grab", touchAction: "none" }}>
      <circle cx={x} cy={y} r={24} fill="transparent" />
      <circle cx={x} cy={y} r={9} fill="#fff" stroke={c} strokeWidth={3} />
      <circle cx={x} cy={y} r={3} fill={c} />
      {label && (
        <text x={x} y={y - 22} textAnchor="middle" className="svg-label" fill={c} style={{ fontSize: 19, fontWeight: 600 }}>
          {label}
        </text>
      )}
    </g>
  );
}
