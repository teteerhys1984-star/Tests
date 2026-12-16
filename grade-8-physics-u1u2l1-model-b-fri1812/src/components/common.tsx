import { useState } from "react";
import { getMuted, setMuted } from "@/lib/storage";

export const TITLE = "اختبار الفيزياء – الصف الثامن – الوحدة الأولى والدرس الأول من الوحدة الثانية";
export const SHORT_TITLE = "اختبار الفيزياء – الصف الثامن";
export const BR = ["أ", "ب", "ج"];

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <rect x="2" y="2" width="44" height="44" rx="12" fill="#0b7285" />
      <ellipse cx="24" cy="24" rx="16" ry="6.5" fill="none" stroke="#fff" strokeWidth="2" opacity=".95" />
      <ellipse cx="24" cy="24" rx="16" ry="6.5" fill="none" stroke="#fff" strokeWidth="2" opacity=".95" transform="rotate(60 24 24)" />
      <ellipse cx="24" cy="24" rx="16" ry="6.5" fill="none" stroke="#fff" strokeWidth="2" opacity=".95" transform="rotate(120 24 24)" />
      <circle cx="24" cy="24" r="3.4" fill="#ffd43b" />
    </svg>
  );
}

export function SoundToggle() {
  const [m, setM] = useState(getMuted());
  return (
    <button type="button" className="icon-btn" aria-pressed={m} aria-label={m ? "تشغيل الصوت" : "كتم الصوت"} title={m ? "تشغيل الصوت" : "كتم الصوت"} onClick={() => { setMuted(!m); setM(!m); }}>
      {m ? (
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" /><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
      ) : (
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" /><path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
      )}
    </button>
  );
}

export function ContactBar() {
  return (
    <footer className="contact" aria-label="معلومات التواصل">
      <div className="contact-in">
        <div className="contact-name">
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M4 21c1-4.5 4-6.5 8-6.5s7 2 8 6.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          <span>المهندس سومر شاهين</span>
        </div>
        <a className="contact-link" href="tel:0930215022" aria-label="اتصال بالرقم 0930215022">
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
          <bdi dir="ltr">0930215022</bdi>
        </a>
        <a className="contact-link wa" href="https://wa.me/963930215022" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
          </svg>
          <span>WhatsApp</span>
        </a>
      </div>
    </footer>
  );
}
