const NUMBER = "0930215022";
const LINK = "https://wa.me/963930215022?text=" + encodeURIComponent("مرحباً م. سومر، أود الاستفسار عن اختبارات الرياضيات للصف الثامن");

export function WaLogo() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id="wag" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5af58f" />
          <stop offset="1" stopColor="#0fa958" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="23" fill="url(#wag)" />
      <path
        d="M24 9.5a14.4 14.4 0 0 0-12.4 21.7L9.5 38.5l7.5-2A14.4 14.4 0 1 0 24 9.5z"
        fill="none" stroke="#fff" strokeWidth="2.6" strokeLinejoin="round"
      />
      <path
        d="M16.6 13.9c-.3-.15-1.7-.85-2-.95-.27-.1-.47-.15-.67.15-.2.3-.77.95-.94 1.15-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.64-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35z"
        fill="#fff" transform="translate(24 24) scale(1.15) translate(-12.2 -12.8)"
      />
    </svg>
  );
}

export function WaButton({ big }: { big?: boolean }) {
  return (
    <a className="wa" href={LINK} target="_blank" rel="noopener noreferrer" aria-label={`تواصل عبر واتساب: ${NUMBER}`}>
      <WaLogo />
      <div>
        <small>{big ? "اضغط للمراسلة عبر واتساب" : "تواصل واتساب"}</small>
        <span dir="ltr">{NUMBER}</span>
      </div>
    </a>
  );
}

export function ContactBar() {
  return (
    <div className="contactbar noprint">
      <div className="engineer">
        <span aria-hidden="true">🎓</span>
        <span>
          المهندس <b>سومر شاهين</b>
        </span>
      </div>
      <WaButton />
    </div>
  );
}

export function Footer() {
  return (
    <footer className="footer noprint">
      <div className="footer-in">
        <div className="footer-card">
          <div>
            <b style={{ fontSize: 17 }}>المهندس سومر شاهين</b>
            <div className="footer-note">للاستفسار والدعم والدروس الخاصة — راسلني مباشرة</div>
          </div>
          <WaButton big />
        </div>
        <div className="footer-note">
          © منصة اختبارات الرياضيات — الصف الثامن · العام الدراسي 2026/2027
        </div>
      </div>
    </footer>
  );
}
