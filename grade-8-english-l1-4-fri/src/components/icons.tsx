import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  viewBox: "0 0 24 24",
  "aria-hidden": true,
};

export function CompassIcon(props: IconProps) {
  return <svg {...base} {...props}><circle cx="12" cy="12" r="9" /><path d="m15.6 8.4-2.1 5.1-5.1 2.1 2.1-5.1 5.1-2.1Z" /><path d="M12 3v2M21 12h-2M12 21v-2M3 12h2" /></svg>;
}

export function ArrowIcon(props: IconProps) {
  return <svg {...base} {...props}><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
}

export function ChevronIcon(props: IconProps) {
  return <svg {...base} {...props}><path d="m9 5 7 7-7 7" /></svg>;
}

export function VolumeIcon({ muted = false, ...props }: IconProps & { muted?: boolean }) {
  return <svg {...base} {...props}><path d="M5 9v6h4l5 4V5L9 9H5Z" />{muted ? <path d="m17 9 5 5m0-5-5 5" /> : <><path d="M17 9.2a4 4 0 0 1 0 5.6" /><path d="M19.4 6.8a7.4 7.4 0 0 1 0 10.4" /></>}</svg>;
}

export function DownloadIcon(props: IconProps) {
  return <svg {...base} {...props}><path d="M12 3v12m-5-5 5 5 5-5M4 20h16" /></svg>;
}

export function PrintIcon(props: IconProps) {
  return <svg {...base} {...props}><path d="M7 8V3h10v5M7 17H4V9h16v8h-3M7 14h10v7H7z" /><path d="M17 11h.01" /></svg>;
}

export function LockIcon(props: IconProps) {
  return <svg {...base} {...props}><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" /></svg>;
}

export function CheckIcon(props: IconProps) {
  return <svg {...base} {...props}><path d="m5 12 4 4L19 6" /></svg>;
}

export function BookIcon(props: IconProps) {
  return <svg {...base} {...props}><path d="M4 4h6a3 3 0 0 1 3 3v13a3 3 0 0 0-3-3H4V4ZM20 4h-4a3 3 0 0 0-3 3v13a3 3 0 0 1 3-3h4V4Z" /></svg>;
}

export function SaveIcon(props: IconProps) {
  return <svg {...base} {...props}><path d="M5 3h12l3 3v15H4V3h1Z" /><path d="M8 3v6h8V3M8 21v-7h8v7" /></svg>;
}

export function WhatsAppIcon(props: IconProps) {
  return <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" {...props}><path d="M16.04 3C8.86 3 3 8.82 3 15.96c0 2.29.6 4.52 1.75 6.49L3 29l6.72-1.76a13.06 13.06 0 0 0 6.31 1.61h.01C23.21 28.85 29 23.03 29 15.89 29 8.82 23.21 3 16.04 3Zm0 23.73h-.01a10.9 10.9 0 0 1-5.5-1.5l-.4-.23-3.99 1.04 1.07-3.88-.26-.4a10.73 10.73 0 0 1-1.66-5.74C5.29 9.96 10.1 5.18 16.04 5.18c5.9 0 10.7 4.78 10.7 10.65 0 5.94-4.8 10.9-10.7 10.9Zm5.87-8.17c-.32-.16-1.9-.93-2.2-1.04-.29-.1-.5-.16-.72.16-.21.32-.82 1.04-1.01 1.25-.19.21-.37.24-.69.08-.32-.16-1.36-.5-2.59-1.59a9.7 9.7 0 0 1-1.79-2.22c-.19-.32-.02-.5.14-.66.15-.14.32-.37.48-.56.16-.18.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.99-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.11 1.09-1.11 2.65 0 1.56 1.14 3.07 1.3 3.28.16.21 2.24 3.42 5.43 4.8.76.33 1.35.52 1.81.67.76.24 1.46.21 2.01.13.61-.09 1.9-.77 2.16-1.52.27-.75.27-1.38.19-1.52-.08-.13-.29-.21-.61-.37Z" /></svg>;
}
