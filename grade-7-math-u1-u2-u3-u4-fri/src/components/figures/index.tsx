import type { ReactNode } from "react";
import { M } from "../MathText";

export interface FigureLabel {
  x: number;
  y: number;
  tex: string;
  className?: string;
}

interface CanvasProps {
  w: number;
  h: number;
  labels?: FigureLabel[];
  children: ReactNode;
  aria: string;
  className?: string;
}

export function Canvas({ w, h, labels = [], children, aria, className = "" }: CanvasProps) {
  return (
    <div
      className={`relative mx-auto w-full max-w-[620px] select-none overflow-hidden rounded-2xl border border-[#E5E0EE] bg-white ${className}`}
      dir="ltr"
    >
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="block h-auto w-full"
        role="img"
        aria-label={aria}
      >
        {children}
      </svg>
      {labels.map((label, i) => (
        <span
          key={i}
          className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded bg-white/85 px-0.5 text-[13px] leading-none text-[#302D40] ${label.className ?? ""}`}
          style={{
            left: `${(label.x / w) * 100}%`,
            top: `${(label.y / h) * 100}%`,
          }}
        >
          <M tex={label.tex} />
        </span>
      ))}
    </div>
  );
}

export const COLORS = {
  ink: "#302D40",
  purple: "#7664A8",
  lightPurple: "#B6A8D8",
  pink: "#E5B4C9",
  teal: "#8FC8C1",
  gold: "#D8B66F",
  grid: "#ECE8F4",
  muted: "#777286",
  fillPurple: "#F0ECF8",
  fillTeal: "#EAF5F3",
  fillPink: "#FBF0F4",
};

export function Seg({
  x1, y1, x2, y2, color = COLORS.ink, width = 2, dash, 
}: {
  x1: number; y1: number; x2: number; y2: number;
  color?: string; width?: number; dash?: string;
}) {
  return (
    <line
      x1={x1} y1={y1} x2={x2} y2={y2}
      stroke={color} strokeWidth={width} strokeDasharray={dash}
      strokeLinecap="round"
    />
  );
}

export function Poly({
  points, fill = "none", stroke = COLORS.ink, width = 2, dash,
}: {
  points: [number, number][];
  fill?: string; stroke?: string; width?: number; dash?: string;
}) {
  return (
    <polygon
      points={points.map(([x, y]) => `${x},${y}`).join(" ")}
      fill={fill} stroke={stroke} strokeWidth={width}
      strokeLinejoin="round" strokeDasharray={dash}
    />
  );
}

export function Pt({ x, y, color = COLORS.purple, r = 4 }: { x: number; y: number; color?: string; r?: number }) {
  return <circle cx={x} cy={y} r={r} fill={color} stroke="white" strokeWidth={1.5} />;
}

export function RightAngle({
  vertex, toward1, toward2, size = 14, color = COLORS.ink,
}: {
  vertex: [number, number]; toward1: [number, number]; toward2: [number, number];
  size?: number; color?: string;
}) {
  const unit = (p: [number, number]): [number, number] => {
    const dx = p[0] - vertex[0];
    const dy = p[1] - vertex[1];
    const len = Math.hypot(dx, dy) || 1;
    return [dx / len, dy / len];
  };
  const u = unit(toward1);
  const v = unit(toward2);
  const p1: [number, number] = [vertex[0] + u[0] * size, vertex[1] + u[1] * size];
  const p2: [number, number] = [p1[0] + v[0] * size, p1[1] + v[1] * size];
  const p3: [number, number] = [vertex[0] + v[0] * size, vertex[1] + v[1] * size];
  return (
    <polyline
      points={[p1, p2, p3].map(([x, y]) => `${x},${y}`).join(" ")}
      fill="none" stroke={color} strokeWidth={1.6}
    />
  );
}

/** علامة تساوي الأطوال: شرطة واحدة أو شرطتان على القطعة */
export function EqualTick({
  a, b, double = false, color = COLORS.ink,
}: {
  a: [number, number]; b: [number, number]; double?: boolean; color?: string;
}) {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const ux = dx / len;
  const uy = dy / len;
  const offsets = double ? [-4, 4] : [0];
  return (
    <>
      {offsets.map((off, i) => {
        const cx = mx + ux * off;
        const cy = my + uy * off;
        return (
          <line
            key={i}
            x1={cx - nx * 6} y1={cy - ny * 6}
            x2={cx + nx * 6} y2={cy + ny * 6}
            stroke={color} strokeWidth={1.8} strokeLinecap="round"
          />
        );
      })}
    </>
  );
}

/** سهم توازي صغير على القطعة وفي اتجاهها */
export function ParallelMark({
  a, b, color = COLORS.ink,
}: {
  a: [number, number]; b: [number, number]; color?: string;
}) {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const tip: [number, number] = [mx + ux * 6, my + uy * 6];
  const base1: [number, number] = [mx - ux * 5 + nx * 5, my - uy * 5 + ny * 5];
  const base2: [number, number] = [mx - ux * 5 - nx * 5, my - uy * 5 - ny * 5];
  return (
    <polyline
      points={[base1, tip, base2].map(([x, y]) => `${x},${y}`).join(" ")}
      fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"
    />
  );
}

interface GridProps {
  w: number; h: number;
  ox: number; oy: number; scale: number;
  xMin: number; xMax: number; yMin: number; yMax: number;
  showLabels?: boolean;
  skipNearOrigin?: boolean;
  originLabel?: string | null;
}

export function CoordinateGrid({
  ox, oy, scale, xMin, xMax, yMin, yMax, showLabels = true,
  skipNearOrigin = false, originLabel = "0",
}: GridProps & { children?: ReactNode }) {
  const labels: FigureLabel[] = [];
  const X = (x: number) => ox + x * scale;
  const Y = (y: number) => oy - y * scale;
  if (showLabels) {
    for (let x = xMin; x <= xMax; x++) {
      if (x === 0 || (skipNearOrigin && Math.abs(x) === 1)) continue;
      labels.push({ x: X(x), y: Y(0) + 15, tex: String(x), className: "text-[11px] text-[#777286]" });
    }
    for (let y = yMin; y <= yMax; y++) {
      if (y === 0 || (skipNearOrigin && Math.abs(y) === 1)) continue;
      labels.push({ x: X(0) - 14, y: Y(y), tex: String(y), className: "text-[11px] text-[#777286]" });
    }
    if (originLabel !== null) labels.push({ x: X(0) + 13, y: Y(0) + 16, tex: originLabel, className: "text-[11px] text-[#777286]" });
    labels.push({ x: X(xMax) - 2, y: Y(0) - 16, tex: "x", className: "text-[12px]" });
    labels.push({ x: X(0) + 28, y: Y(yMax) + 4, tex: "y", className: "text-[12px]" });
  }
  return (
    <>
      {Array.from({ length: xMax - xMin + 1 }, (_, i) => xMin + i).map((x) => (
        <Seg key={`gx${x}`} x1={X(x)} y1={Y(yMin)} x2={X(x)} y2={Y(yMax)} color={COLORS.grid} width={1} />
      ))}
      {Array.from({ length: yMax - yMin + 1 }, (_, i) => yMin + i).map((y) => (
        <Seg key={`gy${y}`} x1={X(xMin)} y1={Y(y)} x2={X(xMax)} y2={Y(y)} color={COLORS.grid} width={1} />
      ))}
      <Seg x1={X(xMin)} y1={Y(0)} x2={X(xMax)} y2={Y(0)} color={COLORS.ink} width={1.8} />
      <Seg x1={X(0)} y1={Y(yMin)} x2={X(0)} y2={Y(yMax)} color={COLORS.ink} width={1.8} />
      {labels.map((l, i) => (
        <foreignObject key={i} x={l.x - 13} y={l.y - 9} width={26} height={18}>
          <div className="flex h-full items-center justify-center" dir="ltr">
            <M tex={l.tex} className={l.className} />
          </div>
        </foreignObject>
      ))}
    </>
  );
}

function CoordinateQ1() {
  const w = 440, h = 380, ox = 220, oy = 190, s = 30;
  const X = (x: number) => ox + x * s;
  const Y = (y: number) => oy - y * s;
  return (
    <Canvas
      w={w} h={h} aria="معلم متعامد عليه النقط A وB وC"
      labels={[
        { x: X(-3) - 16, y: Y(2) - 14, tex: "A" },
        { x: X(4) + 16, y: Y(-3) + 16, tex: "B" },
        { x: X(-5) - 16, y: Y(0) - 14, tex: "C" },
      ]}
    >
      <CoordinateGrid w={w} h={h} ox={ox} oy={oy} scale={s} xMin={-7} xMax={7} yMin={-6} yMax={6} skipNearOrigin />
      <Pt x={X(-3)} y={Y(2)} />
      <Pt x={X(4)} y={Y(-3)} color={COLORS.pink} />
      <Pt x={X(-5)} y={Y(0)} color={COLORS.teal} />
    </Canvas>
  );
}

function ParallelogramQ3() {
  const w = 480, h = 320;
  const A: [number, number] = [200, 280];
  const B: [number, number] = [375, 280];
  const D: [number, number] = [60, 37.5128867514];
  const C: [number, number] = [235, 37.5128867514];
  const M: [number, number] = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2];

  // قوس الزاوية A: يبدأ من الشعاع AB وينتهي على الشعاع AD،
  // محصور بينهما فعلًا ويقيس 120°، لا قوسًا مرسومًا بزاوية أخرى.
  const abLength = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const adLength = Math.hypot(D[0] - A[0], D[1] - A[1]);
  const abUnit: [number, number] = [(B[0] - A[0]) / abLength, (B[1] - A[1]) / abLength];
  const adUnit: [number, number] = [(D[0] - A[0]) / adLength, (D[1] - A[1]) / adLength];
  const angleRadius = 46;
  const arcStart: [number, number] = [A[0] + angleRadius * abUnit[0], A[1] + angleRadius * abUnit[1]];
  const arcEnd: [number, number] = [A[0] + angleRadius * adUnit[0], A[1] + angleRadius * adUnit[1]];
  const bisector: [number, number] = [abUnit[0] + adUnit[0], abUnit[1] + adUnit[1]];
  const bisectorLength = Math.hypot(bisector[0], bisector[1]);
  const labelRadius = 86;
  const angleLabel: [number, number] = [
    A[0] + (labelRadius * bisector[0]) / bisectorLength,
    A[1] + (labelRadius * bisector[1]) / bisectorLength,
  ];

  return (
    <Canvas
      w={w} h={h} aria="متوازي أضلاع ABCD مع القطرين ومركزهما M"
      labels={[
        { x: A[0] - 14, y: A[1] + 18, tex: "A" },
        { x: B[0] + 14, y: B[1] + 18, tex: "B" },
        { x: C[0] + 14, y: C[1] - 12, tex: "C" },
        { x: D[0] - 14, y: D[1] - 12, tex: "D" },
        { x: 288, y: 302, tex: "5\\,\\mathrm{cm}" },
        { x: 105, y: 145, tex: "8\\,\\mathrm{cm}" },
        { x: angleLabel[0], y: angleLabel[1], tex: "120^\\circ" },
        { x: M[0] + 18, y: M[1] - 12, tex: "M" },
      ]}
    >
      <Poly points={[A, B, C, D]} fill={COLORS.fillPurple} stroke={COLORS.purple} width={2.4} />
      <Seg x1={A[0]} y1={A[1]} x2={C[0]} y2={C[1]} color={COLORS.lightPurple} width={1.5} dash="6 5" />
      <Seg x1={B[0]} y1={B[1]} x2={D[0]} y2={D[1]} color={COLORS.lightPurple} width={1.5} dash="6 5" />
      <ParallelMark a={A} b={B} color={COLORS.purple} />
      <ParallelMark a={D} b={C} color={COLORS.purple} />
      <ParallelMark a={A} b={D} color={COLORS.purple} />
      <ParallelMark a={B} b={C} color={COLORS.purple} />
      <path
        d={`M ${arcStart[0]} ${arcStart[1]} A ${angleRadius} ${angleRadius} 0 0 0 ${arcEnd[0]} ${arcEnd[1]}`}
        fill="none" stroke={COLORS.gold} strokeWidth={2.2}
      />
      <Pt x={M[0]} y={M[1]} color={COLORS.gold} r={4} />
    </Canvas>
  );
}

function ParallelQ5() {
  const w = 520, h = 340;
  const A: [number, number] = [280, 100];
  const B: [number, number] = [227.5, 230];
  const angle = 68 * Math.PI / 180;
  const up: [number, number] = [Math.cos(angle), -Math.sin(angle)];
  const down: [number, number] = [-up[0], -up[1]];
  const t1: [number, number] = [A[0] + up[0] * 82, A[1] + up[1] * 82];
  const t2: [number, number] = [B[0] + down[0] * 82, B[1] + down[1] * 82];
  const arc = (center: [number, number], r: number) => {
    const p1: [number, number] = [center[0] + r, center[1]];
    const p2: [number, number] = [center[0] + r * Math.cos(angle), center[1] - r * Math.sin(angle)];
    return `M ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 0 ${p2[0]} ${p2[1]}`;
  };
  return (
    <Canvas
      w={w} h={h} aria="مستقيمان متوازيان وقاطع، والزوايا مرقمة من 1 إلى 8"
      labels={[
        { x: 470, y: 82, tex: "l_1" },
        { x: 470, y: 212, tex: "l_2" },
        { x: 330, y: 30, tex: "t" },
        { x: A[0] - 27, y: A[1] - 40, tex: "1" },
        { x: A[0] + 25, y: A[1] - 24, tex: "2" },
        { x: A[0] + 22, y: A[1] + 42, tex: "3" },
        { x: A[0] - 36, y: A[1] + 26, tex: "4" },
        { x: B[0] - 25, y: B[1] - 40, tex: "5" },
        { x: B[0] + 25, y: B[1] - 24, tex: "6" },
        { x: B[0] + 22, y: B[1] + 42, tex: "7" },
        { x: B[0] - 36, y: B[1] + 26, tex: "8" },
        { x: A[0] + 62, y: A[1] - 40, tex: "68^\\circ", className: "text-[12px] text-[#7664A8]" },
      ]}
    >
      <Seg x1={40} y1={100} x2={490} y2={100} color={COLORS.purple} width={2.4} />
      <Seg x1={40} y1={230} x2={490} y2={230} color={COLORS.purple} width={2.4} />
      <Seg x1={t1[0]} y1={t1[1]} x2={t2[0]} y2={t2[1]} color={COLORS.ink} width={2.2} />
      <ParallelMark a={[80, 100]} b={[180, 100]} color={COLORS.purple} />
      <ParallelMark a={[360, 230]} b={[460, 230]} color={COLORS.purple} />
      <path d={arc(A, 32)} fill="none" stroke={COLORS.gold} strokeWidth={2} />
      <Pt x={A[0]} y={A[1]} r={3} color={COLORS.ink} />
      <Pt x={B[0]} y={B[1]} r={3} color={COLORS.ink} />
    </Canvas>
  );
}

function NumberLineQ6() {
  const w = 480, h = 120;
  const x = (n: number) => 50 + (n - 5) * 38;
  return (
    <Canvas
      w={w} h={h} aria="مستقيم أعداد عليه النقطتان P وQ"
      labels={[
        { x: x(7), y: 28, tex: "P" },
        { x: x(12), y: 28, tex: "Q" },
        ...Array.from({ length: 10 }, (_, i) => ({
          x: x(5 + i), y: 94, tex: String(5 + i), className: "text-[12px]",
        })),
      ]}
    >
      <Seg x1={28} y1={65} x2={452} y2={65} color={COLORS.ink} width={2} />
      <polygon points="452,65 440,60 440,70" fill={COLORS.ink} />
      {Array.from({ length: 10 }, (_, i) => 5 + i).map((n) => (
        <Seg key={n} x1={x(n)} y1={58} x2={x(n)} y2={72} color={COLORS.ink} width={1.6} />
      ))}
      <Pt x={x(7)} y={65} color={COLORS.purple} />
      <Pt x={x(12)} y={65} color={COLORS.pink} />
    </Canvas>
  );
}

function CentralSymQ7() {
  const w = 520, h = 340;
  const O: [number, number] = [270, 170];
  const A: [number, number] = [90, 90];
  const B: [number, number] = [190, 90];
  const C: [number, number] = [90, 170];
  const image = (p: [number, number]): [number, number] => [2 * O[0] - p[0], 2 * O[1] - p[1]];
  const A2 = image(A), B2 = image(B), C2 = image(C);
  return (
    <Canvas
      w={w} h={h} aria="مثلث ونظيره بدوران نصف دورة حول O"
      labels={[
        { x: O[0] + 14, y: O[1] + 18, tex: "O" },
        { x: 115, y: 60, tex: "F", className: "text-[16px] text-[#7664A8]" },
        { x: 430, y: 292, tex: "F'", className: "text-[16px] text-[#B06A8C]" },
      ]}
    >
      <Poly points={[A, B, C]} fill={COLORS.fillPurple} stroke={COLORS.purple} width={2.4} />
      <Poly points={[A2, B2, C2]} fill={COLORS.fillPink} stroke={COLORS.pink} width={2.4} />
      <Seg x1={A[0]} y1={A[1]} x2={A2[0]} y2={A2[1]} color={COLORS.lightPurple} width={1.3} dash="5 5" />
      <Seg x1={B[0]} y1={B[1]} x2={B2[0]} y2={B2[1]} color={COLORS.lightPurple} width={1.3} dash="5 5" />
      <Seg x1={C[0]} y1={C[1]} x2={C2[0]} y2={C2[1]} color={COLORS.lightPurple} width={1.3} dash="5 5" />
      <Pt x={O[0]} y={O[1]} color={COLORS.gold} r={5} />
    </Canvas>
  );
}

function SquareQ7() {
  const w = 400, h = 330, ox = 70, oy = 270, s = 45;
  const X = (x: number) => ox + x * s;
  const Y = (y: number) => oy - y * s;
  const A: [number, number] = [X(1), Y(1)];
  const B: [number, number] = [X(5), Y(1)];
  const C: [number, number] = [X(5), Y(5)];
  const D: [number, number] = [X(1), Y(5)];
  const O: [number, number] = [X(3), Y(3)];
  return (
    <Canvas
      w={w} h={h} aria="مربع على معلم متعامد مع قطريه"
      labels={[
        { x: A[0] - 14, y: A[1] + 16, tex: "A" },
        { x: B[0] + 14, y: B[1] + 16, tex: "B" },
        { x: C[0] + 14, y: C[1] - 12, tex: "C" },
        { x: D[0] - 14, y: D[1] - 12, tex: "D" },
        { x: O[0] + 16, y: O[1] + 16, tex: "O" },
      ]}
    >
      <CoordinateGrid w={w} h={h} ox={ox} oy={oy} scale={s} xMin={0} xMax={6} yMin={0} yMax={6} />
      <Poly points={[A, B, C, D]} fill={COLORS.fillPurple} stroke={COLORS.purple} width={2.4} />
      <Seg x1={A[0]} y1={A[1]} x2={C[0]} y2={C[1]} color={COLORS.lightPurple} width={1.5} dash="6 5" />
      <Seg x1={B[0]} y1={B[1]} x2={D[0]} y2={D[1]} color={COLORS.lightPurple} width={1.5} dash="6 5" />
      <Pt x={O[0]} y={O[1]} color={COLORS.gold} />
    </Canvas>
  );
}

function AreaQ8() {
  const w = 540, h = 280;
  const A: [number, number] = [70, 220];
  const B: [number, number] = [350, 220];
  const D: [number, number] = [210, 115];
  const C: [number, number] = [490, 115];
  const H: [number, number] = [210, 220];
  return (
    <Canvas
      w={w} h={h} aria="متوازي أضلاع مع القاعدة والارتفاع العمودي"
      labels={[
        { x: A[0] - 14, y: A[1] + 18, tex: "A" },
        { x: B[0] + 14, y: B[1] + 18, tex: "B" },
        { x: C[0] + 14, y: C[1] - 12, tex: "C" },
        { x: D[0] - 14, y: D[1] - 12, tex: "D" },
        { x: H[0], y: H[1] + 18, tex: "H" },
        { x: 210, y: 254, tex: "8\\,\\mathrm{cm}" },
        { x: 118, y: 156, tex: "5\\,\\mathrm{cm}" },
        { x: 248, y: 166, tex: "3\\,\\mathrm{cm}" },
      ]}
    >
      <Poly points={[A, B, C, D]} fill={COLORS.fillTeal} stroke={COLORS.teal} width={2.4} />
      <Seg x1={D[0]} y1={D[1]} x2={H[0]} y2={H[1]} color={COLORS.purple} width={2} dash="6 4" />
      <RightAngle vertex={H} toward1={A} toward2={D} size={15} color={COLORS.purple} />
      <ParallelMark a={A} b={B} color={COLORS.teal} />
      <ParallelMark a={D} b={C} color={COLORS.teal} />
    </Canvas>
  );
}

function QuadBisectQ11() {
  const w = 480, h = 300;
  const A: [number, number] = [70, 240];
  const B: [number, number] = [300, 240];
  const C: [number, number] = [400, 80];
  const D: [number, number] = [170, 80];
  const M: [number, number] = [235, 160];
  return (
    <Canvas
      w={w} h={h} aria="رباعي قطراه متناصفان"
      labels={[
        { x: A[0] - 14, y: A[1] + 18, tex: "A" },
        { x: B[0] + 14, y: B[1] + 18, tex: "B" },
        { x: C[0] + 14, y: C[1] - 12, tex: "C" },
        { x: D[0] - 14, y: D[1] - 12, tex: "D" },
        { x: M[0] + 18, y: M[1] - 12, tex: "M" },
      ]}
    >
      <Poly points={[A, B, C, D]} fill={COLORS.fillPurple} stroke={COLORS.purple} width={2.3} />
      <Seg x1={A[0]} y1={A[1]} x2={C[0]} y2={C[1]} color={COLORS.lightPurple} width={1.5} dash="6 5" />
      <Seg x1={B[0]} y1={B[1]} x2={D[0]} y2={D[1]} color={COLORS.lightPurple} width={1.5} dash="6 5" />
      <EqualTick a={A} b={M} />
      <EqualTick a={M} b={C} />
      <EqualTick a={B} b={M} double />
      <EqualTick a={M} b={D} double />
      <Pt x={M[0]} y={M[1]} color={COLORS.gold} />
    </Canvas>
  );
}

function PointImageQ12() {
  const w = 520, h = 420, ox = 260, oy = 210, s = 42;
  const X = (x: number) => ox + x * s;
  const Y = (y: number) => oy - y * s;
  const A: [number, number] = [X(3), Y(2)];
  const B: [number, number] = [X(-4), Y(1)];
  const I: [number, number] = [X(2), Y(-1)];
  return (
    <Canvas
      w={w} h={h} aria="معلم متعامد فيه قطعة AB ودائرة مركزها I"
      labels={[
        { x: A[0] + 16, y: A[1] - 14, tex: "A" },
        { x: B[0] - 16, y: B[1] - 14, tex: "B" },
        { x: I[0] + 16, y: I[1] + 16, tex: "I" },
        { x: ox + 14, y: oy + 16, tex: "O" },
      ]}
    >
      <CoordinateGrid w={w} h={h} ox={ox} oy={oy} scale={s} xMin={-6} xMax={6} yMin={-5} yMax={5} originLabel={null} />
      <Seg x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} color={COLORS.purple} width={2.5} />
      <circle cx={I[0]} cy={I[1]} r={s} fill={COLORS.fillPink} stroke={COLORS.pink} strokeWidth={2.2} />
      <Pt x={A[0]} y={A[1]} />
      <Pt x={B[0]} y={B[1]} />
      <Pt x={I[0]} y={I[1]} color={COLORS.pink} r={3.5} />
      <Pt x={ox} y={oy} color={COLORS.gold} r={4} />
    </Canvas>
  );
}

function RhombusQ14() {
  const w = 420, h = 320;
  const A: [number, number] = [210, 40];
  const B: [number, number] = [340, 160];
  const C: [number, number] = [210, 280];
  const D: [number, number] = [80, 160];
  const O: [number, number] = [210, 160];
  return (
    <Canvas
      w={w} h={h} aria="معين مع قطريه المتعامدين"
      labels={[
        { x: A[0], y: A[1] - 14, tex: "A" },
        { x: B[0] + 16, y: B[1], tex: "B" },
        { x: C[0], y: C[1] + 18, tex: "C" },
        { x: D[0] - 16, y: D[1], tex: "D" },
        { x: O[0] + 16, y: O[1] + 16, tex: "O" },
      ]}
    >
      <Poly points={[A, B, C, D]} fill={COLORS.fillTeal} stroke={COLORS.teal} width={2.4} />
      <Seg x1={A[0]} y1={A[1]} x2={C[0]} y2={C[1]} color={COLORS.lightPurple} width={1.6} dash="6 5" />
      <Seg x1={B[0]} y1={B[1]} x2={D[0]} y2={D[1]} color={COLORS.lightPurple} width={1.6} dash="6 5" />
      <RightAngle vertex={O} toward1={A} toward2={B} size={14} color={COLORS.purple} />
      <EqualTick a={A} b={B} color={COLORS.teal} />
      <EqualTick a={B} b={C} color={COLORS.teal} />
      <EqualTick a={C} b={D} color={COLORS.teal} />
      <EqualTick a={D} b={A} color={COLORS.teal} />
      <Pt x={O[0]} y={O[1]} color={COLORS.gold} r={3.5} />
    </Canvas>
  );
}

export interface FigureMeta {
  id: string;
  title: string;
  description: string;
  data: string;
}

export const FIGURE_META: FigureMeta[] = [
  {
    id: "coordinate-q1",
    title: "معلم النقط A وB وC",
    description: "شبكة إحداثية متساوية التدريج؛ A(-3,2)، B(4,-3)، C(-5,0).",
    data: "ox=220, oy=190, scale=30",
  },
  {
    id: "parallelogram-q3",
    title: "متوازي الأضلاع ABCD",
    description: "AB=5 cm، AD=8 cm، الزاوية A=120°، AC=7 cm، AM=3.5 cm، والقطران متناصفان.",
    data: "A(200,280), B(375,280), C(235,37.5128867514), D(60,37.5128867514), scale=35 px/cm",
  },
  {
    id: "parallel-q5",
    title: "مستقيمان متوازيان وقاطع",
    description: "l1 وl2 أفقيان، والقاطع يصنع زاوية حادة 68°؛ الزوايا 1–8 مرقمة وفق مواضعها.",
    data: "A(280,100), B(227.5,230), angle=68°",
  },
  {
    id: "numberline-q6",
    title: "مستقيم الأعداد",
    description: "تدريج متساوٍ من 5 إلى 14، P عند 7 وQ عند 12.",
    data: "x(n)=50+(n-5)*38",
  },
  {
    id: "central-sym-q7",
    title: "التناظر المركزي لمثلث",
    description: "F' نظير F بالنسبة إلى O؛ O منتصف كل قطعة تصل رأسًا بنظيره.",
    data: "A(90,90), B(190,90), C(90,170), O(270,170), image=2O-P",
  },
  {
    id: "square-q7",
    title: "المربع وقطراه",
    description: "A(1,1), B(5,1), C(5,5), D(1,5)، وO(3,3).",
    data: "grid scale=45, origin=(70,270)",
  },
  {
    id: "area-q8",
    title: "قاعدة متوازي الأضلاع وارتفاعه",
    description: "AB=8 cm، AD=5 cm، DH=3 cm، والزاوية H قائمة؛ مساحة الشكل 24 cm².",
    data: "A(70,220), B(350,220), D(210,115), H(210,220), scale=35 px/cm",
  },
  {
    id: "quad-bisect-q11",
    title: "رباعي يتناصف قطراه",
    description: "AM=MC وBM=MD، والعلامات على الرسم مطابقة لهذه المساواة.",
    data: "A(70,240), B(300,240), C(400,80), D(170,80), M(235,160)",
  },
  {
    id: "point-image-q12",
    title: "نظائر نقطة وقطعة ودائرة",
    description: "A(3,2)، B(-4,1)، I(2,-1)، نصف القطر 1؛ النظائر بالنسبة إلى O.",
    data: "origin=(260,210), scale=42",
  },
  {
    id: "rhombus-q14",
    title: "المعين وقطراه المتعامدان",
    description: "الأضلاع الأربعة متساوية، والقطران متعامدان ومتناصفان.",
    data: "A(210,40), B(340,160), C(210,280), D(80,160), O(210,160)",
  },
];

export function Figure({ id, className }: { id: string; className?: string }) {
  const wrap = (node: ReactNode) => <div className={className}>{node}</div>;
  switch (id) {
    case "coordinate-q1": return wrap(<CoordinateQ1 />);
    case "parallelogram-q3": return wrap(<ParallelogramQ3 />);
    case "parallel-q5": return wrap(<ParallelQ5 />);
    case "numberline-q6": return wrap(<NumberLineQ6 />);
    case "central-sym-q7": return wrap(<CentralSymQ7 />);
    case "square-q7": return wrap(<SquareQ7 />);
    case "area-q8": return wrap(<AreaQ8 />);
    case "quad-bisect-q11": return wrap(<QuadBisectQ11 />);
    case "point-image-q12": return wrap(<PointImageQ12 />);
    case "rhombus-q14": return wrap(<RhombusQ14 />);
    default: return null;
  }
}