import type { ReactNode } from "react";

/* ----------------------------- Icons ----------------------------- */

type IconProps = { className?: string };

export function IconCheck({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="m4 12.5 5.2 5.2L20 6.8" />
    </svg>
  );
}

export function IconX({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className={className} aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export function IconDash({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className={className} aria-hidden="true">
      <path d="M6 12h12" />
    </svg>
  );
}

export function IconArrow({ dir = "right", className = "h-4 w-4" }: IconProps & { dir?: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"
      style={{ transform: dir === "left" ? "scaleX(-1)" : undefined }}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function IconLock({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="4.5" y="10.5" width="15" height="10" rx="2" />
      <path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7" />
      <circle cx="12" cy="15.4" r="1.15" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconSound({ on, className = "h-4 w-4" }: IconProps & { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M4 9.5h3.2L12 5.6v12.8L7.2 14.5H4z" />
      {on ? (
        <>
          <path d="M15.4 9.2a4 4 0 0 1 0 5.6" />
          <path d="M17.9 6.7a7.5 7.5 0 0 1 0 10.6" />
        </>
      ) : (
        <path d="M15.6 9.8l4.6 4.4M20.2 9.8l-4.6 4.4" />
      )}
    </svg>
  );
}

export function IconDownload({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M12 4v11m0 0 4.2-4.2M12 15l-4.2-4.2" />
      <path d="M4.5 19.5h15" />
    </svg>
  );
}

export function IconPrinter({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M7 9V4.5h10V9" />
      <rect x="4" y="9" width="16" height="7" rx="1.6" />
      <path d="M7 14h10v5.5H7z" />
    </svg>
  );
}

export function IconWhatsApp({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.28-1.38a9.9 9.9 0 0 0 4.76 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.05-.2-.31a8.22 8.22 0 0 1-1.26-4.37c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.19 8.19 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23zm4.52-6.17c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.24-.64.8-.78.97-.14.16-.29.18-.54.06-.25-.13-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.5.11-.11.25-.29.37-.43.13-.15.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.35-.77-1.84-.2-.48-.4-.42-.56-.43h-.47c-.16 0-.43.06-.65.31-.22.25-.86.84-.86 2.05s.88 2.38 1 2.54c.12.16 1.73 2.64 4.19 3.7.59.26 1.04.41 1.4.52.59.19 1.12.16 1.55.1.47-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.11-.22-.17-.47-.29z" />
    </svg>
  );
}

export function IconFlag({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M6 21V4.5" />
      <path d="M6 5.2h11.5l-2.3 4 2.3 4H6" />
    </svg>
  );
}

export function IconBook({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M4 5.5A2 2 0 0 1 6 3.5h13v14H6a2 2 0 0 0-2 2z" />
      <path d="M4 19.5A2 2 0 0 1 6 17.5h13v3H6a2 2 0 0 1-2-1z" />
    </svg>
  );
}

/* --------------------------- Contact strip --------------------------- */

export function ContactStrip({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`no-print flex flex-col items-center justify-between gap-3 border-t border-line/70 px-4 py-4 sm:flex-row sm:px-6 ${
        compact ? "" : "mt-10"
      }`}
      dir="ltr"
    >
      <div className="flex items-center gap-3">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line bg-navy-700/70 text-sky">
          <IconBook className="h-4 w-4" />
        </span>
        <div className="leading-tight">
          <div className="font-display text-[13px] font-semibold text-fg">Grade 8 – English Examination</div>
          <div className="text-[11px] tracking-wide text-dim">15 questions · 100 marks · no time limit</div>
        </div>
      </div>

      <div className="flex items-center gap-4 text-[13px] text-dim">
        <span className="font-display font-semibold text-fg">المهندس سومر شاهين</span>
        <span className="hidden h-4 w-px bg-line sm:block" />
        <a
          href="tel:0930215022"
          className="tnum font-mono text-fg transition-colors hover:text-sky"
          aria-label="Call the engineer"
        >
          0930215022
        </a>
        <a
          href="https://wa.me/963930215022"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line bg-navy-700/70 text-grass transition-colors hover:border-grass/60 hover:bg-navy-700"
          aria-label="WhatsApp"
        >
          <IconWhatsApp className="h-4 w-4" />
        </a>
      </div>
    </div>
  );
}

/* ----------------------------- Shell ----------------------------- */

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-line bg-navy-800 shadow-[0_1px_0_rgba(255,255,255,0.03)_inset] ${className}`}>
      {children}
    </div>
  );
}

export function Pill({ children, tone = "line" }: { children: ReactNode; tone?: "line" | "sky" | "grass" | "amber" }) {
  const tones: Record<string, string> = {
    line: "border-line text-dim",
    sky: "border-sky/50 text-sky",
    grass: "border-grass/50 text-grass",
    amber: "border-amber/50 text-amber",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide uppercase ${tones[tone]}`}>
      {children}
    </span>
  );
}
