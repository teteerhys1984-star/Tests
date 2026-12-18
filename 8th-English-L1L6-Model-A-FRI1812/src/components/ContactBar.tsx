import { PhoneIcon, WhatsAppIcon } from "./Illustrations";

export default function ContactBar() {
  return (
    <footer className="no-print bg-indigo-950 text-indigo-50">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-5 sm:flex-row">
        <p className="text-base font-extrabold tracking-wide">Engineer Somer Shaheen</p>
        <div className="flex items-center gap-3">
          <a
            href="tel:0930215022"
            className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-bold text-white ring-1 ring-white/20 transition hover:bg-white/20"
          >
            <PhoneIcon className="h-4 w-4 text-cyan-300" />
            <span>Phone: 0930215022</span>
          </a>
          <a
            href="https://wa.me/963930215022"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp"
            title="WhatsApp"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/30 transition hover:scale-110"
          >
            <WhatsAppIcon className="h-6 w-6" />
          </a>
        </div>
      </div>
    </footer>
  );
}
