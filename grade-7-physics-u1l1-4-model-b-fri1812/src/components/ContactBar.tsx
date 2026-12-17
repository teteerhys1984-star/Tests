import { Phone } from "lucide-react";

export function WhatsAppIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        d="M27.1 4.8A15.4 15.4 0 0 0 16 .5C7.4.5.5 7.4.5 16c0 2.7.7 5.4 2.1 7.7L.3 31.5l8-2.1a15.4 15.4 0 0 0 7.6 2c8.6 0 15.5-6.9 15.5-15.5 0-4.1-1.6-8-4.3-11.1Zm-11.2 23.8c-2.4 0-4.8-.7-6.8-1.9l-.5-.3-4.7 1.2 1.3-4.6-.3-.5a12.8 12.8 0 0 1-2-6.8C2.9 8.8 8.7 3 15.9 3c3.4 0 6.7 1.3 9.1 3.8a12.8 12.8 0 0 1 3.8 9.1c0 7-5.8 12.7-12.9 12.7Z"
        fill="currentColor"
      />
      <path
        d="M23.2 18.2c-.4-.2-2.2-1.1-2.5-1.2-.3-.1-.6-.2-.8.2l-1.1 1.4c-.2.3-.5.3-.9.1-2.3-1.1-3.8-2-5.3-4.6-.4-.7.4-.6 1.1-2 .1-.2.1-.4 0-.6l-1.1-2.8c-.3-.7-.6-.6-.8-.6h-.7c-.2 0-.7.1-1 .5-.4.4-1.3 1.3-1.3 3.1 0 1.8 1.3 3.6 1.5 3.8.2.2 2.5 3.9 6.2 5.4 2.3 1 3.2 1.1 4.3.9.7-.1 2.2-.9 2.5-1.8.3-.9.3-1.6.2-1.8l-.8-.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function ContactBar() {
  return (
    <footer className="contact-bar">
      <div className="contact-person">
        <span className="contact-kicker">للتواصل والاستفسار</span>
        <strong>المهندس سومر شاهين</strong>
      </div>
      <div className="contact-links">
        <a href="tel:0930215022" className="contact-link" aria-label="اتصال بالمهندس سومر شاهين على الرقم 0930215022">
          <Phone size={20} />
          <span dir="ltr">0930215022</span>
        </a>
        <a
          href="https://wa.me/963930215022"
          target="_blank"
          rel="noreferrer"
          className="contact-link whatsapp"
          aria-label="التواصل عبر واتساب"
        >
          <WhatsAppIcon />
          <span>WhatsApp</span>
        </a>
      </div>
    </footer>
  );
}
