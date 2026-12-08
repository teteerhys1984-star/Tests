import type { SVGProps } from "react";

/* رسوم SVG يدوية مرتبطة بالقراءة واللغة والزهور والنجوم والكتب */

type P = SVGProps<SVGSVGElement>;

export function FishMark(props: P) {
  return (
    <svg viewBox="0 0 64 48" aria-hidden="true" {...props}>
      <path
        d="M40 24c0 8-7.5 14.5-17 14.5S6 32 6 24 13.5 9.5 23 9.5 40 16 40 24Z"
        fill="#F6D98B"
        stroke="#493D55"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M40 24c3.6-4.2 8.2-6.6 13.4-7.2-1.7 4.6-1.7 9.8 0 14.4C48.2 30.6 43.6 28.2 40 24Z"
        fill="#E9A8C7"
        stroke="#493D55"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M20 13.5c1.8 3.4 1.8 20.6 0 24"
        fill="none"
        stroke="#493D55"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity=".55"
      />
      <circle cx="14.5" cy="21" r="2.6" fill="#493D55" />
      <path
        d="M25 30.5c3.4 1.4 7 1.4 10.4 0"
        fill="none"
        stroke="#CF7BA6"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="47" cy="12" r="3" fill="#A8DCCB" stroke="#493D55" strokeWidth="1.6" />
      <circle cx="54.5" cy="34" r="2.2" fill="#B9A6E8" stroke="#493D55" strokeWidth="1.5" />
    </svg>
  );
}

export function BookMark(props: P) {
  return (
    <svg viewBox="0 0 64 56" aria-hidden="true" {...props}>
      <path
        d="M32 14C26 8.5 18.5 6 8 6v40c10.5 0 18 2.5 24 8 6-5.5 13.5-8 24-8V6c-10.5 0-18 2.5-24 8Z"
        fill="#FFFFFF"
        stroke="#493D55"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path d="M32 14v40" stroke="#493D55" strokeWidth="2.4" />
      <path
        d="M14 18h11M14 26h11M39 18h11M39 26h11"
        stroke="#B9A6E8"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path d="M14 34h11M39 34h11" stroke="#E9A8C7" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function FlowerMark(props: P) {
  return (
    <svg viewBox="0 0 48 56" aria-hidden="true" {...props}>
      <path
        d="M24 34v18"
        stroke="#4FAE93"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M24 44c-5 0-9-2.5-11-7 5-1 9 .6 11 4"
        fill="#A8DCCB"
        stroke="#493D55"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <g stroke="#493D55" strokeWidth="1.8">
        <circle cx="24" cy="14" r="7" fill="#F6D98B" />
        <circle cx="24" cy="5.5" r="5.5" fill="#E9A8C7" />
        <circle cx="32" cy="12" r="5.5" fill="#E9A8C7" />
        <circle cx="28.5" cy="21" r="5.5" fill="#E9A8C7" />
        <circle cx="19.5" cy="21" r="5.5" fill="#E9A8C7" />
        <circle cx="16" cy="12" r="5.5" fill="#E9A8C7" />
      </g>
    </svg>
  );
}

export function StarMark(props: P) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" {...props}>
      <path
        d="M16 3.5l3.6 7.6 8.3 1.1-6.1 5.8 1.6 8.2L16 22.3 8.6 26.2l1.6-8.2-6.1-5.8 8.3-1.1L16 3.5Z"
        fill="#F6D98B"
        stroke="#493D55"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SparkMark(props: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path
        d="M12 2.5c.9 5.4 3.2 7.7 8.6 8.6-5.4.9-7.7 3.2-8.6 8.6-.9-5.4-3.2-7.7-8.6-8.6 5.4-.9 7.7-3.2 8.6-8.6Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function PencilMark(props: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" {...props}>
      <path
        d="M31.5 8.5l8 8L17 39l-10 2 2-10L31.5 8.5Z"
        fill="#F6D98B"
        stroke="#493D55"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M27.5 12.5l8 8" stroke="#493D55" strokeWidth="2.2" />
      <path d="M7 37l6.5 6.5" stroke="#493D55" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function SealMark(props: P) {
  return (
    <svg viewBox="0 0 96 96" aria-hidden="true" {...props}>
      <circle cx="48" cy="48" r="42" fill="#FFF8FC" stroke="#E9A8C7" strokeWidth="4" />
      <circle
        cx="48"
        cy="48"
        r="34"
        fill="none"
        stroke="#B9A6E8"
        strokeWidth="2"
        strokeDasharray="5 6"
      />
      <path
        d="M34 49.5l9.5 9.5L64 38"
        fill="none"
        stroke="#4FAE93"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CheckIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path
        d="M4.5 12.5l5 5L20 7"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CrossIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path
        d="M6 6l12 12M18 6L6 18"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function DotIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <circle
        cx="12"
        cy="12"
        r="6"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeDasharray="3.2 3.4"
      />
    </svg>
  );
}

export function SoundOnIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path
        d="M4 9.5h3.2L12 5.5v13L7.2 14.5H4v-5Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M15.5 9.2a4 4 0 0 1 0 5.6M18.2 6.6a7.6 7.6 0 0 1 0 10.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SoundOffIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path
        d="M4 9.5h3.2L12 5.5v13L7.2 14.5H4v-5Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M15.5 9.5l5 5M20.5 9.5l-5 5"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function WhatsAppIcon(props: P) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" {...props}>
      <path
        d="M16.02 3.2A12.7 12.7 0 0 0 5.1 22.55L3.4 28.6l6.2-1.65A12.7 12.7 0 1 0 16.02 3.2Zm0 2.35a10.35 10.35 0 0 1 8.4 16.62 10.35 10.35 0 0 1-13.9 3.06l-.5-.3-3.68.97.98-3.58-.32-.55A10.35 10.35 0 0 1 16.02 5.55Z"
        fill="currentColor"
      />
      <path
        d="M12.1 9.4c-.25-.57-.5-.58-.74-.59h-.63c-.22 0-.57.08-.87.4-.3.32-1.14 1.11-1.14 2.7s1.17 3.14 1.33 3.36c.16.22 2.26 3.6 5.56 4.9 2.74 1.08 3.3.87 3.9.81.6-.06 1.93-.79 2.2-1.55.27-.76.27-1.42.19-1.55-.08-.14-.3-.22-.63-.38-.33-.16-1.93-.95-2.23-1.06-.3-.11-.52-.16-.74.16-.22.32-.85 1.06-1.04 1.28-.19.22-.38.25-.71.08-.33-.16-1.39-.51-2.65-1.63-.98-.87-1.64-1.94-1.83-2.27-.19-.32-.02-.5.14-.66.15-.14.33-.38.5-.57.16-.19.22-.32.33-.54.11-.22.05-.41-.03-.57-.08-.16-.73-1.79-1-2.44Z"
        fill="#FFF8FC"
      />
    </svg>
  );
}

export function PhoneIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path
        d="M6.2 3.5h3l1.5 4-2 1.5a12 12 0 0 0 6.3 6.3l1.5-2 4 1.5v3c0 1-.8 1.8-1.8 1.7C10.4 19 5 13.6 4.5 5.3c-.1-1 .7-1.8 1.7-1.8Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function KeyIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <circle
        cx="8"
        cy="8"
        r="4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M11.5 11.5L20 20M17 17l2-2M14.5 14.5l2-2"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PrinterIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path
        d="M7 8V3.5h10V8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect
        x="3.5"
        y="8"
        width="17"
        height="8"
        rx="2"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <rect
        x="7"
        y="14"
        width="10"
        height="6.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="17.5" cy="11" r="1.1" fill="currentColor" />
    </svg>
  );
}

export function DownloadIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path
        d="M12 3.5v11m0 0l-4-4m4 4l4-4M4.5 17.5v2a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-2"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ArrowIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path
        d="M14.5 5.5L8 12l6.5 6.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
