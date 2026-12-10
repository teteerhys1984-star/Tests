import type { ReactElement } from "react";
import type { FigureId } from "../data/types";

/**
 * رسوم هندسية وبيانية حتمية مبنية على بيانات دقيقة (SVG).
 * كل الأشكال محسوبة رياضياً: زوايا مرسومة بقياسها الفعلي، شبكات بتدرجات صحيحة،
 * ونقاط المخططات مطابقة للبيانات المقروءة.
 */

const NAVY = "#26354a";
const NAVY2 = "#41536a";
const GOLD = "#c79a45";
const GRAY = "#727a84";
const LINE = "#e4e0d6";

/* ───────────── شبكة الإحداثيات: النقاط A(2,5) B(6,3) C(4,7) D(5,2) E(8,3) ───────────── */

function CoordGridFigure() {
  const M = 36; // الهامش
  const CELL = 38;
  const x = (i: number) => M + i * CELL;
  const y = (j: number) => M + (8 - j) * CELL; // المحور الشاقولي صاعد

  const points: { name: string; px: number; py: number; lx: number; ly: number }[] = [
    { name: "A", px: x(2), py: y(5), lx: x(2) - 16, ly: y(5) - 8 },
    { name: "B", px: x(6), py: y(3), lx: x(6) + 10, ly: y(3) + 5 },
    { name: "C", px: x(4), py: y(7), lx: x(4) + 8, ly: y(7) - 8 },
    { name: "D", px: x(5), py: y(2), lx: x(5) + 10, ly: y(2) + 14 },
    { name: "E", px: x(8), py: y(3), lx: x(8) - 4, ly: y(3) - 12 },
  ];

  return (
    <svg viewBox="0 0 360 360" role="img" aria-label="شبكة إحداثيات عليها النقاط A وB وC وD وE">
      {/* خطوط الشبكة */}
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i}>
          <line x1={x(i)} y1={y(0)} x2={x(i)} y2={y(8)} stroke={LINE} strokeWidth={1} />
          <line x1={x(0)} y1={y(i)} x2={x(8)} y2={y(i)} stroke={LINE} strokeWidth={1} />
        </g>
      ))}
      {/* المحوران */}
      <line x1={x(0) - 8} y1={y(0)} x2={x(8) + 12} y2={y(0)} stroke={NAVY} strokeWidth={1.8} />
      <polygon points={`${x(8) + 12},${y(0)} ${x(8) + 4},${y(0) - 4} ${x(8) + 4},${y(0) + 4}`} fill={NAVY} />
      <line x1={x(0)} y1={y(0) + 8} x2={x(0)} y2={y(8) - 12} stroke={NAVY} strokeWidth={1.8} />
      <polygon points={`${x(0)},${y(8) - 12} ${x(0) - 4},${y(8) - 4} ${x(0) + 4},${y(8) - 4}`} fill={NAVY} />
      {/* التدريجات والأرقام */}
      {Array.from({ length: 9 }, (_, i) => (
        <g key={`t${i}`} fontSize={11} fill={GRAY} fontFamily="Alexandria, Tajawal, sans-serif">
          <line x1={x(i)} y1={y(0)} x2={x(i)} y2={y(0) + 4} stroke={NAVY} strokeWidth={1.2} />
          <text x={x(i)} y={y(0) + 17} textAnchor="middle">{i}</text>
          {i > 0 && (
            <>
              <line x1={x(0) - 4} y1={y(i)} x2={x(0)} y2={y(i)} stroke={NAVY} strokeWidth={1.2} />
              <text x={x(0) - 8} y={y(i) + 4} textAnchor="end">{i}</text>
            </>
          )}
        </g>
      ))}
      <text x={x(8) + 8} y={y(0) + 18} fontSize={13} fontStyle="italic" fill={NAVY}>x</text>
      <text x={x(0) - 14} y={y(8) - 8} fontSize={13} fontStyle="italic" fill={NAVY}>y</text>
      {/* النقاط */}
      {points.map((p) => (
        <g key={p.name}>
          <circle cx={p.px} cy={p.py} r={4.5} fill={NAVY} />
          <text x={p.lx} y={p.ly} fontSize={14} fontWeight={700} fill={NAVY} fontFamily="Alexandria, Tajawal, sans-serif">
            {p.name}
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ───────────── المخطط البياني بالخطوط: القيم 12, 18, 15, 24, 20 ───────────── */

function LineChartFigure() {
  const X0 = 56;
  const YBASE = 252; // قيمة 0
  const PER = 8.8; // بكسل لكل وحدة
  const days = ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء"];
  const values = [12, 18, 15, 24, 20];
  const xs = [76, 150, 224, 298, 372];
  const y = (v: number) => YBASE - v * PER;

  return (
    <svg viewBox="0 0 420 300" role="img" aria-label="مخطط بياني بالخطوط لعدد الكتب المستعارة خلال خمسة أيام">
      <text x={210} y={18} textAnchor="middle" fontSize={13} fontWeight={700} fill={NAVY} fontFamily="Alexandria, Tajawal, sans-serif">
        عدد الكتب المستعارة من مكتبة المدرسة
      </text>
      {/* خطوط أفقية: رفيع لكل وحدة، أسمك لكل 5 */}
      {Array.from({ length: 25 }, (_, i) => i + 1).map((v) => (
        <line
          key={v}
          x1={X0}
          y1={y(v)}
          x2={396}
          y2={y(v)}
          stroke={v % 5 === 0 ? "#d9d4c7" : LINE}
          strokeWidth={v % 5 === 0 ? 1 : 0.6}
        />
      ))}
      {/* المحوران */}
      <line x1={X0} y1={260} x2={X0} y2={24} stroke={NAVY} strokeWidth={1.8} />
      <polygon points={`${X0},24 ${X0 - 4},32 ${X0 + 4},32`} fill={NAVY} />
      <line x1={X0 - 8} y1={YBASE} x2={404} y2={YBASE} stroke={NAVY} strokeWidth={1.8} />
      <polygon points={`404,${YBASE} 396,${YBASE - 4} 396,${YBASE + 4}`} fill={NAVY} />
      {/* أرقام المحور الشاقولي */}
      {[0, 5, 10, 15, 20, 25].map((v) => (
        <text key={v} x={X0 - 8} y={y(v) + 4} textAnchor="end" fontSize={11} fill={GRAY} fontFamily="Alexandria, Tajawal, sans-serif">
          {v}
        </text>
      ))}
      <text x={16} y={30} fontSize={12} fill={NAVY2} fontFamily="Tajawal, sans-serif">عدد الكتب</text>
      <text x={404} y={292} textAnchor="end" fontSize={12} fill={NAVY2} fontFamily="Tajawal, sans-serif">اليوم</text>
      {/* الخط والنقاط */}
      <polyline
        points={values.map((v, i) => `${xs[i]},${y(v)}`).join(" ")}
        fill="none"
        stroke={NAVY}
        strokeWidth={2.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {values.map((v, i) => (
        <g key={days[i]}>
          <circle cx={xs[i]} cy={y(v)} r={4.5} fill={GOLD} stroke={NAVY} strokeWidth={1.6} />
          <text x={xs[i]} y={278} textAnchor="middle" fontSize={12} fill={NAVY} fontFamily="Tajawal, sans-serif">
            {days[i]}
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ───────────── متوازي الأضلاع ABCD: ∠A = 65° مرسومة بدقة، AB = 9cm، AD = 5cm ───────────── */

function ParallelArrows({ cx, cy, ux, uy, double }: { cx: number; cy: number; ux: number; uy: number; double?: boolean }) {
  const px = -uy;
  const py = ux;
  const offsets = double ? [-5, 5] : [0];
  return (
    <g stroke={NAVY2} strokeWidth={1.6} fill="none" strokeLinecap="round">
      {offsets.map((o) => {
        const mx = cx + o * ux;
        const my = cy + o * uy;
        const tipX = mx + 5 * ux;
        const tipY = my + 5 * uy;
        return (
          <path
            key={o}
            d={`M ${mx - 5 * ux + 5 * px} ${my - 5 * uy + 5 * py} L ${tipX} ${tipY} L ${mx - 5 * ux - 5 * px} ${my - 5 * uy - 5 * py}`}
          />
        );
      })}
    </g>
  );
}

function ParallelogramFigure() {
  // A(40,180) B(280,180) — AB = 240px (يمثّل 9cm)؛ AD بطول 133.33px (يمثّل 5cm، النسبة 5/9 مضبوطة)
  // وبزاوية 65° عند A: D = A + 133.33·(cos65°, −sin65°)
  const A = { x: 40, y: 180 };
  const B = { x: 280, y: 180 };
  const AD = 133.33;
  const D = { x: A.x + AD * Math.cos((65 * Math.PI) / 180), y: A.y - AD * Math.sin((65 * Math.PI) / 180) };
  const C = { x: B.x + (D.x - A.x), y: B.y + (D.y - A.y) };
  const midAB = { x: (A.x + B.x) / 2, y: A.y };
  const midDC = { x: (D.x + C.x) / 2, y: D.y };
  const midAD = { x: (A.x + D.x) / 2, y: (A.y + D.y) / 2 };
  const midBC = { x: (B.x + C.x) / 2, y: (B.y + C.y) / 2 };
  const ux = (D.x - A.x) / AD;
  const uy = (D.y - A.y) / AD;
  const arcEnd = { x: A.x + 30 * Math.cos((65 * Math.PI) / 180), y: A.y - 30 * Math.sin((65 * Math.PI) / 180) };

  return (
    <svg viewBox="0 0 392 230" role="img" aria-label="متوازي أضلاع ABCD قياس زاويته A يساوي 65 درجة">
      <polygon
        points={`${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y} ${D.x},${D.y}`}
        fill="#f2e5c5"
        fillOpacity={0.4}
        stroke={NAVY}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      {/* قوس الزاوية A = 65° */}
      <path d={`M ${A.x + 30} ${A.y} A 30 30 0 0 0 ${arcEnd.x} ${arcEnd.y}`} fill="none" stroke={GOLD} strokeWidth={2} />
      <text x={A.x + 44} y={A.y - 18} fontSize={12.5} fill={NAVY} fontFamily="Alexandria, Tajawal, sans-serif">65°</text>
      {/* أسهم التوازي: زوج واحد على AB وDC، زوجان على AD وBC */}
      <ParallelArrows cx={midAB.x} cy={midAB.y} ux={1} uy={0} />
      <ParallelArrows cx={midDC.x} cy={midDC.y} ux={1} uy={0} />
      <ParallelArrows cx={midAD.x} cy={midAD.y} ux={ux} uy={uy} double />
      <ParallelArrows cx={midBC.x} cy={midBC.y} ux={ux} uy={uy} double />
      {/* الأطوال */}
      <text x={midAB.x} y={200} textAnchor="middle" fontSize={12.5} fill={NAVY} fontFamily="Alexandria, Tajawal, sans-serif">9 cm</text>
      <text x={midAD.x - 34} y={midAD.y - 4} fontSize={12.5} fill={NAVY} fontFamily="Alexandria, Tajawal, sans-serif">5 cm</text>
      {/* الرؤوس */}
      {[
        { n: "A", x: 28, y: 197 },
        { n: "B", x: 284, y: 197 },
        { n: "C", x: C.x + 6, y: C.y - 8 },
        { n: "D", x: D.x - 12, y: D.y - 10 },
      ].map((p) => (
        <text key={p.n} x={p.x} y={p.y} fontSize={14.5} fontWeight={700} fill={NAVY} fontFamily="Alexandria, Tajawal, sans-serif">
          {p.n}
        </text>
      ))}
    </svg>
  );
}

/* ───────────── المعيّن PQRS: ضلعه 6cm، ∠P = 60°، قطراه متعامدان (محسوبة بدقة) ───────────── */

function RhombusFigure() {
  // P(60,200) Q(228,200) S(144,54.5) R(312,54.5) — الأضلاع الأربعة = 168px، ∠P = 60°
  const P = { x: 60, y: 200 };
  const Q = { x: 228, y: 200 };
  const S = { x: 144, y: 54.5 };
  const R = { x: 312, y: 54.5 };
  const arcEnd = { x: P.x + 30 * Math.cos(Math.PI / 3), y: P.y - 30 * Math.sin(Math.PI / 3) };

  return (
    <svg viewBox="0 0 396 236" role="img" aria-label="معين PQRS طول ضلعه 6 سم وقياس زاويته P يساوي 60 درجة وقطراه متعامدان">
      <polygon
        points={`${P.x},${P.y} ${Q.x},${Q.y} ${R.x},${R.y} ${S.x},${S.y}`}
        fill="#f2e5c5"
        fillOpacity={0.4}
        stroke={NAVY}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      {/* القطران (متعامدان ويتنصفان) */}
      <line x1={P.x} y1={P.y} x2={R.x} y2={R.y} stroke={GRAY} strokeWidth={1.5} strokeDasharray="6 4" />
      <line x1={Q.x} y1={Q.y} x2={S.x} y2={S.y} stroke={GRAY} strokeWidth={1.5} strokeDasharray="6 4" />
      {/* علامة التعامد عند M */}
      <path d="M 193.79 122.75 L 189.29 114.96 L 181.5 119.46" fill="none" stroke={NAVY2} strokeWidth={1.4} />
      {/* قوس ∠P = 60° */}
      <path d={`M ${P.x + 30} ${P.y} A 30 30 0 0 0 ${arcEnd.x} ${arcEnd.y}`} fill="none" stroke={GOLD} strokeWidth={2} />
      <text x={P.x + 40} y={P.y - 22} fontSize={12.5} fill={NAVY} fontFamily="Alexandria, Tajawal, sans-serif">60°</text>
      {/* علامات تساوي الأضلاع الأربعة */}
      <g stroke={NAVY2} strokeWidth={1.6} strokeLinecap="round">
        <line x1={144} y1={194} x2={144} y2={206} />
        <line x1={264.8} y1={124.25} x2={275.2} y2={130.25} />
        <line x1={228} y1={48.5} x2={228} y2={60.5} />
        <line x1={96.8} y1={124.25} x2={107.2} y2={130.25} />
      </g>
      <text x={144} y={222} textAnchor="middle" fontSize={12.5} fill={NAVY} fontFamily="Alexandria, Tajawal, sans-serif">6 cm</text>
      {/* الرؤوس */}
      {[
        { n: "P", x: 44, y: 217 },
        { n: "Q", x: 236, y: 217 },
        { n: "R", x: 320, y: 50 },
        { n: "S", x: 126, y: 44 },
      ].map((p) => (
        <text key={p.n} x={p.x} y={p.y} fontSize={14.5} fontWeight={700} fill={NAVY} fontFamily="Alexandria, Tajawal, sans-serif">
          {p.n}
        </text>
      ))}
    </svg>
  );
}

/* ───────────── زاوية AOB = 135° مرسومة بقياسها الفعلي ───────────── */

function Angle135Figure() {
  const O = { x: 150, y: 170 };
  const rad = (135 * Math.PI) / 180;
  const B = { x: O.x - 150 * Math.SQRT1_2, y: O.y - 150 * Math.SQRT1_2 };
  const arcEnd = { x: O.x + 40 * Math.cos(rad), y: O.y - 40 * Math.sin(rad) };
  const label = { x: O.x + 60 * Math.cos(rad / 2), y: O.y - 60 * Math.sin(rad / 2) };

  return (
    <svg viewBox="0 0 320 210" role="img" aria-label="زاوية AOB قياسها 135 درجة مرسومة بمنقلة">
      <line x1={O.x} y1={O.y} x2={295} y2={O.y} stroke={NAVY} strokeWidth={2} strokeLinecap="round" />
      <line x1={O.x} y1={O.y} x2={B.x} y2={B.y} stroke={NAVY} strokeWidth={2} strokeLinecap="round" />
      <path d={`M ${O.x + 40} ${O.y} A 40 40 0 0 0 ${arcEnd.x} ${arcEnd.y}`} fill="none" stroke={GOLD} strokeWidth={2} />
      <text x={label.x} y={label.y + 4} textAnchor="middle" fontSize={13.5} fontWeight={700} fill={NAVY} fontFamily="Alexandria, Tajawal, sans-serif">
        135°
      </text>
      <text x={O.x - 4} y={192} textAnchor="middle" fontSize={14} fontWeight={700} fill={NAVY} fontFamily="Alexandria, Tajawal, sans-serif">O</text>
      <text x={300} y={188} fontSize={14} fontWeight={700} fill={NAVY} fontFamily="Alexandria, Tajawal, sans-serif">A</text>
      <text x={B.x - 14} y={B.y - 6} fontSize={14} fontWeight={700} fill={NAVY} fontFamily="Alexandria, Tajawal, sans-serif">B</text>
    </svg>
  );
}

/* ───────────── زاويتان متجاورتان على خط مستقيم: 63° و x ───────────── */

function LineAnglesFigure() {
  const O = { x: 160, y: 160 };
  const deg63 = (63 * Math.PI) / 180;
  const C = { x: O.x + 130 * Math.cos(deg63), y: O.y - 130 * Math.sin(deg63) };
  const arcR = { x: O.x + 44 * Math.cos(deg63), y: O.y - 44 * Math.sin(deg63) };
  const arcL = { x: O.x + 34 * Math.cos(deg63), y: O.y - 34 * Math.sin(deg63) };
  const labR = { x: O.x + 62 * Math.cos(deg63 / 2), y: O.y - 62 * Math.sin(deg63 / 2) };
  const labL = { x: O.x + 52 * Math.cos((Math.PI + deg63) / 2), y: O.y - 52 * Math.sin((Math.PI + deg63) / 2) };

  return (
    <svg viewBox="0 0 320 210" role="img" aria-label="زاويتان متجاورتان على خط مستقيم إحداهما 63 درجة والأخرى x">
      <line x1={20} y1={O.y} x2={300} y2={O.y} stroke={NAVY} strokeWidth={2} strokeLinecap="round" />
      <line x1={O.x} y1={O.y} x2={C.x} y2={C.y} stroke={NAVY} strokeWidth={2} strokeLinecap="round" />
      <path d={`M ${O.x + 44} ${O.y} A 44 44 0 0 0 ${arcR.x} ${arcR.y}`} fill="none" stroke={GOLD} strokeWidth={2} />
      <path d={`M ${arcL.x} ${arcL.y} A 34 34 0 0 0 ${O.x - 34} ${O.y}`} fill="none" stroke={NAVY2} strokeWidth={2} />
      <text x={labR.x} y={labR.y + 4} textAnchor="middle" fontSize={13} fontWeight={700} fill={NAVY} fontFamily="Alexandria, Tajawal, sans-serif">
        63°
      </text>
      <text x={labL.x} y={labL.y + 4} textAnchor="middle" fontSize={14} fontStyle="italic" fontWeight={700} fill={NAVY2}>
        x
      </text>
      <text x={14} y={178} fontSize={14} fontWeight={700} fill={NAVY} fontFamily="Alexandria, Tajawal, sans-serif">A</text>
      <text x={O.x - 5} y={182} fontSize={14} fontWeight={700} fill={NAVY} fontFamily="Alexandria, Tajawal, sans-serif">O</text>
      <text x={304} y={178} fontSize={14} fontWeight={700} fill={NAVY} fontFamily="Alexandria, Tajawal, sans-serif">B</text>
      <text x={C.x + 8} y={C.y - 4} fontSize={14} fontWeight={700} fill={NAVY} fontFamily="Alexandria, Tajawal, sans-serif">C</text>
    </svg>
  );
}

const FIGURES: Record<FigureId, () => ReactElement> = {
  coordGrid: CoordGridFigure,
  lineChart: LineChartFigure,
  parallelogram: ParallelogramFigure,
  rhombus: RhombusFigure,
  angle135: Angle135Figure,
  lineAngles: LineAnglesFigure,
};

export const FIGURE_CAPTIONS: Record<FigureId, string> = {
  coordGrid: "شبكة الإحداثيات — طول ضلع كل مربع يساوي وحدة واحدة",
  lineChart: "المخطط البياني بالخطوط — كل خط أفقي رفيع يمثّل كتاباً واحداً",
  parallelogram: "متوازي الأضلاع ABCD",
  rhombus: "المعيّن PQRS — قطراه مرسومان",
  angle135: "الزاوية AOB مقاسة بمنقلة",
  lineAngles: "زاويتان متجاورتان على الخط المستقيم AOB",
};

export function Figure({ id, withCaption = true }: { id: FigureId; withCaption?: boolean }) {
  const Comp = FIGURES[id];
  return (
    <div dir="ltr" className="my-4 rounded-xl border border-line bg-card p-3 sm:p-4">
      <div className="mx-auto max-w-xl">
        <Comp />
      </div>
      {withCaption && (
        <p dir="rtl" className="mt-2 text-center text-sm text-ink2">
          {FIGURE_CAPTIONS[id]}
        </p>
      )}
    </div>
  );
}
