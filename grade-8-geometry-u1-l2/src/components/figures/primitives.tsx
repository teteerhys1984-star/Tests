import type { ReactNode } from 'react';
import { add, dist, mid, scale, sub, unit, type Vec } from '../../geometry/core';

export interface ScreenPoint {
  x: number;
  y: number;
}

export interface Projection {
  project: (p: Vec) => ScreenPoint;
  width: number;
  height: number;
  scale: number;
}

/**
 * إسقاط هندسي متساوي المقاييس: الوحدة نفسها أفقياً وعمودياً، لذلك تبقى
 * الزوايا والأطوال النسبية صحيحة عند أي حجم عرض.
 */
export function makeProjection(
  points: Vec[],
  unit = 46,
  pad = 34,
): Projection {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const width = (maxX - minX) * unit + pad * 2;
  const height = (maxY - minY) * unit + pad * 2;
  return {
    scale: unit,
    width,
    height,
    project: (p: Vec) => ({
      x: pad + (p[0] - minX) * unit,
      y: height - pad - (p[1] - minY) * unit,
    }),
  };
}

interface FigureProps {
  projection: Projection;
  label: string;
  children: ReactNode;
  wide?: boolean;
}

export function FigureSvg({ projection, label, children, wide }: FigureProps) {
  return (
    <div className={`figure${wide ? ' figure--wide' : ''}`}>
      <svg
        viewBox={`0 0 ${projection.width.toFixed(1)} ${projection.height.toFixed(1)}`}
        role="img"
        aria-label={label}
        className="figure__svg"
      >
        <g>{children}</g>
      </svg>
    </div>
  );
}

export function Seg({
  p,
  a,
  b,
  dashed,
  accent,
  width = 2,
}: {
  p: Projection;
  a: Vec;
  b: Vec;
  dashed?: boolean;
  accent?: boolean;
  width?: number;
}) {
  const s = p.project(a);
  const e = p.project(b);
  return (
    <line
      x1={s.x}
      y1={s.y}
      x2={e.x}
      y2={e.y}
      className={`seg${dashed ? ' seg--dashed' : ''}${accent ? ' seg--accent' : ''}`}
      strokeWidth={width}
    />
  );
}

/** مستقيم كامل يمر بالنقطتين، يُقصّه إطار الرسم تلقائياً. */
export function LineThrough({
  p,
  a,
  b,
  dashed,
}: {
  p: Projection;
  a: Vec;
  b: Vec;
  dashed?: boolean;
}) {
  const d = unit(sub(b, a));
  const far = 2000;
  return <Seg p={p} a={add(a, scale(d, -far))} b={add(a, scale(d, far))} dashed={dashed} />;
}

/** نصف مستقيم أصله `from` ويمر بـ `through`. */
export function Ray({
  p,
  from,
  through,
  dashed,
  accent,
}: {
  p: Projection;
  from: Vec;
  through: Vec;
  dashed?: boolean;
  accent?: boolean;
}) {
  const d = unit(sub(through, from));
  return <Seg p={p} a={from} b={add(from, scale(d, 2000))} dashed={dashed} accent={accent} />;
}

export function CircleShape({
  p,
  c,
  r,
  dashed,
  accent,
}: {
  p: Projection;
  c: Vec;
  r: number;
  dashed?: boolean;
  accent?: boolean;
}) {
  const center = p.project(c);
  return (
    <circle
      cx={center.x}
      cy={center.y}
      r={r * p.scale}
      className={`seg${dashed ? ' seg--dashed' : ''}${accent ? ' seg--accent' : ''}`}
      fill="none"
      strokeWidth={2}
    />
  );
}

export function Dot({ p, at }: { p: Projection; at: Vec }) {
  const s = p.project(at);
  return <circle cx={s.x} cy={s.y} r={3.4} className="dot" />;
}

export function Label({
  p,
  at,
  children,
  dx = 0,
  dy = 0,
  sub,
}: {
  p: Projection;
  at: Vec;
  children: ReactNode;
  dx?: number;
  dy?: number;
  sub?: boolean;
}) {
  const s = p.project(at);
  return (
    <text
      x={s.x + dx}
      y={s.y + dy}
      className={`pt-label${sub ? ' pt-label--sub' : ''}`}
      textAnchor="middle"
      dominantBaseline="middle"
    >
      {children}
    </text>
  );
}

/** علامات تساوي الأطوال: عدد `count` من الشرطات المتعامدة على منتصف القطعة. */
export function Ticks({
  p,
  a,
  b,
  count = 1,
}: {
  p: Projection;
  a: Vec;
  b: Vec;
  count?: number;
}) {
  const m = mid(a, b);
  const d = unit(sub(b, a));
  const n: Vec = [-d[1], d[0]];
  // الإزاحات بالبكسل ثم تُحوّل إلى وحدات الرسم، حتى تبقى الشرطات ملتصقة بالقطعة
  const step = 7 / p.scale;
  const half = 4.5 / p.scale;
  const lines = [];
  for (let i = 0; i < count; i += 1) {
    const offset = (i - (count - 1) / 2) * step;
    const base = add(m, scale(d, offset));
    const s = p.project(add(base, scale(n, -half)));
    const e = p.project(add(base, scale(n, half)));
    lines.push(
      <line key={i} x1={s.x} y1={s.y} x2={e.x} y2={e.y} className="mark" strokeWidth={2} />,
    );
  }
  return <g>{lines}</g>;
}

/** علامة الزاوية القائمة عند `p` بين الشعاعين نحو `a` و`b`. */
export function RightAngle({
  projection,
  p,
  a,
  b,
  size = 13,
}: {
  projection: Projection;
  p: Vec;
  a: Vec;
  b: Vec;
  size?: number;
}) {
  const u = unit(sub(a, p));
  const v = unit(sub(b, p));
  const c1 = projection.project(add(p, scale(u, size / projection.scale)));
  const c2 = projection.project(add(p, scale(add(u, v), size / projection.scale)));
  const c3 = projection.project(add(p, scale(v, size / projection.scale)));
  return (
    <path
      d={`M ${c1.x} ${c1.y} L ${c2.x} ${c2.y} L ${c3.x} ${c3.y}`}
      className="mark mark--right"
      fill="none"
      strokeWidth={1.8}
    />
  );
}

/** سهم انسحاب من نقطة إلى صورتها. */
export function Arrow({
  p,
  from,
  to,
  dashed,
}: {
  p: Projection;
  from: Vec;
  to: Vec;
  dashed?: boolean;
}) {
  const s = p.project(from);
  const e = p.project(to);
  return (
    <g>
      <line
        x1={s.x}
        y1={s.y}
        x2={e.x}
        y2={e.y}
        className="arrow-line"
        strokeWidth={2}
        strokeDasharray={dashed ? '6 5' : undefined}
      />
      <path
        d={`M ${e.x} ${e.y} L ${e.x - 9} ${e.y + 4.5} L ${e.x - 9} ${e.y - 4.5} Z`}
        className="arrow-head"
        transform={`rotate(${(Math.atan2(e.y - s.y, e.x - s.x) * 180) / Math.PI} ${e.x} ${e.y})`}
      />
    </g>
  );
}

/** تسمية طول عند منتصف قطعة، بإزاحة عمودية بالميليمترات التخطيطية. */
export function LengthLabel({
  p,
  a,
  b,
  children,
  side = 1,
  gap = 17,
  awayFrom,
  at = 0.5,
}: {
  p: Projection;
  a: Vec;
  b: Vec;
  children: ReactNode;
  side?: 1 | -1;
  gap?: number;
  /** إذا مُرّرت نقطة، توضع التسمية في الجهة الأبعد عنها تلقائياً. */
  awayFrom?: Vec;
  /** موضع التسمية على القطعة (٠ = a، ١ = b)، لتجنّب نقطة منتصف مسمّاة. */
  at?: number;
}) {
  const m = add(a, scale(sub(b, a), at));
  const d = unit(sub(b, a));
  const positive: Vec = [-d[1], d[0]];
  let sign = side;
  if (awayFrom) {
    const distPos = Math.hypot(
      m[0] + positive[0] - awayFrom[0],
      m[1] + positive[1] - awayFrom[1],
    );
    const distNeg = Math.hypot(
      m[0] - positive[0] - awayFrom[0],
      m[1] - positive[1] - awayFrom[1],
    );
    sign = distPos >= distNeg ? 1 : -1;
  }
  const n: Vec = sign > 0 ? positive : [d[1], -d[0]];
  const s = p.project(add(m, scale(n, gap / p.scale)));
  return (
    <text x={s.x} y={s.y} className="length-label" textAnchor="middle" dominantBaseline="middle">
      {children}
    </text>
  );
}

/**
 * علامة توازٍ على شكل سهم اتجاهي كما في الكتاب: سهم ممتلئ يقف على القطعة
 * ويتّجه الوجهة نفسها على المستقيمين المتوازيين، فيُقرأ التوازي من الرسم.
 */
/** اتجاه موحّد للقطعة: نحو اليمين، وللمستقيم العمودي نحو الأعلى. */
export function canonicalDirection(a: Vec, b: Vec): Vec {
  const d = unit(sub(b, a));
  const dir = d[0] < -1e-9 || (Math.abs(d[0]) <= 1e-9 && d[1] < 0) ? [-d[0], -d[1]] : d;
  // تحويل الصفر السالب إلى صفر حتى يتساوى السهمان تماماً.
  return [dir[0] + 0, dir[1] + 0];
}

export function ParallelMarks({
  p,
  a,
  b,
  at = 0.5,
}: {
  p: Projection;
  a: Vec;
  b: Vec;
  at?: number;
}) {
  const m = add(a, scale(sub(b, a), at));
  // اتجاه قانوني واحد حتى يشير السهمان إلى الجهة نفسها على المتوازيين.
  const d = canonicalDirection(a, b);
  const n: Vec = [-d[1], d[0]];
  const tipLen = 8 / p.scale;
  const back = 6.5 / p.scale;
  const half = 5.2 / p.scale;
  const tip = p.project(add(m, scale(d, tipLen)));
  const base = add(m, scale(d, -back));
  const c1 = p.project(add(base, scale(n, half)));
  const c2 = p.project(add(base, scale(n, -half)));
  return (
    <path
      d={`M ${tip.x} ${tip.y} L ${c1.x} ${c1.y} L ${c2.x} ${c2.y} Z`}
      className="mark mark--parallel"
      strokeWidth={1.2}
      strokeLinejoin="round"
    />
  );
}

/** ملاحظة أسفل الرسم (مثل: الرسم تخطيطي). */
export function FigureNote({ children }: { children: ReactNode }) {
  return <p className="figure__note">{children}</p>;
}

export const lengthOf = (a: Vec, b: Vec): number => dist(a, b);
