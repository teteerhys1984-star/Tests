import type { CSSProperties } from "react";

interface P {
  className?: string;
  style?: CSSProperties;
}

export function Star({ className = "", style }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true" focusable="false">
      <path
        d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"
        fill="#ffd84d"
        stroke="#e3a600"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Butterfly({ className = "", style }: P) {
  return (
    <svg viewBox="0 0 64 56" className={className} style={style} aria-hidden="true" focusable="false">
      <g className="flutter">
        <path d="M32 26C22 6 4 4 6 20c1 10 14 14 26 6z" fill="#f9a8d4" stroke="#c2417f" strokeWidth="1.6" />
        <path d="M32 28C20 30 8 38 14 48c6 7 16-4 18-20z" fill="#c4b5fd" stroke="#6d4fd0" strokeWidth="1.6" />
        <path d="M32 26c10-20 28-22 26-6-1 10-14 14-26 6z" fill="#f9a8d4" stroke="#c2417f" strokeWidth="1.6" />
        <path d="M32 28c12 2 24 10 18 20-6 7-16-4-18-20z" fill="#c4b5fd" stroke="#6d4fd0" strokeWidth="1.6" />
        <circle cx="16" cy="18" r="3" fill="#fff" opacity=".8" />
        <circle cx="48" cy="18" r="3" fill="#fff" opacity=".8" />
      </g>
      <rect x="30" y="16" width="4" height="26" rx="2" fill="#2f2557" />
      <path d="M31 17c-2-6-5-8-7-8M33 17c2-6 5-8 7-8" stroke="#2f2557" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Flower({ className = "", style, color = "#ff8fb8" }: P & { color?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} style={style} aria-hidden="true" focusable="false">
      {[0, 72, 144, 216, 288].map((r) => (
        <ellipse key={r} cx="24" cy="12" rx="7" ry="10" fill={color} stroke="#fff" strokeWidth="1.5" transform={`rotate(${r} 24 24)`} />
      ))}
      <circle cx="24" cy="24" r="6.5" fill="#ffd84d" stroke="#e3a600" strokeWidth="1.4" />
    </svg>
  );
}

export function Book({ className = "", style }: P) {
  return (
    <svg viewBox="0 0 56 48" className={className} style={style} aria-hidden="true" focusable="false">
      <path d="M28 10C20 5 10 5 4 8v32c6-3 16-3 24 2z" fill="#c4b5fd" stroke="#6d4fd0" strokeWidth="2" strokeLinejoin="round" />
      <path d="M28 10c8-5 18-5 24-2v32c-6-3-16-3-24 2z" fill="#fbcfe8" stroke="#c2417f" strokeWidth="2" strokeLinejoin="round" />
      <path d="M10 15c4-1 9-1 14 1M10 22c4-1 9-1 14 1M32 16c5-2 10-2 14-1M32 23c5-2 10-2 14-1" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function Pencil({ className = "", style }: P) {
  return (
    <svg viewBox="0 0 24 64" className={className} style={style} aria-hidden="true" focusable="false">
      <rect x="4" y="6" width="16" height="40" fill="#ffd84d" stroke="#d99a00" strokeWidth="1.6" />
      <path d="M12 6v40M4 26h16" stroke="#d99a00" strokeWidth="1" opacity=".5" />
      <path d="M4 46l8 16 8-16z" fill="#ffe4c4" stroke="#d99a00" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M9.5 55l2.5 7 2.5-7z" fill="#2f2557" />
      <rect x="4" y="6" width="16" height="6" fill="#f9a8d4" stroke="#c2417f" strokeWidth="1.6" />
    </svg>
  );
}

/** A friendly original bunny mascot. */
export function Bunny({ className = "", style, cheer = false }: P & { cheer?: boolean }) {
  return (
    <svg viewBox="0 0 160 180" className={className} style={style} aria-hidden="true" focusable="false">
      {/* ears */}
      <ellipse cx="56" cy="44" rx="15" ry="38" fill="#fff" stroke="#2f2557" strokeWidth="3" transform="rotate(-8 56 44)" />
      <ellipse cx="56" cy="46" rx="7" ry="26" fill="#ffc2da" transform="rotate(-8 56 46)" />
      <ellipse cx="104" cy="44" rx="15" ry="38" fill="#fff" stroke="#2f2557" strokeWidth="3" transform="rotate(8 104 44)" />
      <ellipse cx="104" cy="46" rx="7" ry="26" fill="#ffc2da" transform="rotate(8 104 46)" />
      {/* body */}
      <ellipse cx="80" cy="150" rx="40" ry="28" fill="#fff" stroke="#2f2557" strokeWidth="3" />
      <ellipse cx="80" cy="152" rx="22" ry="17" fill="#fde7f1" />
      {/* arms */}
      {cheer ? (
        <>
          <path d="M44 140c-14-6-20-22-16-34" stroke="#2f2557" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M116 140c14-6 20-22 16-34" stroke="#2f2557" strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle cx="28" cy="104" r="7" fill="#fff" stroke="#2f2557" strokeWidth="3" />
          <circle cx="132" cy="104" r="7" fill="#fff" stroke="#2f2557" strokeWidth="3" />
        </>
      ) : (
        <>
          <ellipse cx="46" cy="146" rx="9" ry="13" fill="#fff" stroke="#2f2557" strokeWidth="3" />
          <ellipse cx="114" cy="146" rx="9" ry="13" fill="#fff" stroke="#2f2557" strokeWidth="3" />
        </>
      )}
      {/* head */}
      <ellipse cx="80" cy="98" rx="48" ry="40" fill="#fff" stroke="#2f2557" strokeWidth="3" />
      <circle cx="62" cy="94" r="5.5" fill="#2f2557" />
      <circle cx="98" cy="94" r="5.5" fill="#2f2557" />
      <circle cx="64" cy="92" r="1.8" fill="#fff" />
      <circle cx="100" cy="92" r="1.8" fill="#fff" />
      <circle cx="48" cy="108" r="8" fill="#ffb3d1" opacity=".75" />
      <circle cx="112" cy="108" r="8" fill="#ffb3d1" opacity=".75" />
      <ellipse cx="80" cy="106" rx="5" ry="3.6" fill="#ff7fae" />
      <path d="M80 110v4M80 114c-4 5-10 5-13 1M80 114c4 5 10 5 13 1" stroke="#2f2557" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      {/* bow */}
      <path d="M118 60l16-10v22z" fill="#c4b5fd" stroke="#6d4fd0" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M118 60l-16-10v22z" fill="#c4b5fd" stroke="#6d4fd0" strokeWidth="2.4" strokeLinejoin="round" />
      <circle cx="118" cy="60" r="5" fill="#f9a8d4" stroke="#c2417f" strokeWidth="2" />
    </svg>
  );
}

export function SoundOn({ className = "" }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" fillOpacity=".15" />
      <path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12" />
    </svg>
  );
}

export function SoundOff({ className = "" }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" fillOpacity=".15" />
      <path d="M17 9l5 6M22 9l-5 6" />
    </svg>
  );
}

export function WhatsAppIcon({ className = "" }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} role="img" aria-label="WhatsApp" fill="currentColor">
      <title>WhatsApp</title>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}

/** Scattered decoration for page backgrounds. Purely decorative. */
export function Scatter() {
  return (
    <div className="no-print pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <Star className="twinkle absolute left-[4%] top-24 h-6 w-6 opacity-80" />
      <Star className="twinkle absolute right-[6%] top-40 h-5 w-5 opacity-80" style={{ animationDelay: "0.8s" }} />
      <Flower className="floaty absolute -left-4 top-[45%] hidden h-16 w-16 opacity-70 md:block" color="#ffb3d1" />
      <Flower className="floaty absolute -right-3 top-[60%] hidden h-14 w-14 opacity-70 md:block" color="#c4b5fd" style={{ animationDelay: "1s" }} />
      <Butterfly className="floaty absolute right-[10%] top-16 hidden h-10 w-12 sm:block" />
    </div>
  );
}
