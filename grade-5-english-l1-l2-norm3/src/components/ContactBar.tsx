import { IconPhone, IconWhatsApp } from "./Icons";

/** Original source contact strip, retained for the independent exam. */
export default function ContactBar({ compact = false }: { compact?: boolean }) {
  return (
    <footer className={`no-print mx-auto w-full max-w-5xl px-4 ${compact ? "py-4" : "py-8"}`}>
      <div className="card flex flex-col items-center justify-between gap-3 px-5 py-4 sm:flex-row">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-lilac-soft text-primary">
            <IconPhone size={19} />
          </span>
          <div className="text-center sm:text-left">
            <div className="text-sm font-extrabold text-ink">Eng. Soumer Shahin</div>
            <div className="text-xs font-semibold text-inksoft">Contact about this exam</div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <a
            href="tel:0930215022"
            dir="ltr"
            className="flex items-center gap-2 rounded-full border border-line bg-canvas2 px-4 py-2 text-sm font-extrabold text-ink transition-all hover:-translate-y-0.5 hover:border-teal hover:bg-teal-soft hover:text-teal-deep"
            style={{ fontFamily: "var(--font-en-display)" }}
          >
            <IconPhone size={16} />
            0930215022
          </a>
          <a
            href="https://wa.me/963930215022"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Contact on WhatsApp"
            className="flex items-center gap-2 rounded-full bg-teal px-4 py-2 text-sm font-extrabold text-white transition-all hover:-translate-y-0.5 hover:bg-teal-deep"
          >
            <IconWhatsApp size={17} />
            WhatsApp
          </a>
        </div>
      </div>
    </footer>
  );
}
