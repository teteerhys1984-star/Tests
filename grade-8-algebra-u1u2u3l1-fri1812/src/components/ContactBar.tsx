import { IconPhone, IconWhatsApp } from "./Icons";

export default function ContactBar() {
  return (
    <footer className="no-print mt-10 border-t border-ink-100 bg-ink-950 text-white" aria-label="معلومات التواصل">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 py-4 sm:flex-row">
        <div className="text-center sm:text-right">
          <div className="text-xs text-ink-200">للتواصل والاستفسار</div>
          <div className="text-base font-bold">المهندس سومر شاهين</div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <a
            href="tel:0930215022"
            className="btn bg-white/10 text-white hover:bg-white/20"
            aria-label="اتصال بالرقم 0930215022"
          >
            <IconPhone width={20} height={20} />
            <span dir="ltr" className="tracking-wide">
              0930215022
            </span>
          </a>
          <a
            href="https://wa.me/963930215022"
            target="_blank"
            rel="noopener noreferrer"
            className="btn bg-[#25d366] text-ink-950 hover:bg-[#3be37a]"
            aria-label="التواصل عبر واتساب"
          >
            <IconWhatsApp width={22} height={22} />
            <span dir="ltr">WhatsApp</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
