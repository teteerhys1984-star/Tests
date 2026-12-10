import { PhoneIcon, WhatsAppIcon } from "./icons";

/** شريط التواصل الإلزامي أسفل واجهة الاختبار والنتائج. */
export function ContactBar() {
  return (
    <footer className="no-print border-t border-line bg-paper2">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 py-4 text-sm sm:flex-row">
        <div className="font-semibold text-ink">المهندس سومر شاهين</div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <a
            href="tel:+963930215022"
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-card px-3 py-1.5 text-green hover:bg-goldlight"
          >
            <PhoneIcon width={18} height={18} />
            <span>الهاتف:</span>
            <span dir="ltr" className="font-semibold">0930215022</span>
          </a>
          <a
            href="https://wa.me/963930215022"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-green px-3 py-1.5 font-semibold text-white hover:bg-[#264b41]"
            aria-label="التواصل عبر واتساب WhatsApp"
          >
            <WhatsAppIcon width={18} height={18} />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
