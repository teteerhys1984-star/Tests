import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { getSoundEnabled, setSoundEnabled } from "@/exam/storage";
import { EXAM_TITLE } from "@/config";

export function StarIcon({ size = 20, color = "#F2C66D" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9L12 2.8z" fill={color} stroke="#d9a73f" strokeWidth="1" strokeLinejoin="round" />
    </svg>
  );
}

export function BookIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <path d="M3 7c4-1.6 9-1.4 13 1.5 4-2.9 9-3.1 13-1.5v18c-4-1.6-9-1.4-13 1.5-4-2.9-9-3.1-13-1.5V7z" fill="#fff" stroke="#5477B8" strokeWidth="2" strokeLinejoin="round" />
      <path d="M16 8.5V27" stroke="#5477B8" strokeWidth="2" />
      <path d="M7 12c2-.5 4-.4 6 .5M7 16c2-.5 4-.4 6 .5M19 12.5c2-.9 4-1 6-.5M19 16.5c2-.9 4-1 6-.5" stroke="#78A9D4" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function PencilIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <path d="M5 27l1.4-6.2L21.6 5.6a2.4 2.4 0 013.4 0l1.4 1.4a2.4 2.4 0 010 3.4L11.2 25.6 5 27z" fill="#F2C66D" stroke="#c99a35" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M19.5 7.7l4.8 4.8" stroke="#c99a35" strokeWidth="1.6" />
      <path d="M5 27l1.4-6.2 4.8 4.8L5 27z" fill="#E9AFC2" stroke="#c98aa1" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

export function HeroArt() {
  return (
    <svg viewBox="0 0 320 240" width="100%" style={{ maxWidth: 360 }} role="img" aria-label="An open book with a pencil and stars">
      <circle cx="160" cy="120" r="104" fill="#fff" />
      <path d="M52 78c34-14 78-12 108 14 30-26 74-28 108-14v118c-34-14-78-12-108 14-30-26-74-28-108-14V78z" fill="#fff" stroke="#5477B8" strokeWidth="5" strokeLinejoin="round" />
      <path d="M160 92v118" stroke="#5477B8" strokeWidth="5" />
      <path d="M72 112c24-6 48-4 68 6M72 140c24-6 48-4 68 6M72 168c24-6 48-4 68 6" stroke="#78A9D4" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M180 118c20-10 44-12 68-6M180 146c20-10 44-12 68-6" stroke="#85BFA5" strokeWidth="5" strokeLinecap="round" fill="none" />
      <rect x="182" y="168" width="52" height="12" rx="6" fill="#E9AFC2" />
      <g transform="translate(222 40) rotate(35)">
        <rect x="0" y="0" width="16" height="84" rx="3" fill="#F2C66D" stroke="#c99a35" strokeWidth="3" />
        <path d="M0 84h16l-8 20z" fill="#fbe3b0" stroke="#c99a35" strokeWidth="3" strokeLinejoin="round" />
        <path d="M5 98l3 6 3-6z" fill="#293449" />
        <rect x="0" y="0" width="16" height="12" rx="3" fill="#E9AFC2" stroke="#c98aa1" strokeWidth="3" />
      </g>
      <g transform="translate(44 30) scale(1.6)">
        <path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9L12 2.8z" fill="#F2C66D" stroke="#d9a73f" strokeWidth="1" strokeLinejoin="round" />
      </g>
      <g transform="translate(254 150) scale(1.1)">
        <path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9L12 2.8z" fill="#85BFA5" stroke="#5e9a80" strokeWidth="1" strokeLinejoin="round" />
      </g>
      <g transform="translate(110 16) scale(0.9)">
        <path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9L12 2.8z" fill="#E9AFC2" stroke="#c98aa1" strokeWidth="1" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

export function SoundToggle() {
  const [on, setOn] = useState(true);
  useEffect(() => {
    setOn(getSoundEnabled());
  }, []);
  return (
    <button
      type="button"
      className="btn btn-outline btn-sm"
      aria-pressed={on}
      onClick={() => {
        setSoundEnabled(!on);
        setOn(!on);
      }}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M11 5L6 9H2v6h4l5 4V5z" />
        {on ? <path d="M15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13" /> : <path d="M22 9l-6 6M16 9l6 6" />}
      </svg>
      {on ? "Sound: On" : "Sound: Off"}
    </button>
  );
}

export function TopBar({ children, onHome }: { children?: ReactNode; onHome?: () => void }) {
  const brand = (
    <>
      <BookIcon size={32} />
      <span>{EXAM_TITLE}</span>
    </>
  );
  return (
    <header className="topbar no-print">
      <div className="topbar-inner">
        {onHome ? (
          <button type="button" className="brand brand-btn" onClick={onHome}>
            {brand}
          </button>
        ) : (
          <span className="brand">{brand}</span>
        )}
        <span className="spacer" />
        {children}
      </div>
    </header>
  );
}

/** Wrap Arabic vocabulary prompts so they render RTL without affecting the English around them. */
export function ArabicText({ text }: { text: string }) {
  return (
    <bdi className="ar" dir="rtl" lang="ar">
      {text}
    </bdi>
  );
}

export function fmtMarks(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

export function marksLabel(n: number): string {
  return `${fmtMarks(n)} ${n === 1 ? "mark" : "marks"}`;
}
