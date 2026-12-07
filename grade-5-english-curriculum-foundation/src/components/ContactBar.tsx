import { PhoneIcon, WhatsAppIcon } from "./icons";

export default function ContactBar({ mutedDark = false }: { mutedDark?: boolean }) {
  return (
    <footer className={`no-print mt-10 ${mutedDark ? "" : ""}`}>
      <div className="mx-auto max-w-6xl px-4">
        <div className="card flex flex-col items-center justify-between gap-3 px-5 py-4 sm:flex-row">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#355C9A]/10 text-[#355C9A]">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 2 2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </span>
            <div>
              <div className="text-sm font-bold text-[#20283A]">
                إعداد وتقديم: <span className="text-[#355C9A]">المهندس سومر شاهين</span>
              </div>
              <div className="text-xs text-[#778196]">للتواصل والاستفسار عن الاختبار</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="tel:0930215022"
              className="btn-ghost flex items-center gap-2 rounded-lg border border-[#E6EAF1] px-3.5 py-2 text-sm font-bold text-[#355C9A]"
              aria-label="اتصال هاتفي"
            >
              <PhoneIcon className="h-4 w-4" />
              <span dir="ltr" className="en font-display tracking-wide">0930 215 022</span>
            </a>
            <a
              href="https://wa.me/963930215022"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-bold text-white transition-transform hover:scale-[1.03] active:scale-95"
              style={{ backgroundColor: "#25D366" }}
              aria-label="مراسلة عبر واتساب"
            >
              <WhatsAppIcon className="h-5 w-5" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
        <p className="py-4 text-center text-xs text-[#778196]">
          اختبار اللغة الإنجليزية — الصف الخامس الأساسي · المنهاج السوري + التأسيس اللغوي · المجموع 100 علامة
        </p>
      </div>
    </footer>
  );
}
