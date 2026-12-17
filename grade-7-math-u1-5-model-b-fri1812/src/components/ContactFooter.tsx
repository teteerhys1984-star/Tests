import { Phone } from "lucide-react";

export function ContactFooter() {
  return (
    <footer className="contact-footer" dir="rtl">
      <span className="contact-name">المهندس سومر شاهين</span>
      <a className="contact-link" href="tel:0930215022">
        <Phone size={15} aria-hidden="true" />
        <span dir="ltr">0930215022</span>
      </a>
      <a className="contact-link whatsapp-link" href="https://wa.me/963930215022" target="_blank" rel="noreferrer" aria-label="التواصل عبر WhatsApp">
        <svg className="whatsapp-icon" viewBox="0 0 32 32" role="img" aria-label="WhatsApp">
          <path d="M16 3.5A12.3 12.3 0 0 0 5.45 22.12L4 28.5l6.52-1.41A12.3 12.3 0 1 0 16 3.5Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M12.25 10.1c-.35-.78-.72-.8-1.06-.81h-.9c-.31 0-.82.12-1.25.6-.43.48-1.64 1.6-1.64 3.9s1.68 4.53 1.91 4.84c.24.31 3.24 5.2 8 7.08 3.95 1.56 4.77 1.25 5.63 1.17.86-.08 2.78-1.13 3.17-2.23.39-1.09.39-2.03.27-2.22-.12-.2-.43-.31-.9-.55-.47-.23-2.78-1.37-3.21-1.52-.43-.16-.74-.24-1.05.23-.31.47-1.21 1.52-1.49 1.84-.27.31-.55.35-1.01.12-.47-.24-1.98-.73-3.77-2.32-1.39-1.24-2.33-2.78-2.6-3.25-.28-.47-.03-.72.2-.95.2-.2.47-.55.7-.82.24-.27.31-.47.47-.78.16-.31.08-.59-.04-.82-.12-.24-1.02-2.56-1.43-3.51Z" transform="translate(2.8 1.4) scale(.78)" fill="currentColor" />
        </svg>
        <span dir="ltr">WhatsApp</span>
      </a>
    </footer>
  );
}