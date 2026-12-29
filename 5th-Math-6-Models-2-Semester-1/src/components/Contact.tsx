import { M } from "../lib/m";

const LINK =
  "https://wa.me/963930215022?text=" +
  encodeURIComponent("مرحباً م. سومر، لدي استفسار بخصوص نماذج اختبار الرياضيات للصف الخامس");

/** لوغو واتساب مميّز: فقاعة محادثة خضراء متدرّجة مع سمّاعة هاتف */
export function WaLogo({ className = "logo" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="wag" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5df28b" />
          <stop offset="1" stopColor="#12b64a" />
        </linearGradient>
      </defs>
      <path d="M32 3a28 28 0 1 1-13.6 52.5L5 60l4.6-13A28 28 0 0 1 32 3Z" fill="url(#wag)" />
      <path d="M32 3a28 28 0 1 1-13.6 52.5L5 60l4.6-13A28 28 0 0 1 32 3Z" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="2" />
      <g transform="translate(16.5 16.5) scale(1.32)" fill="#fff">
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
      </g>
      <path d="M40 14a12 12 0 0 1 10 10" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" opacity=".9" />
      <path d="M38 8.5A17.5 17.5 0 0 1 55.5 26" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" opacity=".6" />
    </svg>
  );
}

export function ContactTop() {
  return (
    <div className="contact-top screen">
      <div className="in">
        <span className="name">📐 المهندس سومر شاهين — للتواصل والاستفسار</span>
        <a className="wa" href={LINK} target="_blank" rel="noreferrer" aria-label="تواصل مع المهندس سومر شاهين عبر واتساب">
          <WaLogo />
          <M s="0930215022" />
          <span className="tag">واتساب</span>
        </a>
      </div>
    </div>
  );
}

export function ContactFooter() {
  return (
    <footer className="screen">
      <div className="foot-card">
        <div>
          <h3>المهندس سومر شاهين</h3>
          <p>هل تحتاج نماذج إضافية أو شرحاً مباشراً؟ راسلني على واتساب وسأردّ عليك.</p>
        </div>
        <a className="wa" href={LINK} target="_blank" rel="noreferrer" aria-label="تواصل عبر واتساب">
          <WaLogo />
          <M s="0930215022" />
          <span className="tag">واتساب</span>
        </a>
      </div>
      <div className="copy">منصة نماذج اختبارات الرياضيات — الصف الخامس · الوحدة الثانية</div>
    </footer>
  );
}
