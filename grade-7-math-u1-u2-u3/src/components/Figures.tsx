import { useRef } from "react";
import type { FigureId, PointValue } from "../lib/types";
import { K, RT } from "./Math";

/* ---------- deterministic geometry helpers ---------- */
const rad = (d: number) => (d * Math.PI) / 180;
/** point at math-angle theta (CCW, y-up) around (cx,cy) in screen coords */
const polar = (cx: number, cy: number, r: number, theta: number): [number, number] => [
  cx + r * Math.cos(rad(theta)),
  cy - r * Math.sin(rad(theta)),
];
function arcPath(cx: number, cy: number, r: number, a1: number, a2: number): string {
  const n = 16;
  let d = "";
  for (let i = 0; i <= n; i++) {
    const [x, y] = polar(cx, cy, r, a1 + ((a2 - a1) * i) / n);
    d += (i === 0 ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1);
  }
  return d;
}
function wedgePath(cx: number, cy: number, r: number, a1: number, a2: number): string {
  return `M${cx} ${cy}` + arcPath(cx, cy, r, a1, a2).slice(1).replace(/^/, "L") + "Z";
}
/** equality hash marks perpendicular to segment direction (screen dx,dy) */
function hashes(mx: number, my: number, dx: number, dy: number, count: number, color = "#1e3a5f") {
  const len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len;
  const px = -uy, py = ux;
  const els = [];
  for (let i = 0; i < count; i++) {
    const off = (i - (count - 1) / 2) * 6;
    const cx = mx + ux * off, cy = my + uy * off;
    els.push(
      <line key={i} x1={cx - px * 7} y1={cy - py * 7} x2={cx + px * 7} y2={cy + py * 7} stroke={color} strokeWidth={2} />
    );
  }
  return <g>{els}</g>;
}
/** parallel-direction chevrons (only used where parallelism is GIVEN) */
function chevrons(mx: number, my: number, dx: number, dy: number, count: number, color = "#1e3a5f") {
  const len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len;
  const px = -uy, py = ux;
  const els = [];
  for (let i = 0; i < count; i++) {
    const ox = mx - ux * i * 9, oy = my - uy * i * 9;
    const tipX = ox + ux * 8, tipY = oy + uy * 8;
    els.push(
      <polyline
        key={i}
        points={`${ox - ux * 2 + px * 6},${oy - uy * 2 + py * 6} ${tipX},${tipY} ${ox - ux * 2 - px * 6},${oy - uy * 2 - py * 6}`}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    );
  }
  return <g>{els}</g>;
}
function rightAngle(cx: number, cy: number, u: [number, number], v: [number, number], s = 13) {
  const p1 = [cx + u[0] * s, cy + u[1] * s];
  const p2 = [cx + u[0] * s + v[0] * s, cy + u[1] * s + v[1] * s];
  const p3 = [cx + v[0] * s, cy + v[1] * s];
  return (
    <polyline
      points={`${p1[0]},${p1[1]} ${p2[0]},${p2[1]} ${p3[0]},${p3[1]}`}
      fill="none"
      stroke="#0e7490"
      strokeWidth={1.8}
    />
  );
}

/* ---------- label overlay (real KaTeX HTML, positioned over the SVG) ---------- */
function Lab({ x, y, W, H, t, plain, size = 1 }: { x: number; y: number; W: number; H: number; t: string; plain?: boolean; size?: number }) {
  return (
    <span
      className="fig-lab"
      style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%`, fontSize: `${size}em` }}
    >
      {plain ? t : <K t={t} />}
    </span>
  );
}

function Frame({ W, H, caption, children, labels, onPointerDown, svgRef, interactive }: {
  W: number; H: number; caption?: string;
  children: React.ReactNode; labels: React.ReactNode;
  onPointerDown?: (e: React.PointerEvent<SVGSVGElement>) => void;
  svgRef?: React.Ref<SVGSVGElement>; interactive?: boolean;
}) {
  return (
    <figure className="fig-wrap">
      <div className="fig-box" style={{ aspectRatio: `${W} / ${H}`, containerType: "inline-size" }}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className={"fig-svg" + (interactive ? " fig-interactive" : "")}
          onPointerDown={onPointerDown}
          role="img"
        >
          {children}
        </svg>
        {labels}
      </div>
      {caption && <figcaption className="fig-cap"><RT t={caption} /></figcaption>}
    </figure>
  );
}

const INK = "#1e3a5f";
const ACC = "#0e7490";
const GRID = "#d9e5f2";
const SOFT = "#7c93ad";

/* ================= number line: integers ================= */
function NlInt() {
  const W = 640, H = 112, y = 60;
  const px = (v: number) => 320 + v * 48;
  const ticks = [];
  const labels = [];
  for (let v = -6; v <= 6; v++) {
    ticks.push(<line key={v} x1={px(v)} y1={y - 6} x2={px(v)} y2={y + 6} stroke={INK} strokeWidth={1.6} />);
    labels.push(<Lab key={v} x={px(v)} y={y + 28} W={W} H={H} t={String(v)} size={0.92} />);
  }
  return (
    <Frame W={W} H={H} labels={<>{labels}<Lab x={px(-4)} y={y - 28} W={W} H={H} t="A" /><Lab x={px(3)} y={y - 28} W={W} H={H} t="B" /></>}>
      <line x1={18} y1={y} x2={622} y2={y} stroke={INK} strokeWidth={2} />
      <polyline points={`612,${y - 6} 622,${y} 612,${y + 6}`} fill="none" stroke={INK} strokeWidth={2} />
      <polyline points={`28,${y - 6} 18,${y} 28,${y + 6}`} fill="none" stroke={INK} strokeWidth={2} />
      {ticks}
      <circle cx={px(-4)} cy={y} r={5.5} fill={ACC} />
      <circle cx={px(3)} cy={y} r={5.5} fill={ACC} />
    </Frame>
  );
}

/* ================= number line: rationals (half ticks) ================= */
function NlRat() {
  const W = 640, H = 122, y = 62;
  const px = (v: number) => 320 + v * 140;
  const majors = [], minors = [], labels = [];
  for (let v = -2; v <= 2; v++) {
    majors.push(<line key={v} x1={px(v)} y1={y - 8} x2={px(v)} y2={y + 8} stroke={INK} strokeWidth={1.8} />);
    labels.push(<Lab key={v} x={px(v)} y={y + 30} W={W} H={H} t={String(v)} size={0.95} />);
  }
  for (const v of [-1.5, -0.5, 0.5, 1.5]) {
    minors.push(<line key={v} x1={px(v)} y1={y - 4.5} x2={px(v)} y2={y + 4.5} stroke={SOFT} strokeWidth={1.4} />);
  }
  return (
    <Frame W={W} H={H} labels={<>{labels}<Lab x={px(-1.5)} y={y - 28} W={W} H={H} t="M" /></>} caption="التدريج الصغير يقسم كل وحدة إلى قسمين متساويين.">
      <line x1={18} y1={y} x2={622} y2={y} stroke={INK} strokeWidth={2} />
      <polyline points={`612,${y - 6} 622,${y} 612,${y + 6}`} fill="none" stroke={INK} strokeWidth={2} />
      <polyline points={`28,${y - 6} 18,${y} 28,${y + 6}`} fill="none" stroke={INK} strokeWidth={2} />
      {majors}{minors}
      <circle cx={px(-1.5)} cy={y} r={5.5} fill={ACC} />
    </Frame>
  );
}

/* ================= two parallel lines + transversal (angles 1..8) ================= */
function Transversal() {
  const W = 640, H = 420;
  // transversal makes 115° with +x axis (math CCW) — consistent with given ∠2 = 115°
  const P1: [number, number] = [320, 120];
  const P2: [number, number] = [403.9, 300];
  const regions: [number, number][] = [[115, 180], [0, 115], [180, 295], [295, 360]];
  const bis = [147.5, 57.5, 237.5, 327.5];
  const arcs: React.ReactNode[] = [];
  const labels: React.ReactNode[] = [];
  [P1, P2].forEach((P, li) => {
    regions.forEach(([a1, a2], i) => {
      arcs.push(<path key={`${li}-${i}`} d={arcPath(P[0], P[1], 26, a1, a2)} fill="none" stroke={SOFT} strokeWidth={1.4} />);
      const [lx, ly] = polar(P[0], P[1], 46, bis[i]);
      labels.push(<Lab key={`n${li}-${i}`} x={lx} y={ly} W={W} H={H} t={String(li * 4 + i + 1)} size={0.95} />);
    });
  });
  return (
    <Frame W={W} H={H}
      labels={<>{labels}
        <Lab x={588} y={98} W={W} H={H} t="(d_1)" />
        <Lab x={588} y={278} W={W} H={H} t="(d_2)" />
        <Lab x={258} y={38} W={W} H={H} t="(t)" />
      </>}
      caption={"الشكل مرسوم وفق المعطيات: {{(d_1) \\parallel (d_2)}}، والقياس {{\\widehat{2} = 115^\\circ}} معطى في النص."}>
      <line x1={40} y1={120} x2={600} y2={120} stroke={INK} strokeWidth={2.2} />
      <line x1={40} y1={300} x2={600} y2={300} stroke={INK} strokeWidth={2.2} />
      <line x1={282.7} y1={40} x2={441.2} y2={380} stroke={ACC} strokeWidth={2.2} />
      {chevrons(520, 120, 1, 0, 1)}
      {chevrons(520, 300, 1, 0, 1)}
      {arcs}
      <circle cx={P1[0]} cy={P1[1]} r={3.5} fill={INK} />
      <circle cx={P2[0]} cy={P2[1]} r={3.5} fill={INK} />
    </Frame>
  );
}

/* ================= proving parallel from given equal alternate angles ================= */
function ProveParallel() {
  const W = 640, H = 420;
  const P1: [number, number] = [320, 120];
  const P2: [number, number] = [385.5, 300];
  const [l1x, l1y] = polar(P1[0], P1[1], 54, 325);
  const [l2x, l2y] = polar(P2[0], P2[1], 54, 145);
  return (
    <Frame W={W} H={H}
      labels={<>
        <Lab x={l1x} y={l1y} W={W} H={H} t="70^\circ" size={0.95} />
        <Lab x={l2x} y={l2y} W={W} H={H} t="70^\circ" size={0.95} />
        <Lab x={588} y={98} W={W} H={H} t="(a)" />
        <Lab x={588} y={278} W={W} H={H} t="(b)" />
        <Lab x={268} y={38} W={W} H={H} t="(t)" />
      </>}
      caption={"الشكل تخطيطي — القياسان {{70^\\circ}} معطيان، ولا يُستنتج التوازي من الرسم وحده."}>
      <path d={wedgePath(P1[0], P1[1], 34, 290, 360)} fill="rgba(14,116,144,0.16)" stroke={ACC} strokeWidth={1.6} />
      <path d={wedgePath(P2[0], P2[1], 34, 110, 180)} fill="rgba(14,116,144,0.16)" stroke={ACC} strokeWidth={1.6} />
      <line x1={40} y1={120} x2={600} y2={120} stroke={INK} strokeWidth={2.2} />
      <line x1={40} y1={300} x2={600} y2={300} stroke={INK} strokeWidth={2.2} />
      <line x1={290.9} y1={40} x2={414.6} y2={380} stroke={SOFT} strokeWidth={2.2} />
      <circle cx={P1[0]} cy={P1[1]} r={3.5} fill={INK} />
      <circle cx={P2[0]} cy={P2[1]} r={3.5} fill={INK} />
    </Frame>
  );
}

/* ================= parallelogram ABCD with center M ================= */
function Pgram() {
  const W = 640, H = 400;
  // A(0,0) B(7,0) D(5cos65°,5sin65°) C=B+D — exact parallelogram, to scale
  const s = 52;
  const A: [number, number] = [60, 330];
  const B: [number, number] = [60 + 7 * s, 330];
  const D: [number, number] = [60 + 5 * Math.cos(rad(65)) * s, 330 - 5 * Math.sin(rad(65)) * s];
  const C: [number, number] = [B[0] + D[0] - A[0], B[1] + D[1] - A[1]];
  const M: [number, number] = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2];
  const midAB: [number, number] = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  const midDC: [number, number] = [(D[0] + C[0]) / 2, (D[1] + C[1]) / 2];
  const midAD: [number, number] = [(A[0] + D[0]) / 2, (A[1] + D[1]) / 2];
  const midBC: [number, number] = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2];
  const [angLx, angLy] = polar(A[0], A[1], 50, 32.5);
  return (
    <Frame W={W} H={H}
      labels={<>
        <Lab x={A[0] - 16} y={A[1] + 16} W={W} H={H} t="A" />
        <Lab x={B[0] + 16} y={B[1] + 16} W={W} H={H} t="B" />
        <Lab x={C[0] + 16} y={C[1] - 14} W={W} H={H} t="C" />
        <Lab x={D[0] - 16} y={D[1] - 14} W={W} H={H} t="D" />
        <Lab x={M[0] + 20} y={M[1] - 14} W={W} H={H} t="M" />
        <Lab x={midAB[0] + 40} y={A[1] + 22} W={W} H={H} t="7\text{ cm}" size={0.9} />
        <Lab x={midBC[0] + 34} y={midBC[1] - 6} W={W} H={H} t="5\text{ cm}" size={0.9} />
        <Lab x={angLx} y={angLy} W={W} H={H} t="65^\circ" size={0.88} />
      </>}
      caption="{{ABCD}} متوازي أضلاع (معطى)؛ الأسهم علامة التوازي، و{{M}} نقطة تقاطع القطرين.">
      <polygon points={`${A[0]},${A[1]} ${B[0]},${B[1]} ${C[0]},${C[1]} ${D[0]},${D[1]}`} fill="rgba(30,58,95,0.045)" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <line x1={A[0]} y1={A[1]} x2={C[0]} y2={C[1]} stroke={SOFT} strokeWidth={1.6} />
      <line x1={B[0]} y1={B[1]} x2={D[0]} y2={D[1]} stroke={SOFT} strokeWidth={1.6} />
      <path d={arcPath(A[0], A[1], 28, 0, 65)} fill="none" stroke={ACC} strokeWidth={1.8} />
      {chevrons(midAB[0], midAB[1], 1, 0, 1)}
      {chevrons(midDC[0], midDC[1], 1, 0, 1)}
      {chevrons(midAD[0], midAD[1], D[0] - A[0], D[1] - A[1], 2)}
      {chevrons(midBC[0], midBC[1], C[0] - B[0], C[1] - B[1], 2)}
      <circle cx={M[0]} cy={M[1]} r={4} fill={ACC} />
    </Frame>
  );
}

/* ================= quadrilateral EFGH, diagonals bisect at K (given) ================= */
function QuadProof() {
  const W = 640, H = 360;
  const E: [number, number] = [70, 300];
  const F: [number, number] = [442, 300];
  const G: [number, number] = [535, 83];
  const Hh: [number, number] = [163, 83];
  const K: [number, number] = [(E[0] + G[0]) / 2, (E[1] + G[1]) / 2];
  const mid = (p: [number, number], q: [number, number]): [number, number] => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const mKE = mid(K, E), mKG = mid(K, G), mKF = mid(K, F), mKH = mid(K, Hh);
  return (
    <Frame W={W} H={H}
      labels={<>
        <Lab x={E[0] - 16} y={E[1] + 16} W={W} H={H} t="E" />
        <Lab x={F[0] + 16} y={F[1] + 16} W={W} H={H} t="F" />
        <Lab x={G[0] + 16} y={G[1] - 14} W={W} H={H} t="G" />
        <Lab x={Hh[0] - 16} y={Hh[1] - 14} W={W} H={H} t="H" />
        <Lab x={K[0] + 18} y={K[1] - 14} W={W} H={H} t="K" />
      </>}
      caption="الشكل تخطيطي؛ علامات التساوي على نصفي القطرين موضوعة وفق المعطيات {{KE = KG}} و{{KF = KH}} فقط.">
      <polygon points={`${E[0]},${E[1]} ${F[0]},${F[1]} ${G[0]},${G[1]} ${Hh[0]},${Hh[1]}`} fill="rgba(30,58,95,0.045)" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <line x1={E[0]} y1={E[1]} x2={G[0]} y2={G[1]} stroke={SOFT} strokeWidth={1.6} />
      <line x1={F[0]} y1={F[1]} x2={Hh[0]} y2={Hh[1]} stroke={SOFT} strokeWidth={1.6} />
      {hashes(mKE[0], mKE[1], G[0] - E[0], G[1] - E[1], 1, ACC)}
      {hashes(mKG[0], mKG[1], G[0] - E[0], G[1] - E[1], 1, ACC)}
      {hashes(mKF[0], mKF[1], F[0] - Hh[0], F[1] - Hh[1], 2, ACC)}
      {hashes(mKH[0], mKH[1], F[0] - Hh[0], F[1] - Hh[1], 2, ACC)}
      <circle cx={K[0]} cy={K[1]} r={4} fill={ACC} />
    </Frame>
  );
}

/* ================= area: base 8, perpendicular height 5, slant 6 ================= */
function AreaFig() {
  const W = 640, H = 372;
  const s = 46;
  const off = Math.sqrt(36 - 25); // horizontal offset of D: AD=6, height=5 → √11
  const A: [number, number] = [50, 300];
  const B: [number, number] = [50 + 8 * s, 300];
  const D: [number, number] = [50 + off * s, 300 - 5 * s];
  const C: [number, number] = [B[0] + off * s, 300 - 5 * s];
  const Hf: [number, number] = [D[0], 300];
  const midAB: [number, number] = [(A[0] + B[0]) / 2, 300];
  const midDC: [number, number] = [(D[0] + C[0]) / 2, D[1]];
  const midAD: [number, number] = [(A[0] + D[0]) / 2, (A[1] + D[1]) / 2];
  const midBC: [number, number] = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2];
  return (
    <Frame W={W} H={H}
      labels={<>
        <Lab x={A[0] - 16} y={A[1] + 18} W={W} H={H} t="A" />
        <Lab x={B[0] + 16} y={B[1] + 18} W={W} H={H} t="B" />
        <Lab x={C[0] + 16} y={C[1] - 14} W={W} H={H} t="C" />
        <Lab x={D[0] - 16} y={D[1] - 14} W={W} H={H} t="D" />
        <Lab x={Hf[0] - 4} y={Hf[1] + 20} W={W} H={H} t="H" />
        <Lab x={midAB[0] + 62} y={322} W={W} H={H} t="8\text{ cm}" size={0.9} />
        <Lab x={midAD[0] - 36} y={midAD[1] - 4} W={W} H={H} t="6\text{ cm}" size={0.9} />
        <Lab x={D[0] + 34} y={(D[1] + Hf[1]) / 2} W={W} H={H} t="5\text{ cm}" size={0.9} />
      </>}
      caption="الشكل مرسوم بمقياس وفق المعطيات؛ {{[DH]}} هو الارتفاع العمودي على {{[AB]}} (علامة الزاوية القائمة).">
      <polygon points={`${A[0]},${A[1]} ${B[0]},${B[1]} ${C[0]},${C[1]} ${D[0]},${D[1]}`} fill="rgba(30,58,95,0.045)" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <line x1={D[0]} y1={D[1]} x2={Hf[0]} y2={Hf[1]} stroke={ACC} strokeWidth={2} strokeDasharray="7 5" />
      {rightAngle(Hf[0], Hf[1], [0, -1], [1, 0])}
      {chevrons(midAB[0] - 40, midAB[1], 1, 0, 1)}
      {chevrons(midDC[0] - 40, midDC[1], 1, 0, 1)}
      {chevrons(midAD[0], midAD[1], D[0] - A[0], D[1] - A[1], 2)}
      {chevrons(midBC[0], midBC[1], C[0] - B[0], C[1] - B[1], 2)}
    </Frame>
  );
}

/* ================= coordinate grid ================= */
function GridBase({ children }: { children?: React.ReactNode }) {
  const cell = 44, o = 280;
  const lines = [];
  for (let k = -5; k <= 5; k++) {
    const p = o + k * cell;
    lines.push(<line key={"v" + k} x1={p} y1={o - 5 * cell} x2={p} y2={o + 5 * cell} stroke={GRID} strokeWidth={k === 0 ? 0 : 1.2} />);
    lines.push(<line key={"h" + k} x1={o - 5 * cell} y1={p} x2={o + 5 * cell} y2={p} stroke={GRID} strokeWidth={k === 0 ? 0 : 1.2} />);
  }
  return (
    <g>
      {lines}
      <line x1={o - 5 * cell - 18} y1={o} x2={o + 5 * cell + 18} y2={o} stroke={INK} strokeWidth={1.8} />
      <line x1={o} y1={o + 5 * cell + 18} x2={o} y2={o - 5 * cell - 18} stroke={INK} strokeWidth={1.8} />
      <polyline points={`${o + 5 * cell + 8},${o - 6} ${o + 5 * cell + 18},${o} ${o + 5 * cell + 8},${o + 6}`} fill="none" stroke={INK} strokeWidth={1.8} />
      <polyline points={`${o - 6},${o - 5 * cell - 8} ${o},${o - 5 * cell - 18} ${o + 6},${o - 5 * cell - 8}`} fill="none" stroke={INK} strokeWidth={1.8} />
      {children}
    </g>
  );
}
function gridLabels(W: number, H: number) {
  const cell = 44, o = 280;
  const labs = [];
  for (let k = -5; k <= 5; k++) {
    if (k === 0) continue;
    labs.push(<Lab key={"x" + k} x={o + k * cell} y={o + 20} W={W} H={H} t={String(k)} size={0.8} />);
    labs.push(<Lab key={"y" + k} x={o - 20} y={o - k * cell} W={W} H={H} t={String(k)} size={0.8} />);
  }
  labs.push(<Lab key="O" x={o - 16} y={o + 20} W={W} H={H} t="O" size={0.85} />);
  labs.push(<Lab key="ax" x={o + 5 * cell + 26} y={o - 16} W={W} H={H} t="x" size={0.9} />);
  labs.push(<Lab key="ay" x={o + 18} y={o - 5 * cell - 24} W={W} H={H} t="y" size={0.9} />);
  return labs;
}

function CoordRead() {
  const W = 560, H = 560, cell = 44, o = 280;
  const pt = (x: number, y: number): [number, number] => [o + x * cell, o - y * cell];
  const M = pt(-2, 4), N = pt(-3, -2), Kp = pt(0, -3);
  return (
    <Frame W={W} H={H}
      labels={<>{gridLabels(W, H)}
        <Lab x={M[0] - 18} y={M[1] - 16} W={W} H={H} t="M" />
        <Lab x={N[0] - 18} y={N[1] - 16} W={W} H={H} t="N" />
        <Lab x={Kp[0] + 20} y={Kp[1] + 4} W={W} H={H} t="K" />
      </>}>
      <GridBase>
        <circle cx={M[0]} cy={M[1]} r={5.5} fill={ACC} />
        <circle cx={N[0]} cy={N[1]} r={5.5} fill={ACC} />
        <circle cx={Kp[0]} cy={Kp[1]} r={5.5} fill={ACC} />
      </GridBase>
    </Frame>
  );
}

function CoordPlot({ value, onChange }: { value: PointValue | null; onChange: (v: PointValue | null) => void }) {
  const W = 560, H = 560, cell = 44, o = 280;
  const ref = useRef<SVGSVGElement>(null);
  const handle = (e: React.PointerEvent<SVGSVGElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const py = ((e.clientY - r.top) / r.height) * H;
    const gx = Math.max(-5, Math.min(5, Math.round((px - o) / cell)));
    const gy = Math.max(-5, Math.min(5, Math.round((o - py) / cell)));
    onChange({ x: gx, y: gy });
  };
  const mark = value ? [o + value.x * cell, o - value.y * cell] : null;
  return (
    <div>
      <Frame W={W} H={H} svgRef={ref} interactive onPointerDown={handle} labels={<>{gridLabels(W, H)}</>}>
        <GridBase>
          {mark && (
            <g>
              <line x1={mark[0] - 12} y1={mark[1]} x2={mark[0] + 12} y2={mark[1]} stroke={ACC} strokeWidth={2} />
              <line x1={mark[0]} y1={mark[1] - 12} x2={mark[0]} y2={mark[1] + 12} stroke={ACC} strokeWidth={2} />
              <circle cx={mark[0]} cy={mark[1]} r={6} fill={ACC} />
            </g>
          )}
        </GridBase>
      </Frame>
      <div className="plot-bar">
        <span className="plot-read">
          {value ? <>موضع النقر: <K t={`(${value.x},${value.y})`} /></> : "انقر على الشبكة لتعيين النقطة"}
        </span>
        {value && (
          <button type="button" className="btn-ghost btn-xs" onClick={() => onChange(null)}>
            مسح النقطة
          </button>
        )}
      </div>
    </div>
  );
}

/* ================= special quadrilaterals (plain outlines + names) ================= */
function SpecialShapes() {
  const W = 640, H = 178;
  return (
    <Frame W={W} H={H}
      labels={<>
        <Lab x={110} y={158} W={W} H={H} t="مستطيل" plain size={0.95} />
        <Lab x={320} y={158} W={W} H={H} t="معيّن" plain size={0.95} />
        <Lab x={520} y={158} W={W} H={H} t="مربع" plain size={0.95} />
      </>}>
      <rect x={40} y={42} width={140} height={80} fill="rgba(30,58,95,0.045)" stroke={INK} strokeWidth={2.2} />
      <polygon points="260,82 320,34 380,82 320,130" fill="rgba(30,58,95,0.045)" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <rect x={470} y={32} width={100} height={100} fill="rgba(30,58,95,0.045)" stroke={INK} strokeWidth={2.2} />
    </Frame>
  );
}

/* ================= dispatcher ================= */
export function Figure({ id, value, onChange }: { id: FigureId; value?: PointValue | null; onChange?: (v: PointValue | null) => void }) {
  switch (id) {
    case "nl-int": return <NlInt />;
    case "nl-rat": return <NlRat />;
    case "transversal": return <Transversal />;
    case "prove-parallel": return <ProveParallel />;
    case "pgram": return <Pgram />;
    case "quad-proof": return <QuadProof />;
    case "area": return <AreaFig />;
    case "coord-read": return <CoordRead />;
    case "coord-plot": return <CoordPlot value={value ?? null} onChange={onChange ?? (() => undefined)} />;
    case "special-shapes": return <SpecialShapes />;
  }
}
