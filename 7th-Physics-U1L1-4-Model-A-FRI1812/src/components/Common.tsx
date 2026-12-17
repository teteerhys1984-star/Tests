import type { ReactNode } from "react";

export function AtomIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden>
      <ellipse cx="16" cy="16" rx="13" ry="5.2" stroke="#5eead4" strokeWidth="1.8" />
      <ellipse cx="16" cy="16" rx="13" ry="5.2" stroke="#fbbf24" strokeWidth="1.8" transform="rotate(60 16 16)" />
      <ellipse cx="16" cy="16" rx="13" ry="5.2" stroke="#a5b4fc" strokeWidth="1.8" transform="rotate(120 16 16)" />
      <circle cx="16" cy="16" r="2.6" fill="#fff" />
    </svg>
  );
}

export function SoundIcon({ muted }: { muted: boolean }) {
  return muted ? (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M11 5 6 9H3v6h3l5 4V5z" /><path d="m17 9 5 6M22 9l-5 6" />
    </svg>
  ) : (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M11 5 6 9H3v6h3l5 4V5z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
    </svg>
  );
}

export function WhatsAppIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <path fill="#25D366" d="M16 2.8A13.1 13.1 0 0 0 4.7 22.5L2.8 29.2l6.9-1.8A13.1 13.1 0 1 0 16 2.8z" />
      <path fill="#fff" d="M22.9 19.3c-.4-.2-2.2-1.1-2.5-1.2-.3-.1-.6-.2-.8.2-.2.4-.9 1.200-1.100 1.400-.2.2-.4.3-.7.1a9.100 9.100 0 0 1-4.500-3.900c-.3-.6.3-.5.9-1.700.1-.2.100-.4 0-.5l-1.100-2.600c-.3-.7-.6-.6-.8-.6h-.7c-.2 0-.6.1-.9.4-.3.4-1.200 1.200-1.200 2.800s1.200 3.300 1.400 3.500c.2.2 2.400 3.700 5.800 5.100 2.100.9 2.900 1 3.900.8.600-.1 1.900-.8 2.200-1.500.3-.7.3-1.400.2-1.500-.1-.2-.3-.3-.7-.5z" />
    </svg>
  );
}

export function ContactBar() {
  return (
    <footer className="contact" aria-label="معلومات التواصل">
      <div className="contact-inner">
        <div className="contact-name">
          <span className="contact-label">للتواصل</span>
          <strong>المهندس سومر شاهين</strong>
        </div>
        <div className="contact-links">
          <a className="contact-btn phone" href="tel:0930215022" dir="ltr">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.800.7a2 2 0 0 1 1.700 2z" />
            </svg>
            0930215022
          </a>
          <a className="contact-btn wa" href="https://wa.me/963930215022" target="_blank" rel="noopener noreferrer" dir="ltr" aria-label="WhatsApp">
            <WhatsAppIcon size={20} />
            WhatsApp
          </a>
        </div>
      </div>
    </footer>
  );
}

export function Badge({ children, tone = "slate" }: { children: ReactNode; tone?: "slate" | "indigo" | "teal" | "amber" | "rose" | "green" }) {
  return <span className={`badge b-${tone}`}>{children}</span>;
}
