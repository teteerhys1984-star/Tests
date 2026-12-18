import { Phone, Whatsapp } from "./Icons";

/** Contact bar shown at the bottom of the student interface. */
export function ContactFooter() {
  return (
    <footer className="contact-bar">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-4 py-4 text-center sm:flex-row sm:gap-6 sm:px-6 sm:text-left">
        <p className="font-display text-base font-bold tracking-wide text-cream sm:text-lg">
          Engineer Somer Shaheen
        </p>
        <div className="flex items-center gap-4 sm:gap-5">
          <a
            href="tel:0930215022"
            className="contact-link inline-flex min-h-11 items-center gap-2 text-sm font-bold sm:text-base"
          >
            <Phone className="h-4 w-4" />
            <span>Phone: 0930215022</span>
          </a>
          <a
            href="https://wa.me/963930215022"
            target="_blank"
            rel="noreferrer"
            aria-label="Chat on WhatsApp"
            title="Chat on WhatsApp"
            className="whatsapp-btn inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
          >
            <Whatsapp className="h-6 w-6" />
          </a>
        </div>
      </div>
    </footer>
  );
}
