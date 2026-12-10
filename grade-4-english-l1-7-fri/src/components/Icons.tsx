import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function BaseIcon({ children, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      {children}
    </svg>
  );
}

export function BookIcon(props: IconProps) {
  return <BaseIcon {...props}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v16H6.5A2.5 2.5 0 0 0 4 21.5z" /><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v16h4.5a2.5 2.5 0 0 1 2.5 2.5z" /></BaseIcon>;
}
export function SoundIcon({ muted = false, ...props }: IconProps & { muted?: boolean }) {
  return <BaseIcon {...props}><path d="M5 9v6h4l5 4V5L9 9z" />{muted ? <><path d="m18 9 4 4" /><path d="m22 9-4 4" /></> : <><path d="M17 8.5a5 5 0 0 1 0 7" /><path d="M19.5 6a8.5 8.5 0 0 1 0 12" /></>}</BaseIcon>;
}
export function ArrowIcon({ direction = "right", ...props }: IconProps & { direction?: "left" | "right" }) {
  return <BaseIcon {...props}>{direction === "right" ? <><path d="M5 12h14" /><path d="m14 7 5 5-5 5" /></> : <><path d="M19 12H5" /><path d="m10 7-5 5 5 5" /></>}</BaseIcon>;
}
export function CheckIcon(props: IconProps) {
  return <BaseIcon {...props}><path d="m5 12 4 4L19 6" /></BaseIcon>;
}
export function DownloadIcon(props: IconProps) {
  return <BaseIcon {...props}><path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" /></BaseIcon>;
}
export function PrintIcon(props: IconProps) {
  return <BaseIcon {...props}><path d="M7 8V3h10v5" /><path d="M7 17H4V9h16v8h-3" /><path d="M7 14h10v7H7z" /><path d="M17 11h.01" /></BaseIcon>;
}
export function LockIcon(props: IconProps) {
  return <BaseIcon {...props}><rect x="4" y="10" width="16" height="11" rx="3" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /><path d="M12 14v3" /></BaseIcon>;
}
export function UserIcon(props: IconProps) {
  return <BaseIcon {...props}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></BaseIcon>;
}
export function HomeIcon(props: IconProps) {
  return <BaseIcon {...props}><path d="m3 11 9-8 9 8" /><path d="M5 10v11h14V10" /><path d="M9 21v-7h6v7" /></BaseIcon>;
}
export function SearchIcon(props: IconProps) {
  return <BaseIcon {...props}><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></BaseIcon>;
}
export function CloseIcon(props: IconProps) {
  return <BaseIcon {...props}><path d="m6 6 12 12" /><path d="m18 6-12 12" /></BaseIcon>;
}
export function RefreshIcon(props: IconProps) {
  return <BaseIcon {...props}><path d="M20 7v5h-5" /><path d="M19 12a7 7 0 1 0-2 5" /></BaseIcon>;
}
export function WhatsAppIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M16.04 3.2A12.71 12.71 0 0 0 5.2 22.38L3.5 28.62l6.38-1.67a12.75 12.75 0 1 0 6.16-23.75Zm0 23.22c-2.1 0-4.15-.56-5.95-1.62l-.43-.26-3.79.99 1.01-3.69-.28-.45a10.25 10.25 0 1 1 9.44 5.03Zm5.63-7.68c-.31-.15-1.83-.9-2.11-1-.28-.1-.49-.15-.7.16-.2.3-.8 1-.98 1.2-.18.2-.36.23-.67.08-.31-.16-1.31-.49-2.5-1.54a9.3 9.3 0 0 1-1.73-2.15c-.18-.31-.02-.48.13-.63.14-.14.31-.36.46-.54.16-.18.21-.3.31-.51.1-.2.05-.38-.03-.54-.07-.15-.69-1.68-.95-2.3-.25-.6-.5-.52-.7-.53h-.59c-.2 0-.54.08-.82.38-.28.31-1.08 1.05-1.08 2.57 0 1.51 1.1 2.98 1.26 3.18.15.2 2.17 3.32 5.27 4.65.74.32 1.31.51 1.76.65.74.23 1.41.2 1.94.12.59-.09 1.83-.75 2.08-1.47.26-.72.26-1.34.18-1.47-.08-.13-.28-.2-.59-.36Z" />
    </svg>
  );
}
export function PhoneIcon(props: IconProps) {
  return <BaseIcon {...props}><path d="M7 3H4.5A1.5 1.5 0 0 0 3 4.6C3.4 13.3 10.7 20.6 19.4 21a1.5 1.5 0 0 0 1.6-1.5V17l-5-1-1.2 2a15.2 15.2 0 0 1-8.8-8.8L8 8z" /></BaseIcon>;
}
