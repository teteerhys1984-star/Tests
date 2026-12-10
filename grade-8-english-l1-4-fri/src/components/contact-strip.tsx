import { WhatsAppIcon } from "./icons";

export function ContactStrip({ placement = "bottom" }: { placement?: "top" | "bottom" }) {
  const Tag = placement === "top" ? "aside" : "footer";
  return (
    <Tag className={`contact-strip${placement === "top" ? " contact-strip-top" : ""}`} aria-label="Contact information">
      <div className="contact-inner">
        <div className="contact-person">
          <span className="contact-label">Prepared by</span>
          <strong>Engineer Somer Shaheen</strong>
        </div>
        <div className="contact-links">
          <a href="tel:0930215022" className="contact-phone">Phone: 0930215022</a>
          <a
            href="https://wa.me/963930215022"
            target="_blank"
            rel="noreferrer"
            className="whatsapp-link"
            aria-label="Contact Engineer Somer Shaheen on WhatsApp"
          >
            <WhatsAppIcon width={22} height={22} />
            <span>WhatsApp: https://wa.me/963930215022</span>
          </a>
        </div>
      </div>
    </Tag>
  );
}
