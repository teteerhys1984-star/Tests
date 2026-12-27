import { Phone } from "lucide-react";
import { WhatsAppIcon } from "./art";

export function Footer() {
  return (
    <footer className="no-print mt-10 border-t border-lav-100 bg-white/70 px-4 py-5 text-center text-sm text-ink-soft">
      <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-3 sm:flex-row">
        <p className="font-semibold text-ink">Engineer Somer Shaheen</p>
        <p className="flex items-center gap-3">
          <a href="tel:0930215022" className="inline-flex items-center gap-1.5 font-semibold text-lav-700 hover:underline">
            <Phone size={15} aria-hidden="true" /> Phone: 0930215022
          </a>
          <a href="https://wa.me/963930215022" target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" title="WhatsApp" className="rounded-full p-1 transition hover:scale-110">
            <WhatsAppIcon size={24} />
          </a>
        </p>
        <a href="#/teacher" className="text-xs font-semibold text-ink-soft/80 underline-offset-2 hover:text-lav-700 hover:underline">Teacher Area</a>
      </div>
    </footer>
  );
}
