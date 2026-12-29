import { useRef, type ReactNode } from "react";

export type P = [number, number];
const MATH = "KaTeX_Math, 'Times New Roman', serif";
const NUM = "KaTeX_Main, 'Times New Roman', serif";
const AR = "'IBM Plex Sans Arabic', sans-serif";
const INK = "var(--ink)";
const DEEP = "var(--accent-deep)";
const SOFT = "var(--accent-soft)";
const COLORS = ["var(--accent)", "var(--accent2)", "var(--shade)", "#f6c453", "var(--accent-line)"];

function Tx({
  x, y, t, size = 15, anchor = "middle", italic, fill = INK, family, weight,
}: {
  x: number; y: number; t: string; size?: number; anchor?: "start" | "middle" | "end";
  italic?: boolean; fill?: string; family?: string; weight?: number;
}) {
  return (
    <text
      x={x} y={y} fontSize={size} textAnchor={anchor} fill={fill}
      dominantBaseline="central"
      fontFamily={family || (italic ? MATH : NUM)}
      fontStyle={italic ? "italic" : "normal"}
      fontWeight={weight}
      style={{ direction: "ltr", unicodeBidi: "isolate", pointerEvents: "none" }}
    >
      {t}
    </text>
  );
}

/* ------------------------------------------------------------------ */
/* رباعي (مستطيل / مربع / مركّب) مع قطرين وعلامات                       */
/* ------------------------------------------------------------------ */
export interface QuadProps {
  pts: P[];
  names: string[];
  center?: string;
  diag?: boolean;
  edgeLabels?: (string | undefined)[];
  diagLabels?: (string | undefined)[];
  rightAt?: number[];
  centerRight?: boolean;
  ticks?: number[];
  extra?: Record<string, P>;
  segs?: [string, string][];
  extraRight?: { at: string; a: string; b: string }[];
  fill?: string;
  note?: ReactNode;
  vb?: string;
}

const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
const len = (a: P) => Math.hypot(a[0], a[1]) || 1;
const unit = (a: P): P => [a[0] / len(a), a[1] / len(a)];
const add = (a: P, b: P, k = 1): P => [a[0] + b[0] * k, a[1] + b[1] * k];

export function QuadFig(p: QuadProps) {
  const { pts, names } = p;
  const c: P = [
    pts.reduce((s, q) => s + q[0], 0) / 4,
    pts.reduce((s, q) => s + q[1], 0) / 4,
  ];
  const dict: Record<string, P> = { ...(p.extra || {}) };
  names.forEach((n, i) => (dict[n] = pts[i]));
  if (p.center) dict[p.center] = c;
  const rm = (v: P, a: P, b: P, k = 12) => {
    const u1 = unit(sub(a, v)), u2 = unit(sub(b, v));
    const p1 = add(v, u1, k), p3 = add(v, u2, k), p2 = add(p1, u2, k);
    return `M${p1[0]} ${p1[1]}L${p2[0]} ${p2[1]}L${p3[0]} ${p3[1]}`;
  };
  return (
    <svg className="fig" viewBox={p.vb || "0 0 380 262"} style={{ direction: "ltr" }} role="img" aria-label="شكل هندسي">
      <polygon
        points={pts.map((q) => q.join(",")).join(" ")}
        fill={p.fill || SOFT} stroke={DEEP} strokeWidth={2.6} strokeLinejoin="round"
      />
      {p.diag && (
        <>
          <line x1={pts[0][0]} y1={pts[0][1]} x2={pts[2][0]} y2={pts[2][1]} stroke="var(--accent2)" strokeWidth={2} />
          <line x1={pts[1][0]} y1={pts[1][1]} x2={pts[3][0]} y2={pts[3][1]} stroke="var(--accent2)" strokeWidth={2} />
        </>
      )}
      {(p.segs || []).map(([a, b], i) => (
        <line key={i} x1={dict[a][0]} y1={dict[a][1]} x2={dict[b][0]} y2={dict[b][1]}
          stroke="var(--accent2)" strokeWidth={2.2} strokeDasharray="6 4" />
      ))}
      {(p.rightAt || []).map((i) => (
        <path key={i} d={rm(pts[i], pts[(i + 1) % 4], pts[(i + 3) % 4])} fill="none" stroke={DEEP} strokeWidth={1.6} />
      ))}
      {(p.extraRight || []).map((r, i) => (
        <path key={i} d={rm(dict[r.at], dict[r.a], dict[r.b], 10)} fill="none" stroke={DEEP} strokeWidth={1.6} />
      ))}
      {p.centerRight && p.center && (
        <path d={rm(c, pts[0], pts[1], 11)} fill="none" stroke={DEEP} strokeWidth={1.6} />
      )}
      {(p.ticks || []).map((i) => {
        const a = pts[i], b = pts[(i + 1) % 4];
        const m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const d = unit(sub(b, a)), n: P = [-d[1], d[0]];
        return <line key={i} x1={m[0] - n[0] * 6} y1={m[1] - n[1] * 6} x2={m[0] + n[0] * 6} y2={m[1] + n[1] * 6} stroke={DEEP} strokeWidth={2.4} />;
      })}
      {names.map((n, i) => {
        const o = unit(sub(pts[i], c));
        const q = add(pts[i], o, 17);
        return (
          <g key={n}>
            <circle cx={pts[i][0]} cy={pts[i][1]} r={3.6} fill={DEEP} />
            <Tx x={q[0]} y={q[1]} t={n} italic size={17} fill={DEEP} weight={700} />
          </g>
        );
      })}
      {Object.entries(p.extra || {}).map(([n, q]) => (
        <g key={n}>
          <circle cx={q[0]} cy={q[1]} r={3.6} fill={DEEP} />
          <Tx x={q[0]} y={q[1] + (q[1] < c[1] ? -17 : 17)} t={n} italic size={17} fill={DEEP} weight={700} />
        </g>
      ))}
      {p.center && (
        <g>
          <circle cx={c[0]} cy={c[1]} r={3.6} fill={DEEP} />
          <Tx x={c[0] + 4} y={c[1] + 15} t={p.center} italic size={17} fill={DEEP} weight={700} />
        </g>
      )}
      {(p.edgeLabels || []).map((t, i) => {
        if (!t) return null;
        const a = pts[i], b = pts[(i + 1) % 4];
        const m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const o = unit(sub(m, c));
        const q = add(m, o, 20);
        return <Tx key={i} x={q[0]} y={q[1]} t={t} size={14} fill={INK} />;
      })}
      {(p.diagLabels || []).map((t, i) => {
        if (!t) return null;
        const a = pts[i], b = pts[i + 2];
        const m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const d = unit(sub(b, a)), n: P = [-d[1], d[0]];
        const q = add(add(a, sub(b, a), 0.28), n, i ? -13 : 13);
        return <Tx key={i} x={q[0] + (m[0] - m[0])} y={q[1]} t={t} size={13} fill="var(--accent-deep)" />;
      })}
      {p.note}
    </svg>
  );
}

export const rectPts = (x: number, y: number, w: number, h: number): P[] => [
  [x, y], [x + w, y], [x + w, y + h], [x, y + h],
];
export const diamondPts = (cx: number, cy: number, r: number): P[] => [
  [cx, cy - r], [cx + r, cy], [cx, cy + r], [cx - r, cy],
];

/* ------------------------------------------------------------------ */
/* شبكة المئة                                                          */
/* ------------------------------------------------------------------ */
export function HundredGrid({
  sel, onChange, readonlyCount, cols = 10, rows = 10,
}: {
  sel?: Set<number>; onChange?: (s: Set<number>) => void; readonlyCount?: number; cols?: number; rows?: number;
}) {
  const mode = useRef<boolean | null>(null);
  const cell = 30;
  const filled = (i: number) => (readonlyCount !== undefined ? i < readonlyCount : sel?.has(i));
  const apply = (i: number, v: boolean) => {
    if (!onChange || !sel) return;
    const n = new Set(sel);
    if (v) n.add(i); else n.delete(i);
    onChange(n);
  };
  return (
    <svg
      className="fig" viewBox={`0 0 ${cols * cell + 8} ${rows * cell + 8}`} style={{ direction: "ltr", touchAction: "none", maxWidth: 360 }}
      onPointerUp={() => (mode.current = null)} onPointerLeave={() => (mode.current = null)}
      role="img" aria-label="شبكة من مئة مربع"
    >
      {Array.from({ length: cols * rows }, (_, i) => {
        const x = 4 + (i % cols) * cell, y = 4 + Math.floor(i / cols) * cell;
        return (
          <rect
            key={i} x={x} y={y} width={cell} height={cell} rx={3}
            fill={filled(i) ? "var(--shade)" : "#fff"} stroke="var(--accent-line)" strokeWidth={1.4}
            style={{ cursor: onChange ? "pointer" : "default" }}
            onPointerDown={() => { if (!onChange) return; mode.current = !filled(i); apply(i, mode.current); }}
            onPointerEnter={(e) => { if (onChange && mode.current !== null && e.buttons === 1) apply(i, mode.current); }}
          />
        );
      })}
      <rect x={4} y={4} width={cols * cell} height={rows * cell} fill="none" stroke={DEEP} strokeWidth={2.4} rx={3} pointerEvents="none" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* شبكة نقاط: أكمل المستطيل                                             */
/* ------------------------------------------------------------------ */
export function DotGrid({
  cols, rows, given, pick, onPick, showRect, answer,
}: {
  cols: number; rows: number; given: { n: string; x: number; y: number }[];
  pick?: string; onPick?: (v: string) => void; showRect?: boolean; answer?: [number, number];
}) {
  const s = 44, ox = 36, oy = 24;
  const X = (x: number) => ox + x * s, Y = (y: number) => oy + (rows - 1 - y) * s;
  const d = (pick || "").split(",").map(Number);
  const D: [number, number] | null = answer || (d.length === 2 && !d.some(isNaN) ? [d[0], d[1]] : null);
  const poly = D ? [...given, { n: "D", x: D[0], y: D[1] }] : given;
  return (
    <svg className="fig" viewBox={`0 0 ${ox * 2 + (cols - 1) * s} ${oy * 2 + (rows - 1) * s}`} style={{ direction: "ltr", maxWidth: 400 }} role="img" aria-label="شبكة نقاط">
      {showRect !== false && (
        <polyline
          points={poly.map((q) => `${X(q.x)},${Y(q.y)}`).join(" ") + (D ? ` ${X(poly[0].x)},${Y(poly[0].y)}` : "")}
          fill={D ? SOFT : "none"} stroke={DEEP} strokeWidth={2.6} strokeLinejoin="round" strokeDasharray={D ? undefined : undefined}
        />
      )}
      {Array.from({ length: cols * rows }, (_, i) => {
        const x = i % cols, y = Math.floor(i / cols);
        return (
          <g key={i}>
            <circle cx={X(x)} cy={Y(y)} r={3.2} fill="var(--accent-line)" />
            {onPick && (
              <circle cx={X(x)} cy={Y(y)} r={s / 2 - 4} fill="transparent" style={{ cursor: "pointer" }}
                onClick={() => onPick(`${x},${y}`)} className="hit" />
            )}
          </g>
        );
      })}
      {given.map((g) => (
        <g key={g.n}>
          <circle cx={X(g.x)} cy={Y(g.y)} r={6} fill={DEEP} />
          <Tx x={X(g.x) + (g.x === 0 ? -14 : 14)} y={Y(g.y) + (g.y === 0 ? 15 : -14)} t={g.n} italic size={18} fill={DEEP} weight={700} />
        </g>
      ))}
      {D && (
        <g>
          <circle cx={X(D[0])} cy={Y(D[1])} r={7} fill="var(--accent2)" stroke="#fff" strokeWidth={2} />
          <Tx x={X(D[0]) + 14} y={Y(D[1]) - 14} t="D" italic size={18} fill="var(--accent2)" weight={700} />
        </g>
      )}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* مستقيم عددي                                                         */
/* ------------------------------------------------------------------ */
export function NumLine({
  ticks = 10, labelAll, points = [], pick, onPick, max = 1, fmt,
}: {
  ticks?: number; labelAll?: boolean; points?: { i: number; n: string }[];
  pick?: string; onPick?: (v: string) => void; max?: number; fmt?: (v: number) => string;
}) {
  const W = 520, x0 = 30, x1 = W - 30, step = (x1 - x0) / ticks;
  const f = fmt || ((v: number) => String(+v.toFixed(3)));
  return (
    <svg className="fig" viewBox={`0 0 ${W} 120`} style={{ direction: "ltr", maxWidth: 560 }} role="img" aria-label="مستقيم عددي">
      <line x1={x0 - 14} y1={60} x2={x1 + 16} y2={60} stroke={DEEP} strokeWidth={3} strokeLinecap="round" />
      <path d={`M${x1 + 6} 53L${x1 + 17} 60L${x1 + 6} 67`} fill="none" stroke={DEEP} strokeWidth={3} strokeLinecap="round" />
      {Array.from({ length: ticks + 1 }, (_, i) => {
        const x = x0 + i * step;
        const show = labelAll || i === 0 || i === ticks || (ticks % 2 === 0 && i === ticks / 2);
        return (
          <g key={i}>
            <line x1={x} y1={i % 5 === 0 ? 48 : 52} x2={x} y2={i % 5 === 0 ? 72 : 68} stroke={DEEP} strokeWidth={2} />
            {show && <Tx x={x} y={90} t={f((i / ticks) * max)} size={14} />}
            {onPick && <circle cx={x} cy={60} r={Math.min(15, step / 2)} fill={pick === String(i) ? "var(--shade)" : "transparent"} fillOpacity={pick === String(i) ? 0.85 : 1}
              className="hit" style={{ cursor: "pointer" }} onClick={() => onPick(String(i))} />}
          </g>
        );
      })}
      {pick && onPick && (
        <g><circle cx={x0 + +pick * step} cy={60} r={7} fill="var(--shade)" stroke="#fff" strokeWidth={2} />
          <Tx x={x0 + +pick * step} y={32} t="★" size={16} fill="var(--accent-deep)" family={AR} /></g>
      )}
      {points.map((p) => (
        <g key={p.n}>
          <circle cx={x0 + p.i * step} cy={60} r={7} fill="var(--accent2)" stroke="#fff" strokeWidth={2} />
          <Tx x={x0 + p.i * step} y={30} t={p.n} italic size={19} fill="var(--accent-deep)" weight={700} />
          <line x1={x0 + p.i * step} y1={38} x2={x0 + p.i * step} y2={52} stroke="var(--accent2)" strokeWidth={1.5} strokeDasharray="3 3" />
        </g>
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* شريط أجزاء / دوائر مقسومة                                            */
/* ------------------------------------------------------------------ */
export function PartsStrip({
  parts, sel, onChange, count,
}: { parts: number; sel?: Set<number>; onChange?: (s: Set<number>) => void; count?: number }) {
  const W = 480, w = (W - 8) / parts;
  const on = (i: number) => (count !== undefined ? i < count : sel?.has(i));
  return (
    <svg className="fig" viewBox={`0 0 ${W} 96`} style={{ direction: "ltr", maxWidth: 520 }} role="img" aria-label="شريط مقسوم إلى أجزاء متساوية">
      {Array.from({ length: parts }, (_, i) => (
        <rect key={i} x={4 + i * w} y={20} width={w} height={56} rx={4}
          fill={on(i) ? "var(--shade)" : "#fff"} stroke={DEEP} strokeWidth={2}
          style={{ cursor: onChange ? "pointer" : "default" }}
          onClick={() => { if (!onChange || !sel) return; const n = new Set(sel); n.has(i) ? n.delete(i) : n.add(i); onChange(n); }} />
      ))}
    </svg>
  );
}

export function PartsCircles({
  circles, parts, sel, onChange, count, size = 120,
}: { circles: number; parts: number; sel?: Set<number>; onChange?: (s: Set<number>) => void; count?: number; size?: number }) {
  const r = size / 2 - 6, W = circles * (size + 16);
  const on = (i: number) => (count !== undefined ? i < count : sel?.has(i));
  return (
    <svg className="fig" viewBox={`0 0 ${W} ${size + 12}`} style={{ direction: "ltr", maxWidth: 140 * circles + 60 }} role="img" aria-label="دوائر مقسومة إلى أجزاء متساوية">
      {Array.from({ length: circles }, (_, c) => {
        const cx = 8 + c * (size + 16) + size / 2, cy = 6 + size / 2;
        return Array.from({ length: parts }, (_, k) => {
          const i = c * parts + k;
          const a0 = (k / parts) * Math.PI * 2 - Math.PI / 2, a1 = ((k + 1) / parts) * Math.PI * 2 - Math.PI / 2;
          const d = `M${cx} ${cy}L${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)}A${r} ${r} 0 ${parts === 1 ? 1 : 0} 1 ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)}Z`;
          return (
            <path key={i} d={d} fill={on(i) ? "var(--shade)" : "#fff"} stroke={DEEP} strokeWidth={2} strokeLinejoin="round"
              style={{ cursor: onChange ? "pointer" : "default" }}
              onClick={() => { if (!onChange || !sel) return; const n = new Set(sel); n.has(i) ? n.delete(i) : n.add(i); onChange(n); }} />
          );
        });
      })}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* أعمدة بيانية                                                         */
/* ------------------------------------------------------------------ */
export interface Bar { label: string; value: number; hide?: boolean }
export function BarChart({
  data, max, step, horizontal, fmt, unit,
}: { data: Bar[]; max: number; step: number; horizontal?: boolean; fmt?: (v: number) => string; unit?: string }) {
  const f = fmt || ((v: number) => String(v));
  const W = 440, H = 280, L = horizontal ? 86 : 54, B = horizontal ? 34 : 44, T = 22, R = 20;
  const n = data.length, lines = Math.round(max / step);
  if (!horizontal) {
    const bw = (W - L - R) / n;
    const Y = (v: number) => H - B - (v / max) * (H - B - T);
    return (
      <svg className="fig" viewBox={`0 0 ${W} ${H}`} style={{ direction: "ltr", maxWidth: 480 }} role="img" aria-label="تمثيل بالأعمدة">
        {Array.from({ length: lines + 1 }, (_, i) => (
          <g key={i}>
            <line x1={L} x2={W - R} y1={Y(i * step)} y2={Y(i * step)} stroke="var(--line)" strokeWidth={1.2} />
            <Tx x={L - 8} y={Y(i * step)} t={f(i * step)} size={11.5} anchor="end" />
          </g>
        ))}
        <line x1={L} x2={L} y1={T - 6} y2={H - B} stroke={DEEP} strokeWidth={2} />
        <line x1={L} x2={W - R} y1={H - B} y2={H - B} stroke={DEEP} strokeWidth={2} />
        {unit && <Tx x={L + 4} y={8} t={unit} size={12} anchor="start" family={AR} fill="var(--ink-2)" />}
        {data.map((d, i) => {
          const x = L + i * bw + bw * 0.18, w = bw * 0.64;
          return (
            <g key={i}>
              <rect x={x} y={Y(d.value)} width={w} height={H - B - Y(d.value)} rx={5} fill={COLORS[i % COLORS.length]} opacity={0.92} />
              <Tx x={x + w / 2} y={Y(d.value) - 11} t={d.hide ? "؟" : f(d.value)} size={d.hide ? 16 : 13} weight={700} family={d.hide ? AR : undefined} fill={d.hide ? "var(--accent-deep)" : INK} />
              <Tx x={x + w / 2} y={H - B + 17} t={d.label} size={12.5} family={AR} />
            </g>
          );
        })}
      </svg>
    );
  }
  const bh = (H - B - T) / n;
  const X = (v: number) => L + (v / max) * (W - L - R);
  return (
    <svg className="fig" viewBox={`0 0 ${W} ${H}`} style={{ direction: "ltr", maxWidth: 480 }} role="img" aria-label="تمثيل بالأعمدة الأفقية">
      {Array.from({ length: lines + 1 }, (_, i) => (
        <g key={i}>
          <line y1={T} y2={H - B} x1={X(i * step)} x2={X(i * step)} stroke="var(--line)" strokeWidth={1.2} />
          <Tx x={X(i * step)} y={H - B + 14} t={f(i * step)} size={11.5} />
        </g>
      ))}
      <line x1={L} x2={L} y1={T} y2={H - B} stroke={DEEP} strokeWidth={2} />
      <line x1={L} x2={W - R} y1={H - B} y2={H - B} stroke={DEEP} strokeWidth={2} />
      {unit && <Tx x={W - R} y={H - 6} t={unit} size={12} anchor="end" family={AR} fill="var(--ink-2)" />}
      {data.map((d, i) => {
        const y = T + i * bh + bh * 0.2, h = bh * 0.6;
        return (
          <g key={i}>
            <rect x={L} y={y} width={X(d.value) - L} height={h} rx={5} fill={COLORS[i % COLORS.length]} opacity={0.92} />
            <Tx x={X(d.value) + 8} y={y + h / 2} t={d.hide ? "؟" : f(d.value)} size={d.hide ? 16 : 13} anchor="start" weight={700} family={d.hide ? AR : undefined} fill={d.hide ? "var(--accent-deep)" : INK} />
            <Tx x={L - 8} y={y + h / 2} t={d.label} size={12.5} anchor="end" family={AR} />
          </g>
        );
      })}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* دائرة مقسومة (قطاعات)                                               */
/* ------------------------------------------------------------------ */
export function PieChart({ slices, total }: { slices: { label: string; parts: number }[]; total: number }) {
  const cx = 150, cy = 130, r = 100;
  let k = 0;
  const arcs = slices.map((s, idx) => {
    const a0 = (k / total) * Math.PI * 2 - Math.PI / 2;
    k += s.parts;
    const a1 = (k / total) * Math.PI * 2 - Math.PI / 2;
    const large = s.parts / total > 0.5 ? 1 : 0;
    const d = `M${cx} ${cy}L${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)}A${r} ${r} 0 ${large} 1 ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)}Z`;
    return { d, color: COLORS[idx % COLORS.length], s };
  });
  const lines = Array.from({ length: total }, (_, i) => {
    const a = (i / total) * Math.PI * 2 - Math.PI / 2;
    return <line key={i} x1={cx} y1={cy} x2={cx + r * Math.cos(a)} y2={cy + r * Math.sin(a)} stroke="#fff" strokeWidth={1.6} />;
  });
  return (
    <svg className="fig" viewBox="0 0 430 260" style={{ direction: "ltr", maxWidth: 460 }} role="img" aria-label="دائرة مقسومة إلى قطاعات متساوية">
      {arcs.map((a, i) => <path key={i} d={a.d} fill={a.color} stroke="#fff" strokeWidth={2} />)}
      {lines}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={DEEP} strokeWidth={2.4} />
      {slices.map((s, i) => (
        <g key={i} transform={`translate(285 ${52 + i * 40})`}>
          <rect width={22} height={22} rx={6} fill={COLORS[i % COLORS.length]} />
          <Tx x={32} y={11} t={s.label} size={14} anchor="start" family={AR} />
        </g>
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* لوح ماكارون ١٠×١٠                                                    */
/* ------------------------------------------------------------------ */
export function MacaronGrid({ counts, names }: { counts: number[]; names: string[] }) {
  const flat: number[] = [];
  counts.forEach((c, i) => flat.push(...Array(c).fill(i)));
  return (
    <svg className="fig" viewBox="0 0 470 330" style={{ direction: "ltr", maxWidth: 500 }} role="img" aria-label="صينية ماكارون من مئة قطعة">
      <rect x={4} y={4} width={312} height={312} rx={14} fill="#fff" stroke={DEEP} strokeWidth={2.4} />
      {Array.from({ length: 100 }, (_, i) => {
        const x = 20 + (i % 10) * 30, y = 20 + Math.floor(i / 10) * 30;
        const c = COLORS[flat[i] % COLORS.length];
        return (
          <g key={i}>
            <ellipse cx={x + 12} cy={y + 12} rx={12} ry={10} fill={c} />
            <rect x={x + 1} y={y + 10} width={22} height={4} rx={2} fill="#fff" opacity={0.8} />
          </g>
        );
      })}
      {names.map((n, i) => (
        <g key={i} transform={`translate(335 ${60 + i * 46})`}>
          <ellipse cx={12} cy={12} rx={12} ry={10} fill={COLORS[i % COLORS.length]} />
          <rect x={1} y={10} width={22} height={4} rx={2} fill="#fff" opacity={0.8} />
          <Tx x={32} y={12} t={n} size={14} anchor="start" family={AR} />
        </g>
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* مربع مبلّط n×n                                                       */
/* ------------------------------------------------------------------ */
export function TileSquare({ n, side, big }: { n: number; side: string; big: string }) {
  const s = 190 / n, x0 = 70, y0 = 30;
  return (
    <svg className="fig" viewBox="0 0 330 270" style={{ direction: "ltr", maxWidth: 360 }} role="img" aria-label="مربع مكوّن من مربعات صغيرة متطابقة">
      {Array.from({ length: n * n }, (_, i) => (
        <rect key={i} x={x0 + (i % n) * s} y={y0 + Math.floor(i / n) * s} width={s} height={s}
          fill={(Math.floor(i / n) + (i % n)) % 2 ? "var(--accent-soft)" : "#fff"} stroke={DEEP} strokeWidth={1.8} />
      ))}
      <rect x={x0} y={y0} width={190} height={190} fill="none" stroke={DEEP} strokeWidth={3} />
      <line x1={x0} y1={y0 + 190 + 22} x2={x0 + s} y2={y0 + 190 + 22} stroke="var(--accent2)" strokeWidth={3} />
      <Tx x={x0 + s / 2} y={y0 + 190 + 40} t={side} size={14} />
      <line x1={x0 - 22} y1={y0} x2={x0 - 22} y2={y0 + 190} stroke="var(--accent2)" strokeWidth={3} />
      <Tx x={x0 - 40} y={y0 + 95} t={big} size={14} />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* أربعة أشكال رباعية للفرز                                              */
/* ------------------------------------------------------------------ */
export function ShapesFour() {
  const shapes: { pts: P[]; right: boolean; ticks: boolean }[] = [
    { pts: [[10, 20], [110, 20], [110, 70], [10, 70]], right: true, ticks: false },
    { pts: [[10, 15], [80, 15], [80, 85], [10, 85]], right: true, ticks: true },
    { pts: [[40, 12], [105, 50], [40, 88], [-25, 50]], right: false, ticks: true },
    { pts: [[45, 10], [95, 60], [45, 110], [-5, 60]], right: true, ticks: true },
  ];
  const off = [[20, 10], [200, 10], [50, 140], [230, 140]];
  const m = (v: P, a: P, b: P) => {
    const u1 = unit(sub(a, v)), u2 = unit(sub(b, v));
    const p1 = add(v, u1, 11), p3 = add(v, u2, 11), p2 = add(p1, u2, 11);
    return `M${p1[0]} ${p1[1]}L${p2[0]} ${p2[1]}L${p3[0]} ${p3[1]}`;
  };
  return (
    <svg className="fig" viewBox="0 0 400 270" style={{ direction: "ltr", maxWidth: 440 }} role="img" aria-label="أربعة أشكال رباعية مرقمة">
      {shapes.map((s, i) => {
        const [ox, oy] = off[i];
        const q = s.pts.map(([x, y]) => [x + ox, y + oy] as P);
        return (
          <g key={i}>
            <polygon points={q.map((v) => v.join(",")).join(" ")} fill={SOFT} stroke={DEEP} strokeWidth={2.4} strokeLinejoin="round" />
            {s.right && q.map((v, k) => <path key={k} d={m(v, q[(k + 1) % 4], q[(k + 3) % 4])} fill="none" stroke={DEEP} strokeWidth={1.5} />)}
            {s.ticks && q.map((a, k) => {
              const b = q[(k + 1) % 4];
              const mm: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
              const d = unit(sub(b, a)), n: P = [-d[1], d[0]];
              return <line key={k} x1={mm[0] - n[0] * 5} y1={mm[1] - n[1] * 5} x2={mm[0] + n[0] * 5} y2={mm[1] + n[1] * 5} stroke={DEEP} strokeWidth={2} />;
            })}
            <circle cx={ox + 140} cy={oy + 14} r={13} fill="var(--accent)" />
            <Tx x={ox + 140} y={oy + 14} t={String(i + 1)} size={15} fill="#fff" weight={700} />
          </g>
        );
      })}
    </svg>
  );
}

export function FigCard({ children, caption }: { children: ReactNode; caption?: string }) {
  return (
    <figure className="figcard">
      {children}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
