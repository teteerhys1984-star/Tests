import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import type { P } from "@/lib/geo";

/* ------------------------------------------------------------------ */
/*  Declarative geometry items (mathematical coordinates, y up)        */
/* ------------------------------------------------------------------ */

export type Pos = number | "n" | "ne" | "e" | "se" | "s" | "sw" | "w" | "nw";

export type Item =
  | { t: "poly"; pts: P[]; fill?: string; stroke?: string; w?: number; dash?: string; op?: number }
  | { t: "seg"; a: P; b: P; c?: string; w?: number; dash?: string; op?: number }
  | { t: "line"; a: P; b: P; c?: string; w?: number; dash?: string; op?: number }
  | { t: "circ"; c: P; r: number; stroke?: string; fill?: string; w?: number; dash?: string; op?: number }
  | { t: "carc"; c: P; r: number; a0: number; a1: number; stroke?: string; w?: number; dash?: string; op?: number }
  | { t: "pt"; p: P; l?: string; pos?: Pos; c?: string; r?: number; hollow?: boolean; size?: number }
  | { t: "right"; at: P; d1: P; d2: P; c?: string; s?: number }
  | { t: "tick"; a: P; b: P; n?: number; c?: string }
  | { t: "arc"; at: P; from: P; to: P; r?: number; n?: number; c?: string; fill?: boolean; l?: string; lc?: string }
  | { t: "txt"; p: P; s: string; c?: string; size?: number; anchor?: "start" | "middle" | "end"; dx?: number; dy?: number; ar?: boolean; bold?: boolean; math?: boolean }
  | { t: "slab"; a: P; b: P; s: string; side?: 1 | -1; off?: number; c?: string; size?: number };

const PRIORITY: Record<Item["t"], number> = {
  poly: 0,
  circ: 1,
  line: 2,
  seg: 3,
  carc: 3,
  arc: 4,
  tick: 5,
  right: 5,
  pt: 6,
  txt: 7,
  slab: 7,
};

const COMPASS: Record<string, number> = { n: 90, ne: 45, e: 0, se: -45, s: -90, sw: -135, w: 180, nw: 135 };

type TF = (p: P) => P;

const HALO = "#fbf9f3";

function MathText({
  s,
  x,
  y,
  size = 18,
  fill = "#233446",
  anchor = "middle",
  cls = "fig-math",
  bold,
}: {
  s: string;
  x: number;
  y: number;
  size?: number;
  fill?: string;
  anchor?: "start" | "middle" | "end";
  cls?: string;
  bold?: boolean;
}) {
  const [base, sub] = s.replace(/'/g, "′").split("_");
  return (
    <text
      x={x}
      y={y}
      className={cls}
      fontSize={size}
      fontWeight={bold ? 700 : 400}
      textAnchor={anchor}
      dominantBaseline="central"
      fill={fill}
      stroke={HALO}
      strokeWidth={4}
      paintOrder="stroke"
      strokeLinejoin="round"
    >
      {base}
      {sub ? (
        <tspan fontSize={size * 0.66} dy={size * 0.26}>
          {sub}
        </tspan>
      ) : null}
    </text>
  );
}

function clipLine(a: P, b: P, W: number, H: number, m = 3): [P, P] | null {
  const d: P = [b[0] - a[0], b[1] - a[1]];
  let t0 = -1e9;
  let t1 = 1e9;
  const lo = [m, m];
  const hi = [W - m, H - m];
  for (let k = 0; k < 2; k++) {
    if (Math.abs(d[k]) < 1e-9) {
      if (a[k] < lo[k] || a[k] > hi[k]) return null;
    } else {
      const u = (lo[k] - a[k]) / d[k];
      const v = (hi[k] - a[k]) / d[k];
      t0 = Math.max(t0, Math.min(u, v));
      t1 = Math.min(t1, Math.max(u, v));
    }
  }
  if (t0 > t1) return null;
  return [
    [a[0] + d[0] * t0, a[1] + d[1] * t0],
    [a[0] + d[0] * t1, a[1] + d[1] * t1],
  ];
}

const unitS = (a: P, b: P): P => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy) || 1;
  return [dx / l, dy / l];
};

function Piece({ it, tf, s, W, H, ctr }: { it: Item; tf: TF; s: number; W: number; H: number; ctr: P }) {
  switch (it.t) {
    case "poly": {
      const pts = it.pts.map(tf).map((p) => p.join(",")).join(" ");
      return (
        <polygon
          points={pts}
          fill={it.fill ?? "none"}
          stroke={it.stroke ?? "none"}
          strokeWidth={it.w ?? 2}
          strokeDasharray={it.dash}
          strokeLinejoin="round"
          opacity={it.op}
        />
      );
    }
    case "seg": {
      const a = tf(it.a);
      const b = tf(it.b);
      return (
        <line
          x1={a[0]}
          y1={a[1]}
          x2={b[0]}
          y2={b[1]}
          stroke={it.c ?? "#233446"}
          strokeWidth={it.w ?? 2.4}
          strokeDasharray={it.dash}
          strokeLinecap="round"
          opacity={it.op}
        />
      );
    }
    case "line": {
      const cl = clipLine(tf(it.a), tf(it.b), W, H);
      if (!cl) return null;
      return (
        <line
          x1={cl[0][0]}
          y1={cl[0][1]}
          x2={cl[1][0]}
          y2={cl[1][1]}
          stroke={it.c ?? "#233446"}
          strokeWidth={it.w ?? 2.2}
          strokeDasharray={it.dash}
          strokeLinecap="round"
          opacity={it.op}
        />
      );
    }
    case "circ": {
      const c = tf(it.c);
      return (
        <circle
          cx={c[0]}
          cy={c[1]}
          r={it.r * s}
          fill={it.fill ?? "none"}
          stroke={it.stroke ?? "#233446"}
          strokeWidth={it.w ?? 2}
          strokeDasharray={it.dash}
          opacity={it.op}
        />
      );
    }
    case "carc": {
      const c = tf(it.c);
      const r = it.r * s;
      const a0 = (it.a0 * Math.PI) / 180;
      const a1 = (it.a1 * Math.PI) / 180;
      const sx = c[0] + r * Math.cos(a0);
      const sy = c[1] - r * Math.sin(a0);
      const ex = c[0] + r * Math.cos(a1);
      const ey = c[1] - r * Math.sin(a1);
      const large = Math.abs(it.a1 - it.a0) > 180 ? 1 : 0;
      const sweep = it.a1 > it.a0 ? 0 : 1;
      return (
        <path
          d={`M ${sx} ${sy} A ${r} ${r} 0 ${large} ${sweep} ${ex} ${ey}`}
          fill="none"
          stroke={it.stroke ?? "#66768a"}
          strokeWidth={it.w ?? 1.6}
          strokeDasharray={it.dash}
          strokeLinecap="round"
          opacity={it.op}
        />
      );
    }
    case "pt": {
      const p = tf(it.p);
      let ang: number;
      if (typeof it.pos === "number") ang = (it.pos * Math.PI) / 180;
      else if (typeof it.pos === "string") ang = (COMPASS[it.pos] * Math.PI) / 180;
      else {
        const dx = p[0] - ctr[0];
        const dy = ctr[1] - p[1];
        ang = Math.hypot(dx, dy) < 1 ? Math.PI / 2 : Math.atan2(dy, dx);
      }
      const size = it.size ?? 18;
      const off = size * 0.9;
      const lx = p[0] + Math.cos(ang) * off;
      const ly = p[1] - Math.sin(ang) * off;
      const col = it.c ?? "#233446";
      return (
        <g>
          <circle
            cx={p[0]}
            cy={p[1]}
            r={it.r ?? 4}
            fill={it.hollow ? "#fff" : col}
            stroke={it.hollow ? col : "#fff"}
            strokeWidth={it.hollow ? 2 : 1.5}
          />
          {it.l ? <MathText s={it.l} x={lx} y={ly} size={size} fill={col === "#233446" ? "#233446" : col} /> : null}
        </g>
      );
    }
    case "right": {
      const at = tf(it.at);
      const u1 = unitS(at, tf(it.d1));
      const u2 = unitS(at, tf(it.d2));
      const z = it.s ?? 11;
      const p1: P = [at[0] + u1[0] * z, at[1] + u1[1] * z];
      const p2: P = [at[0] + (u1[0] + u2[0]) * z, at[1] + (u1[1] + u2[1]) * z];
      const p3: P = [at[0] + u2[0] * z, at[1] + u2[1] * z];
      return (
        <path
          d={`M ${at[0]} ${at[1]} L ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} L ${p3[0]} ${p3[1]} Z`}
          fill={it.c ?? "#233446"}
          fillOpacity={0.14}
          stroke={it.c ?? "#233446"}
          strokeWidth={1.6}
          strokeLinejoin="round"
        />
      );
    }
    case "tick": {
      const a = tf(it.a);
      const b = tf(it.b);
      const m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const u = unitS(a, b);
      const nrm: P = [-u[1], u[0]];
      const n = it.n ?? 1;
      const els: ReactNode[] = [];
      for (let k = 0; k < n; k++) {
        const o = (k - (n - 1) / 2) * 5.5;
        const cx = m[0] + u[0] * o;
        const cy = m[1] + u[1] * o;
        els.push(
          <line
            key={k}
            x1={cx - nrm[0] * 6}
            y1={cy - nrm[1] * 6}
            x2={cx + nrm[0] * 6}
            y2={cy + nrm[1] * 6}
            stroke={it.c ?? "#233446"}
            strokeWidth={2}
            strokeLinecap="round"
          />,
        );
      }
      return <g>{els}</g>;
    }
    case "arc": {
      const at = tf(it.at);
      const f = tf(it.from);
      const t = tf(it.to);
      const a0 = Math.atan2(f[1] - at[1], f[0] - at[0]);
      const a1 = Math.atan2(t[1] - at[1], t[0] - at[0]);
      let delta = a1 - a0;
      while (delta > Math.PI) delta -= 2 * Math.PI;
      while (delta <= -Math.PI) delta += 2 * Math.PI;
      const r0 = it.r ?? 24;
      const n = it.n ?? 1;
      const sweep = delta > 0 ? 1 : 0;
      const col = it.c ?? "#233446";
      const els: ReactNode[] = [];
      for (let k = 0; k < n; k++) {
        const rr = r0 + k * 4.5;
        const sx = at[0] + rr * Math.cos(a0);
        const sy = at[1] + rr * Math.sin(a0);
        const ex = at[0] + rr * Math.cos(a0 + delta);
        const ey = at[1] + rr * Math.sin(a0 + delta);
        els.push(
          <path key={k} d={`M ${sx} ${sy} A ${rr} ${rr} 0 0 ${sweep} ${ex} ${ey}`} fill="none" stroke={col} strokeWidth={1.8} strokeLinecap="round" />,
        );
      }
      if (it.fill) {
        const sx = at[0] + r0 * Math.cos(a0);
        const sy = at[1] + r0 * Math.sin(a0);
        const ex = at[0] + r0 * Math.cos(a0 + delta);
        const ey = at[1] + r0 * Math.sin(a0 + delta);
        els.unshift(
          <path
            key="f"
            d={`M ${at[0]} ${at[1]} L ${sx} ${sy} A ${r0} ${r0} 0 0 ${sweep} ${ex} ${ey} Z`}
            fill={col}
            fillOpacity={0.16}
            stroke="none"
          />,
        );
      }
      if (it.l) {
        const am = a0 + delta / 2;
        const lr = r0 + (n - 1) * 4.5 + 16;
        els.push(
          <MathText
            key="l"
            s={it.l}
            x={at[0] + lr * Math.cos(am)}
            y={at[1] + lr * Math.sin(am)}
            size={14}
            cls="fig-main"
            fill={it.lc ?? col}
            bold
          />,
        );
      }
      return <g>{els}</g>;
    }
    case "txt": {
      const p = tf(it.p);
      return (
        <MathText
          s={it.s}
          x={p[0] + (it.dx ?? 0)}
          y={p[1] + (it.dy ?? 0)}
          size={it.size ?? 15}
          fill={it.c ?? "#233446"}
          anchor={it.anchor ?? "middle"}
          cls={it.ar ? "" : it.math ? "fig-math" : "fig-main"}
          bold={it.bold}
        />
      );
    }
    case "slab": {
      const a = tf(it.a);
      const b = tf(it.b);
      const m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const u = unitS(a, b);
      const side = it.side ?? 1;
      const nrm: P = [-u[1] * side, u[0] * side];
      const off = it.off ?? 16;
      return (
        <MathText
          s={it.s}
          x={m[0] + nrm[0] * off}
          y={m[1] + nrm[1] * off}
          size={it.size ?? 14}
          fill={it.c ?? "#3c4f63"}
          cls="fig-main"
        />
      );
    }
    default:
      return null;
  }
}

export function Scene({ items, tf, s, W, H }: { items: Item[]; tf: TF; s: number; W: number; H: number }) {
  const pts = items.filter((i): i is Extract<Item, { t: "pt" }> => i.t === "pt").map((i) => tf(i.p));
  const ctr: P = pts.length
    ? [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length]
    : [W / 2, H / 2];
  const order = items.map((it, i) => ({ it, i })).sort((a, b) => PRIORITY[a.it.t] - PRIORITY[b.it.t] || a.i - b.i);
  return (
    <>
      {order.map(({ it, i }) => (
        <Piece key={i} it={it} tf={tf} s={s} W={W} H={H} ctr={ctr} />
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Static figure: auto-fits the bounding box of the items             */
/* ------------------------------------------------------------------ */

function bbox(items: Item[]): [number, number, number, number] {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  const take = (p: P) => {
    x0 = Math.min(x0, p[0]);
    y0 = Math.min(y0, p[1]);
    x1 = Math.max(x1, p[0]);
    y1 = Math.max(y1, p[1]);
  };
  for (const it of items) {
    if (it.t === "poly") it.pts.forEach(take);
    else if (it.t === "seg") {
      take(it.a);
      take(it.b);
    } else if (it.t === "pt") take(it.p);
    else if (it.t === "circ") {
      take([it.c[0] - it.r, it.c[1] - it.r]);
      take([it.c[0] + it.r, it.c[1] + it.r]);
    } else if (it.t === "carc") {
      for (let k = 0; k <= 6; k++) {
        const a = ((it.a0 + ((it.a1 - it.a0) * k) / 6) * Math.PI) / 180;
        take([it.c[0] + it.r * Math.cos(a), it.c[1] + it.r * Math.sin(a)]);
      }
    } else if (it.t === "txt") take(it.p);
  }
  if (!isFinite(x0)) return [0, 0, 1, 1];
  return [x0, y0, x1, y1];
}

export function Fig({
  items,
  w = 480,
  maxH = 360,
  pad = 40,
  caption,
  alt,
  className = "",
  grow = 1.1,
}: {
  items: Item[];
  w?: number;
  maxH?: number;
  pad?: number;
  caption?: ReactNode;
  alt: string;
  className?: string;
  grow?: number;
}) {
  const [x0, y0, x1, y1] = bbox(items);
  const dx = Math.max(x1 - x0, 1e-6);
  const dy = Math.max(y1 - y0, 1e-6);
  const s = Math.min((w - 2 * pad) / dx, (maxH - 2 * pad) / dy);
  const W = dx * s + 2 * pad;
  const H = dy * s + 2 * pad;
  const tf: TF = (p) => [pad + (p[0] - x0) * s, pad + (y1 - p[1]) * s];
  return (
    <figure className={`m-0 ${className}`}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={alt}
        className="mx-auto block h-auto w-full"
        style={{ maxWidth: W * grow }}
      >
        <Scene items={items} tf={tf} s={s} W={W} H={H} />
      </svg>
      {caption ? <figcaption className="mt-2 text-center text-sm text-muted">{caption}</figcaption> : null}
    </figure>
  );
}

/* ------------------------------------------------------------------ */
/*  Interactive board with draggable handles                           */
/* ------------------------------------------------------------------ */

export type Handle = {
  id: string;
  p: P;
  onMove: (p: P) => void;
  c?: string;
  l?: string;
  r?: number;
  pos?: Pos;
};

export function Board({
  box,
  items,
  handles = [],
  w = 640,
  alt,
  className = "",
  margin = 0.35,
  bg,
}: {
  box: [number, number, number, number];
  items: Item[];
  handles?: Handle[];
  w?: number;
  alt: string;
  className?: string;
  margin?: number;
  bg?: ReactNode;
}) {
  const [x0, y0, x1, y1] = box;
  const s = w / (x1 - x0);
  const W = w;
  const H = (y1 - y0) * s;
  const tf: TF = (p) => [(p[0] - x0) * s, (y1 - p[1]) * s];
  const ref = useRef<SVGSVGElement>(null);
  const active = useRef<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);

  const toMath = (e: PointerEvent<SVGSVGElement>): P => {
    const r = ref.current!.getBoundingClientRect();
    const x = x0 + ((e.clientX - r.left) / r.width) * (x1 - x0);
    const y = y1 - ((e.clientY - r.top) / r.height) * (y1 - y0);
    return [Math.min(x1 - margin, Math.max(x0 + margin, x)), Math.min(y1 - margin, Math.max(y0 + margin, y))];
  };

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    if (!active.current) return;
    const h = handles.find((q) => q.id === active.current);
    if (h) h.onMove(toMath(e));
  };
  const end = () => {
    active.current = null;
    setDragging(null);
  };

  const onKey = (h: Handle) => (e: KeyboardEvent<SVGGElement>) => {
    const step = 0.2;
    const d: Record<string, P> = { ArrowRight: [step, 0], ArrowLeft: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    const m = d[e.key];
    if (!m) return;
    e.preventDefault();
    h.onMove([
      Math.min(x1 - margin, Math.max(x0 + margin, h.p[0] + m[0])),
      Math.min(y1 - margin, Math.max(y0 + margin, h.p[1] + m[1])),
    ]);
  };

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={alt}
      className={`block h-auto w-full select-none rounded-2xl ${className}`}
      style={{ touchAction: "none", overflow: "hidden" }}
      onPointerMove={onMove}
      onPointerUp={end}
      onPointerCancel={end}
      onPointerLeave={() => {
        /* keep dragging when pointer is captured */
      }}
    >
      {bg}
      <Scene items={items} tf={tf} s={s} W={W} H={H} />
      {handles.map((h) => {
        const p = tf(h.p);
        const col = h.c ?? "#335b7b";
        const on = dragging === h.id;
        return (
          <g
            key={h.id}
            tabIndex={0}
            role="slider"
            aria-label={`اسحب النقطة ${h.l ?? ""}`}
            aria-valuetext={`${h.p[0].toFixed(1)} , ${h.p[1].toFixed(1)}`}
            style={{ cursor: on ? "grabbing" : "grab", outline: "none" }}
            onKeyDown={onKey(h)}
            onPointerDown={(e) => {
              active.current = h.id;
              setDragging(h.id);
              (e.target as Element).setPointerCapture?.(e.pointerId);
              e.preventDefault();
            }}
          >
            <circle cx={p[0]} cy={p[1]} r={26} fill="transparent" />
            <circle cx={p[0]} cy={p[1]} r={on ? 17 : 14} fill={col} opacity={0.16} />
            <circle cx={p[0]} cy={p[1]} r={on ? 9 : 7.5} fill={col} stroke="#fff" strokeWidth={2.5} />
            {h.l ? (
              <MathText
                s={h.l}
                x={p[0] + (h.pos === "w" ? -24 : h.pos === "e" ? 24 : 0)}
                y={p[1] + (h.pos === "s" ? 26 : h.pos === "w" || h.pos === "e" ? 0 : -26)}
                size={19}
                fill="#233446"
              />
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}
