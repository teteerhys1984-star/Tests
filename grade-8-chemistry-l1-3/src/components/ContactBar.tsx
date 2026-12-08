import { IconPhone, IconWhatsApp } from "./graphics";

export function ContactBar({ compact = false }: { compact?: boolean }) {
  return (
    <footer
      className={`no-print mt-16 border-t border-line bg-surface ${compact ? "" : ""}`}
    >
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-5 py-7 sm:flex-row sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-white">
            <IconWhatsApp className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <div className="font-display text-[15px] font-semibold text-ink">
              المهندس سومر شاهين
            </div>
            <div className="text-[13px] text-muted">
              التواصل والدعم — Grade 8 Chemistry
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <a
            href="tel:0930215022"
            className="group flex items-center gap-2 rounded-xl border border-line bg-paper2 px-4 py-2.5 text-[14px] font-medium text-navy transition-colors hover:border-teal hover:bg-teal/10"
          >
            <IconPhone className="h-4 w-4 text-teal" />
            <span dir="ltr" className="tnum tracking-wide">
              0930215022
            </span>
          </a>
          <a
            href="https://wa.me/963930215022"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-xl bg-navy px-4 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-navy-deep"
          >
            <IconWhatsApp className="h-4 w-4" />
            <span>واتساب</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
