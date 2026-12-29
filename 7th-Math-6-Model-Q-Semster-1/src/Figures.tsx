import { useState, type ReactNode } from "react";
import type { Circle, Grid, Para, Pt } from "./exams";

/* ───────── أدوات ───────── */
type V = [number, number];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]];
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]];
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k];
const unit = (a: V): V => mul(a, 1 / (Math.hypot(...a) || 1));

export function Arc({ o, a, b, r = 22, label, color = "var(--accent)" }: { o: V; a: V; b: V; r?: number; label?: string; color?: string }) {
  const u = unit(sub(a, o));
  const v = unit(sub(b, o));
  const p = add(o, mul(u, r));
  const q = add(o, mul(v, r));
  const sweep = u[0] * v[1] - u[1] * v[0] > 0 ? 1 : 0;
  const m = add(o, mul(unit(add(u, v)), r + 17));
  return (
    <g>
      <path d={`M${o} L${p} A${r} ${r} 0 0 ${sweep} ${q} Z`} fill={color} fillOpacity=".25" stroke={color} strokeWidth="2" />
      {label && (
        <text x={m[0]} y={m[1] + 5} textAnchor="middle" className="fig-num">
          {label}
        </text>
      )}
    </g>
  );
}
export function Right({ o, a, b, s = 11 }: { o: V; a: V; b: V; s?: number }) {
  const u = mul(unit(sub(a, o)), s);
  const v = mul(unit(sub(b, o)), s);
  return <path d={`M${add(o, u)} L${add(add(o, u), v)} L${add(o, v)}`} fill="none" stroke="var(--fig-hi)" strokeWidth="1.8" />;
}
export function Dot({ p, label, dx = 0, dy = -12, hi }: { p: V; label?: string; dx?: number; dy?: number; hi?: boolean }) {
  return (
    <g>
      <circle cx={p[0]} cy={p[1]} r="4.5" fill={hi ? "var(--fig-hi)" : "var(--ink)"} stroke="white" strokeWidth="1.5" />
      {label && (
        <text x={p[0] + dx} y={p[1] + dy + 5} textAnchor="middle" className="fig-pt">
          {label}
        </text>
      )}
    </g>
  );
}
export function Frame({ w, h, children, className = "", onClick }: { w: number; h: number; children: ReactNode; className?: string; onClick?: (x: number, y: number) => void }) {
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      direction="ltr"
      className={"diagram " + className}
      onClick={
        onClick
          ? (e) => {
              const r = e.currentTarget.getBoundingClientRect();
              onClick(((e.clientX - r.left) * w) / r.width, ((e.clientY - r.top) * h) / r.height);
            }
          : undefined
      }
    >
      {children}
    </svg>
  );
}

/* ───────── الشبكة التفاعلية ───────── */
const C = 38;
const G = (p: Pt): V => [28 + p[0] * C, 328 - p[1] * C];

export function GridFigure({
  grid,
  keys,
  value,
  set,
  showGiven = true,
  solution,
  find,
}: {
  grid: Grid;
  keys?: string[];
  value?: Record<string, Pt>;
  set?: (v: Record<string, Pt>) => void;
  showGiven?: boolean;
  solution?: Record<string, Pt>;
  find?: Record<string, Pt>;
}) {
  const [sel, setSel] = useState(keys?.[0] ?? "");
  const placed: Record<string, Pt> = { ...(showGiven ? grid.given : {}), ...value, ...solution };
  const active = keys?.includes(sel) ? sel : keys?.[0];
  const mid: Pt | null =
    showGiven && find && Object.keys(find).length === 1
      ? [(grid.given.B[0] + grid.given.C[0]) / 2, (grid.given.B[1] + grid.given.C[1]) / 2]
      : null;
  const lines = solution ? [...grid.lines, ...grid.solved] : grid.lines;

  return (
    <div>
      {set && keys && (
        <div className="row pick-row">
          <small>اختر النقطة ثم انقر موضعها:</small>
          <span className="row" dir="ltr">
            {keys.map((k) => (
              <button type="button" key={k} className={active === k ? "selected" : ""} onClick={() => setSel(k)}>
                {k}
                {value?.[k] ? " ✓" : ""}
              </button>
            ))}
          </span>
          <button type="button" onClick={() => set({})}>
            مسح
          </button>
        </div>
      )}
      <Frame
        w={430}
        h={356}
        className={"paper " + (set ? "clickable" : "")}
        onClick={
          set && active && keys
            ? (px, py) => {
                const x = Math.round((px - 28) / C);
                const y = Math.round((328 - py) / C);
                if (x < 0 || x > 10 || y < 0 || y > 8) return;
                set({ ...value, [active]: [x, y] });
                setSel(keys[(keys.indexOf(active) + 1) % keys.length]);
              }
            : undefined
        }
      >
        {Array.from({ length: 11 }, (_, i) => (
          <g key={i}>
            <path d={`M${G([i, 0])} L${G([i, 8])}`} className="grid-line" />
            <text x={G([i, 0])[0]} y={346} textAnchor="middle" className="fig-num">
              {i}
            </text>
            {i < 9 && (
              <>
                <path d={`M${G([0, i])} L${G([10, i])}`} className="grid-line" />
                {i > 0 && (
                  <text x={14} y={G([0, i])[1] + 5} textAnchor="middle" className="fig-num">
                    {i}
                  </text>
                )}
              </>
            )}
          </g>
        ))}
        <path d={`M28 10 V328 H420`} stroke="var(--ink)" strokeWidth="1.8" fill="none" />
        {lines.map(([a, b]) =>
          placed[a] && placed[b] ? (
            <path
              key={a + b}
              d={`M${G(placed[a])} L${G(placed[b])}`}
              stroke={placed[a] && grid.given[a] && grid.given[b] ? "var(--blue)" : "var(--accent)"}
              strokeWidth="3"
              strokeDasharray={grid.given[a] && grid.given[b] ? undefined : "7 5"}
              strokeLinecap="round"
            />
          ) : null,
        )}
        {mid && <Dot p={G(mid)} label="M" dx={14} />}
        {Object.entries(placed).map(([k, p]) => (
          <Dot key={k} p={G(p)} label={k} dx={-11} hi={!grid.given[k]} />
        ))}
      </Frame>
    </div>
  );
}

/* ───────── متوازي الأضلاع ───────── */
export function ParaFigure({ p, variant, solved }: { p: Para; variant: "both" | "per" | "area"; solved?: boolean }) {
  const [P, Q, R, S] = p.n;
  const sin = Math.sqrt(1 - p.cos * p.cos);
  const k = Math.min(300 / (p.b + p.s * p.cos), 180 / (p.s * sin));
  const flip = p.mirror ? -1 : 1;
  const H = p.s * sin * k;
  const width = (p.b + p.s * p.cos) * k;
  const x0 = p.mirror ? 230 + width / 2 : 230 - width / 2;
  const base = H + 45;
  const at = (x: number, y: number): V => [x0 + flip * x * k, base - y * k];
  const s = at(0, 0);
  const r = at(p.b, 0);
  const top = at(p.s * p.cos, p.s * sin);
  const q = at(p.b + p.s * p.cos, p.s * sin);
  const m = at(p.s * p.cos, 0);
  const t = p.s - p.b * p.cos;
  const g = at(p.b + t * p.cos, t * sin);
  const e = p.cond === "corr" ? at(p.b * 1.24, 0) : p.cond === "alt" ? at(p.b - p.s * 0.3 * p.cos, -p.s * 0.3 * sin) : null;
  const length = (a: V, b: V, label: string, off: V) => (
    <text x={(a[0] + b[0]) / 2 + off[0] * flip} y={(a[1] + b[1]) / 2 + off[1]} textAnchor="middle" className="fig-len">
      {label}
    </text>
  );
  const hgt = base + (p.cond === "alt" ? p.s * 0.3 * sin * k : 0) + 45;
  return (
    <Frame w={460} h={hgt} className="paper">
      <path d={`M${s} L${r} L${q} L${top} Z`} fill="var(--tint)" stroke="var(--blue)" strokeWidth="3" strokeLinejoin="round" />
      <path d={`M${s} L${q}`} stroke="var(--blue)" strokeWidth="1.4" strokeDasharray="3 5" />
      {e && <path d={`M${r} L${e}`} stroke="var(--blue)" strokeWidth="3" strokeLinecap="round" />}
      <path d={`M${top} L${m} M${top} L${g}`} stroke="var(--fig-hi)" strokeWidth="2" strokeDasharray="7 4" />
      <Arc o={s} a={r} b={top} />
      {p.cond === "supp" && <Arc o={r} a={s} b={q} color="var(--fig-hi)" />}
      {p.cond === "corr" && e && <Arc o={r} a={e} b={q} />}
      {p.cond === "alt" && e && <Arc o={r} a={s} b={e} />}
      <Right o={m} a={top} b={r} />
      <Right o={g} a={top} b={q} />
      <Dot p={top} label={P} />
      <Dot p={q} label={Q} />
      <Dot p={r} label={R} dx={14 * flip} dy={p.cond === "corr" ? 16 : 8} />
      <Dot p={s} label={S} dx={-13 * flip} dy={10} />
      <Dot p={m} label={p.feet[0]} dy={16} hi />
      <Dot p={g} label={p.feet[1]} dx={15 * flip} dy={2} hi />
      {e && p.ext && <Dot p={e} label={p.ext} dx={13 * flip} dy={2} />}
      {length(top, m, String(p.h1), [13, 14])}
      {(variant !== "area" || solved) && length(s, r, String(p.b), [p.b * k * 0.12, 26])}
      {(variant !== "per" || solved) && length(top, g, String(p.h2), [8, -8])}
      {solved && length(r, q, String(p.s), [24, 22])}
    </Frame>
  );
}

/* ───────── الدائرة ───────── */
export function CircleFigure({ c, solved }: { c: Circle; solved?: boolean }) {
  const O: V = [210, 170];
  const R = 125;
  const inner = (name: string) => (c.concentric && c.diam[1].includes(name) ? c.concentric : 1);
  const P = (name: string, k = inner(name)): V => {
    const a = (c.pts[name] * Math.PI) / 180;
    return [O[0] + R * k * Math.cos(a), O[1] - R * k * Math.sin(a)];
  };
  const names = Object.keys(c.pts);
  return (
    <Frame w={420} h={340} className="paper">
      <circle cx={O[0]} cy={O[1]} r={R} fill="var(--tint)" stroke="var(--blue)" strokeWidth="3" />
      {c.concentric && <circle cx={O[0]} cy={O[1]} r={R * c.concentric} fill="white" fillOpacity=".6" stroke="var(--accent)" strokeWidth="2.5" />}
      {c.wheel && (
        <g stroke="var(--line)" strokeWidth="1.5">
          {[0, 45, 90, 135].map((d) => (
            <path key={d} d={`M${O[0] - R} ${O[1]} h${2 * R}`} transform={`rotate(${d} ${O})`} />
          ))}
          <path d={`M${O} L${O[0] - 65} 335 M${O} L${O[0] + 65} 335`} strokeWidth="5" />
        </g>
      )}
      <path d={`M${names.map((k) => P(k)).join(" L")} Z`} fill={solved ? "var(--accent)" : "none"} fillOpacity=".14" stroke="var(--accent)" strokeWidth="2" strokeDasharray={solved ? undefined : "6 5"} />
      {c.diam.map(([a, b]) => (
        <path key={a} d={`M${P(a)} L${P(b)}`} stroke="var(--ink)" strokeWidth="2.4" />
      ))}
      {c.mark && (c.mark[2] === "90°" ? <Right o={O} a={P(c.mark[0])} b={P(c.mark[1])} s={15} /> : <Arc o={O} a={P(c.mark[0])} b={P(c.mark[1])} r={28} label={c.mark[2]} />)}
      {c.vmark && <Arc o={P(c.vmark[0])} a={O} b={P(c.vmark[1])} r={30} label={c.vmark[2]} color="var(--fig-hi)" />}
      <Dot p={O} label="O" dx={-16} dy={2} hi />
      {names.map((k) => {
        const p = P(k);
        const d = mul(unit(sub(p, O)), 19);
        return (
          <g key={k}>
            {c.wheel && <rect x={p[0] - 11} y={p[1] + 4} width="22" height="17" rx="6" fill="var(--accent)" />}
            <Dot p={p} label={k} dx={d[0]} dy={d[1]} />
          </g>
        );
      })}
    </Frame>
  );
}
