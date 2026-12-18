import type { CSSProperties } from "react";

type P = { className?: string; style?: CSSProperties };

export function Star({ className = "", style, color = "#fbbf24" }: P & { color?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true">
      <path
        d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"
        fill={color}
        stroke="#fff"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Sparkle({ className = "", style, color = "#f9a8d4" }: P & { color?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true">
      <path d="M12 1c.9 6.2 4.8 10.1 11 11-6.2.9-10.1 4.8-11 11-.9-6.2-4.8-10.1-11-11C7.2 11.1 11.1 7.2 12 1z" fill={color} />
    </svg>
  );
}

export function Heart({ className = "", style, color = "#f472b6" }: P & { color?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true">
      <path d="M12 21s-8.5-5.2-8.5-11.2C3.5 6.5 5.8 4.5 8.3 4.5c1.5 0 2.9.8 3.7 2 .8-1.2 2.2-2 3.7-2 2.5 0 4.8 2 4.8 5.3C20.5 15.8 12 21 12 21z" fill={color} />
    </svg>
  );
}

export function Cloud({ className = "", style }: P) {
  return (
    <svg viewBox="0 0 64 36" className={className} style={style} aria-hidden="true">
      <path
        d="M16 34c-8 0-14-5-14-11.5C2 16 7 11.500 13 11.500c1-6 6-10 12-10 6.200 0 10.800 3.500 12.600 8.600C38.800 9.700 40 9.500 41.500 9.500c6 0 10 4 10.500 9 6.500.2 10 4 10 8.500C62 31 58 34 52 34z"
        fill="#fff"
        stroke="#e9d5ff"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function Pencil({ className = "", style }: P) {
  return (
    <svg viewBox="0 0 64 64" className={className} style={style} aria-hidden="true">
      <g transform="rotate(45 32 32)">
        <rect x="26" y="4" width="12" height="40" rx="2" fill="#fbbf24" />
        <rect x="26" y="4" width="12" height="8" rx="2" fill="#f472b6" />
        <rect x="26" y="12" width="12" height="3" fill="#cbd5e1" />
        <path d="M26 44h12l-6 14z" fill="#fde68a" />
        <path d="M29.500 52.500h5L32 58z" fill="#4c1d95" />
        <rect x="31" y="4" width="2" height="40" fill="#fff" opacity="0.35" />
      </g>
    </svg>
  );
}

export function Rainbow({ className = "", style }: P) {
  const arcs = ["#f472b6", "#fb923c", "#fcd34d", "#7dd3fc", "#a78bfa"];
  return (
    <svg viewBox="0 0 120 64" className={className} style={style} aria-hidden="true">
      {arcs.map((c, i) => (
        <path key={c} d={`M${8 + i * 7} 62a${52 - i * 7} ${52 - i * 7} 0 0 1 ${(52 - i * 7) * 2} 0`} fill="none" stroke={c} strokeWidth="7" strokeLinecap="round" />
      ))}
    </svg>
  );
}

/** A friendly open book with a smiling face. */
export function BookMascot({ className = "", style }: P) {
  return (
    <svg viewBox="0 0 200 160" className={className} style={style} aria-hidden="true">
      <ellipse cx="100" cy="148" rx="70" ry="8" fill="#c4b5fd" opacity="0.35" />
      <path d="M100 40C80 28 46 28 22 38v92c24-10 58-10 78 2z" fill="#fff" stroke="#a78bfa" strokeWidth="4" strokeLinejoin="round" />
      <path d="M100 40c20-12 54-12 78-2v92c-24-10-58-10-78 2z" fill="#fff" stroke="#a78bfa" strokeWidth="4" strokeLinejoin="round" />
      <path d="M22 38v92c24-10 58-10 78 2" fill="none" stroke="#f472b6" strokeWidth="6" strokeLinecap="round" opacity="0.0" />
      <path d="M100 40v92" stroke="#a78bfa" strokeWidth="4" />
      <path d="M30 56c18-6 42-6 62 2M30 72c18-6 42-6 62 2" stroke="#e9d5ff" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M170 56c-18-6-42-6-62 2M170 72c-18-6-42-6-62 2" stroke="#e9d5ff" strokeWidth="4" strokeLinecap="round" fill="none" />
      <circle cx="132" cy="94" r="7" fill="#3b2a55" />
      <circle cx="162" cy="94" r="7" fill="#3b2a55" />
      <circle cx="134" cy="91.500" r="2.200" fill="#fff" />
      <circle cx="164" cy="91.500" r="2.200" fill="#fff" />
      <circle cx="122" cy="108" r="7" fill="#fbcfe8" />
      <circle cx="172" cy="108" r="7" fill="#fbcfe8" />
      <path d="M138 108c4 8 14 8 18 0" stroke="#3b2a55" strokeWidth="4" strokeLinecap="round" fill="none" />
      <circle cx="56" cy="94" r="7" fill="#3b2a55" opacity="0" />
    </svg>
  );
}

/** A big, welcoming illustration for the first screen. */
export function Hero({ className = "" }: { className?: string }) {
  return (
    <div className={`relative mx-auto h-44 w-64 sm:h-52 sm:w-80 ${className}`} aria-hidden="true">
      <Rainbow className="absolute left-1/2 top-0 w-48 -translate-x-1/2 sm:w-56" />
      <Cloud className="absolute -left-2 top-6 w-20 animate-float-slow" />
      <Cloud className="absolute -right-3 top-2 w-16 animate-float" />
      <BookMascot className="absolute bottom-0 left-1/2 w-44 -translate-x-1/2 animate-float sm:w-52" />
      <Pencil className="absolute -left-1 bottom-2 w-14 animate-wiggle sm:w-16" />
      <Star className="absolute right-3 top-14 w-8 animate-wiggle" />
      <Star className="absolute left-10 top-1 w-5" color="#f9a8d4" />
      <Sparkle className="absolute right-0 bottom-10 w-6 animate-float" color="#c4b5fd" />
      <Heart className="absolute right-8 bottom-1 w-6 animate-float-slow" />
    </div>
  );
}

/** Floating decorations for page backgrounds. */
export function BackgroundDecor() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden no-print" aria-hidden="true">
      <Star className="absolute left-[4%] top-[18%] w-6 animate-wiggle opacity-80" />
      <Sparkle className="absolute right-[6%] top-[30%] w-5 animate-float opacity-80" color="#c4b5fd" />
      <Heart className="absolute left-[8%] top-[62%] w-5 animate-float-slow opacity-70" />
      <Star className="absolute right-[5%] top-[70%] w-7 animate-wiggle opacity-70" color="#f9a8d4" />
      <Sparkle className="absolute left-[46%] top-[6%] w-4 animate-float-slow opacity-70" color="#7dd3fc" />
    </div>
  );
}

export function SpeakerIcon({ muted, className = "h-5 w-5" }: { muted: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 5L6 9H3v6h3l5 4z" fill="currentColor" />
      {muted ? (
        <>
          <path d="M16 9l5 6" />
          <path d="M21 9l-5 6" />
        </>
      ) : (
        <>
          <path d="M15.500 8.500a5 5 0 010 7" />
          <path d="M18.500 5.500a9 9 0 010 13" />
        </>
      )}
    </svg>
  );
}

export function WhatsAppIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        d="M16.004 3C9.38 3 4 8.376 4 14.995c0 2.116.553 4.18 1.602 6.002L4 28l7.17-1.882a12.03 12.03 0 004.83 1.003h.004C22.62 27.12 28 21.743 28 15.125 28 8.51 22.62 3 16.004 3zm0 21.99h-.003a9.99 9.99 0 01-5.09-1.39l-.365-.217-4.256 1.117 1.135-4.15-.238-.38a9.96 9.96 0 01-1.53-5.314c0-5.514 4.488-10 10.006-10 2.672 0 5.184 1.04 7.073 2.93a9.93 9.93 0 012.926 7.07c-.003 5.515-4.49 9.334-10.658 9.334zm5.484-7.49c-.3-.15-1.777-.877-2.052-.977-.275-.1-.476-.15-.676.15-.2.3-.776.977-.95 1.177-.176.2-.35.226-.65.075-.3-.15-1.268-.467-2.416-1.49-.893-.797-1.496-1.78-1.67-2.08-.176-.3-.019-.463.13-.612.135-.134.3-.35.45-.526.15-.175.2-.3.3-.5.1-.2.05-.376-.025-.526-.075-.15-.676-1.63-.926-2.23-.244-.586-.492-.507-.676-.516l-.576-.01c-.2 0-.526.075-.8.376-.276.3-1.05 1.026-1.05 2.503 0 1.476 1.076 2.903 1.226 3.103.15.2 2.116 3.23 5.126 4.53.716.31 1.275.495 1.71.633.72.228 1.375.196 1.893.119.577-.086 1.777-.726 2.027-1.427.25-.7.25-1.3.175-1.427-.075-.125-.275-.2-.576-.35z"
      />
    </svg>
  );
}
