import { PhoneIcon, WhatsAppIcon, CompassRose } from "./icons";

export function ContactBar() {
  return (
    <footer className="no-print mt-14 border-t border-line bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-6 sm:flex-row">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-canvas text-primary border border-line">
            <CompassRose className="h-5 w-5" />
          </span>
          <div className="text-center sm:text-start">
            <p className="font-display text-sm font-bold text-ink">إعداد المهندس سومر شاهين</p>
            <p className="text-[11px] text-soft">اختبار الهندسة – الصف الثامن · الوحدتان الأولى والثانية</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="tel:0930215022"
            className="flex h-11 items-center gap-2 rounded-xl border border-line bg-canvas px-4 text-sm font-semibold text-primary transition-all hover:border-primary hover:bg-primary hover:text-white hover:shadow-lift active:scale-95"
          >
            <PhoneIcon />
            <span dir="ltr" className="tracking-wide">0930 215 022</span>
          </a>
          <a
            href="https://wa.me/963930215022"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="تواصل عبر واتساب"
            title="WhatsApp: 963930215022"
            className="grid h-11 w-11 place-items-center rounded-xl text-white shadow-card transition-all hover:-translate-y-0.5 hover:shadow-lift active:scale-95"
            style={{ background: "linear-gradient(135deg, #38b26a, #25d366)" }}
          >
            <WhatsAppIcon className="h-6 w-6" />
          </a>
        </div>
      </div>
    </footer>
  );
}
