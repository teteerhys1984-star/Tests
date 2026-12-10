import Link from "next/link";
import type { ReactNode } from "react";

export function BrandMark() {
  return (
    <div className="brand-lockup">
      <span className="brand-icon" aria-hidden="true">
        <svg viewBox="0 0 44 44" fill="none">
          <rect x="3" y="4" width="38" height="36" rx="13" fill="#EAF0FA" />
          <path d="M11.5 14.3c4.1-1.8 7.6-1.4 10.5.8v15.1c-3-2.2-6.5-2.6-10.5-.8V14.3Z" fill="#fff" stroke="#355C9A" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M32.5 14.3c-4.1-1.8-7.6-1.4-10.5.8v15.1c3-2.2 6.5-2.6 10.5-.8V14.3Z" fill="#fff" stroke="#355C9A" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M22 15v15" stroke="#6D83B8" strokeWidth="1.7" strokeLinecap="round" />
          <path d="m30.8 8.4 4.7 4.7-7.7 7.7-5.1 1.2 1.2-5.1 6.9-8.5Z" fill="#E5A85B" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="brand-title">English Exam – Grade 3</span>
    </div>
  );
}

export function SoundButton({ muted, onToggle }: { muted: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      className="sound-button"
      onClick={onToggle}
      aria-pressed={muted}
      aria-label={muted ? "Turn sound on" : "Mute sound"}
    >
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        {muted ? (
          <>
            <path d="M4 9.5v5h3.5l4.7 3.8V5.7l-4.7 3.8H4Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="m16 9 5 6m0-6-5 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d="M4 9.5v5h3.5l4.7 3.8V5.7l-4.7 3.8H4Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M15 9a4.2 4.2 0 0 1 0 6m2.5-8.5a7.7 7.7 0 0 1 0 11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </>
        )}
      </svg>
      <span>{muted ? "Sound: Off" : "Sound: On"}</span>
    </button>
  );
}

export function ContactStrip() {
  return (
    <footer className="contact-strip">
      <div className="contact-person">
        <span className="contact-kicker">Contact</span>
        <strong>Engineer Somer Shaheen</strong>
      </div>
      <a className="contact-phone" href="tel:0930215022">
        <span className="contact-mini-icon" aria-hidden="true">
          <svg viewBox="0 0 20 20" fill="none">
            <path d="M6.1 3.6 8.2 6l-1.4 1.7c.7 1.5 2 2.8 3.5 3.5L12 9.8l2.4 2.1-.7 2.6c-.2.6-.8 1-1.4.9-5.3-.8-9-4.5-9.8-9.8-.1-.6.3-1.2.9-1.4l2.7-.6Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
        </span>
        <span>Phone: 0930215022</span>
      </a>
      <a
        className="contact-whatsapp"
        href="https://wa.me/963930215022"
        target="_blank"
        rel="noreferrer"
        aria-label="Open WhatsApp chat with Engineer Somer Shaheen"
      >
        <svg viewBox="0 0 32 32" role="img" aria-label="WhatsApp">
          <path fill="#25D366" d="M16 2.7A13.1 13.1 0 0 0 4.8 22.6L3 29l6.6-1.7A13.1 13.1 0 1 0 16 2.7Z" />
          <path fill="#fff" d="M16 5a10.9 10.9 0 0 0-9.3 16.5l.3.5-1 3.6 3.7-1 .5.3A10.9 10.9 0 1 0 16 5Zm6.1 15.5c-.3.8-1.5 1.4-2.1 1.5-.5.1-1.2.2-2-.1-.5-.2-1.1-.4-1.9-.7-3.4-1.5-5.6-4.9-5.8-5.1-.2-.2-1.4-1.8-1.4-3.4 0-1.6.8-2.4 1.1-2.7.3-.3.7-.4.9-.4h.7c.2 0 .5-.1.8.6.3.7 1 2.4 1.1 2.6.1.2.1.4 0 .6-.1.2-.2.4-.4.6l-.6.7c-.2.2-.3.4-.1.7.2.3.8 1.3 1.7 2.1 1.2 1 2.2 1.3 2.5 1.5.3.1.5.1.7-.1.2-.2.8-.9 1-1.2.2-.3.4-.3.7-.2.3.1 1.9.9 2.2 1 .3.2.5.2.6.4.1.2.1.9-.2 1.7Z" />
        </svg>
        <span>WhatsApp</span>
      </a>
    </footer>
  );
}

export function StudentFooter() {
  return (
    <div className="student-footer-wrap">
      <ContactStrip />
      <div className="footer-quiet">
        <span>English Exam – Grade 3</span>
        <Link href="/teacher">Teacher Area</Link>
      </div>
    </div>
  );
}

export function PageTop({ children }: { children?: ReactNode }) {
  return (
    <header className="page-top">
      <BrandMark />
      <div className="page-top-actions">{children}</div>
    </header>
  );
}

export function BookIllustration() {
  return (
    <svg className="hero-illustration" viewBox="0 0 440 330" fill="none" role="img" aria-label="An open book with a pencil and small stars">
      <ellipse cx="224" cy="291" rx="150" ry="17" fill="#E8EDF5" />
      <circle cx="94" cy="106" r="35" fill="#F7E9D5" />
      <circle cx="345" cy="104" r="25" fill="#E3F0ED" />
      <path d="m94 56 4.7 10.2 11.1 1.3-8.2 7.6 2.2 10.9L94 80.5l-9.8 5.5 2.2-10.9-8.2-7.6 11.1-1.3L94 56Z" fill="#E5A85B" />
      <path d="m350 53 3.4 7.2 7.9.9-5.8 5.4 1.6 7.8-7.1-4-7.1 4 1.6-7.8-5.8-5.4 7.9-.9 3.4-7.2Z" fill="#70AAA3" />
      <path d="M72 237c38-17 77-13 116 11V129c-38-24-78-28-116-11v119Z" fill="#fff" stroke="#355C9A" strokeWidth="5" strokeLinejoin="round" />
      <path d="M368 237c-38-17-77-13-116 11V129c38-24 78-28 116-11v119Z" fill="#fff" stroke="#355C9A" strokeWidth="5" strokeLinejoin="round" />
      <path d="M214 141c-8-7-16-10-26-12v111c10 3 18 8 26 15V141Z" fill="#EDF2FA" />
      <path d="M226 141c8-7 16-10 26-12v111c-10 3-18 8-26 15V141Z" fill="#EDF2FA" />
      <path d="M220 130v121" stroke="#6D83B8" strokeWidth="3" strokeLinecap="round" />
      <path d="M99 153c25-8 47-5 67 5m-67 12c25-8 47-5 67 5m-67 12c19-6 37-5 54 1" stroke="#B8C7DE" strokeWidth="4" strokeLinecap="round" />
      <path d="M274 153c24-8 45-6 65 2m-65 15c24-8 45-6 65 2m-65 15c17-6 33-5 49 0" stroke="#B8C7DE" strokeWidth="4" strokeLinecap="round" />
      <path d="m309 91 11 5-43 88-13 8 2-15 43-86Z" fill="#E5A85B" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
      <path d="m277 184-13 8 2-15 11 7Z" fill="#355C9A" />
      <path d="M177 255c13 7 27 10 43 10 16 0 30-3 43-10" stroke="#70AAA3" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

export function ScheduleTable({ rows }: { rows: { day: string; lessons: string }[] }) {
  return (
    <div className="schedule-wrap">
      <table className="schedule-table">
        <thead>
          <tr><th scope="col">Day</th><th scope="col">Lessons</th></tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.day}><th scope="row">{row.day}</th><td>{row.lessons}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SchoolMapDiagram() {
  return (
    <div className="school-map-wrap">
      <svg className="school-map" viewBox="0 0 720 350" role="img" aria-label="A school map showing classrooms upstairs, the laboratory to the left of the library downstairs, pupils with a basketball in the playground, and a teacher outside">
        <rect x="22" y="18" width="676" height="314" rx="24" fill="#F5F8FC" />
        <path d="M101 126 360 42l259 84v12H101v-12Z" fill="#E7EEF8" stroke="#355C9A" strokeWidth="3" strokeLinejoin="round" />
        <rect x="104" y="138" width="512" height="152" rx="10" fill="#fff" stroke="#355C9A" strokeWidth="3" />
        <path d="M104 219h512" stroke="#D6DEEB" strokeWidth="3" />
        <text x="360" y="110" textAnchor="middle" fill="#355C9A" fontSize="18" fontWeight="700" fontFamily="Arial, sans-serif">UPSTAIRS</text>
        <text x="360" y="207" textAnchor="middle" fill="#20283A" fontSize="21" fontWeight="700" fontFamily="Arial, sans-serif">Classrooms</text>
        <text x="360" y="250" textAnchor="middle" fill="#778196" fontSize="14" fontWeight="700" fontFamily="Arial, sans-serif">DOWNSTAIRS</text>
        <rect x="123" y="258" width="203" height="25" rx="6" fill="#E5F1EF" />
        <rect x="394" y="258" width="203" height="25" rx="6" fill="#F9EFDF" />
        <text x="224" y="276" textAnchor="middle" fill="#355C9A" fontSize="15" fontWeight="700" fontFamily="Arial, sans-serif">Laboratory</text>
        <text x="495" y="276" textAnchor="middle" fill="#355C9A" fontSize="15" fontWeight="700" fontFamily="Arial, sans-serif">Library</text>
        <path d="M326 271h61" stroke="#E5A85B" strokeWidth="3" strokeDasharray="5 5" />
        <path d="m375 264 9 7-9 7" stroke="#E5A85B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M46 290h75" stroke="#70AAA3" strokeWidth="4" strokeLinecap="round" />
        <path d="M51 281h66" stroke="#70AAA3" strokeWidth="4" strokeLinecap="round" />
        <circle cx="77" cy="266" r="8" fill="#E5A85B" />
        <path d="M77 275v16m-9-8h18m-9 8-6 8m6-8 6 8" stroke="#355C9A" strokeWidth="3" strokeLinecap="round" />
        <circle cx="108" cy="281" r="9" fill="#E5A85B" stroke="#fff" strokeWidth="2" />
        <path d="M99 281h18m-9-9c-4 6-4 12 0 18m0-18c4 6 4 12 0 18" stroke="#fff" strokeWidth="1" strokeLinecap="round" />
        <circle cx="40" cy="254" r="4" fill="#E5A85B" />
        <circle cx="91" cy="246" r="4" fill="#70AAA3" />
        <text x="80" y="320" textAnchor="middle" fill="#778196" fontSize="13" fontWeight="700" fontFamily="Arial, sans-serif">Playground</text>
        <circle cx="625" cy="259" r="10" fill="#E5A85B" />
        <path d="M625 270v32m-13-17h26m-13 17-9 13m9-13 9 13" stroke="#355C9A" strokeWidth="4" strokeLinecap="round" />
      </svg>
    </div>
  );
}
