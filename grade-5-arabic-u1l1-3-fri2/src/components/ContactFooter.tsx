import { PhoneIcon, WhatsAppIcon } from "@/components/Icons";

export function ContactFooter() {
  return (
    <footer className="no-print mt-12 border-t border-[#E6E4D9] bg-[#F0EFE7]/80">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 py-4 sm:flex-row sm:px-6">
        <div className="flex items-center gap-2.5 text-sm font-medium text-[#28352F]">
          <span className="inline-block h-2 w-2 rounded-full bg-[#C99A55]" />
          <span>المهندس سومر شاهين</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <a
            href="tel:0930215022"
            className="inline-flex items-center gap-2 rounded-full border border-[#E6E4D9] bg-white px-3.5 py-1.5 text-sm text-[#28352F] transition-colors hover:border-[#315C50] hover:text-[#315C50]"
            aria-label="الاتصال الهاتفي بالمهندس سومر شاهين"
          >
            <PhoneIcon className="h-3.5 w-3.5 text-[#315C50]" />
            <span className="text-[#778078]">الهاتف:</span>
            <span dir="ltr" className="num-en font-semibold">
              0930215022
            </span>
          </a>

          <a
            href="https://wa.me/963930215022"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-[#315C50]/25 bg-[#315C50] px-3.5 py-1.5 text-sm font-medium text-white transition-colors hover:bg-[#26493F]"
            aria-label="التواصل عبر واتساب مع المهندس سومر شاهين"
          >
            <WhatsAppIcon className="h-4 w-4 text-white" />
            <span>واتساب</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
