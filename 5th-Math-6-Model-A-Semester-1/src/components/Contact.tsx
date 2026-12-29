import { Phone, Sparkles } from "lucide-react";

const WA = "https://wa.me/963930215022";
const PATH =
  "M12.04 2a9.83 9.83 0 0 0-8.51 14.76L2 22.2l5.58-1.46A9.83 9.83 0 1 0 12.04 2Zm0 1.66a8.18 8.18 0 1 1-4.18 15.2l-.3-.18-3.3.87.89-3.22-.2-.32a8.18 8.18 0 0 1 7.09-12.35Zm-3.45 3.6c-.19 0-.5.07-.76.36-.26.28-1 1-1 2.4s1.03 2.76 1.17 2.95c.15.19 2.02 3.08 4.9 4.31 2.41 1.04 2.9.83 3.43.78.52-.05 1.69-.7 1.93-1.37.24-.67.24-1.24.17-1.36-.07-.12-.26-.2-.55-.34l-1.98-.95c-.27-.1-.46-.15-.65.14-.2.29-.74.94-.91 1.13-.17.19-.34.22-.63.07-1.71-.85-2.83-1.53-3.97-3.46-.3-.51.3-.48.86-1.59.1-.19.05-.36-.02-.5l-.89-2.16c-.23-.56-.47-.4-.65-.41Z";

export function WaLogo({ big }: { big?: boolean }) {
  return (
    <span className={"wa-logo" + (big ? " big" : "")} aria-hidden="true">
      <svg viewBox="0 0 24 24"><path d={PATH} /></svg>
    </span>
  );
}

export function Ribbon() {
  return (
    <div className="ribbon screen">
      <div className="ribbon-in">
        <Sparkles size={18} />
        <span>إعداد: <b>المهندس سومر شاهين</b></span>
        <a className="wa-link" href={WA} target="_blank" rel="noreferrer" aria-label="تواصل مع المهندس سومر شاهين عبر واتساب">
          <WaLogo />
          <span dir="ltr">0930215022</span>
        </a>
        <span>تواصل معي عبر واتساب</span>
      </div>
    </div>
  );
}

export function ContactFooter() {
  return (
    <footer className="contact screen">
      <div className="contact-card">
        <WaLogo big />
        <div className="who">
          <strong>المهندس سومر شاهين</strong>
          <span>للاستفسار والتواصل — اضغط على الرقم للمراسلة المباشرة عبر واتساب</span>
        </div>
        <a className="wa-link" href={WA} target="_blank" rel="noreferrer" aria-label="واتساب 0930215022">
          <WaLogo />
          <span dir="ltr">0930215022</span>
          <Phone size={16} />
        </a>
      </div>
      <div className="copyr">منصة اختبارات الرياضيات — الصف الخامس · الوحدة الثانية</div>
    </footer>
  );
}
