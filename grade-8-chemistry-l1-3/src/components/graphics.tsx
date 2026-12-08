import type { LewisDiagram } from "../data/exam";

/* ─────────────────────────────── icons ─────────────────────────────── */

export function IconPhone({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.4.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.4 0 .8-.2 1l-2.3 2.2z"
        fill="currentColor"
      />
    </svg>
  );
}

export function IconWhatsApp({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347M12.05 21.785h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884M20.463 3.488A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413"
      />
    </svg>
  );
}

export function IconArrow({
  className = "",
  flip = false,
}: {
  className?: string;
  flip?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      <path
        d="M5 12h14M13 6l6 6-6 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconDownload({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 3v12m0 0 4.5-4.5M12 15l-4.5-4.5M4 19h16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconPrint({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M7 8V3h10v5M7 18H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v7H7z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconSound({
  muted,
  className = "",
}: {
  muted: boolean;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M4 9v6h4l5 4V5L8 9H4z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      {muted ? (
        <path
          d="M16 9.5l5 5m0-5l-5 5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export function IconLock({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M7 11V8a5 5 0 0 1 10 0v3M5.5 11h13v9h-13z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconFlask({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M9.5 3h5M10.5 3v6.2L5.6 17.6A2 2 0 0 0 7.3 20.7h9.4a2 2 0 0 0 1.7-3.1L13.5 9.2V3M8 14.5h8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ─────────────────────────── the Bohr atom ─────────────────────────── */

export function AtomMark({
  className = "",
  animated = true,
}: {
  className?: string;
  animated?: boolean;
}) {
  const shell = (rx: number, ry: number, rot: number) => (
    <ellipse
      cx="160"
      cy="160"
      rx={rx}
      ry={ry}
      transform={`rotate(${rot} 160 160)`}
      fill="none"
      stroke="rgba(154,198,224,0.42)"
      strokeWidth="1.2"
    />
  );

  const electron = (cx: number, cy: number, key: string) => (
    <g key={key}>
      <circle cx={cx} cy={cy} r="7" fill="#43A6A0" />
      <circle cx={cx} cy={cy} r="11" fill="#43A6A0" opacity="0.16" />
    </g>
  );

  return (
    <svg
      viewBox="0 0 320 320"
      className={className}
      role="img"
      aria-label="نموذج ذرّي: نواة مركزية وثلاثة مستويات للإلكترونات"
    >
      <defs>
        <radialGradient id="nucleusGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#E4A64A" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#E4A64A" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#E4A64A" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="160" cy="160" r="52" fill="url(#nucleusGlow)" />
      <circle cx="160" cy="160" r="17" fill="#E4A64A" />
      <circle cx="160" cy="160" r="17" fill="none" stroke="#fff" strokeOpacity="0.5" />
      <circle cx="153" cy="153" r="4.5" fill="#fff" fillOpacity="0.55" className={animated ? "core-pulse" : undefined} />

      <g className={animated ? "orbit-1" : undefined}>
        {shell(66, 66, 0)}
        {electron(226, 160, "e1")}
        {electron(94, 160, "e2")}
      </g>

      <g className={animated ? "orbit-2" : undefined}>
        {shell(112, 74, -24)}
        {electron(251, 108, "e3")}
        {electron(107, 196, "e4")}
        {electron(196, 226, "e5")}
      </g>

      <g className={animated ? "orbit-3" : undefined}>
        {shell(146, 96, 20)}
        {electron(306, 160, "e6")}
        {electron(14, 160, "e7")}
        {electron(236, 88, "e8")}
        {electron(84, 232, "e9")}
      </g>
    </svg>
  );
}

/* ─────────────────────────── Lewis diagrams ─────────────────────────── */

export function LewisSvg({ d }: { d: LewisDiagram }) {
  return (
    <svg
      viewBox={`0 0 ${d.w} ${d.h}`}
      className="w-full max-w-[230px]"
      role="img"
      aria-label="تمثيل لويس"
    >
      {d.atoms.map((a, i) => (
        <g key={`a${i}`}>
          <text
            x={a.x}
            y={a.y}
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily="'Readex Pro', serif"
            fontSize="30"
            fontWeight="600"
            fill="#24476A"
          >
            {a.el}
          </text>
        </g>
      ))}
      {d.dots.map((p, i) => (
        <circle key={`d${i}`} cx={p.x} cy={p.y} r="3.6" fill="#202B3C" />
      ))}
    </svg>
  );
}
