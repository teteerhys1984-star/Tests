import { Sparkles } from "lucide-react";

export const PHONE = "0930215022";
export const WA_LINK = "https://wa.me/963930215022";

/** شعار واتساب (فقاعة + سماعة) */
export function WaGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M12 1a11 11 0 0 0-9.5 16.54L1 23l5.64-1.48A11 11 0 1 0 12 1Zm0 2a9 9 0 1 1-4.95 16.52l-3.27.86.87-3.2A9 9 0 0 1 12 3Zm-3.5 4c-.45 0-1.8 1.1-1.8 2.8 0 2 2.9 6.1 6.65 7.2 2.45.86 3.96-.55 4.1-1.52.15-.85.08-1.06-.28-1.23l-2.28-1.09c-.39-.18-.57-.13-.8.2l-.98 1.14c-.28.31-.63.17-.98 0a8 8 0 0 1-3.09-2.83c-.2-.36-.07-.5.1-.68l.78-1c.14-.26.07-.49-.01-.7L9.09 7.3C8.96 7 8.75 7 8.5 7Z"
      />
    </svg>
  );
}

export function TopContact() {
  return (
    <div className="contact-top">
      <div className="in">
        <div className="who">
          <Sparkles size={18} />
          <span>
            المهندس سومر شاهين <small>· للاستفسار والدعم والنماذج الإضافية</small>
          </span>
        </div>
        <a className="wa-chip" href={WA_LINK} target="_blank" rel="noreferrer" aria-label="تواصل عبر واتساب">
          <span className="wa-logo">
            <WaGlyph />
          </span>
          <span>{PHONE}</span>
        </a>
      </div>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="in">
        <div>
          <h4>المهندس سومر شاهين</h4>
          <p>منصّة اختبارات الرياضيات — الصف الثامن · جبر وهندسة · النماذج A – F</p>
        </div>
        <a className="wa-big" href={WA_LINK} target="_blank" rel="noreferrer" aria-label="تواصل عبر واتساب">
          <span className="wa-logo">
            <WaGlyph />
          </span>
          <span>
            <small>تواصل معي عبر واتساب</small>
            {PHONE}
          </span>
        </a>
      </div>
    </footer>
  );
}
