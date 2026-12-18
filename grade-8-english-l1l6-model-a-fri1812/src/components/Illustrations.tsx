export function Rocket({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label="Rocket">
      <defs>
        <linearGradient id="rk-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#c7d2fe" />
        </linearGradient>
        <linearGradient id="rk-flame" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fde047" />
          <stop offset="1" stopColor="#fb923c" />
        </linearGradient>
      </defs>
      <path d="M100 176c-10-12-14-24-12-36h24c2 12-2 24-12 36z" fill="url(#rk-flame)" />
      <path d="M100 160c-5-6-7-12-6-20h12c1 8-1 14-6 20z" fill="#fff7ae" />
      <path d="M70 120 48 146l-2-30 20-30z" fill="#f43f5e" />
      <path d="M130 120l22 26 2-30-20-30z" fill="#f43f5e" />
      <path d="M100 18c30 22 40 60 34 112H66c-6-52 4-90 34-112z" fill="url(#rk-body)" stroke="#312e81" strokeWidth="5" strokeLinejoin="round" />
      <circle cx="100" cy="76" r="16" fill="#22d3ee" stroke="#312e81" strokeWidth="5" />
      <circle cx="95" cy="71" r="4" fill="#fff" opacity="0.8" />
      <path d="M68 118h64" stroke="#312e81" strokeWidth="5" strokeLinecap="round" />
      <path d="M84 40c4-6 8-10 16-14" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.9" />
    </svg>
  );
}

export function BookPencil({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 160" className={className} role="img" aria-label="Book and pencil">
      <path d="M100 40c-18-14-46-16-70-8v90c24-8 52-6 70 8 18-14 46-16 70-8V32c-24-8-52-6-70 8z" fill="#fff" stroke="#312e81" strokeWidth="5" strokeLinejoin="round" />
      <path d="M100 40v90" stroke="#312e81" strokeWidth="5" />
      <path d="M44 56c14-3 30-2 42 4M44 74c14-3 30-2 42 4M44 92c14-3 30-2 42 4" stroke="#a5b4fc" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M116 60c12-6 28-7 42-4M116 78c12-6 28-7 42-4" stroke="#fbbf24" strokeWidth="5" strokeLinecap="round" fill="none" />
      <g transform="rotate(35 150 40)">
        <rect x="140" y="-10" width="18" height="80" rx="4" fill="#facc15" stroke="#312e81" strokeWidth="5" />
        <path d="M140 70h18l-9 20z" fill="#fde68a" stroke="#312e81" strokeWidth="5" strokeLinejoin="round" />
        <rect x="140" y="-10" width="18" height="14" rx="4" fill="#f43f5e" stroke="#312e81" strokeWidth="5" />
      </g>
    </svg>
  );
}

export function Star({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.1 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z" fill="currentColor" />
    </svg>
  );
}

export function Trophy({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 160" className={className} role="img" aria-label="Trophy">
      <path d="M50 24h60v38c0 20-14 34-30 34S50 82 50 62z" fill="#facc15" stroke="#312e81" strokeWidth="5" strokeLinejoin="round" />
      <path d="M50 34H30c0 22 8 34 24 38M110 34h20c0 22-8 34-24 38" fill="none" stroke="#312e81" strokeWidth="5" strokeLinecap="round" />
      <path d="M80 96v22M58 134h44l-6-16H64z" fill="#fde68a" stroke="#312e81" strokeWidth="5" strokeLinejoin="round" />
      <path d="M66 36v24" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

export function WhatsAppIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} role="img" aria-label="WhatsApp">
      <path
        fill="currentColor"
        d="M16.004 3C9.373 3 4 8.373 4 15.004c0 2.37.69 4.58 1.88 6.447L4 29l7.742-1.85A11.94 11.94 0 0 0 16.004 27C22.63 27 28 21.627 28 15.004 28 8.373 22.63 3 16.004 3zm0 21.8c-1.86 0-3.6-.5-5.1-1.37l-.37-.22-4.6 1.1 1.14-4.48-.24-.38a9.72 9.72 0 0 1-1.5-5.2c0-5.4 4.4-9.8 9.8-9.8 5.4 0 9.8 4.4 9.8 9.8s-4.4 10.55-9.93 10.55zm5.4-7.35c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.64-2.05-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.5l-.57-.01c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.08 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35z"
      />
    </svg>
  );
}

export function PhoneIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
    </svg>
  );
}

export function SoundIcon({ muted, className = "" }: { muted: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" />
      {muted ? (
        <path d="m16 9 5 6m0-6-5 6" />
      ) : (
        <>
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M18.5 5.5a9 9 0 0 1 0 13" />
        </>
      )}
    </svg>
  );
}

export function CheckIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}
