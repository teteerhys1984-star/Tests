import { K } from "./Math";

const WA = "https://wa.me/963930215022";
const PATH =
  "M20.52 3.48A11.87 11.87 0 0 0 12.06 0C5.48 0 .13 5.35.13 11.93c0 2.1.55 4.15 1.59 5.96L.03 24l6.27-1.64a11.99 11.99 0 0 0 5.75 1.46h.01C18.64 23.82 24 18.47 24 11.9c0-3.18-1.24-6.17-3.48-8.42Zm-8.46 18.33a9.92 9.92 0 0 1-5.05-1.38l-.36-.21-3.72.98.99-3.63-.23-.37a9.9 9.9 0 1 1 8.37 4.61Zm5.43-7.41c-.3-.15-1.77-.87-2.04-.97-.28-.1-.48-.15-.68.15-.19.3-.77.97-.94 1.17-.18.2-.35.22-.65.07-1.75-.87-2.9-1.56-4.05-3.54-.3-.51.3-.48.87-1.59.1-.2.05-.37-.03-.52l-.92-2.22c-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.53.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.47 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.1 4.5 1.89.82 2.64.89 3.59.74 1.15-.17 2.05-.94 2.34-1.85.29-.9.29-1.21.2-1.36-.07-.1-.27-.17-.57-.32Z";

export function WaLogo({ size = 44 }: { size?: number }) {
  return (
    <span className="wa-logo" style={{ width: size, height: size }}>
      <i />
      <svg viewBox="0 0 24 24" width={size * 0.58} height={size * 0.58} fill="#fff" aria-hidden>
        <path d={PATH} />
      </svg>
    </span>
  );
}

export function ContactTop() {
  return (
    <div className="ctop">
      <div className="ctop-in">
        <span className="ctop-t">
          <b>م. سومر شاهين</b>
          <em>مدرّس الرياضيات — للاستفسار والدروس الخاصة</em>
        </span>
        <a href={WA} target="_blank" rel="noreferrer" className="wa-pill" aria-label="تواصل عبر واتساب">
          <WaLogo size={30} />
          <span className="wa-num"><K s="0930215022" /></span>
          <span className="wa-go">تواصل واتساب</span>
        </a>
      </div>
    </div>
  );
}

export function ContactBottom() {
  return (
    <footer className="cbot">
      <div className="cbot-in">
        <div className="cbot-txt">
          <small>هل تحتاج شرحًا إضافيًا أو حصّة تدريبية على هذه النماذج؟</small>
          <h4>المهندس سومر شاهين</h4>
          <p>نماذج امتحانية • مراجعات مركّزة • متابعة فردية</p>
        </div>
        <a href={WA} target="_blank" rel="noreferrer" className="wa-card" aria-label="مراسلة عبر واتساب">
          <WaLogo size={64} />
          <div className="wa-t">
            <b>راسلني على واتساب</b>
            <span className="wa-num big"><K s="0930215022" /></span>
          </div>
        </a>
      </div>
      <div className="copy">© المهندس سومر شاهين — الصف السابع • الرياضيات</div>
    </footer>
  );
}
