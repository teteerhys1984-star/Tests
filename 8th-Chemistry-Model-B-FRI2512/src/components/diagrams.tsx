import React from "react";

/* ============================================================================
   Precise, zoomable SVG scientific diagrams.
   All diagrams are vector, RTL-safe (no mirrored text) and scientifically
   faithful to the printed figures of the source lessons.
============================================================================ */

const ELECTRON = "#7ee8f4";
const PROTON = "#fbbf24";
const NEUTRON = "#9aa8c4";
const RING = "rgba(158,194,226,0.42)";

/* ------------------------------------------------------------------ Bohr --- */

export const BohrAtom: React.FC<{
  symbol: string;
  shells: number[];
  size?: number;
  labelShells?: boolean;
  className?: string;
}> = ({ symbol, shells, size = 210, labelShells = false, className }) => {
  const c = size / 2;
  const nucleus = size * 0.13;
  const gap = (c - nucleus - 6) / Math.max(shells.length, 1);
  return (
    <svg viewBox={`0 0 ${size} ${size}`} width="100%" className={className} role="img" aria-label={`نموذج بور لذرة ${symbol}`}>
      <defs>
        <radialGradient id="nuc" cx="35%" cy="30%">
          <stop offset="0%" stopColor="#ffe6ae" />
          <stop offset="100%" stopColor="#e8990b" />
        </radialGradient>
      </defs>
      {shells.map((count, si) => {
        const r = nucleus + 8 + gap * (si + 1);
        const electrons = Array.from({ length: count }, (_, i) => {
          const a = (2 * Math.PI * i) / count - Math.PI / 2;
          return { x: c + r * Math.cos(a), y: c + r * Math.sin(a) };
        });
        return (
          <g key={si}>
            <circle cx={c} cy={c} r={r} fill="none" stroke={RING} strokeWidth="1.1" strokeDasharray="3 3" />
            {labelShells && (
              <text
                x={c + r * Math.cos(-Math.PI / 4)}
                y={c + r * Math.sin(-Math.PI / 4) - 4}
                fill="#8fa8c8"
                fontSize={size * 0.055}
                fontFamily="Rubik, sans-serif"
                textAnchor="middle"
              >
                {["K", "L", "M", "N", "O", "P", "Q"][si]}
              </text>
            )}
            {electrons.map((e, i) => (
              <circle key={i} cx={e.x} cy={e.y} r={size * 0.019} fill={ELECTRON} stroke="rgba(6,20,30,.5)" strokeWidth="0.6" />
            ))}
          </g>
        );
      })}
      <circle cx={c} cy={c} r={nucleus} fill="url(#nuc)" />
      <text
        x={c}
        y={c + size * 0.022}
        textAnchor="middle"
        fontSize={size * 0.1}
        fontWeight="600"
        fill="#3a2606"
        fontFamily="Rubik, sans-serif"
      >
        {symbol}
      </text>
    </svg>
  );
};

/* ------------------------------------------------------------ Lewis atom --- */

export const LewisAtom: React.FC<{
  symbol: string;
  sides: [number, number, number, number]; // top, right, bottom, left — dots per side
  size?: number;
}> = ({ symbol, sides, size = 150 }) => {
  const c = size / 2;
  const box = size * 0.28;
  /* offsets per side: 1 dot -> centre · 2 dots -> a symmetric pair · 3 dots -> full */
  const OFF = [[0], [-1, 1], [-1, 0, 1]];
  const spots: Record<number, { x: number; y: number }[]> = {
    0: OFF.flatMap((ks) => ks.map((k) => ({ x: c + k * box * 0.42, y: box * 0.42 }))),
    1: OFF.flatMap((ks) => ks.map((k) => ({ x: size - box * 0.42, y: c + k * box * 0.42 }))),
    2: OFF.flatMap((ks) => ks.map((k) => ({ x: c + k * box * 0.42, y: size - box * 0.42 }))),
    3: OFF.flatMap((ks) => ks.map((k) => ({ x: box * 0.42, y: c + k * box * 0.42 }))),
  };
  const dots: { x: number; y: number }[] = [];
  sides.forEach((n, i) => {
    for (let k = 0; k < n; k++) dots.push(spots[i][k]);
  });
  return (
    <svg viewBox={`0 0 ${size} ${size}`} width="100%" role="img" aria-label={`تمثيل لويس لذرة ${symbol}`}>
      <rect
        x={box}
        y={box}
        width={size - 2 * box}
        height={size - 2 * box}
        rx={size * 0.06}
        fill="rgba(56,211,230,0.05)"
        stroke="rgba(158,194,226,0.22)"
        strokeWidth="1"
      />
      <text
        x={c}
        y={c + size * 0.06}
        textAnchor="middle"
        fontSize={size * 0.2}
        fontWeight="600"
        fill="#e8eefc"
        fontFamily="Rubik, sans-serif"
      >
        {symbol}
      </text>
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={size * 0.032} fill={ELECTRON} />
      ))}
    </svg>
  );
};

/* ------------------------------------------------------- Lewis molecule --- */

/** Two atoms joined by 1 / 2 / 3 shared electron pairs, with lone pairs. */
export const LewisMolecule: React.FC<{
  left: string;
  right: string;
  pairs: 1 | 2 | 3;
  loneLeft?: number;
  loneRight?: number;
  size?: number;
}> = ({ left, right, pairs, loneLeft = 0, loneRight = 0, size = 220 }) => {
  const h = size * 0.62;
  const w = size;
  const cy = h / 2;
  const ax = w * 0.3;
  const bx = w * 0.7;
  const r = size * 0.055;
  const bondOffset = pairs === 1 ? [0] : pairs === 2 ? [-r * 1.25, r * 1.25] : [-r * 2.1, 0, r * 2.1];
  const lone = (count: number, x: number, dir: -1 | 1) => {
    const out: { x: number; y: number }[] = [];
    const ys = [cy - r * 3.4, cy - r * 1.9, cy + r * 1.9, cy + r * 3.4];
    for (let i = 0; i < count; i++) out.push({ x: x + dir * r * 2.1, y: ys[i] });
    return out;
  };
  const dots = [...lone(loneLeft, ax, -1), ...lone(loneRight, bx, 1)];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" role="img" aria-label={`تمثيل لويس لجزيء ${left}${right}`}>
      {bondOffset.map((dy, i) => (
        <rect key={i} x={ax + r * 1.6} y={cy + dy - r * 0.32} width={bx - ax - r * 3.2} height={r * 0.64} rx={r * 0.32} fill={ELECTRON} />
      ))}
      <text x={ax} y={cy + size * 0.06} textAnchor="middle" fontSize={size * 0.15} fontWeight="600" fill="#e8eefc" fontFamily="Rubik, sans-serif">
        {left}
      </text>
      <text x={bx} y={cy + size * 0.06} textAnchor="middle" fontSize={size * 0.15} fontWeight="600" fill="#e8eefc" fontFamily="Rubik, sans-serif">
        {right}
      </text>
      {dots.map((d, i) => (
        <g key={i}>
          <circle cx={d.x - r * 0.55} cy={d.y} r={r * 0.5} fill={ELECTRON} />
          <circle cx={d.x + r * 0.55} cy={d.y} r={r * 0.5} fill={ELECTRON} />
        </g>
      ))}
    </svg>
  );
};

/* ------------------------------------------------------- Ionic transfer --- */

export const IonicTransfer: React.FC<{
  from: string;
  to: string;
  electrons: number;
  fromCharge?: string;
  toCharge?: string;
  width?: number;
}> = ({ from, to, electrons = 1, fromCharge = "+", toCharge = "−", width = 330 }) => {
  const h = 170;
  const cy = 78;
  return (
    <svg viewBox={`0 0 ${width} ${h}`} width="100%" role="img" aria-label={`انتقال ${electrons} إلكترون من ${from} إلى ${to}`}>
      <defs>
        <marker id="arrowHead" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#ffd88a" />
        </marker>
      </defs>
      <circle cx="62" cy={cy} r="34" fill="rgba(251,191,36,0.14)" stroke="rgba(251,191,36,0.5)" strokeWidth="1.4" />
      <text x="62" y={cy + 7} textAnchor="middle" fontSize="20" fontWeight="600" fill="#ffd88a" fontFamily="Rubik, sans-serif">
        {from}
      </text>
      <text x="62" y={cy - 40} textAnchor="middle" fontSize="13" fill="#ffd88a" fontFamily="Rubik, sans-serif">
        {fromCharge}
      </text>

      <circle cx={width - 62} cy={cy} r="34" fill="rgba(56,211,230,0.12)" stroke="rgba(56,211,230,0.55)" strokeWidth="1.4" />
      <text x={width - 62} y={cy + 7} textAnchor="middle" fontSize="20" fontWeight="600" fill="#7ee8f4" fontFamily="Rubik, sans-serif">
        {to}
      </text>
      <text x={width - 62} y={cy - 40} textAnchor="middle" fontSize="13" fill="#7ee8f4" fontFamily="Rubik, sans-serif">
        {toCharge}
      </text>

      <path
        d={`M 100 ${cy} Q ${width / 2} ${cy - 52} ${width - 104} ${cy}`}
        fill="none"
        stroke="#ffd88a"
        strokeWidth="1.8"
        strokeDasharray="5 4"
        markerEnd="url(#arrowHead)"
      />
      {Array.from({ length: electrons }, (_, i) => {
        const t = 0.16 + i * 0.26;
        const x = (1 - t) * (1 - t) * 100 + 2 * (1 - t) * t * (width / 2) + t * t * (width - 104);
        const y = (1 - t) * (1 - t) * cy + 2 * (1 - t) * t * (cy - 52) + t * t * cy;
        return <circle key={i} cx={x} cy={y} r="5" fill={ELECTRON} stroke="#04202a" strokeWidth="0.8" />;
      })}
      <text x={width / 2} y={cy - 62} textAnchor="middle" fontSize="12.5" fill="#c8d8ef" fontFamily="Rubik, sans-serif">
        {electrons} e⁻
      </text>
      <text x={width / 2} y={h - 12} textAnchor="middle" fontSize="12" fill="#8fa8c8" fontFamily="IBM Plex Sans Arabic, sans-serif" direction="rtl">
        انتقال الإلكترونات ثم تجاذب كهربائي بين الأيونين
      </text>
    </svg>
  );
};

/* ------------------------------------------------------------ Atom parts --- */

export const SubatomicMap: React.FC = () => (
  <svg viewBox="0 0 330 132" width="100%" role="img" aria-label="مكونات الذرة ومواقعها وشحناتها">
    <g fontFamily="Rubik, sans-serif">
      <circle cx="60" cy="34" r="13" fill={PROTON} />
      <text x="60" y="39" textAnchor="middle" fontSize="12" fill="#3a2606" fontWeight="700">p⁺</text>
      <text x="60" y="66" textAnchor="middle" fontSize="12" fill="#ffd88a">بروتون</text>
      <text x="60" y="84" textAnchor="middle" fontSize="11" fill="#c8d8ef">النواة · +1</text>

      <circle cx="165" cy="34" r="13" fill={NEUTRON} />
      <text x="165" y="39" textAnchor="middle" fontSize="12" fill="#1a2333" fontWeight="700">n⁰</text>
      <text x="165" y="66" textAnchor="middle" fontSize="12" fill="#b6c4dd">نيوترون</text>
      <text x="165" y="84" textAnchor="middle" fontSize="11" fill="#c8d8ef">النواة · 0</text>

      <circle cx="270" cy="34" r="13" fill={ELECTRON} />
      <text x="270" y="39" textAnchor="middle" fontSize="12" fill="#04202a" fontWeight="700">e⁻</text>
      <text x="270" y="66" textAnchor="middle" fontSize="12" fill="#7ee8f4">إلكترون</text>
      <text x="270" y="84" textAnchor="middle" fontSize="11" fill="#c8d8ef">سويات حول النواة · −1</text>

      <path d="M20 104 H310" stroke={RING} strokeWidth="1" />
      <text x="165" y="124" textAnchor="middle" fontSize="11.5" fill="#8fa8c8" fontFamily="IBM Plex Sans Arabic, sans-serif">
        كتلة الذرة تتركز في النواة ومعظم حجمها فراغ
      </text>
    </g>
  </svg>
);

/* --------------------------------------------------- Burner combustion ---- */

export const BurnerFlame: React.FC<{ complete: boolean }> = ({ complete }) => {
  const outer = complete ? "#7ee8f4" : "#fbbf24";
  const inner = complete ? "#38d3e6" : "#ffd88a";
  return (
    <svg viewBox="0 0 300 210" width="100%" role="img" aria-label={complete ? "لهب أزرق: احتراق تام" : "لهب أصفر: احتراق غير تام"}>
      <rect x="140" y="120" width="20" height="80" rx="4" fill="rgba(158,194,226,0.25)" stroke="rgba(158,194,226,0.4)" />
      <path d="M132 120 H168 L150 108 Z" fill="rgba(158,194,226,0.35)" />
      <path d="M150 108 C 128 76, 150 44, 150 30 C 150 44, 172 76, 150 108 Z" fill={inner} opacity="0.85" />
      <path d="M150 108 C 138 88, 150 66, 150 54 C 150 66, 162 88, 150 108 Z" fill="#eaf6ff" opacity={complete ? 0.75 : 0.35} />
      <ellipse cx="150" cy="112" rx={22} ry={9} fill={outer} opacity="0.35" />
      <text x="150" y="18" textAnchor="middle" fontSize="13" fill={outer} fontFamily="IBM Plex Sans Arabic, sans-serif">
        {complete ? "ثقب الهواء مفتوح — لهب أزرق" : "ثقب الهواء مغلق جزئياً — لهب أصفر"}
      </text>
      <g>
        <path
          d="M232 186 q 6 -12 14 -14 q 10 -3 12 -16"
          fill="none"
          stroke={complete ? "rgba(158,194,226,0.35)" : "rgba(255,216,138,0.5)"}
          strokeWidth="1.6"
        />
        <text x="252" y="176" fontSize="11.5" fill="#c8d8ef" fontFamily="IBM Plex Sans Arabic, sans-serif" textAnchor="middle">
          {complete ? "الصحن نظيف" : "طبقة سوداء"}
        </text>
      </g>
      <text x="70" y="196" fontSize="11.5" fill="#8fa8c8" fontFamily="IBM Plex Sans Arabic, sans-serif" textAnchor="middle">
        {complete ? "أكسجين كافٍ" : "أكسجين غير كافٍ"}
      </text>
      <path d="M60 120 v62" stroke={complete ? ELECTRON : "#ffd88a"} strokeWidth="1.4" strokeDasharray="4 4" />
      <circle cx="60" cy="98" r="9" fill="none" stroke={complete ? ELECTRON : "#ffd88a"} strokeWidth="1.2" />
      <text x="60" y="102" fontSize="10" textAnchor="middle" fill="#c8d8ef" fontFamily="Rubik, sans-serif">O₂</text>
    </svg>
  );
};
