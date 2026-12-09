import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Base({ size = 20, children, ...props }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export const Icons = {
  book: (p: IconProps) => (
    <Base {...p}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /><path d="M9 7h7M9 11h5" /></Base>
  ),
  user: (p: IconProps) => (
    <Base {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></Base>
  ),
  play: (p: IconProps) => (
    <Base {...p}><path d="m7 4 13 8-13 8V4z" /></Base>
  ),
  arrowRight: (p: IconProps) => (
    <Base {...p}><path d="M5 12h14M13 5l7 7-7 7" /></Base>
  ),
  arrowLeft: (p: IconProps) => (
    <Base {...p}><path d="M19 12H5M11 5l-7 7 7 7" /></Base>
  ),
  check: (p: IconProps) => (
    <Base {...p}><path d="m5 12 5 5L20 7" /></Base>
  ),
  x: (p: IconProps) => (
    <Base {...p}><path d="M6 6l12 12M18 6 6 18" /></Base>
  ),
  download: (p: IconProps) => (
    <Base {...p}><path d="M12 3v12m-5-5 5 5 5-5M4 21h16" /></Base>
  ),
  print: (p: IconProps) => (
    <Base {...p}><path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect x="6" y="14" width="12" height="7" /></Base>
  ),
  lock: (p: IconProps) => (
    <Base {...p}><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></Base>
  ),
  logout: (p: IconProps) => (
    <Base {...p}><path d="M10 17l5-5-5-5M15 12H3M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /></Base>
  ),
  volume: (p: IconProps) => (
    <Base {...p}><path d="M11 5 6 9H2v6h4l5 4V5zM15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12" /></Base>
  ),
  mute: (p: IconProps) => (
    <Base {...p}><path d="M11 5 6 9H2v6h4l5 4V5zM16 9l5 6M21 9l-5 6" /></Base>
  ),
  phone: (p: IconProps) => (
    <Base {...p}><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2z" /></Base>
  ),
  file: (p: IconProps) => (
    <Base {...p}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h6" /></Base>
  ),
  chart: (p: IconProps) => (
    <Base {...p}><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></Base>
  ),
  grid: (p: IconProps) => (
    <Base {...p}><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></Base>
  ),
  shapes: (p: IconProps) => (
    <Base {...p}><circle cx="7" cy="7" r="4" /><rect x="13" y="3" width="8" height="8" rx="1" /><path d="m4 21 4-7 4 7H4zM14 14h6v7h-6z" /></Base>
  ),
  undo: (p: IconProps) => (
    <Base {...p}><path d="M3 8h11a6 6 0 1 1-6 6M3 8l4-4M3 8l4 4" /></Base>
  ),
  chevron: (p: IconProps) => (
    <Base {...p}><path d="m6 9 6 6 6-6" /></Base>
  ),
  shield: (p: IconProps) => (
    <Base {...p}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></Base>
  ),
};

export function WhatsAppIcon({ size = 20, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}