import React from "react";

interface IconProps {
  className?: string;
}

export function BrandEmblemIcon({ className = "w-10 h-10" }: IconProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="44"
        height="44"
        rx="12"
        fill="#315C50"
      />
      <rect
        x="6"
        y="6"
        width="36"
        height="36"
        rx="9"
        stroke="#C99A55"
        strokeOpacity="0.45"
        strokeWidth="1"
      />
      <path
        d="M12.5 17.5C16 15.8 20.2 16 24 18.4C27.8 16 32 15.8 35.5 17.5V32C32 30.5 27.8 30.8 24 33C20.2 30.8 16 30.5 12.5 32V17.5Z"
        stroke="#F8F7F2"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M24 18.5V32.8"
        stroke="#C99A55"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="24" cy="13.2" r="1.7" fill="#C99A55" />
    </svg>
  );
}

export function BookOpenIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M2 5.5C4.5 4.2 8.2 4.3 12 6.5C15.8 4.3 19.5 4.2 22 5.5V19C19.5 17.8 15.8 18 12 20C8.2 18 4.5 17.8 2 19V5.5Z" />
      <path d="M12 6.5V20" />
    </svg>
  );
}

export function LayersIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 3L21 8L12 13L3 8L12 3Z" />
      <path d="M3 13L12 18L21 13" />
      <path d="M3 17.5L12 22L21 17.5" />
    </svg>
  );
}

export function PenNibIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 19L19 12L22 15L15 22L12 19Z" />
      <path d="M18 13L16.5 5.5L2 2L5.5 16.5L13 18L18 13Z" />
      <path d="M2 2L9.5 9.5" />
      <circle cx="11" cy="11" r="1.5" />
    </svg>
  );
}

export function VolumeOnIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M11 5L6 9H3V15H6L11 19V5Z" />
      <path d="M15.5 8.5C16.8 9.8 16.8 14.2 15.5 15.5" />
      <path d="M18.8 5.5C21.7 8.4 21.7 15.6 18.8 18.5" />
    </svg>
  );
}

export function VolumeOffIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M11 5L6 9H3V15H6L11 19V5Z" />
      <path d="M21 9L15 15" />
      <path d="M15 9L21 15" />
    </svg>
  );
}

export function CheckIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M20 6L9 17L4 12" />
    </svg>
  );
}

export function ArrowLeftIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M19 12H5" />
      <path d="M12 19L5 12L12 5" />
    </svg>
  );
}

export function ArrowRightIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 12H19" />
      <path d="M12 5L19 12L12 19" />
    </svg>
  );
}

export function DownloadIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M21 15V19C21 20.1 20.1 21 19 21H5C3.9 21 3 20.1 3 19V15" />
      <path d="M7 10L12 15L17 10" />
      <path d="M12 15V3" />
    </svg>
  );
}

export function PrinterIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M6 9V3H18V9" />
      <path d="M6 18H4C2.9 18 2 17.1 2 16V11C2 9.9 2.9 9 4 9H20C21.1 9 22 9.9 22 11V16C22 17.1 21.1 18 20 18H18" />
      <rect x="6" y="14" width="12" height="7" />
    </svg>
  );
}

export function KeyIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="8" cy="15" r="4.5" />
      <path d="M11.5 11.5L20 3" />
      <path d="M17 6L20 9" />
      <path d="M14.5 8.5L17 11" />
    </svg>
  );
}

export function UserIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M5 20C5.8 16.5 8.6 14.5 12 14.5C15.4 14.5 18.2 16.5 19 20" />
    </svg>
  );
}

export function PhoneIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M22 16.92V19.92C22 20.47 21.58 20.93 21.03 20.99C20.53 21.04 20.05 21.06 19.56 21.03C10.97 20.52 3.48 13.03 2.97 4.44C2.94 3.95 2.96 3.47 3.01 2.97C3.07 2.42 3.53 2 4.08 2H7.08C7.58 2 8 2.37 8.07 2.86C8.19 3.74 8.41 4.6 8.73 5.42C8.87 5.79 8.78 6.21 8.5 6.49L6.86 8.13C8.28 10.63 10.37 12.72 12.87 14.14L14.51 12.5C14.79 12.22 15.21 12.13 15.58 12.27C16.4 12.59 17.26 12.81 18.14 12.93C18.63 13 19 13.42 19 13.92V16.92Z" />
    </svg>
  );
}

/** Authentic WhatsApp SVG icon */
export function WhatsAppIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M16.002 2.667C8.64 2.667 2.669 8.638 2.669 16c0 2.353.615 4.649 1.784 6.672L2.56 29.44l6.942-1.821A13.274 13.274 0 0 0 16.002 29.333C23.364 29.333 29.335 23.362 29.335 16c0-7.362-5.971-13.333-13.333-13.333zm0 24.413a11.02 11.02 0 0 1-5.619-1.538l-.403-.239-4.119 1.08 1.099-4.016-.263-.418A11.027 11.027 0 0 1 4.922 16c0-6.11 4.97-11.08 11.08-11.08 6.11 0 11.08 4.97 11.08 11.08 0 6.11-4.97 11.08-11.08 11.08zm6.077-8.299c-.333-.167-1.97-.972-2.275-1.083-.306-.111-.528-.167-.75.167-.222.333-.861 1.083-1.055 1.305-.194.222-.389.25-.722.083-.333-.167-1.406-.518-2.678-1.652-.99-.883-1.658-1.973-1.852-2.306-.194-.333-.021-.513.146-.679.15-.149.333-.389.5-.583.167-.194.222-.333.333-.555.111-.222.056-.417-.028-.583-.083-.167-.75-1.805-1.027-2.472-.27-.649-.545-.561-.75-.571-.194-.01-.417-.012-.639-.012s-.583.083-.889.417c-.305.333-1.166 1.139-1.166 2.777 0 1.639 1.194 3.222 1.361 3.444.167.222 2.349 3.587 5.691 5.03.795.343 1.416.548 1.9.702.798.254 1.525.218 2.099.132.64-.096 1.97-.805 2.248-1.583.278-.778.278-1.444.194-1.583-.083-.139-.305-.222-.639-.389z" />
    </svg>
  );
}

export function TrashIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 6H21" />
      <path d="M8 6V4H16V6" />
      <path d="M19 6L18 20H6L5 6" />
      <path d="M10 11V16" />
      <path d="M14 11V16" />
    </svg>
  );
}

export function LogoutIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M9 21H5C3.9 21 3 20.1 3 19V5C3 3.9 3.9 3 5 3H9" />
      <path d="M16 17L21 12L16 7" />
      <path d="M21 12H9" />
    </svg>
  );
}
