import { IconPhone, IconWhatsApp } from "./icons";

export default function ContactBar() {
  return (
    <footer className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-2.5">
        <div className="min-w-0 flex-1">
          <p className="ar hidden text-[0.7rem] font-semibold text-muted sm:block">للتواصل</p>
          <p dir="rtl" lang="ar" className="ar text-[0.85rem] font-extrabold leading-tight text-ink sm:text-[0.95rem]">
            المهندس سومر شاهين
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <a
            href="tel:0930215022"
            className="inline-flex items-center gap-2 rounded-full border border-line bg-bg px-3 py-2 text-sm font-bold text-primary-dark transition hover:bg-bg2 sm:px-4"
            aria-label="Call 0930215022"
          >
            <IconPhone size={17} />
            <span dir="ltr" className="en tabular-nums">0930215022</span>
          </a>
          <a
            href="https://wa.me/963930215022"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#25D366] text-white transition hover:brightness-95"
            aria-label="WhatsApp: chat with Eng. Somer Shaheen"
            title="WhatsApp"
          >
            <IconWhatsApp size={22} />
          </a>
        </div>
      </div>
    </footer>
  );
}
