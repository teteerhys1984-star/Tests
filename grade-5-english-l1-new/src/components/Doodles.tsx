/** Hand-drawn pastel SVG doodles used across the interface. */

type P = { className?: string };

export function StarDoodle({ className }: P) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path
        d="M24 4.5c1.4 6.8 4.2 11.6 8.4 13.6 4.2 2 9.4 1.6 15.1-1.2-3.1 6-4.4 11.1-3.8 15.3.6 4.2-1.4 8.4-6 12.6-5.7-3.6-10.4-5.1-14.1-4.4-3.7.7-7.2 3.4-10.5 8.1-.4-6.9-2.3-11.9-5.7-15-3.4-3.1-8-4.4-13.8-3.9 4.6-4.6 7.5-8.8 8.7-12.6 1.2-3.8.8-7.9-1.2-12.3 6.2 2.1 11.1 2.5 14.7 1.2 3.6-1.3 6.7-4.3 9.4-9.1 1.4 6.5 4 11.1 7.8 13.8"
        fill="currentColor"
        opacity="0.9"
      />
    </svg>
  );
}

export function FlowerDoodle({ className }: P) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <g fill="currentColor">
        <ellipse cx="24" cy="11" rx="6.4" ry="7.6" />
        <ellipse cx="36.6" cy="19.6" rx="6.4" ry="7.6" transform="rotate(72 36.6 19.6)" />
        <ellipse cx="31.8" cy="34.6" rx="6.4" ry="7.6" transform="rotate(144 31.8 34.6)" />
        <ellipse cx="16.2" cy="34.6" rx="6.4" ry="7.6" transform="rotate(216 16.2 34.6)" />
        <ellipse cx="11.4" cy="19.6" rx="6.4" ry="7.6" transform="rotate(288 11.4 19.6)" />
      </g>
      <circle cx="24" cy="24" r="5.6" fill="#F6D98B" />
    </svg>
  );
}

export function PencilDoodle({ className }: P) {
  return (
    <svg viewBox="0 0 64 24" className={className} aria-hidden="true">
      <path d="M3 12 15 4v16L3 12Z" fill="#E9A8C7" />
      <rect x="15" y="4" width="38" height="16" rx="3" fill="#F6D98B" />
      <rect x="53" y="4" width="7" height="16" rx="3" fill="#B9A6E8" />
      <path d="M15 4h38v4H15z" fill="#fff" opacity=".45" />
    </svg>
  );
}

export function BookDoodle({ className }: P) {
  return (
    <svg viewBox="0 0 48 40" className={className} aria-hidden="true">
      <path
        d="M24 10C19 5.5 12.5 4 4 5v28c8.5-1 15 .5 20 5 5-4.5 11.5-6 20-5V5c-8.5-1-15 .5-20 5Z"
        fill="currentColor"
      />
      <path d="M24 10v28" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      <path
        d="M9 13c4-.6 7.5-.2 10.5 1.4M9 20c4-.6 7.5-.2 10.5 1.4M39 13c-4-.6-7.5-.2-10.5 1.4M39 20c-4-.6-7.5-.2-10.5 1.4"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
        opacity=".8"
        fill="none"
      />
    </svg>
  );
}

export function SparkleDoodle({ className }: P) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path
        d="M16 2c1.2 7.6 5.4 11.8 13 13-7.6 1.2-11.8 5.4-13 13-1.2-7.6-5.4-11.8-13-13C10.6 13.8 14.8 9.6 16 2Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function CheckSticker({ className }: P) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="currentColor" />
      <path
        d="m12.5 20.8 5 5.2 10-11.4"
        fill="none"
        stroke="#fff"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CrossSticker({ className }: P) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="currentColor" />
      <path
        d="m14 14 12 12M26 14 14 26"
        fill="none"
        stroke="#fff"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PhoneIcon({ className }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.2.4 2.4.6 3.7.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.5.6 3.7.1.3 0 .7-.2 1l-2.3 2.1Z" />
    </svg>
  );
}

export function WhatsAppIcon({ className }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.47-2.4-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.53.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.91-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.87 1.22 3.07.15.2 2.1 3.2 5.08 4.49.7.3 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2-1.42.25-.69.25-1.29.18-1.41-.08-.13-.27-.2-.57-.35M12.05 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26C2.16 6.44 6.6 2.01 12.05 2.01c2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.43 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.69 1.45h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.17-1.24-6.16-3.48-8.41" />
    </svg>
  );
}

export function SoundIcon({ on, className }: P & { on: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 9.5h3.2L12 5.5v13L7.2 14.5H4z" fill="currentColor" stroke="none" />
      {on ? (
        <>
          <path d="M15.6 9.2a4 4 0 0 1 0 5.6" />
          <path d="M18.2 6.8a7.6 7.6 0 0 1 0 10.4" />
        </>
      ) : (
        <path d="m15.8 9.6 4.6 4.8m0-4.8-4.6 4.8" />
      )}
    </svg>
  );
}
