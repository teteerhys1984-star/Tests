import { IconPhone, IconWhatsApp } from "./icons";

/** شريط التواصل الإلزامي — ثابت أسفل كل الواجهات */
export default function ContactBar() {
  return (
    <footer className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2.5 sm:px-6">
        <p className="text-[13px] font-semibold text-ink sm:text-sm">
          المهندس <span className="text-primary">سومر شاهين</span>
        </p>
        <div className="flex items-center gap-2">
          <a
            href="tel:0930215022"
            className="flex items-center gap-1.5 rounded-lg border border-line bg-canvas px-3 py-1.5 text-[13px] font-medium text-ink transition-colors hover:border-primary hover:bg-primary-soft hover:text-primary"
            aria-label="اتصال هاتفي"
          >
            <IconPhone size={15} className="text-primary" />
            <span dir="ltr" className="num-input tracking-wide">0930215022</span>
          </a>
          <a
            href="https://wa.me/963930215022"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-semibold text-white transition-transform hover:scale-105"
            style={{ backgroundColor: "#1FA855" }}
            aria-label="تواصل عبر واتساب"
          >
            <IconWhatsApp size={16} />
            <span>واتساب</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
