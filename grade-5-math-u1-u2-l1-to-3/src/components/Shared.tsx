import { K } from "../lib/math";
import { IconMute, IconPhone, IconSound, IconWhatsApp } from "./Icons";

export function Logo({ small = false }: { small?: boolean }) {
  return (
    <div className={"logo" + (small ? " logo-small" : "")}>
      <svg width={small ? 34 : 44} height={small ? 34 : 44} viewBox="0 0 64 64" aria-hidden="true">
        <rect width="64" height="64" rx="16" fill="#FFF8FC" stroke="#F3B6CF" strokeWidth="2" />
        <path d="M16 48V16M16 48h32" stroke="#A78BCA" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M22 42l9-11 7 5 11-16" stroke="#D96B9B" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="31" cy="31" r="3.4" fill="#49345F" />
        <circle cx="49" cy="20" r="3" fill="#79BFC0" />
      </svg>
      <div className="logo-text">
        <span className="logo-title">اختبار الرياضيات</span>
        {!small && <span className="logo-sub">الصف الخامس الأساسي</span>}
      </div>
    </div>
  );
}

export function SoundButton({ muted, onToggle }: { muted: boolean; onToggle: () => void }) {
  return (
    <button type="button" className="icon-btn" onClick={onToggle} aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"} title={muted ? "تشغيل الصوت" : "كتم الصوت"}>
      {muted ? <IconMute size={19} /> : <IconSound size={19} />}
    </button>
  );
}

export function ContactBar() {
  return (
    <footer className="contact-bar">
      <div className="contact-inner">
        <span className="contact-name">
          إعداد: <strong>المهندس سومر شاهين</strong>
        </span>
        <span className="contact-links">
          <a className="contact-link phone" href="tel:0930215022" aria-label="اتصال هاتفي">
            <IconPhone size={17} />
            <K t="0930215022" />
          </a>
          <a className="contact-link whatsapp" href="https://wa.me/963930215022" target="_blank" rel="noopener noreferrer" aria-label="مراسلة عبر واتساب">
            <IconWhatsApp size={18} />
            <span>WhatsApp</span>
          </a>
        </span>
      </div>
    </footer>
  );
}
