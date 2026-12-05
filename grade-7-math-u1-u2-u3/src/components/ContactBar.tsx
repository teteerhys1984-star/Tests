export function ContactBar() {
  return (
    <footer className="contact-bar no-print">
      <div className="contact-inner">
        <span className="contact-name">
          <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden><path d="M12 3l9 5-9 5-9-5 9-5zM6 10.5V15c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
          المهندس سومر شاهين
        </span>
        <div className="contact-links">
          <a className="contact-link" href="tel:0930215022" aria-label="اتصال هاتفي">
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <span dir="ltr" className="contact-num">0930215022</span>
          </a>
          <a className="contact-link contact-wa" href="https://wa.me/963930215022" target="_blank" rel="noopener noreferrer" aria-label="واتساب">
            <svg viewBox="0 0 32 32" width="17" height="17" aria-hidden>
              <path fill="currentColor" d="M16.04 3C9.4 3 4 8.36 4 14.96c0 2.11.56 4.17 1.62 5.98L4 29l8.27-1.58a12.1 12.1 0 0 0 3.77.6c6.64 0 12.04-5.36 12.04-11.96C28.08 8.36 22.68 3 16.04 3zm0 21.9c-1.2 0-2.38-.2-3.5-.6l-.25-.08-4.9.93.95-4.74-.16-.26a9.86 9.86 0 0 1-1.5-5.19c0-5.46 4.46-9.9 9.96-9.9 5.5 0 9.96 4.44 9.96 9.9 0 5.46-4.46 9.94-9.96 9.94zm5.46-7.42c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.76-1.66-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.5 0 1.47 1.07 2.9 1.22 3.1.15.2 2.1 3.2 5.1 4.49.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35z" />
            </svg>
            واتساب
          </a>
        </div>
      </div>
    </footer>
  );
}
