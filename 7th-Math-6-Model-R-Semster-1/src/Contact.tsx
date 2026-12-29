export function WhatsAppIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.52 3.48A11.87 11.87 0 0 0 12.06 0C5.48 0 .13 5.35.13 11.93c0 2.1.55 4.15 1.59 5.96L.03 24l6.27-1.64a11.99 11.99 0 0 0 5.75 1.46h.01C18.64 23.82 24 18.47 24 11.9c0-3.18-1.24-6.17-3.48-8.42Zm-8.46 18.33a9.92 9.92 0 0 1-5.05-1.38l-.36-.21-3.72.98.99-3.63-.23-.37a9.9 9.9 0 1 1 8.37 4.61Zm5.43-7.41c-.3-.15-1.77-.87-2.04-.97-.28-.1-.48-.15-.68.15-.19.3-.77.97-.94 1.17-.18.2-.35.22-.65.07-1.75-.87-2.9-1.56-4.05-3.54-.3-.51.3-.48.87-1.59.1-.2.05-.37-.03-.52l-.92-2.22c-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.53.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.47 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.1 4.5 1.89.82 2.64.89 3.59.74 1.15-.17 2.05-.94 2.34-1.85.29-.9.29-1.21.2-1.36-.07-.1-.27-.17-.57-.32Z" />
    </svg>
  );
}

export function Contact({ top }: { top?: boolean }) {
  const Tag = top ? "div" : "footer";
  return (
    <Tag className={"contact " + (top ? "contact-top" : "")}>
      <span className="eng">
        <span className="seal" aria-hidden="true">∑</span>
        المهندس سومر شاهين
      </span>
      <a className="wa" href="https://wa.me/963930215022" target="_blank" rel="noreferrer" aria-label="تواصل عبر واتساب 0930215022">
        <span className="wa-logo">
          <WhatsAppIcon size={top ? 20 : 25} />
        </span>
        <bdi dir="ltr" className="num">0930215022</bdi>
        <small>واتساب</small>
      </a>
    </Tag>
  );
}
