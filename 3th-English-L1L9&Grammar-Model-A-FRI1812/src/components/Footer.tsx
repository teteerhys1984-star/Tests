import { WhatsAppIcon } from "./Deco";

export default function Footer() {
  return (
    <footer className="no-print mx-auto mt-10 w-full max-w-5xl px-4 pb-8">
      <div className="card flex flex-col items-center justify-between gap-3 px-6 py-5 text-center sm:flex-row sm:text-left">
        <div>
          <p className="text-lg font-extrabold text-ink">Engineer Somer Shaheen</p>
          <p className="text-base font-semibold text-ink-soft">
            Phone:{" "}
            <a href="tel:0930215022" className="font-extrabold text-violet-deep underline decoration-2 underline-offset-4 hover:text-rose-deep">
              0930215022
            </a>
          </p>
        </div>
        <div className="flex items-center gap-4">
          <a
            href="https://wa.me/963930215022"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp with Engineer Somer Shaheen"
            className="flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-md transition hover:scale-105"
          >
            <WhatsAppIcon className="h-7 w-7" />
          </a>
          <a href="#/teacher" className="rounded-full border-2 border-lilac px-4 py-2 text-sm font-bold text-violet-deep hover:bg-lilac">
            Teacher Area
          </a>
        </div>
      </div>
    </footer>
  );
}
