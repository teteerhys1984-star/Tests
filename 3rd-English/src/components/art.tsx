import type { Clock } from "../data/exam";

export const C = {
  ink: "#2d2757",
  lav: "#8b7bd8",
  lavSoft: "#ece8fb",
  teal: "#27b5ad",
  tealSoft: "#d8f4f1",
  pink: "#f2749c",
  pinkSoft: "#ffe3ec",
  sun: "#ffc857",
  sunSoft: "#fff3d1",
};

export function ClockFace({ time, size = 112 }: { time: Clock; size?: number }) {
  const hourAngle = ((time.h % 12) + time.m / 60) * 30;
  const minAngle = time.m * 6;
  const pt = (angle: number, r: number) => {
    const a = ((angle - 90) * Math.PI) / 180;
    return [60 + r * Math.cos(a), 60 + r * Math.sin(a)] as const;
  };
  const [hx, hy] = pt(hourAngle, 22);
  const [mx, my] = pt(minAngle, 31);
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} role="img" aria-label="An analogue clock" className="shrink-0">
      <circle cx="60" cy="60" r="56" fill="#fff" stroke={C.lav} strokeWidth="4" />
      <circle cx="60" cy="60" r="50" fill={C.lavSoft} opacity=".55" />
      {Array.from({ length: 60 }).map((_, i) => {
        const [x1, y1] = pt(i * 6, i % 5 === 0 ? 46 : 48.5);
        const [x2, y2] = pt(i * 6, 50.5);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.lav} strokeWidth={i % 5 === 0 ? 1.6 : 0.7} opacity={i % 5 === 0 ? 0.9 : 0.5} />;
      })}
      {Array.from({ length: 12 }).map((_, i) => {
        const [x, y] = pt((i + 1) * 30, 39);
        return (
          <text key={i} x={x} y={y + 3.6} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={C.ink} fontFamily="inherit">
            {i + 1}
          </text>
        );
      })}
      <line x1="60" y1="60" x2={hx} y2={hy} stroke={C.ink} strokeWidth="5" strokeLinecap="round" />
      <line x1="60" y1="60" x2={mx} y2={my} stroke={C.pink} strokeWidth="3" strokeLinecap="round" />
      <circle cx="60" cy="60" r="4" fill={C.ink} />
    </svg>
  );
}

function Star({ filled, size = 18 }: { filled: boolean; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <path
        d="M12 2.5l2.9 6.2 6.8.8-5 4.6 1.3 6.7L12 17.4 6 20.8l1.3-6.7-5-4.6 6.8-.8z"
        fill={filled ? C.sun : "none"}
        stroke={filled ? "#f0a92a" : "#d5cfee"}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
export function Stars({ count }: { count: number }) {
  if (count === 0) {
    return (
      <span className="inline-flex items-center gap-1" role="img" aria-label="A cross">
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" stroke={C.pink} strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${count} stars`}>
      {Array.from({ length: count }).map((_, i) => (
        <Star key={i} filled />
      ))}
    </span>
  );
}

export function WhatsAppIcon({ size = 20 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} role="img" aria-label="WhatsApp">
      <path
        fill="#25D366"
        d="M16.01 3C8.83 3 3 8.82 3 16c0 2.29.6 4.52 1.74 6.49L3 29l6.71-1.72A12.95 12.95 0 0 0 16.01 29C23.18 29 29 23.18 29 16S23.18 3 16.01 3z"
      />
      <path
        fill="#fff"
        d="M22.6 19.3c-.33-.17-1.95-.96-2.25-1.07-.3-.11-.52-.17-.74.17-.22.33-.85 1.07-1.04 1.29-.19.22-.38.25-.71.08-.33-.17-1.4-.52-2.67-1.64-.99-.88-1.65-1.96-1.84-2.29-.19-.33-.02-.51.14-.68.15-.15.33-.38.5-.57.17-.19.22-.33.33-.55.11-.22.06-.41-.03-.57-.08-.17-.74-1.78-1.01-2.44-.27-.64-.54-.55-.74-.56h-.63c-.22 0-.57.08-.87.41-.3.33-1.14 1.11-1.14 2.71 0 1.6 1.17 3.15 1.33 3.37.17.22 2.3 3.51 5.58 4.92.78.34 1.39.54 1.86.69.78.25 1.5.21 2.06.13.63-.09 1.95-.8 2.22-1.57.27-.77.27-1.43.19-1.57-.08-.14-.3-.22-.63-.38z"
      />
    </svg>
  );
}

/** Friendly hero illustration: open book, pencil, palette, music note and stars. */
export function HeroArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 250" className={className} role="img" aria-label="An open book with a pencil, a paint palette, a music note and stars">
      <ellipse cx="180" cy="224" rx="130" ry="12" fill={C.lav} opacity=".14" />
      <circle cx="180" cy="116" r="104" fill={C.lavSoft} />
      <circle cx="292" cy="58" r="26" fill={C.pinkSoft} />
      <circle cx="58" cy="176" r="22" fill={C.tealSoft} />
      {/* book */}
      <path d="M180 92c-24-16-62-18-92-8v108c30-10 68-8 92 8z" fill="#fff" stroke={C.lav} strokeWidth="4" strokeLinejoin="round" />
      <path d="M180 92c24-16 62-18 92-8v108c-30-10-68-8-92 8z" fill="#fff" stroke={C.lav} strokeWidth="4" strokeLinejoin="round" />
      <path d="M180 92v108" stroke={C.lav} strokeWidth="4" />
      <path d="M104 112c20-5 44-3 60 6M104 132c20-5 44-3 60 6M104 152c20-5 44-3 60 6" stroke={C.teal} strokeWidth="4" strokeLinecap="round" fill="none" opacity=".8" />
      <path d="M256 112c-20-5-44-3-60 6M256 132c-20-5-44-3-60 6" stroke={C.pink} strokeWidth="4" strokeLinecap="round" fill="none" opacity=".85" />
      <rect x="198" y="148" width="40" height="18" rx="6" fill={C.sunSoft} stroke={C.sun} strokeWidth="2.5" />
      {/* bookmark */}
      <path d="M224 84v34l9-7 9 7V88z" fill={C.pink} />
      {/* pencil */}
      <g transform="rotate(32 300 170)">
        <rect x="290" y="108" width="20" height="92" rx="4" fill={C.sun} />
        <rect x="290" y="108" width="20" height="14" rx="4" fill={C.pink} />
        <path d="M290 200l10 22 10-22z" fill="#f6dcb7" />
        <path d="M296 213l4 9 4-9z" fill={C.ink} />
      </g>
      {/* palette */}
      <g transform="translate(40 76) rotate(-12)">
        <path d="M30 0C10 0-6 14-6 32c0 20 18 30 34 28 10-1 8-10 14-12 8-2 22 6 28-8C76 22 56 0 30 0z" fill="#fff" stroke={C.lav} strokeWidth="3.5" />
        <circle cx="14" cy="24" r="6" fill={C.pink} />
        <circle cx="30" cy="14" r="6" fill={C.sun} />
        <circle cx="48" cy="18" r="6" fill={C.teal} />
        <circle cx="22" cy="42" r="4.5" fill={C.lav} />
      </g>
      {/* music note */}
      <g fill="none" stroke={C.teal} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M300 38v30" />
        <path d="M300 38l16 5v10l-16-5" fill={C.teal} />
      </g>
      <ellipse cx="294" cy="70" rx="8" ry="6" fill={C.teal} />
      {/* stars */}
      <path d="M96 40l4 9 10 1-7.5 6.5 2.5 9.5-9-5-9 5 2.5-9.5L82 50l10-1z" fill={C.sun} />
      <path d="M222 30l2.6 5.8 6.4.6-4.8 4.2 1.5 6.2-5.7-3.3-5.7 3.3 1.5-6.2-4.8-4.2 6.4-.6z" fill={C.pink} opacity=".9" />
      <circle cx="150" cy="60" r="4" fill={C.lav} />
      <circle cx="330" cy="140" r="5" fill={C.sun} />
      <circle cx="30" cy="124" r="4" fill={C.pink} />
    </svg>
  );
}

export function BookMark({ size = 36 }: { size?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <rect width="48" height="48" rx="14" fill={C.lav} />
      <path d="M24 15c-4-3-10-3.5-14-2v21c4-1.5 10-1 14 2z" fill="#fff" />
      <path d="M24 15c4-3 10-3.5 14-2v21c-4-1.5-10-1-14 2z" fill={C.lavSoft} />
      <path d="M24 15v21" stroke={C.lav} strokeWidth="2" />
      <path d="M36 6l1.3 2.9 3.2.3-2.4 2.1.8 3.1-2.9-1.7-2.9 1.7.8-3.1-2.4-2.1 3.2-.3z" fill={C.sun} />
    </svg>
  );
}

export function Sparkle({ className = "", color = C.sun }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M12 1c1 6 4 9 11 11-7 2-10 5-11 11-1-6-4-9-11-11C8 10 11 7 12 1z" fill={color} />
    </svg>
  );
}
