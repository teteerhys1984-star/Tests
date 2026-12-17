import type { ReactNode, SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;
const base = (p: P): P => ({
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  ...p,
});

export const BookIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 5.5C4 4.7 4.7 4 5.5 4H11c.6 0 1 .4 1 1v14c0-.6-.4-1-1-1H5.5c-.8 0-1.5-.7-1.5-1.5v-11Z" />
    <path d="M20 5.5c0-.8-.7-1.5-1.5-1.5H13c-.6 0-1 .4-1 1v14c0-.6.4-1 1-1h5.5c.8 0 1.5-.7 1.5-1.5v-11Z" />
  </svg>
);
export const PencilIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 013 3L8 19l-4 1Z" />
    <path d="M14.5 6.5l3 3" />
  </svg>
);
export const CheckIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);
export const StarIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.8 6.8 19.6l1-5.8L3.5 9.7l5.9-.9L12 3.5Z" />
  </svg>
);
export const SoundOnIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 10v4h3.5L12 18V6L7.5 10H4Z" />
    <path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11" />
  </svg>
);
export const SoundOffIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 10v4h3.5L12 18V6L7.5 10H4Z" />
    <path d="M16 9.5l5 5M21 9.5l-5 5" />
  </svg>
);
export const ChevronRight = (p: P) => (
  <svg {...base(p)}>
    <path d="M9 5l7 7-7 7" />
  </svg>
);
export const ChevronLeft = (p: P) => (
  <svg {...base(p)}>
    <path d="M15 5l-7 7 7 7" />
  </svg>
);
export const DownloadIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 19.5h14" />
  </svg>
);
export const PrintIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M7 8V4h10v4M7 17H5a1 1 0 01-1-1v-6a1 1 0 011-1h14a1 1 0 011 1v6a1 1 0 01-1 1h-2" />
    <rect x="7" y="14" width="10" height="6" rx="1" />
  </svg>
);
export const LockIcon = (p: P) => (
  <svg {...base(p)}>
    <rect x="5" y="11" width="14" height="9" rx="2" />
    <path d="M8 11V8a4 4 0 018 0v3" />
  </svg>
);
export const PhoneIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a1 1 0 01-1 1A15 15 0 014 5a1 1 0 011-1Z" />
  </svg>
);
export const TrashIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 7h14M10 7V4.5h4V7M7 7l1 12.5h8L17 7M10.5 11v5M13.5 11v5" />
  </svg>
);
export const HomeIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 11l8-7 8 7M6 10v9.5h4v-5h4v5h4V10" />
  </svg>
);
export const FeatherIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M20 4c-6 0-11 3-12.5 9L6 18l-1.5 2M20 4c0 6-3 10-9 11M9 15h6" />
  </svg>
);
export const RefreshIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M19 8a7.5 7.5 0 00-13.5-1.5M5 4v3.5h3.5M5 16a7.5 7.5 0 0013.5 1.5M19 20v-3.5h-3.5" />
  </svg>
);

export const WhatsAppIcon = (p: P) => (
  <svg viewBox="0 0 24 24" width={24} height={24} fill="currentColor" aria-hidden {...p}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
  </svg>
);

/** رسم توضيحي: كتاب مفتوح وقلم ونجوم */
export function BookIllustration({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 180" className={className} role="img" aria-label="كتاب مفتوح وقلم">
      <defs>
        <linearGradient id="pg1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#f1e9ff" />
        </linearGradient>
        <linearGradient id="cv" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8b6fd6" />
          <stop offset="1" stopColor="#6b4fc0" />
        </linearGradient>
      </defs>
      <ellipse cx="120" cy="164" rx="84" ry="8" fill="#6b4fc0" opacity=".12" />
      <path d="M24 52c30-10 62-6 96 10v92c-34-16-66-20-96-10V52Z" fill="url(#cv)" />
      <path d="M216 52c-30-10-62-6-96 10v92c34-16 66-20 96-10V52Z" fill="url(#cv)" />
      <path d="M32 50c28-8 58-4 88 10v88c-30-14-60-17-88-9V50Z" fill="url(#pg1)" />
      <path d="M208 50c-28-8-58-4-88 10v88c30-14 60-17 88-9V50Z" fill="url(#pg1)" />
      <g fill="none" stroke="#c9b6f2" strokeWidth="3" strokeLinecap="round">
        <path d="M46 72c20-4 40-1 62 9M46 88c20-4 40-1 62 9M46 104c20-4 40-1 62 9" />
        <path d="M194 72c-20-4-40-1-62 9M194 88c-20-4-40-1-62 9M194 104c-20-4-40-1-62 9" opacity=".7" />
      </g>
      <g transform="translate(150 20) rotate(28)">
        <rect x="0" y="0" width="12" height="62" rx="5" fill="#f59ec2" />
        <rect x="0" y="0" width="12" height="12" rx="5" fill="#f9c6dc" />
        <path d="M0 62h12l-6 14-6-14Z" fill="#fbe3c8" />
        <path d="M4 70h4l-2 6-2-6Z" fill="#6b4fc0" />
      </g>
      <g fill="#ffd36e">
        <path d="M40 24l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1 3-7Z" />
        <path d="M205 22l2 5 5 .7-3.7 3.5.9 5-4.4-2.6-4.4 2.6.9-5-3.7-3.5 5-.7 2-5Z" opacity=".9" />
      </g>
      <g fill="#7fdccb">
        <circle cx="86" cy="26" r="4" />
        <circle cx="180" cy="48" r="3" />
        <circle cx="22" cy="90" r="3.5" />
      </g>
      <path d="M62 30c8-10 20-10 26 0-8 4-18 4-26 0Z" fill="#b9ecd8" />
    </svg>
  );
}

export function ContactBar() {
  return (
    <footer className="no-print mt-10 border-t border-violet-200/70 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-3xl flex-col items-center justify-between gap-3 px-4 py-4 text-center sm:flex-row sm:text-right">
        <div className="flex items-center gap-2 text-violet-900">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-violet-700">
            <PencilIcon width={18} height={18} />
          </span>
          <span className="text-[0.95rem] font-bold">المهندس سومر شاهين</span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <a
            href="tel:0930215022"
            className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-4 py-2 text-sm font-bold text-violet-800 transition hover:bg-violet-100"
          >
            <PhoneIcon width={18} height={18} />
            <span dir="ltr">0930215022</span>
          </a>
          <a
            href="https://wa.me/963930215022"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp"
            className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:brightness-95"
          >
            <WhatsAppIcon width={20} height={20} />
            <span dir="ltr">WhatsApp</span>
          </a>
        </div>
      </div>
    </footer>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-3xl border border-violet-100 bg-white p-4 shadow-[0_6px_24px_-12px_rgba(107,79,192,.25)] sm:p-6 ${className}`}>{children}</div>;
}
