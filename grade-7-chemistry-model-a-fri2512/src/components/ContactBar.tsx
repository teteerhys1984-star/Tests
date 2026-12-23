import { IconPhone, IconWhatsApp } from "./Icons";

/** شريط التواصل أسفل واجهة الطالب. */
export function ContactBar() {
  return (
    <footer className="mt-10 border-t border-ink/15 bg-paper-2/70">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-4 sm:flex-row">
        <div className="flex items-center gap-2.5 text-[14.5px] font-semibold text-ink">
          <span className="inline-block h-4 w-px bg-copper" aria-hidden="true" />
          المهندس سومر شاهين
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <a
            href="tel:0930215022"
            className="inline-flex items-center gap-2 rounded-full border border-ink/20 bg-white/80 px-3.5 py-1.5 text-[13.5px] text-ink transition-colors hover:border-copper hover:text-copper-2"
            dir="ltr"
          >
            <IconPhone size={16} />
            <span className="tnum">0930215022</span>
          </a>
          <a
            href="https://wa.me/963930215022"
            target="_blank"
            rel="noreferrer"
            aria-label="تواصل عبر واتساب"
            className="inline-flex items-center gap-2 rounded-full border border-ink/20 bg-white/80 px-3.5 py-1.5 text-[13.5px] text-ink transition-colors hover:border-copper hover:text-copper-2"
          >
            <IconWhatsApp size={17} />
            واتساب
          </a>
        </div>
      </div>
    </footer>
  );
}
