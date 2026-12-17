import { memo } from "react";
import type { FigSpec, Prim, Pt } from "../lib/geo";
import { len, polar, sub } from "../lib/geo";

export const S = 40;
const INK = "#2b2a4c";
const BASE = "#4c3d8f";

interface Props {
  spec: FigSpec;
  extra?: Prim[];
  pending?: Pt[];
  hover?: Pt | null;
  svgRef?: React.Ref<SVGSVGElement>;
  onClick?: (e: React.MouseEvent<SVGSVGElement>) => void;
  onMove?: (e: React.PointerEvent<SVGSVGElement>) => void;
  onLeave?: () => void;
  cursor?: string;
  maxW?: number;
  label?: string;
}

export const FigureSvg = memo(function FigureSvg({ spec, extra = [], pending = [], hover, svgRef, onClick, onMove, onLeave, cursor, maxW, label }: Props) {
  const { x0, y0, x1, y1 } = spec.view;
  const W = (x1 - x0) * S;
  const H = (y1 - y0) * S;
  const tx = (x: number) => (x - x0) * S;
  const ty = (y: number) => (y1 - y) * S;
  const P = (p: Pt) => `${tx(p[0]).toFixed(2)},${ty(p[1]).toFixed(2)}`;
  const diag = Math.hypot(x1 - x0, y1 - y0) * 2;

  const grid: React.ReactNode[] = [];
  if (spec.grid) {
    for (let x = Math.ceil(x0); x <= x1; x++) {
      if (spec.grid === "lines") grid.push(<line key={`gx${x}`} x1={tx(x)} y1={0} x2={tx(x)} y2={H} stroke="#e6e1f7" strokeWidth={1} />);
      for (let y = Math.ceil(y0); y <= y1; y++) {
        if (spec.grid === "dots") grid.push(<circle key={`g${x}_${y}`} cx={tx(x)} cy={ty(y)} r={1.8} fill="#cfc7ee" />);
        else if (x === Math.ceil(x0)) grid.push(<line key={`gy${y}`} x1={0} y1={ty(y)} x2={W} y2={ty(y)} stroke="#e6e1f7" strokeWidth={1} />);
      }
    }
  }
  const axes: React.ReactNode[] = [];
  if (spec.axes) {
    axes.push(<line key="ax" x1={tx(x0 + 0.2)} y1={ty(0)} x2={tx(x1 - 0.2)} y2={ty(0)} stroke={INK} strokeWidth={1.6} markerEnd="url(#arr)" />);
    axes.push(<line key="ay" x1={tx(0)} y1={ty(y0 + 0.2)} x2={tx(0)} y2={ty(y1 - 0.2)} stroke={INK} strokeWidth={1.6} markerEnd="url(#arr)" />);
    for (let x = Math.ceil(x0 + 0.6); x <= x1 - 0.6; x++)
      if (x !== 0) {
        axes.push(<line key={`tx${x}`} x1={tx(x)} y1={ty(0) - 4} x2={tx(x)} y2={ty(0) + 4} stroke={INK} />);
        axes.push(<text key={`lx${x}`} x={tx(x)} y={ty(0) + 18} className="fig-num" textAnchor="middle" fontSize={13}>{x}</text>);
      }
    for (let y = Math.ceil(y0 + 0.6); y <= y1 - 0.6; y++)
      if (y !== 0) {
        axes.push(<line key={`ty${y}`} x1={tx(0) - 4} y1={ty(y)} x2={tx(0) + 4} y2={ty(y)} stroke={INK} />);
        axes.push(<text key={`ly${y}`} x={tx(0) - 8} y={ty(y) + 4} className="fig-num" textAnchor="end" fontSize={13}>{y}</text>);
      }
    axes.push(<text key="O" x={tx(0) - 8} y={ty(0) + 16} className="fig-lab" textAnchor="end" fontSize={16}>O</text>);
    axes.push(<text key="X" x={tx(x1 - 0.2)} y={ty(0) - 8} className="fig-lab" textAnchor="end" fontSize={16}>x</text>);
    axes.push(<text key="Y" x={tx(0) + 10} y={ty(y1 - 0.25)} className="fig-lab" fontSize={16}>y</text>);
  }

  const draw = (prims: Prim[], pre: string) =>
    prims.map((p, i) => {
      const k = `${pre}${i}`;
      switch (p.t) {
        case "poly":
          return <polygon key={k} points={p.pts.map(P).join(" ")} fill={p.fill ?? "rgba(124,92,214,0.07)"} stroke={p.stroke ?? BASE} strokeWidth={2.4} strokeLinejoin="round" strokeDasharray={p.dash ? "6 5" : undefined} />;
        case "seg":
          return <line key={k} x1={tx(p.a[0])} y1={ty(p.a[1])} x2={tx(p.b[0])} y2={ty(p.b[1])} stroke={p.color ?? BASE} strokeWidth={p.w ?? 2.4} strokeLinecap="round" strokeDasharray={p.dash ? "6 5" : undefined} />;
        case "line":
        case "ray": {
          const d = sub(p.b, p.a);
          const L = len(d) || 1;
          const f = diag / L;
          const a: Pt = p.t === "line" ? [p.a[0] - d[0] * f, p.a[1] - d[1] * f] : p.a;
          const b: Pt = [p.a[0] + d[0] * f, p.a[1] + d[1] * f];
          return <line key={k} x1={tx(a[0])} y1={ty(a[1])} x2={tx(b[0])} y2={ty(b[1])} stroke={p.color ?? BASE} strokeWidth={2.2} strokeDasharray={p.t === "line" && "dash" in p && p.dash ? "6 5" : undefined} />;
        }
        case "arc": {
          const n = p.n ?? 1;
          const els: React.ReactNode[] = [];
          for (let j = 0; j < n; j++) {
            const r = p.r + j * 0.16;
            const s = polar(p.c, r, p.from);
            const e = polar(p.c, r, p.to);
            const large = (((p.to - p.from) % 360) + 360) % 360 > 180 ? 1 : 0;
            els.push(<path key={j} d={`M ${P(s)} A ${r * S} ${r * S} 0 ${large} 0 ${P(e)}`} fill="none" stroke={p.color ?? "#d9467f"} strokeWidth={2} />);
          }
          if (p.label) {
            const lp = polar(p.c, p.lr ?? p.r + 0.5, (p.from + p.to) / 2);
            els.push(<text key="l" x={tx(lp[0])} y={ty(lp[1]) + 5} textAnchor="middle" className="fig-num" fontSize={15} fill={p.color ?? "#b8326b"}>{p.label}</text>);
          }
          return <g key={k}>{els}</g>;
        }
        case "right": {
          const s = p.s ?? 0.45;
          const a = polar(p.c, s, p.d1);
          const b = polar(a, s, p.d2);
          const c = polar(p.c, s, p.d2);
          return <polyline key={k} points={`${P(a)} ${P(b)} ${P(c)}`} fill="none" stroke="#d9467f" strokeWidth={1.8} />;
        }
        case "tick": {
          const d = sub(p.b, p.a);
          const L = len(d) || 1;
          const u: Pt = [d[0] / L, d[1] / L];
          const nrm: Pt = [-u[1], u[0]];
          const m: Pt = [(p.a[0] + p.b[0]) / 2, (p.a[1] + p.b[1]) / 2];
          const els: React.ReactNode[] = [];
          for (let j = 0; j < p.n; j++) {
            const off = (j - (p.n - 1) / 2) * 0.2;
            const c: Pt = [m[0] + u[0] * off, m[1] + u[1] * off];
            els.push(<line key={j} x1={tx(c[0] - nrm[0] * 0.17)} y1={ty(c[1] - nrm[1] * 0.17)} x2={tx(c[0] + nrm[0] * 0.17)} y2={ty(c[1] + nrm[1] * 0.17)} stroke={p.color ?? "#d9467f"} strokeWidth={2.4} />);
          }
          return <g key={k}>{els}</g>;
        }
        case "center": {
          const c = p.color ?? "#d9467f";
          return (
            <g key={k}>
              <circle cx={tx(p.p[0])} cy={ty(p.p[1])} r={9} fill="rgba(255,255,255,0.8)" stroke={c} strokeWidth={2} />
              <path d={`M ${tx(p.p[0]) - 5} ${ty(p.p[1]) - 5} L ${tx(p.p[0]) + 5} ${ty(p.p[1]) + 5} M ${tx(p.p[0]) - 5} ${ty(p.p[1]) + 5} L ${tx(p.p[0]) + 5} ${ty(p.p[1]) - 5}`} stroke={c} strokeWidth={2} />
            </g>
          );
        }
        case "pt": {
          const d = p.d ?? [0.3, 0.3];
          return (
            <g key={k}>
              <circle cx={tx(p.p[0])} cy={ty(p.p[1])} r={4.6} fill={p.hollow ? "#fff" : (p.color ?? INK)} stroke={p.color ?? INK} strokeWidth={p.hollow ? 2 : 0} />
              {p.label && (
                <text x={tx(p.p[0] + d[0])} y={ty(p.p[1] + d[1]) + 5} textAnchor="middle" className="fig-lab" fontSize={18} fill={p.color ?? INK}>
                  {p.label}
                </text>
              )}
            </g>
          );
        }
        case "txt":
          return (
            <text key={k} x={tx(p.p[0])} y={ty(p.p[1]) + 5} textAnchor={p.anchor ?? "middle"} className={p.italic ? "fig-lab" : "fig-num"} fontSize={p.size ?? 16} fill={p.color ?? INK}>
              {p.s}
            </text>
          );
      }
    });

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${W} ${H}`}
      className="fig-svg"
      style={{ maxWidth: maxW ?? spec.maxW ?? 560, cursor }}
      role="img"
      aria-label={label ?? "رسم هندسي"}
      onClick={onClick}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      direction="ltr"
    >
      <defs>
        <marker id="arr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 z" fill={INK} />
        </marker>
      </defs>
      <rect x={0} y={0} width={W} height={H} rx={10} fill="#fff" />
      {grid}
      {axes}
      {draw(spec.prims, "b")}
      {draw(extra, "e")}
      {hover && <circle cx={tx(hover[0])} cy={ty(hover[1])} r={7} fill="none" stroke="#f59e0b" strokeWidth={2} strokeDasharray="3 3" />}
      {pending.map((p, i) => (
        <circle key={`pd${i}`} cx={tx(p[0])} cy={ty(p[1])} r={8} fill="rgba(245,158,11,0.25)" stroke="#f59e0b" strokeWidth={2.2} />
      ))}
    </svg>
  );
});
