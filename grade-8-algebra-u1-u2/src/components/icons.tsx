interface IconProps {
  className?: string;
}

/** Speaker on/off — replaces emoji so glyphs never fall back to tofu. */
export function SoundIcon({ muted = false, className = "h-5 w-5" }: IconProps & { muted?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 9.5h3.2L12 5.5v13L7.2 14.5H4z" fill="currentColor" stroke="none" />
      {muted ? (
        <path d="M15.5 9.5l5 5m0-5l-5 5" />
      ) : (
        <>
          <path d="M15.4 9.2a4 4 0 010 5.6" />
          <path d="M18 6.8a7.5 7.5 0 010 10.4" />
        </>
      )}
    </svg>
  );
}

export function ClockIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.2V12l3.2 2" />
    </svg>
  );
}

export function KeyboardIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2.5" y="6" width="19" height="12" rx="2" />
      <path d="M6 9.5h.01M9.5 9.5h.01M13 9.5h.01M16.5 9.5h.01M6 12.7h.01M9.5 12.7h.01M13 12.7h.01M16.5 12.7h.01M8.5 15.7h7" />
    </svg>
  );
}

export function BackspaceIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M8.5 5.5h11a1.5 1.5 0 011.5 1.5v10a1.5 1.5 0 01-1.5 1.5h-11L2.8 12.6a1 1 0 010-1.4z" />
      <path d="M11.5 9.8l4.6 4.4M16.1 9.8l-4.6 4.4" />
    </svg>
  );
}
