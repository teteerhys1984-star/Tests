import type { ReactNode } from "react";
import { M } from "./math";

type Pt = [number, number];
const INK = "#152e46";
const LBL = "#10233b";
const RED = "#a21d26";
const ORG = "#bf7421";
const NB = "#2a5d9f";
const FILL_B = "#cfe4f5";
const FILL_Y = "#fdf0c8";

const lerp = (a: Pt, b: Pt, t: number): Pt => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];
const dir = (a: Pt, b: Pt): Pt => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
};
const path = (...p: Pt[]) =>
  p.map((q, i) => `${i ? "L" : "M"}${q[0].toFixed(2)} ${q[1].toFixed(2)}`).join("");

/** علامة تساوي الأطوال: n شرطات على القطعة */
function Ticks({ a, b, n, t = 0.5 }: { a: Pt; b: Pt; n: number; t?: number }) {
  const [x, y] = lerp(a, b, t);
  const [ux, uy] = dir(a, b);
  const nx = -uy,
    ny = ux;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const o = (i - (n - 1) / 2) * 6;
        const cx = x + ux * o,
          cy = y + uy * o;
        return (
          <path
            key={i}
            d={`M${cx - nx * 6} ${cy - ny * 6}L${cx + nx * 6} ${cy + ny * 6}`}
          />
        );
      })}
    </>
  );
}
/** سهم توازٍ صغير على مستقيم */
function Arrow({ a, b, t = 0.5, s = 9 }: { a: Pt; b: Pt; t?: number; s?: number }) {
  const p = lerp(a, b, t);
  const [ux, uy] = dir(a, b);
  const nx = -uy,
    ny = ux;
  return (
    <path
      d={`M${p[0] - ux * s + nx * 5} ${p[1] - uy * s + ny * 5}L${p[0]} ${p[1]}L${p[0] - ux * s - nx * 5} ${p[1] - uy * s - ny * 5}`}
    />
  );
}
function RightMark({ p, u, v, s = 13 }: { p: Pt; u: Pt; v: Pt; s?: number }) {
  const a: Pt = [p[0] + u[0] * s, p[1] + u[1] * s];
  const c: Pt = [p[0] + v[0] * s, p[1] + v[1] * s];
  const b: Pt = [a[0] + v[0] * s, a[1] + v[1] * s];
  return <path d={path(a, b, c)} />;
}
function Lbl({ x, y, t, c = LBL }: { x: number; y: number; t: string; c?: string }) {
  return (
    <foreignObject x={x - 26} y={y - 16} width="52" height="32">
      <div style={{ textAlign: "center", lineHeight: "32px", color: c }}>
        <M s={t} />
      </div>
    </foreignObject>
  );
}
function Dots({ pts }: { pts: Pt[] }) {
  return (
    <>
      {pts.map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r="3.2" fill={INK} stroke="none" />
      ))}
    </>
  );
}
function Svg({ w, h, children }: { w: number; h: number; children: ReactNode }) {
  return (
    <svg
      className="figure"
      direction="ltr"
      viewBox={`0 0 ${w} ${h}`}
      role="img"
      aria-label="الشكل المرافق"
    >
      {children}
    </svg>
  );
}
/** مستقيم أبعاد متقطع بسهمين */
function Dim({ a, b }: { a: Pt; b: Pt }) {
  return (
    <g stroke={INK} strokeWidth="1.6" fill="none">
      <path strokeDasharray="7 5" d={path(a, b)} />
      <Arrow a={b} b={a} t={1} s={11} />
      <Arrow a={a} b={b} t={1} s={11} />
    </g>
  );
}

function F11() {
  const A: Pt = [60, 220],
    B: Pt = [360, 220],
    C: Pt = [210, 40],
    N: Pt = [210, 220];
  return (
    <Svg w={420} h={265}>
      <g stroke={INK} strokeWidth="2.4" fill="none">
        <path d={path(A, B, C) + "Z"} />
        <path stroke={ORG} d={path(C, N)} />
        <path strokeWidth="1.8" d={RM(N, [-1, 0], [0, -1])} />
      </g>
      <Dots pts={[A, B, C, N]} />
      <Lbl x={44} y={238} t="A" />
      <Lbl x={378} y={238} t="B" />
      <Lbl x={210} y={22} t="C" />
      <Lbl x={210} y={244} t="N" />
    </Svg>
  );
}
function RM(p: Pt, u: Pt, v: Pt, s = 13) {
  const a: Pt = [p[0] + u[0] * s, p[1] + u[1] * s];
  const c: Pt = [p[0] + v[0] * s, p[1] + v[1] * s];
  const b: Pt = [a[0] + v[0] * s, a[1] + v[1] * s];
  return path(a, b, c);
}

function Rect() {
  const A: Pt = [60, 205],
    B: Pt = [340, 205],
    C: Pt = [340, 50],
    D: Pt = [60, 50];
  return (
    <Svg w={420} h={260}>
      <path d={path(A, B, C) + "Z"} fill={FILL_B} />
      <path d={path(A, C, D) + "Z"} fill={FILL_Y} />
      <g stroke={INK} strokeWidth="2.4" fill="none">
        <path d={path(A, B, C, D) + "Z"} />
        <path d={path(A, C)} />
      </g>
      <Dots pts={[A, B, C, D]} />
      <Lbl x={46} y={226} t="A" />
      <Lbl x={354} y={226} t="B" />
      <Lbl x={356} y={34} t="C" />
      <Lbl x={44} y={34} t="D" />
    </Svg>
  );
}

function Rhombus() {
  const A: Pt = [100, 215],
    B: Pt = [260, 215],
    C: Pt = [324, 68.4],
    D: Pt = [164, 68.4],
    O: Pt = [212, 141.7];
  return (
    <Svg w={420} h={265}>
      <path d={path(A, B, O) + "Z"} fill={FILL_B} />
      <path d={path(O, D, A) + "Z"} fill={FILL_Y} />
      <g stroke={INK} strokeWidth="2.4" fill="none">
        <path d={path(A, B, C, D) + "Z"} />
        <path d={path(A, C)} />
        <path d={path(B, D)} />
      </g>
      <Dots pts={[A, B, C, D, O]} />
      <Lbl x={84} y={232} t="A" />
      <Lbl x={278} y={232} t="B" />
      <Lbl x={342} y={56} t="C" />
      <Lbl x={152} y={50} t="D" />
      <Lbl x={232} y={134} t="O" />
    </Svg>
  );
}

function F14() {
  const A: Pt = [150, 22],
    B: Pt = [30, 272],
    C: Pt = [380, 272],
    D: Pt = [205, 272],
    Mm: Pt = [177.5, 147],
    F: Pt = [110, 105.33],
    E: Pt = [70, 188.67];
  return (
    <Svg w={420} h={310}>
      <g stroke={INK} strokeWidth="2.4" fill="none">
        <path d={path(A, B, C) + "Z"} />
        <path d={path(A, D)} />
        <path d={path(F, C)} />
        <path d={path(E, D)} />
      </g>
      <g stroke={INK} strokeWidth="2" fill="none">
        <Ticks a={A} b={Mm} n={1} />
        <Ticks a={Mm} b={D} n={1} />
        <Ticks a={B} b={D} n={2} />
        <Ticks a={D} b={C} n={2} />
        <Arrow a={F} b={C} t={0.62} />
        <Arrow a={E} b={D} t={0.55} />
      </g>
      <Dots pts={[A, B, C, D, Mm, F, E]} />
      <Lbl x={150} y={8} t="A" />
      <Lbl x={14} y={284} t="B" />
      <Lbl x={398} y={286} t="C" />
      <Lbl x={205} y={294} t="D" />
      <Lbl x={198} y={136} t="M" />
      <Lbl x={92} y={100} t="F" />
      <Lbl x={52} y={188} t="E" />
    </Svg>
  );
}

function F16() {
  const A: Pt = [520, 60],
    B: Pt = [60, 170],
    C: Pt = [420, 285],
    D: Pt = [175, 142.5],
    E: Pt = [445, 228.75];
  return (
    <Svg w={610} h={335}>
      <g stroke={INK} strokeWidth="2.4" fill="none">
        <path d={path(B, A, C, B)} />
        <path d={path(D, E)} />
      </g>
      <Dim a={[513.5, 32.8]} b={[53.5, 142.8]} />
      <Dim a={[547.4, 72.2]} b={[447.4, 297.2]} />
      <Dots pts={[A, B, C, D, E]} />
      <Lbl x={540} y={46} t="A" />
      <Lbl x={40} y={178} t="B" />
      <Lbl x={428} y={308} t="C" />
      <Lbl x={168} y={124} t="D" />
      <Lbl x={472} y={240} t="E" />
      <Lbl x={250} y={108} t="12" c={RED} />
      <Lbl x={352} y={122} t="9" c={RED} />
      <Lbl x={332} y={170} t="7" c={RED} />
      <Lbl x={488} y={182} t="6" c={RED} />
    </Svg>
  );
}

function F27() {
  const Fp: Pt = [30, 262],
    G: Pt = [350, 262],
    E: Pt = [546, 14],
    S: Pt = [352.5, 107],
    T: Pt = [230, 262];
  return (
    <Svg w={600} h={305}>
      <g stroke={INK} strokeWidth="2.4" fill="none">
        <path d={path(Fp, E)} />
        <path d={path(Fp, G)} />
        <path stroke={NB} d={path(S, T)} />
        <path stroke={NB} d={path(E, G)} />
      </g>
      <Dots pts={[Fp, G, E, S, T]} />
      <Lbl x={16} y={278} t="F" />
      <Lbl x={362} y={280} t="G" />
      <Lbl x={566} y={18} t="E" />
      <Lbl x={336} y={92} t="S" />
      <Lbl x={230} y={284} t="T" />
      <Lbl x={176} y={168} t="9" c={RED} />
      <Lbl x={436} y={42} t="x" c={RED} />
      <Lbl x={266} y={200} t="5" c={RED} />
      <Lbl x={472} y={144} t="8" c={RED} />
      <Lbl x={130} y={284} t="y" c={RED} />
      <Lbl x={290} y={284} t="3" c={RED} />
    </Svg>
  );
}

function F29() {
  const C: Pt = [40, 250],
    B: Pt = [400, 250],
    A: Pt = [328, 40],
    K: Pt = [256, 250],
    J: Pt = [296, 133.3],
    N: Pt = [200, 133.3],
    Mm: Pt = [360, 133.3];
  return (
    <Svg w={440} h={295}>
      <g stroke={INK} strokeWidth="2.4" fill="none">
        <path d={path(A, C)} />
        <path d={path(A, B)} />
        <path stroke={NB} d={path(C, B)} />
        <path stroke={NB} d={path(N, Mm)} />
        <path stroke="#c4372f" d={path(A, K)} />
      </g>
      <Dots pts={[A, B, C, K, J, N, Mm]} />
      <Lbl x={340} y={24} t="A" />
      <Lbl x={24} y={264} t="C" />
      <Lbl x={418} y={264} t="B" />
      <Lbl x={256} y={272} t="K" />
      <Lbl x={178} y={124} t="N" />
      <Lbl x={278} y={120} t="J" />
      <Lbl x={384} y={124} t="M" />
      <Lbl x={248} y={154} t="3" c={RED} />
      <Lbl x={330} y={154} t="2" c={RED} />
      <Lbl x={330} y={270} t="4.5" c={RED} />
    </Svg>
  );
}

function Bow() {
  const A: Pt = [220, 40],
    B: Pt = [370, 40],
    O: Pt = [235, 159],
    C: Pt = [257.5, 338],
    D: Pt = [32.5, 338];
  return (
    <Svg w={430} h={385}>
      <path d={path(O, A, B) + "Z"} fill={FILL_B} />
      <path d={path(O, C, D) + "Z"} fill={FILL_Y} />
      <g stroke={INK} strokeWidth="2.4" fill="none">
        <path d={path(A, B)} />
        <path d={path(D, C)} />
        <path d={path(A, C)} />
        <path d={path(B, D)} />
      </g>
      <g stroke={INK} strokeWidth="2" fill="none">
        <Arrow a={A} b={B} t={0.55} />
        <Arrow a={D} b={C} t={0.6} />
      </g>
      <Dots pts={[A, B, O, C, D]} />
      <Lbl x={204} y={26} t="A" />
      <Lbl x={388} y={30} t="B" />
      <Lbl x={258} y={174} t="O" />
      <Lbl x={278} y={346} t="C" />
      <Lbl x={20} y={346} t="D" />
      <Lbl x={207} y={100} t="4" c={RED} />
      <Lbl x={324} y={112} t="6" c={RED} />
      <Lbl x={295} y={24} t="5" c={RED} />
      <Lbl x={270} y={252} t="6" c={RED} />
    </Svg>
  );
}

function Mid() {
  const A: Pt = [165.7, 50],
    B: Pt = [30, 260],
    C: Pt = [380, 260],
    I: Pt = [97.85, 155],
    J: Pt = [272.85, 155],
    K: Pt = [205, 260];
  return (
    <Svg w={420} h={305}>
      <g stroke={INK} strokeWidth="2.4" fill="none">
        <path d={path(A, B, C) + "Z"} />
        <path stroke={ORG} d={path(I, J, K) + "Z"} />
      </g>
      <g stroke={INK} strokeWidth="2" fill="none">
        <Ticks a={A} b={I} n={1} />
        <Ticks a={I} b={B} n={1} />
        <Ticks a={A} b={J} n={2} />
        <Ticks a={J} b={C} n={2} />
        <Ticks a={B} b={K} n={3} />
        <Ticks a={K} b={C} n={3} />
      </g>
      <Dots pts={[A, B, C, I, J, K]} />
      <Lbl x={166} y={34} t="A" />
      <Lbl x={14} y={274} t="B" />
      <Lbl x={398} y={274} t="C" />
      <Lbl x={76} y={150} t="I" />
      <Lbl x={294} y={150} t="J" />
      <Lbl x={205} y={282} t="K" />
    </Svg>
  );
}

function Grid() {
  const X = (x: number) => 30 + (x + 5) * 32;
  const Y = (y: number) => 20 + (5 - y) * 28;
  const pts: [string, number, number][] = [
    ["A", -2, 1],
    ["B", 3, 4],
    ["M", 1, -2],
  ];
  return (
    <Svg w={450} h={355}>
      <g stroke="#dfe5eb" strokeWidth="1">
        {Array.from({ length: 13 }, (_, i) => (
          <path key={"v" + i} d={`M${X(i - 5)} ${Y(5)}V${Y(-6)}`} />
        ))}
        {Array.from({ length: 12 }, (_, i) => (
          <path key={"h" + i} d={`M${X(-5)} ${Y(i - 6)}H${X(7)}`} />
        ))}
      </g>
      <g stroke={INK} strokeWidth="1.8" fill="none">
        <path d={`M${X(-5)} ${Y(0)}H${X(7) + 12}`} />
        <path d={`M${X(0)} ${Y(-6)}V${Y(5) - 12}`} />
        <path d={`M${X(7) + 4} ${Y(0) - 5}L${X(7) + 12} ${Y(0)}L${X(7) + 4} ${Y(0) + 5}`} />
        <path d={`M${X(0) - 5} ${Y(5) - 4}L${X(0)} ${Y(5) - 12}L${X(0) + 5} ${Y(5) - 4}`} />
      </g>
      <g fontSize="11" fill="#536980" textAnchor="middle" fontFamily="Arial">
        {Array.from({ length: 13 }, (_, i) =>
          i - 5 !== 0 ? (
            <text key={"x" + i} x={X(i - 5)} y={Y(0) + 14}>
              {i - 5}
            </text>
          ) : null,
        )}
        {Array.from({ length: 12 }, (_, i) =>
          i - 6 !== 0 ? (
            <text key={"y" + i} x={X(0) - 9} y={Y(i - 6) + 4}>
              {i - 6}
            </text>
          ) : null,
        )}
      </g>
      <Lbl x={X(0) - 12} y={Y(0) + 14} t="O" />
      <Lbl x={X(7) + 14} y={Y(0) + 18} t="x" />
      <Lbl x={X(0) + 16} y={Y(5) - 6} t="y" />
      <Dots pts={pts.map(([, x, y]) => [X(x), Y(y)] as Pt)} />
      {pts.map(([t, x, y]) => (
        <Lbl key={t} x={X(x) + 15} y={Y(y) - 12} t={t} />
      ))}
    </Svg>
  );
}

const figs: Record<string, () => ReactNode> = {
  f11: F11,
  rect: Rect,
  rhombus: Rhombus,
  f14: F14,
  f16: F16,
  f27: F27,
  f29: F29,
  bow: Bow,
  mid: Mid,
  grid: Grid,
};

export function Figure({ id }: { id?: string }) {
  if (!id || !figs[id]) return null;
  const C = figs[id];
  return <C />;
}
// RightMark is kept for completeness of the helper set
export { RightMark };
