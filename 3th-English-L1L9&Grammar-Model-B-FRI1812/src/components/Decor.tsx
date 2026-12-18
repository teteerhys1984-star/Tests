import type { SVGProps } from "react";

export type IconName =
  | "arrow-left"
  | "arrow-right"
  | "book"
  | "check"
  | "chevron"
  | "download"
  | "lock"
  | "phone"
  | "print"
  | "sparkle"
  | "volume"
  | "volume-off"
  | "x";

export function Icon({ name, ...props }: { name: IconName } & SVGProps<SVGSVGElement>) {
  const paths: Record<IconName, React.ReactNode> = {
    "arrow-left": <><path d="M19 12H5" /><path d="m11 18-6-6 6-6" /></>,
    "arrow-right": <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v16H6.5A2.5 2.5 0 0 0 4 21.5z" /><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v16h4.5a2.5 2.5 0 0 1 2.5 2.5z" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    chevron: <path d="m8 10 4 4 4-4" />,
    download: <><path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" /></>,
    lock: <><rect x="4" y="10" width="16" height="11" rx="3" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>,
    phone: <path d="M7.2 3.5 4.8 5.8c-.8.8-.9 2-.3 3.1 2.7 5.2 5.8 8.3 11 11 1.1.6 2.3.5 3.1-.3l2.3-2.4c.6-.6.5-1.6-.2-2.1l-3.4-2.4c-.6-.4-1.4-.3-1.9.2l-1.2 1.2c-2.5-1.4-4.7-3.6-6.1-6.1l1.2-1.2c.5-.5.6-1.3.2-1.9L9.3 3.7c-.5-.7-1.5-.8-2.1-.2Z" />,
    print: <><path d="M7 8V3h10v5" /><path d="M7 17H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-3" /><path d="M7 14h10v7H7z" /></>,
    sparkle: <><path d="m12 3 1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z" /><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" /></>,
    volume: <><path d="M11 5 6 9H3v6h3l5 4z" /><path d="M15 9a4 4 0 0 1 0 6" /><path d="M18 6a8 8 0 0 1 0 12" /></>,
    "volume-off": <><path d="M11 5 6 9H3v6h3l5 4z" /><path d="m16 9 5 5" /><path d="m21 9-5 5" /></>,
    x: <><path d="m6 6 12 12" /><path d="m18 6-12 12" /></>,
  };

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      {paths[name]}
    </svg>
  );
}

export function WhatsAppIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.297-.497.1-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884a9.82 9.82 0 0 1 6.988 2.898 9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}

export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect x="4" y="4" width="56" height="56" rx="19" fill="url(#logo-gradient)" />
      <path d="M18 23.5c5-2.4 9.7-1.6 14 2.2v23c-4.3-3.8-9-4.6-14-2.2z" fill="#fff" opacity=".96" />
      <path d="M46 23.5c-5-2.4-9.7-1.6-14 2.2v23c4.3-3.8 9-4.6 14-2.2z" fill="#fff" opacity=".82" />
      <path d="m45 10 1.6 4.4L51 16l-4.4 1.6L45 22l-1.6-4.4L39 16l4.4-1.6z" fill="#fff4ac" />
      <defs><linearGradient id="logo-gradient" x1="8" y1="5" x2="57" y2="59"><stop stopColor="#9b87e8" /><stop offset="1" stopColor="#ef91b5" /></linearGradient></defs>
    </svg>
  );
}

export function LearningScene() {
  return (
    <svg viewBox="0 0 620 540" className="h-auto w-full" role="img" aria-label="A cheerful bunny reading a book with pencils, flowers and butterflies">
      <defs>
        <linearGradient id="scene-bg" x1="80" y1="30" x2="520" y2="500"><stop stopColor="#eee8ff" /><stop offset=".52" stopColor="#fce8f1" /><stop offset="1" stopColor="#dff8f5" /></linearGradient>
        <linearGradient id="book-left" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff" /><stop offset="1" stopColor="#fff5fa" /></linearGradient>
        <filter id="soft-shadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#6c568e" floodOpacity=".16" /></filter>
      </defs>
      <path d="M103 78C182 4 355 8 467 69c112 61 146 192 83 294-62 102-198 160-330 138C88 479 15 394 31 282 41 207 51 128 103 78Z" fill="url(#scene-bg)" />
      <circle cx="113" cy="148" r="43" fill="#fff6bf" opacity=".8" />
      <circle cx="520" cy="335" r="55" fill="#c8f0eb" opacity=".65" />
      <g className="scene-float scene-float-one">
        <path d="m111 81 5 13 13 5-13 5-5 13-5-13-13-5 13-5z" fill="#e4b84d" />
        <path d="m500 122 4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#a88cde" />
      </g>
      <g className="scene-float scene-float-two" transform="translate(449 182)">
        <path d="M0 13C-23-9-38 3-28 21c7 13 20 11 28 4 8 7 21 9 28-4C38 3 23-9 0 13Z" fill="#ef9fbd" />
        <path d="M0 11c-7 12-7 25 0 37 7-12 7-25 0-37Z" fill="#74558d" />
        <path d="M-2 10c-6-12-13-15-18-16M2 10c6-12 13-15 18-16" fill="none" stroke="#74558d" strokeWidth="3" strokeLinecap="round" />
      </g>
      <g filter="url(#soft-shadow)">
        <path d="M218 237c-27-67-29-132 0-145 27-12 52 57 56 123" fill="#fffaf7" stroke="#6b587e" strokeWidth="5" strokeLinejoin="round" />
        <path d="M232 203c-13-44-13-82-3-88 12-6 27 41 31 85" fill="#f4c7d8" />
        <path d="M353 216c5-67 30-128 58-119 29 10 17 78-16 139" fill="#fffaf7" stroke="#6b587e" strokeWidth="5" strokeLinejoin="round" />
        <path d="M369 202c8-44 23-79 34-77 12 3 1 47-20 84" fill="#f4c7d8" />
        <ellipse cx="314" cy="279" rx="120" ry="111" fill="#fffaf7" stroke="#6b587e" strokeWidth="5" />
        <path d="M245 249c10-10 24-10 34 0M350 249c10-10 24-10 34 0" fill="none" stroke="#6b587e" strokeWidth="6" strokeLinecap="round" />
        <path d="M303 280c7-7 17-7 24 0-3 11-21 11-24 0Z" fill="#d883a4" />
        <path d="M315 291v12m0 0c-8 9-18 8-23 1m23-1c8 9 18 8 23 1" fill="none" stroke="#6b587e" strokeWidth="4" strokeLinecap="round" />
        <circle cx="242" cy="287" r="16" fill="#f6c5d5" opacity=".65" /><circle cx="388" cy="287" r="16" fill="#f6c5d5" opacity=".65" />
        <path d="M212 353c17-35 57-47 102-37 46-10 87 2 104 37l24 106H188z" fill="#b8a6e8" stroke="#6b587e" strokeWidth="5" />
        <path d="M265 332c30 18 67 18 98 0l-6 39c-26 17-58 17-86 0z" fill="#fff2ac" />
      </g>
      <g filter="url(#soft-shadow)">
        <path d="M108 386c70-25 140-14 206 31v94c-66-45-136-56-206-31z" fill="url(#book-left)" stroke="#6b587e" strokeWidth="5" strokeLinejoin="round" />
        <path d="M520 386c-70-25-140-14-206 31v94c66-45 136-56 206-31z" fill="#fff" stroke="#6b587e" strokeWidth="5" strokeLinejoin="round" />
        <path d="M314 417v94" stroke="#6b587e" strokeWidth="5" />
        <path d="M146 414c42-8 80-1 117 20M146 438c42-8 80-1 117 20M365 434c37-21 75-28 117-20M365 458c37-21 75-28 117-20" fill="none" stroke="#d4c7e7" strokeWidth="5" strokeLinecap="round" />
        <path d="M239 379c-4-30 12-46 36-38 14 5 27 21 39 49-30-13-55-17-75-11ZM389 379c4-30-12-46-36-38-14 5-27 21-39 49 30-13 55-17 75-11Z" fill="#fffaf7" stroke="#6b587e" strokeWidth="5" />
      </g>
      <g transform="translate(72 323) rotate(-18)">
        <path d="m0 0 21-8 98 139-21 8z" fill="#f5c763" stroke="#6b587e" strokeWidth="4" />
        <path d="m98 139 21-8 7 27z" fill="#f7e3c5" stroke="#6b587e" strokeWidth="4" />
        <path d="m0 0 21-8 10-20z" fill="#ed9eb9" stroke="#6b587e" strokeWidth="4" />
      </g>
      <g transform="translate(503 403)">
        <path d="M0 48V10" stroke="#5c9d87" strokeWidth="5" strokeLinecap="round" />
        <path d="M0 28c-25 0-29-19-29-19 20-3 29 7 29 19Zm0 8c25 0 29-19 29-19-20-3-29 7-29 19Z" fill="#8bcdbb" />
        <circle cy="0" r="12" fill="#f6c86f" /><circle cx="-13" cy="-7" r="12" fill="#f2a7bf" /><circle cx="13" cy="-7" r="12" fill="#f2a7bf" /><circle cy="-17" r="12" fill="#f2a7bf" />
      </g>
    </svg>
  );
}

export function ContactFooter() {
  return (
    <footer className="contact-footer no-print">
      <div className="contact-inner">
        <div className="contact-person">
          <span className="contact-flower" aria-hidden="true"><Icon name="sparkle" /></span>
          <div><strong>Engineer Somer Shaheen</strong><span>English learning support</span></div>
        </div>
        <div className="contact-links">
          <a href="tel:0930215022" className="contact-link"><Icon name="phone" /><span>Phone: 0930215022</span></a>
          <a href="https://wa.me/963930215022" target="_blank" rel="noreferrer" className="whatsapp-link" aria-label="Contact on WhatsApp"><WhatsAppIcon /></a>
          <a href="#teacher" className="teacher-link"><Icon name="lock" />Teacher Area</a>
        </div>
      </div>
    </footer>
  );
}
