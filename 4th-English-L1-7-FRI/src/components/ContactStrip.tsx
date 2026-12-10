import { PhoneIcon, WhatsAppIcon } from "./Icons";

export default function ContactStrip() {
  return (
    <footer className="contact-strip">
      <div className="contact-inner">
        <div className="contact-person">
          <span className="contact-mark" aria-hidden="true">SS</span>
          <div>
            <p className="contact-label">Prepared by</p>
            <p className="contact-name">Engineer Somer Shaheen</p>
          </div>
        </div>
        <div className="contact-links">
          <a href="tel:0930215022" className="contact-link" aria-label="Call Engineer Somer Shaheen at 0930215022">
            <PhoneIcon />
            <span>Phone: 0930215022</span>
          </a>
          <a href="https://wa.me/963930215022" target="_blank" rel="noreferrer" className="contact-link whatsapp-link" aria-label="Contact Engineer Somer Shaheen on WhatsApp">
            <WhatsAppIcon />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
