import type { SVGProps } from "react";

const PATHS: Record<string, React.ReactNode> = {
  clock: (<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>),
  user: (<><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" /></>),
  volume: (<><path d="M11 5 6.5 9H3v6h3.5L11 19V5Z" /><path d="M15 9.5a4 4 0 0 1 0 5" /><path d="M17.5 7a8 8 0 0 1 0 10" /></>),
  volumeX: (<><path d="M11 5 6.5 9H3v6h3.5L11 19V5Z" /><path d="m16 9 5 6M21 9l-5 6" /></>),
  check: <path d="m4.5 12.5 5 5 10-11" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  minus: <path d="M5 12h14" />,
  chevronL: <path d="m14.5 5-7 7 7 7" />,
  chevronR: <path d="m9.5 5 7 7-7 7" />,
  arrowL: (<><path d="M19 12H5" /><path d="m11 6-6 6 6 6" /></>),
  book: (<><path d="M12 6.5C10 4.8 7 4.5 3.5 5v13c3.5-.5 6.5-.2 8.5 1.5 2-1.7 5-2 8.5-1.5V5c-3.5-.5-6.5-.2-8.5 1.5Z" /><path d="M12 6.5v13" /></>),
  tv: (<><rect x="3" y="6" width="18" height="13" rx="2" /><path d="m8 2.5 4 3.5 4-3.5" /></>),
  calendar: (<><rect x="3.5" y="5" width="17" height="16" rx="2" /><path d="M3.5 10h17M8 2.5V7M16 2.5V7" /></>),
  map: (<><path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4Z" /><path d="M9 4v14M15 6v14" /></>),
  eye: (<><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="3" /></>),
  lock: (<><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /><circle cx="12" cy="15.5" r="1.4" fill="currentColor" stroke="none" /></>),
  unlock: (<><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V7.5a4 4 0 0 1 7.7-1.5" /></>),
  printer: (<><path d="M7 8V3.5h10V8" /><rect x="3.5" y="8" width="17" height="9" rx="2" /><path d="M7 13.5h10v7H7z" /></>),
  download: (<><path d="M12 3.5V15" /><path d="m7 10.5 5 5 5-5" /><path d="M4 20.5h16" /></>),
  trash: (<><path d="M4.5 6.5h15" /><path d="M8 6.5V4.5h8v2" /><path d="M6.5 6.5 7.5 21h9l1-14.5" /><path d="M10 10.5v6M14 10.5v6" /></>),
  award: (<><circle cx="12" cy="9" r="5.5" /><path d="m8.8 13.5-1.3 7 4.5-2.5 4.5 2.5-1.3-7" /></>),
  alert: (<><circle cx="12" cy="12" r="9" /><path d="M12 7.5V13" /><circle cx="12" cy="16.5" r="0.5" fill="currentColor" /></>),
  file: (<><path d="M6 2.5h8L19 8v13.5H6V2.5Z" /><path d="M14 2.5V8h5" /><path d="M9 12.5h6M9 16h6" /></>),
  play: <path d="M7 4.5v15l12-7.5L7 4.5Z" />,
  refresh: (<><path d="M20 12a8 8 0 1 1-2.34-5.66" /><path d="M20 3.5V8h-4.5" /></>),
  grid: (<><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></>),
  flask: (<><path d="M9.5 3h5" /><path d="M10 3v6L4.8 18a2 2 0 0 0 1.8 3h10.8a2 2 0 0 0 1.8-3L14 9V3" /><path d="M7.5 14.5h9" /></>),
  ball: (<><circle cx="12" cy="12" r="9" /><path d="M12 3a15 15 0 0 1 0 18M3.5 9.5c5 2.5 12 2.5 17 0M3.5 14.5c5-2.5 12-2.5 17 0" /></>),
  star: <path d="m12 3 2.7 5.6 6.1.8-4.5 4.3 1.1 6-5.4-2.9-5.4 2.9 1.1-6L3.2 9.4l6.1-.8L12 3Z" />,
  pencil: (<><path d="m14.5 5 4.5 4.5L8 20.5l-5 1 1-5L14.5 5Z" /><path d="m12.5 7 4.5 4.5" /></>),
  phone: <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />,
  music: (<><path d="M9 18.5V6l11-2.5V16" /><circle cx="6.5" cy="18.5" r="2.5" /><circle cx="17.5" cy="16" r="2.5" /></>),
  palette: (<><path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2-.6-1.2.2-2.5 1.5-2.5H17a4.5 4.5 0 0 0 4.5-4.5C21.5 7 17.2 3 12 3Z" /><circle cx="7.5" cy="11" r="1" fill="currentColor" stroke="none" /><circle cx="10.5" cy="7.5" r="1" fill="currentColor" stroke="none" /><circle cx="15" cy="7.5" r="1" fill="currentColor" stroke="none" /></>),
  desk: (<><path d="M3 8h18" /><path d="M5 8v11M19 8v11" /><path d="M5 12h9v7" /></>),
  cup: (<><path d="M5 8h11v7a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V8Z" /><path d="M16 9h2.5a2.5 2.5 0 0 1 0 5H16" /><path d="M8 3.5v2M12 3.5v2" /></>),
  logout: (<><path d="M14 4h-8v16h8" /><path d="M10 12h11" /><path d="m17 8 4 4-4 4" /></>),
  list: (<><path d="M8.5 6h12M8.5 12h12M8.5 18h12" /><circle cx="4" cy="6" r="1" fill="currentColor" stroke="none" /><circle cx="4" cy="12" r="1" fill="currentColor" stroke="none" /><circle cx="4" cy="18" r="1" fill="currentColor" stroke="none" /></>),
  key: (<><circle cx="8" cy="14" r="4.5" /><path d="m11.5 10.5 8-8" /><path d="M16 5.5 19 8.5M13.5 8 16 10.5" /></>),
};

export function Icon({
  name, size = 18, filled = false, ...rest
}: { name: keyof typeof PATHS | string; size?: number; filled?: boolean } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24" width={size} height={size} aria-hidden="true"
      fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.8}
      strokeLinecap="round" strokeLinejoin="round" {...rest}
    >
      {PATHS[name] ?? null}
    </svg>
  );
}

/* Genuine WhatsApp glyph (brand mark, filled) */
export function WhatsAppIcon({ size = 18, ...rest }: { size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="currentColor" {...rest}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}

/* Small flower used by the Lesson 6 frequency scale */
export function Flower({ filled, size = 16 }: { filled: boolean; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true"
      fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.6}
      className={filled ? "text-brand-400" : "text-line"}>
      <circle cx="12" cy="7" r="3.1" />
      <circle cx="17" cy="10.5" r="3.1" />
      <circle cx="15.2" cy="16.3" r="3.1" />
      <circle cx="8.8" cy="16.3" r="3.1" />
      <circle cx="7" cy="10.5" r="3.1" />
      <circle cx="12" cy="12" r="2.2" fill={filled ? "#0b1120" : "none"} stroke={filled ? "none" : "currentColor"} />
    </svg>
  );
}
