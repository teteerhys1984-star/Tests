import { PhoneIcon, WhatsAppIcon, BookMark } from "./art";

/** شريط التواصل أسفل الواجهة — بلا أي معلومات إضافية غير المطلوبة */
export default function ContactBar() {
  return (
    <footer className="no-print mt-10 border-t border-edge bg-lilac/70">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-4 px-4 py-6 sm:flex-row sm:justify-between">
        <div className="flex items-center gap-3 text-ink">
          <BookMark className="h-8 w-9 shrink-0" />
          <div className="leading-tight">
            <div className="font-display text-[15px] font-semibold">
              المهندس سومر شاهين
            </div>
            <div className="text-[13px] text-ink2">للتواصل والاستفسار</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <a
            href="tel:0930215022"
            className="inline-flex items-center gap-2 rounded-full border border-edge bg-white px-4 py-2.5 text-[15px] font-medium text-ink transition hover:border-violet hover:bg-white"
          >
            <PhoneIcon className="h-4 w-4 text-violetdeep" />
            <span className="ltr tnum font-semibold" dir="ltr">
              0930215022
            </span>
          </a>

          <a
            href="https://wa.me/963930215022"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-mint px-4 py-2.5 text-[15px] font-semibold text-ink transition hover:bg-mintdeep hover:text-white"
          >
            <WhatsAppIcon className="h-5 w-5" />
            <span>واتساب</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
