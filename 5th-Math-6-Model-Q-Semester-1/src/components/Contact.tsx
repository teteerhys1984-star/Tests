const WA = "https://wa.me/963930215022";

export function WhatsAppLogo({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <path fill="#25D366" d="M16 1C7.7 1 1 7.6 1 15.800c0 2.800.8 5.500 2.300 7.800L1 31l7.700-2.300A15 15 0 0 0 16 30.600c8.300 0 15-6.600 15-14.800S24.300 1 16 1Z" />
      <path fill="#fff" d="M11.400 8.600c-.4 0-.9.100-1.3.6-.4.5-1.600 1.6-1.600 3.800s1.700 4.400 1.900 4.700c.2.300 3.200 5.1 7.900 6.900 3.900 1.500 4.700 1.200 5.500 1.100.9-.1 2.7-1.1 3.100-2.2.4-1.100.4-2 .3-2.200-.1-.2-.4-.3-.9-.6l-3.200-1.500c-.4-.2-.8-.2-1.1.2l-1.500 1.8c-.3.3-.5.4-1 .1-2.800-1.4-4.600-2.500-6.400-5.6-.5-.8.5-.8 1.4-2.600.2-.3.1-.6 0-.8l-1.400-3.400c-.4-.9-.8-.7-1.1-.7Z" transform="translate(1.3 1) scale(.9)" />
    </svg>
  );
}

export function ContactStrip({ position }: { position: "top" | "bottom" }) {
  return (
    <div className={`contact ${position} screen`}>
      <div className="contact-name">
        <span className="ruler-badge">📐</span>
        <div>
          <small>إعداد وتصميم</small>
          <strong>المهندس سومر شاهين</strong>
        </div>
      </div>
      <a className="wa" href={WA} target="_blank" rel="noopener noreferrer" aria-label="تواصل عبر واتساب 0930215022">
        <span className="wa-logo">
          <WhatsAppLogo size={30} />
        </span>
        <span>
          <small>راسلنا على واتساب</small>
          <bdi dir="ltr">0930215022</bdi>
        </span>
      </a>
    </div>
  );
}
