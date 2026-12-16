import { PhoneIcon, WhatsAppIcon } from './Icons'

export function ContactBar() {
  return (
    <footer className="contact-bar" aria-label="معلومات التواصل">
      <div className="contact-inner">
        <div className="contact-name">
          <span className="contact-label">للتواصل</span>
          <strong>المهندس سومر شاهين</strong>
        </div>
        <div className="contact-actions">
          <a className="contact-btn contact-btn--tel" href="tel:0930215022">
            <PhoneIcon width={18} height={18} />
            <span dir="ltr">0930215022</span>
          </a>
          <a
            className="contact-btn contact-btn--wa"
            href="https://wa.me/963930215022"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp — المهندس سومر شاهين"
          >
            <WhatsAppIcon width={20} height={20} />
            <span dir="ltr">WhatsApp</span>
          </a>
        </div>
      </div>
    </footer>
  )
}
