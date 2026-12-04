import { cn } from "../utils/cn";
import type { FigureId } from "../data/types";
import { K, renderTex } from "../lib/math";

/* ---------- تسمية KaTeX داخل SVG ---------- */
function KL({
  x,
  y,
  t,
  size = 12,
  w = 56,
  h = 22,
  color = "#49345F",
  halo = false,
}: {
  x: number;
  y: number;
  t: string;
  size?: number;
  w?: number;
  h?: number;
  color?: string;
  halo?: boolean;
}) {
  return (
    <foreignObject x={x - w / 2} y={y - h / 2} width={w} height={h} style={{ overflow: "visible", pointerEvents: "none" }}>
      <div
        dir="ltr"
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: size,
          lineHeight: 1,
          color,
          ...(halo ? { background: "rgba(255,248,252,0.92)", borderRadius: 4, padding: "0 2px" } : {}),
        }}
        dangerouslySetInnerHTML={{ __html: renderTex(t) }}
      />
    </foreignObject>
  );
}

const rad = (d: number) => (d * Math.PI) / 180;
const polar = (cx: number, cy: number, r: number, deg: number): [number, number] => [
  cx + r * Math.cos(rad(deg)),
  cy - r * Math.sin(rad(deg)),
];
const AR = "Readex Pro Variable, sans-serif";

function Arrow({ x, y, deg, color = "#49345F", s = 7 }: { x: number; y: number; deg: number; color?: string; s?: number }) {
  const [tx, ty] = polar(x, y, s, deg);
  const [b1x, b1y] = polar(x, y, s * 0.62, deg + 150);
  const [b2x, b2y] = polar(x, y, s * 0.62, deg - 150);
  return <polygon points={`${tx},${ty} ${b1x},${b1y} ${b2x},${b2y}`} fill={color} />;
}

/* ---------- الشبكة الإحداثية الرئيسية ---------- */
function CoordinateGrid() {
  const cell = 34;
  const ox = 38;
  const oy = 236;
  const pts: { p: [number, number]; label: string; lx: number; ly: number }[] = [
    { p: [3, 5], label: "A", lx: 12, ly: -11 },
    { p: [6, 2], label: "B", lx: 12, ly: -11 },
    { p: [0, 4], label: "C", lx: 14, ly: -10 },
    { p: [7, 0], label: "D", lx: 0, ly: -14 },
  ];
  return (
    <svg viewBox="0 0 336 264" className="fig-svg" role="img" aria-label="شبكة إحداثية عليها النقاط A وB وC وD">
      {Array.from({ length: 9 }, (_, i) => (
        <line key={"v" + i} x1={ox + i * cell} y1={oy} x2={ox + i * cell} y2={oy - 6 * cell} stroke="#EBDCEC" strokeWidth={1} />
      ))}
      {Array.from({ length: 7 }, (_, j) => (
        <line key={"h" + j} x1={ox} y1={oy - j * cell} x2={ox + 8 * cell} y2={oy - j * cell} stroke="#EBDCEC" strokeWidth={1} />
      ))}
      <line x1={ox - 6} y1={oy} x2={ox + 8 * cell + 16} y2={oy} stroke="#49345F" strokeWidth={1.6} />
      <Arrow x={ox + 8 * cell + 16} y={oy} deg={0} />
      <line x1={ox} y1={oy + 6} x2={ox} y2={oy - 6 * cell - 16} stroke="#49345F" strokeWidth={1.6} />
      <Arrow x={ox} y={oy - 6 * cell - 16} deg={90} />
      {Array.from({ length: 8 }, (_, i) => (
        <KL key={"xn" + i} x={ox + (i + 1) * cell} y={oy + 15} t={String(i + 1)} size={11} w={20} h={16} color="#786B7F" />
      ))}
      {Array.from({ length: 6 }, (_, j) => (
        <KL key={"yn" + j} x={ox - 15} y={oy - (j + 1) * cell} t={String(j + 1)} size={11} w={20} h={16} color="#786B7F" />
      ))}
      <KL x={ox - 12} y={oy + 14} t="0" size={11} w={16} h={16} color="#786B7F" />
      <KL x={ox + 8 * cell + 16} y={oy + 16} t="x" size={13} w={18} h={18} />
      <KL x={ox - 16} y={oy - 6 * cell - 16} t="y" size={13} w={18} h={18} />
      {pts.map(({ p, label, lx, ly }) => {
        const px = ox + p[0] * cell;
        const py = oy - p[1] * cell;
        return (
          <g key={label}>
            <circle cx={px} cy={py} r={4.5} fill="#D96B9B" stroke="#fff" strokeWidth={1.5} />
            <KL x={px + lx} y={py + ly} t={label} size={13} w={22} h={18} />
          </g>
        );
      })}
    </svg>
  );
}

/* ---------- شبكات مصغّرة للخيارات ---------- */
function MiniGrid({ point }: { point: [number, number] }) {
  const cell = 15;
  const ox = 24;
  const oy = 132;
  return (
    <svg viewBox="0 0 146 150" className="fig-svg" role="img" aria-label={`شبكة مصغرة بنقطة عند ${point[0]},${point[1]}`}>
      {Array.from({ length: 8 }, (_, i) => (
        <line key={"v" + i} x1={ox + i * cell} y1={oy} x2={ox + i * cell} y2={oy - 7 * cell} stroke="#EBDCEC" strokeWidth={0.8} />
      ))}
      {Array.from({ length: 8 }, (_, j) => (
        <line key={"h" + j} x1={ox} y1={oy - j * cell} x2={ox + 7 * cell} y2={oy - j * cell} stroke="#EBDCEC" strokeWidth={0.8} />
      ))}
      <line x1={ox - 4} y1={oy} x2={ox + 7 * cell + 8} y2={oy} stroke="#49345F" strokeWidth={1.2} />
      <Arrow x={ox + 7 * cell + 8} y={oy} deg={0} s={5} />
      <line x1={ox} y1={oy + 4} x2={ox} y2={oy - 7 * cell - 8} stroke="#49345F" strokeWidth={1.2} />
      <Arrow x={ox} y={oy - 7 * cell - 8} deg={90} s={5} />
      {Array.from({ length: 7 }, (_, i) => (
        <KL key={"xn" + i} x={ox + (i + 1) * cell} y={oy + 9} t={String(i + 1)} size={7.5} w={12} h={11} color="#786B7F" />
      ))}
      {Array.from({ length: 7 }, (_, j) => (
        <KL key={"yn" + j} x={ox - 9} y={oy - (j + 1) * cell} t={String(j + 1)} size={7.5} w={12} h={11} color="#786B7F" />
      ))}
      <circle cx={ox + point[0] * cell} cy={oy - point[1] * cell} r={3.6} fill="#D96B9B" stroke="#fff" strokeWidth={1.2} />
    </svg>
  );
}

/* ---------- التمثيل البياني بالخطوط ---------- */
const DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس"];
const VISITS = [25, 40, 30, 55, 45];

function LineGraph() {
  const oy = 216;
  const xs = [56, 140, 224, 308, 392];
  const y = (v: number) => oy - 3 * v;
  const poly = xs.map((x, i) => `${x},${y(VISITS[i])}`).join(" ");
  return (
    <svg viewBox="0 0 430 268" className="fig-svg" role="img" aria-label="تمثيل بياني بالخطوط لعدد الزائرات خلال أيام الأسبوع">
      {[0, 10, 20, 30, 40, 50, 60].map((v) => (
        <g key={v}>
          <line x1={46} y1={y(v)} x2={404} y2={y(v)} stroke="#EBDCEC" strokeWidth={1} />
          <KL x={30} y={y(v)} t={String(v)} size={10.5} w={26} h={15} color="#786B7F" />
        </g>
      ))}
      <line x1={46} y1={oy} x2={412} y2={oy} stroke="#49345F" strokeWidth={1.5} />
      <Arrow x={412} y={oy} deg={0} />
      <line x1={46} y1={oy} x2={46} y2={30} stroke="#49345F" strokeWidth={1.5} />
      <Arrow x={46} y={30} deg={90} />
      <polyline points={poly} fill="none" stroke="#D96B9B" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
      {xs.map((x, i) => (
        <g key={i}>
          <circle cx={x} cy={y(VISITS[i])} r={4} fill="#A78BCA" stroke="#fff" strokeWidth={1.5} />
          <text x={x} y={238} textAnchor="middle" fontSize={12} fill="#786B7F" fontFamily={AR} direction="rtl">
            {DAYS[i]}
          </text>
        </g>
      ))}
      <text x={50} y={22} fontSize={11} fill="#786B7F" fontFamily={AR} direction="rtl">
        عدد الزائرات
      </text>
      <text x={408} y={258} textAnchor="end" fontSize={11} fill="#786B7F" fontFamily={AR} direction="rtl">
        اليوم
      </text>
    </svg>
  );
}

function VisitorsTable() {
  return (
    <table className="data-table" dir="rtl">
      <thead>
        <tr>
          <th>اليوم</th>
          <th>عدد الزائرات</th>
        </tr>
      </thead>
      <tbody>
        {DAYS.map((d, i) => (
          <tr key={d} className={i === 2 ? "row-missing" : ""}>
            <td>{d}</td>
            <td>{i === 2 ? <span className="missing-mark">؟</span> : <K t={String(VISITS[i])} />}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* ---------- خط الأعداد ---------- */
function NumberLine() {
  const y = 54;
  const x = (i: number) => 34 + i * 36;
  return (
    <svg viewBox="0 0 430 92" className="fig-svg" role="img" aria-label="خط أعداد من 3000 إلى 4000 وعليه نقطة عند 3450">
      <line x1={24} y1={y} x2={406} y2={y} stroke="#49345F" strokeWidth={1.6} />
      <Arrow x={406} y={y} deg={0} />
      <Arrow x={24} y={y} deg={180} />
      {Array.from({ length: 11 }, (_, i) => {
        const major = i % 5 === 0;
        return <line key={i} x1={x(i)} y1={y - (major ? 7 : 4)} x2={x(i)} y2={y + (major ? 7 : 4)} stroke="#49345F" strokeWidth={major ? 1.6 : 1} />;
      })}
      <KL x={x(0)} y={76} t="3{,}000" size={11} w={52} h={16} color="#786B7F" />
      <KL x={x(5)} y={76} t="3{,}500" size={11} w={52} h={16} color="#786B7F" />
      <KL x={x(10)} y={76} t="4{,}000" size={11} w={52} h={16} color="#786B7F" />
      <line x1={196} y1={38} x2={196} y2={48} stroke="#D96B9B" strokeWidth={1} strokeDasharray="2 2" />
      <circle cx={196} cy={y} r={4.5} fill="#D96B9B" stroke="#fff" strokeWidth={1.5} />
      <KL x={196} y={30} t="3{,}450" size={11.5} w={52} h={16} halo />
    </svg>
  );
}

/* ---------- المنقلة ---------- */
function Protractor() {
  const cx = 225;
  const cy = 240;
  const R = 172;
  const rayLen = R + 36;
  const [xEnd, yEnd] = polar(cx, cy, rayLen, 60);
  const [arcS] = [polar(cx, cy, 30, 0)];
  const arcE = polar(cx, cy, 30, 60);
  return (
    <svg viewBox="0 0 470 292" className="fig-svg" role="img" aria-label="منقلة تقيس الزاوية XYZ ومقدارها 60 درجة">
      <path d={`M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy} Z`} fill="rgba(167,139,202,0.10)" stroke="#A78BCA" strokeWidth={1.5} />
      <path d={`M ${cx - (R - 58)} ${cy} A ${R - 58} ${R - 58} 0 0 1 ${cx + (R - 58)} ${cy}`} fill="none" stroke="#CDBBDD" strokeWidth={1} />
      <line x1={cx - R} y1={cy} x2={cx + R} y2={cy} stroke="#A78BCA" strokeWidth={1} />
      {Array.from({ length: 37 }, (_, k) => {
        const a = k * 5;
        const major = a % 10 === 0;
        const [x1, y1] = polar(cx, cy, R, a);
        const [x2, y2] = polar(cx, cy, R - (major ? 15 : 8), a);
        return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#786B7F" strokeWidth={major ? 1.3 : 0.8} />;
      })}
      {Array.from({ length: 19 }, (_, k) => {
        const a = k * 10;
        const [ix, iy] = polar(cx, cy, R - 28, a);
        const [ox, oy] = polar(cx, cy, R - 46, a);
        return (
          <g key={k}>
            <KL x={ix} y={iy} t={String(a)} size={9} w={24} h={14} color="#49345F" halo />
            <KL x={ox} y={oy} t={String(180 - a)} size={8.5} w={24} h={13} color="#786B7F" halo />
          </g>
        );
      })}
      <path d={`M ${arcS[0]} ${arcS[1]} A 30 30 0 0 0 ${arcE[0]} ${arcE[1]}`} fill="none" stroke="#D96B9B" strokeWidth={1.6} />
      <line x1={cx} y1={cy} x2={cx + rayLen} y2={cy} stroke="#D96B9B" strokeWidth={2.4} strokeLinecap="round" />
      <line x1={cx} y1={cy} x2={xEnd} y2={yEnd} stroke="#D96B9B" strokeWidth={2.4} strokeLinecap="round" />
      <circle cx={cx + rayLen} cy={cy} r={2.6} fill="#D96B9B" />
      <circle cx={xEnd} cy={yEnd} r={2.6} fill="#D96B9B" />
      <circle cx={cx} cy={cy} r={3} fill="#49345F" />
      <line x1={cx} y1={cy} x2={cx} y2={cy - 9} stroke="#49345F" strokeWidth={1.2} />
      <KL x={cx + rayLen + 13} y={cy} t="Z" size={13} w={20} h={18} />
      <KL x={xEnd + 9} y={yEnd - 10} t="X" size={13} w={20} h={18} />
      <KL x={cx} y={cy + 18} t="Y" size={13} w={20} h={18} />
    </svg>
  );
}

/* ---------- زوايا مصغّرة للخيارات ---------- */
function AngleMini({ deg }: { deg: number }) {
  if (deg === 180) {
    return (
      <svg viewBox="0 0 150 112" className="fig-svg" role="img" aria-label="زاوية مستقيمة">
        <line x1={8} y1={92} x2={142} y2={92} stroke="#49345F" strokeWidth={2.2} strokeLinecap="round" />
        <path d="M 97 92 A 22 22 0 0 0 53 92" fill="none" stroke="#D96B9B" strokeWidth={1.8} />
        <circle cx={75} cy={92} r={2.6} fill="#49345F" />
      </svg>
    );
  }
  const vx = 60;
  const vy = 92;
  const [ex, ey] = polar(vx, vy, 74, deg);
  const aS = polar(vx, vy, 20, 0);
  const aE = polar(vx, vy, 20, deg);
  return (
    <svg viewBox="0 0 150 112" className="fig-svg" role="img" aria-label={`زاوية قياسها ${deg} درجة`}>
      <line x1={vx} y1={vy} x2={134} y2={vy} stroke="#49345F" strokeWidth={2.2} strokeLinecap="round" />
      <line x1={vx} y1={vy} x2={ex} y2={ey} stroke="#49345F" strokeWidth={2.2} strokeLinecap="round" />
      {deg === 90 ? (
        <path d={`M ${vx + 12} ${vy} L ${vx + 12} ${vy - 12} L ${vx} ${vy - 12}`} fill="none" stroke="#A78BCA" strokeWidth={1.6} />
      ) : (
        <path d={`M ${aS[0]} ${aS[1]} A 20 20 0 0 0 ${aE[0]} ${aE[1]}`} fill="none" stroke="#D96B9B" strokeWidth={1.8} />
      )}
      <circle cx={vx} cy={vy} r={2.6} fill="#49345F" />
    </svg>
  );
}

/* ---------- علامات هندسية ---------- */
function Tick({ mx, my, px, py, double = false, dx = 0, dy = 0 }: { mx: number; my: number; px: number; py: number; double?: boolean; dx?: number; dy?: number }) {
  const one = (off: number) => {
    const cx = mx + off * dx;
    const cy = my + off * dy;
    return <line x1={cx - 5 * px} y1={cy - 5 * py} x2={cx + 5 * px} y2={cy + 5 * py} stroke="#A78BCA" strokeWidth={2} />;
  };
  return double ? (
    <g>
      {one(-3)}
      {one(3)}
    </g>
  ) : (
    one(0)
  );
}

function Chevron({ x, y, dx, dy, px, py, double = false }: { x: number; y: number; dx: number; dy: number; px: number; py: number; double?: boolean }) {
  const one = (off: number) => {
    const cx = x + off * dx;
    const cy = y + off * dy;
    const p1 = [cx - 3 * dx + 4 * px, cy - 3 * dy + 4 * py];
    const p2 = [cx + 4 * dx, cy + 4 * dy];
    const p3 = [cx - 3 * dx - 4 * px, cy - 3 * dy - 4 * py];
    return <polyline points={`${p1[0]},${p1[1]} ${p2[0]},${p2[1]} ${p3[0]},${p3[1]}`} fill="none" stroke="#79BFC0" strokeWidth={1.8} />;
  };
  return double ? (
    <g>
      {one(0)}
      {one(7)}
    </g>
  ) : (
    one(0)
  );
}

/* ---------- متوازي الأضلاع ---------- */
function Parallelogram() {
  const s = 26;
  const c65 = Math.cos(rad(65));
  const s65 = Math.sin(rad(65));
  const A: [number, number] = [40, 190];
  const B: [number, number] = [40 + 9 * s, 190];
  const D: [number, number] = [40 + 5 * s * c65, 190 - 5 * s * s65];
  const C: [number, number] = [B[0] + D[0] - A[0], B[1] + D[1] - A[1]];
  const mid = (p: [number, number], q: [number, number]): [number, number] => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const mAB = mid(A, B);
  const mDC = mid(D, C);
  const mAD = mid(A, D);
  const mBC = mid(B, C);
  const arcE = polar(A[0], A[1], 26, 65);
  const lab = polar(A[0], A[1], 46, 32.5);
  // اتجاه الضلع المائل A→D
  const dAD: [number, number] = [c65, -s65];
  const pAD: [number, number] = [s65, c65];
  const chevAD: [number, number] = [A[0] + 0.3 * (D[0] - A[0]), A[1] + 0.3 * (D[1] - A[1])];
  const chevBC: [number, number] = [B[0] + 0.3 * (C[0] - B[0]), B[1] + 0.3 * (C[1] - B[1])];
  return (
    <svg viewBox="0 0 400 236" className="fig-svg" role="img" aria-label="متوازي الأضلاع ABCD فيه AB=9cm وBC=5cm والزاوية A=65 درجة">
      <polygon points={`${A[0]},${A[1]} ${B[0]},${B[1]} ${C[0]},${C[1]} ${D[0]},${D[1]}`} fill="rgba(217,107,155,0.06)" stroke="#49345F" strokeWidth={2.2} strokeLinejoin="round" />
      <path d={`M ${A[0] + 26} ${A[1]} A 26 26 0 0 0 ${arcE[0]} ${arcE[1]}`} fill="none" stroke="#D96B9B" strokeWidth={1.7} />
      <KL x={lab[0]} y={lab[1]} t="65^\circ" size={11} w={36} h={16} halo />
      <Tick mx={mAB[0]} my={mAB[1]} px={0} py={1} />
      <Tick mx={mDC[0]} my={mDC[1]} px={0} py={1} />
      <Tick mx={mAD[0]} my={mAD[1]} px={pAD[0]} py={pAD[1]} double dx={dAD[0]} dy={dAD[1]} />
      <Tick mx={mBC[0]} my={mBC[1]} px={pAD[0]} py={pAD[1]} double dx={dAD[0]} dy={dAD[1]} />
      <Chevron x={A[0] + 0.35 * (B[0] - A[0])} y={190} dx={1} dy={0} px={0} py={1} />
      <Chevron x={D[0] + 0.35 * (C[0] - D[0])} y={D[1]} dx={1} dy={0} px={0} py={1} />
      <Chevron x={chevAD[0]} y={chevAD[1]} dx={dAD[0]} dy={dAD[1]} px={pAD[0]} py={pAD[1]} double />
      <Chevron x={chevBC[0]} y={chevBC[1]} dx={dAD[0]} dy={dAD[1]} px={pAD[0]} py={pAD[1]} double />
      <KL x={mAB[0]} y={212} t="9\text{ cm}" size={11.5} w={52} h={17} />
      <KL x={mBC[0] + 32} y={mBC[1]} t="5\text{ cm}" size={11.5} w={52} h={17} />
      <KL x={A[0] - 13} y={A[1] + 13} t="A" size={13} w={22} h={18} />
      <KL x={B[0] + 13} y={B[1] + 13} t="B" size={13} w={22} h={18} />
      <KL x={C[0] + 13} y={C[1] - 12} t="C" size={13} w={22} h={18} />
      <KL x={D[0] - 13} y={D[1] - 12} t="D" size={13} w={22} h={18} />
    </svg>
  );
}

/* ---------- المعيّن ---------- */
function Rhombus() {
  const s = 26;
  const a = 6 * Math.cos(rad(35)) * s;
  const b = 6 * Math.sin(rad(35)) * s;
  const O: [number, number] = [165, 120];
  const P: [number, number] = [165 - a, 120];
  const Q: [number, number] = [165, 120 - b];
  const R: [number, number] = [165 + a, 120];
  const S: [number, number] = [165, 120 + b];
  const mid = (p: [number, number], q: [number, number]): [number, number] => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const sides: { p: [number, number]; q: [number, number]; nx: number; ny: number }[] = [
    { p: P, q: Q, nx: -0.574, ny: -0.819 },
    { p: Q, q: R, nx: 0.574, ny: -0.819 },
    { p: R, q: S, nx: 0.574, ny: 0.819 },
    { p: S, q: P, nx: -0.574, ny: 0.819 },
  ];
  const mPQ = mid(P, Q);
  const arcS = polar(P[0], P[1], 24, -35);
  const arcE = polar(P[0], P[1], 24, 35);
  return (
    <svg viewBox="0 0 330 248" className="fig-svg" role="img" aria-label="المعيّن PQRS طول ضلعه 6cm والزاوية P=70 درجة وقطراه متعامدان في O">
      <polygon points={`${P[0]},${P[1]} ${Q[0]},${Q[1]} ${R[0]},${R[1]} ${S[0]},${S[1]}`} fill="rgba(121,191,192,0.07)" stroke="#49345F" strokeWidth={2.2} strokeLinejoin="round" />
      <line x1={P[0]} y1={P[1]} x2={R[0]} y2={R[1]} stroke="#79BFC0" strokeWidth={1.5} strokeDasharray="5 4" />
      <line x1={Q[0]} y1={Q[1]} x2={S[0]} y2={S[1]} stroke="#79BFC0" strokeWidth={1.5} strokeDasharray="5 4" />
      <path d={`M ${O[0] + 11} ${O[1]} L ${O[0] + 11} ${O[1] - 11} L ${O[0]} ${O[1] - 11}`} fill="none" stroke="#79BFC0" strokeWidth={1.5} />
      <path d={`M ${arcS[0]} ${arcS[1]} A 24 24 0 0 0 ${arcE[0]} ${arcE[1]}`} fill="none" stroke="#D96B9B" strokeWidth={1.7} />
      <KL x={P[0] + 48} y={120} t="70^\circ" size={11} w={36} h={16} halo />
      {sides.map((sd, i) => {
        const m = mid(sd.p, sd.q);
        return <Tick key={i} mx={m[0]} my={m[1]} px={sd.nx} py={sd.ny} />;
      })}
      <KL x={mPQ[0] - 11.5} y={mPQ[1] - 16.4} t="6\text{ cm}" size={11.5} w={52} h={17} />
      <KL x={O[0] + 13} y={O[1] + 13} t="O" size={11} w={18} h={16} />
      <KL x={P[0] - 15} y={P[1]} t="P" size={13} w={22} h={18} />
      <KL x={Q[0]} y={Q[1] - 15} t="Q" size={13} w={22} h={18} />
      <KL x={R[0] + 15} y={R[1]} t="R" size={13} w={22} h={18} />
      <KL x={S[0]} y={S[1] + 16} t="S" size={13} w={22} h={18} />
    </svg>
  );
}

/* ---------- جدول المنازل ---------- */
const PLACES = ["الملايين", "مئات الألوف", "عشرات الألوف", "آحاد الألوف", "المئات", "العشرات", "الآحاد"];
const DIGITS = [4, 6, 7, 5, 2, 0, 8];

function PlaceTable() {
  return (
    <table className="data-table place-table" dir="rtl">
      <thead>
        <tr>
          {PLACES.map((p) => (
            <th key={p}>{p}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        <tr>
          {DIGITS.map((d, i) => (
            <td key={i}>
              <K t={String(d)} />
            </td>
          ))}
        </tr>
      </tbody>
    </table>
  );
}

/* ---------- الضرب العمودي ---------- */
function VerticalMul() {
  return (
    <div className="vertical-mul">
      <K t={"\\begin{array}{r} 326 \\\\ \\times\\; 24 \\\\ \\hline \\end{array}"} />
    </div>
  );
}

/* ---------- الموزّع ---------- */
function renderFigure(id: FigureId) {
  switch (id) {
    case "place-table":
      return <PlaceTable />;
    case "grid-main":
      return <CoordinateGrid />;
    case "mini-a":
      return <MiniGrid point={[2, 6]} />;
    case "mini-b":
      return <MiniGrid point={[6, 2]} />;
    case "mini-c":
      return <MiniGrid point={[2, 5]} />;
    case "mini-d":
      return <MiniGrid point={[1, 6]} />;
    case "line-graph":
      return <LineGraph />;
    case "visitors-table":
      return <VisitorsTable />;
    case "number-line":
      return <NumberLine />;
    case "protractor":
      return <Protractor />;
    case "angle-a":
      return <AngleMini deg={40} />;
    case "angle-b":
      return <AngleMini deg={90} />;
    case "angle-c":
      return <AngleMini deg={125} />;
    case "angle-d":
      return <AngleMini deg={180} />;
    case "parallelogram":
      return <Parallelogram />;
    case "rhombus":
      return <Rhombus />;
    case "vertical-mul":
      return <VerticalMul />;
  }
}

const SVG_FIGURES: FigureId[] = [
  "grid-main",
  "mini-a",
  "mini-b",
  "mini-c",
  "mini-d",
  "line-graph",
  "number-line",
  "protractor",
  "angle-a",
  "angle-b",
  "angle-c",
  "angle-d",
  "parallelogram",
  "rhombus",
  "vertical-mul",
];

export function Fig({ id, caption, className, compact = false }: { id: FigureId; caption?: string; className?: string; compact?: boolean }) {
  const isSvg = SVG_FIGURES.includes(id);
  return (
    <figure className={cn("figure-card", compact && "figure-compact", className)}>
      <div className="figure-body" dir={isSvg ? "ltr" : "rtl"}>
        {renderFigure(id)}
      </div>
      {caption && (
        <figcaption dir="rtl">{caption}</figcaption>
      )}
    </figure>
  );
}
