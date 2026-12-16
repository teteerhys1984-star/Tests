import type { ReactNode } from 'react';

export const COL = {
  blue: '#1d6fd8',
  green: '#0b8a5f',
  red: '#d1361f',
  purple: '#7c3aed',
  ink: '#0f2a3a',
  grey: '#64748b',
  light: '#cbd5e1',
  amber: '#d97706',
};
export type ColName = keyof typeof COL;

/** رؤوس الأسهم بحجم ثابت لا يتأثر بسماكة الخط */
export function Defs() {
  return (
    <defs>
      {(Object.keys(COL) as ColName[]).map((k) => (
        <marker key={k} id={`mk-${k}`} viewBox="0 0 12 9" refX="11" refY="4.5" markerWidth="12" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto">
          <path d="M0,0 L12,4.5 L0,9 z" fill={COL[k]} />
        </marker>
      ))}
    </defs>
  );
}

export function Arrow({ x1, y1, x2, y2, c = 'ink', w = 3, dash }: { x1: number; y1: number; x2: number; y2: number; c?: ColName; w?: number; dash?: string }) {
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={COL[c]} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" markerEnd={`url(#mk-${c})`} />;
}

export function Line({ x1, y1, x2, y2, c = 'grey', w = 1.5, dash }: { x1: number; y1: number; x2: number; y2: number; c?: ColName; w?: number; dash?: string }) {
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={COL[c]} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" />;
}

export function Dot({ x, y, r = 4, c = 'ink' }: { x: number; y: number; r?: number; c?: ColName }) {
  return <circle cx={x} cy={y} r={r} fill={COL[c]} />;
}

/** نص لاتيني: رمز + دليل سفلي + لاحقة؛ بهالة بيضاء لضمان الوضوح */
export function Txt({
  x,
  y,
  t,
  sub,
  post,
  anchor = 'middle',
  size = 15,
  c = 'ink',
  weight = 600,
  halo = true,
  italic = true,
}: {
  x: number;
  y: number;
  t: string;
  sub?: string;
  post?: string;
  anchor?: 'start' | 'middle' | 'end';
  size?: number;
  c?: ColName | string;
  weight?: number;
  halo?: boolean;
  italic?: boolean;
}) {
  const fill = c in COL ? COL[c as ColName] : c;
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontSize={size}
      fontWeight={weight}
      fill={fill}
      direction="ltr"
      style={{ unicodeBidi: 'isolate', fontFamily: "'Manrope','IBM Plex Sans Arabic','Times New Roman',serif" }}
      stroke={halo ? '#fff' : undefined}
      strokeWidth={halo ? 3.5 : undefined}
      paintOrder={halo ? 'stroke' : undefined}
      strokeLinejoin="round"
    >
      <tspan fontStyle={italic ? 'italic' : 'normal'}>{t}</tspan>
      {sub && (
        <tspan dy={size * 0.28} fontSize={size * 0.68} fontStyle="normal">
          {sub}
        </tspan>
      )}
      {post && (
        <tspan dy={sub ? -size * 0.28 : 0} fontStyle="normal" fontWeight={500}>
          {post}
        </tspan>
      )}
    </text>
  );
}

/** عدد بالصيغة العلمية داخل SVG: مثال 3×10⁻⁶ C */
export function Sci({ x, y, mant, exp, unit, anchor = 'middle', size = 13, c = 'ink' }: { x: number; y: number; mant: string; exp: string; unit: string; anchor?: 'start' | 'middle' | 'end'; size?: number; c?: ColName }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={600} fill={COL[c]} direction="ltr" style={{ unicodeBidi: 'isolate', fontFamily: "'Manrope',sans-serif" }}>
      <tspan>{mant}×10</tspan>
      <tspan dy={-size * 0.4} fontSize={size * 0.7}>
        {exp}
      </tspan>
      <tspan dy={size * 0.4}> {unit}</tspan>
    </text>
  );
}

/** خط أبعاد بسهمين متعاكسين */
export function Dim({ x1, x2, y, label, size = 14 }: { x1: number; x2: number; y: number; label: string; size?: number }) {
  const m = (x1 + x2) / 2;
  return (
    <g>
      <Arrow x1={m - 4} y1={y} x2={x1} y2={y} c="grey" w={1.6} />
      <Arrow x1={m + 4} y1={y} x2={x2} y2={y} c="grey" w={1.6} />
      <rect x={m - 4 * label.length - 6} y={y - 10} width={8 * label.length + 12} height={20} fill="#fff" />
      <Txt x={m} y={y + 5} t={label} size={size} c="grey" halo={false} italic={false} />
    </g>
  );
}

export function Svg({ vb, label, children, maxW = 460 }: { vb: string; label: string; children: ReactNode; maxW?: number }) {
  return (
    <svg viewBox={vb} role="img" aria-label={label} className="fig-svg" style={{ maxWidth: maxW }}>
      <Defs />
      {children}
    </svg>
  );
}

export function Pt({ x, y, name, dx = 0, dy = -10, c = 'ink' }: { x: number; y: number; name: string; dx?: number; dy?: number; c?: ColName }) {
  return (
    <g>
      <Dot x={x} y={y} r={3.8} c={c} />
      <Txt x={x + dx} y={y + dy} t={name} size={15} c={c} />
    </g>
  );
}
