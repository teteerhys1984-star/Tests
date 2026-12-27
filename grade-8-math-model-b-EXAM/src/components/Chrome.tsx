// الترويسة والتذييل وشريط التواصل — هوية المنصة مع بيانات المهندس سومر شاهين.
import { Calculator, House, LockKeyhole, Phone, Volume2, VolumeX } from "lucide-react";
import { CONTACT } from "../config";

export type Screen = "home" | "exam" | "review" | "result" | "teacher";

/** لوغو واتساب مميز: فقاعة كلام بخزامى وظل ناعم */
export function WhatsAppMark({ size = 30 }: { size?: number }) {
  return (
    <span className="wa-mark" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 32 32" width={size * 0.68} height={size * 0.68}>
        <path
          fill="currentColor"
          d="M16.04 3.2c-7.06 0-12.8 5.73-12.8 12.79 0 2.25.59 4.45 1.71 6.39L3.2 28.8l6.6-1.73a12.77 12.77 0 0 0 6.24 1.6h.01c7.05 0 12.79-5.74 12.79-12.8 0-3.42-1.33-6.63-3.75-9.04a12.7 12.7 0 0 0-9.05-3.63Zm0 23.32h-.01a10.6 10.6 0 0 1-5.4-1.48l-.39-.23-4.02 1.05 1.07-3.92-.25-.4a10.58 10.58 0 0 1-1.62-5.65c0-5.86 4.77-10.63 10.63-10.63 2.84 0 5.5 1.11 7.51 3.12a10.56 10.56 0 0 1 3.11 7.52c0 5.86-4.77 10.62-10.63 10.62Zm5.83-7.96c-.32-.16-1.89-.93-2.18-1.04-.29-.11-.5-.16-.72.16-.21.32-.82 1.04-1.01 1.25-.18.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.99-2.37-.26-.62-.53-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.11 1.09-1.11 2.65s1.14 3.08 1.3 3.29c.16.21 2.24 3.42 5.43 4.79.76.33 1.35.52 1.81.67.76.24 1.46.21 2.01.13.61-.09 1.89-.77 2.16-1.52.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37Z"
        />
      </svg>
    </span>
  );
}

/** شريط التواصل العلوي — فوق الترويسة */
export function ContactTop() {
  return (
    <div className="contact-top">
      <div className="contact-top__inner">
        <span className="contact-top__name">{CONTACT.name}</span>
        <a className="contact-top__phone" href={CONTACT.phoneHref} dir="ltr">
          <Phone size={14} />
          {CONTACT.phone}
        </a>
        <a
          className="contact-top__wa"
          href={CONTACT.whatsapp}
          target="_blank"
          rel="noreferrer noopener"
          aria-label="التواصل عبر واتساب"
          title="التواصل عبر واتساب"
        >
          <WhatsAppMark size={22} />
          <span>واتساب</span>
        </a>
      </div>
    </div>
  );
}

export function Header({
  screen,
  muted,
  onMute,
  onHome,
  onTeacher,
}: {
  screen: Screen;
  muted: boolean;
  onMute: () => void;
  onHome: () => void;
  onTeacher: () => void;
}) {
  const inExam = screen === "exam" || screen === "review";
  return (
    <header>
      <div>
        <div className="brand">
          <span>
            <Calculator size={26} />
          </span>
          الرياضيات
        </div>
        <div className="tools">
          {screen === "home" && (
            <button type="button" onClick={onTeacher}>
              <LockKeyhole size={18} />
              منطقة المعلم
            </button>
          )}
          {!inExam && screen !== "home" && (
            <button type="button" onClick={onHome}>
              <House size={18} />
              الرئيسية
            </button>
          )}
          <button
            type="button"
            aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
            onClick={onMute}
          >
            {muted ? <VolumeX /> : <Volume2 />}
          </button>
        </div>
      </div>
    </header>
  );
}

/** التذييل السفلي — شريط التواصل الكامل */
export function Footer() {
  return (
    <footer>
      <div className="footer__inner">
        <div className="footer__id">
          <span className="footer__logo">
            <WhatsAppMark size={26} />
          </span>
          <span className="footer__name">{CONTACT.name}</span>
        </div>
        <div className="footer__links">
          <a className="footer__phone" href={CONTACT.phoneHref} dir="ltr">
            <Phone size={16} />
            {CONTACT.phone}
          </a>
          <a
            className="footer__wa"
            href={CONTACT.whatsapp}
            target="_blank"
            rel="noreferrer noopener"
            aria-label="التواصل عبر واتساب"
          >
            <WhatsAppMark size={26} />
            <span>واتساب</span>
          </a>
        </div>
      </div>
      <p className="footer__note">جميع الحقوق محفوظة · منصة الاختبارات التفاعلية</p>
    </footer>
  );
}
