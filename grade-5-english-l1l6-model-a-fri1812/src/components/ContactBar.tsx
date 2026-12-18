import { WhatsAppIcon } from "./Decor";

export default function ContactBar() {
  return (
    <footer className="no-print relative z-10 mt-10 border-t-4 border-white/70 bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 text-white shadow-[0_-8px_30px_rgba(167,139,250,0.35)]">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 py-4 text-center sm:flex-row sm:text-left">
        <div>
          <p className="font-display text-lg font-bold leading-tight sm:text-xl">Engineer Somer Shaheen</p>
          <p className="text-sm font-semibold text-white/90">
            Phone:{" "}
            <a
              href="tel:0930215022"
              className="rounded-md px-1 font-extrabold underline decoration-white/60 underline-offset-4 hover:decoration-white"
              data-testid="phone-link"
            >
              0930215022
            </a>
          </p>
        </div>
        <a
          href="https://wa.me/963930215022"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with Engineer Somer Shaheen on WhatsApp"
          data-testid="whatsapp-link"
          className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-extrabold text-fuchsia-600 shadow-lg transition hover:scale-105 active:scale-95"
        >
          <WhatsAppIcon className="h-7 w-7 text-[#25D366]" />
          <span>WhatsApp</span>
        </a>
      </div>
    </footer>
  );
}
