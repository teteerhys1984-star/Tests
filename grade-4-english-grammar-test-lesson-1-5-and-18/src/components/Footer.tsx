import { CONTACT } from "../exam/report";
import { WhatsAppIcon } from "./Art";

export function Footer({ showTeacherLink = false }: { showTeacherLink?: boolean }) {
  return (
    <footer className="mt-10 pb-6 text-center">
      <div className="mx-auto flex max-w-md flex-col items-center gap-2 rounded-3xl bg-white/80 px-4 py-4 card-shadow">
        <p className="text-base font-extrabold">{CONTACT.name}</p>
        <a
          href={CONTACT.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open WhatsApp chat with Eng. Somer Shaheen"
          className="inline-flex min-h-12 items-center gap-3 rounded-full bg-[#25D366] px-5 py-2 text-base font-extrabold text-white shadow active:scale-95"
        >
          <WhatsAppIcon size={28} />
          <span>Phone: {CONTACT.phone}</span>
        </a>
        <p className="text-sm font-semibold text-slate-600">Tap the number or the green icon to chat on WhatsApp.</p>
      </div>
      {showTeacherLink && (
        <p className="mt-4">
          <a href="#teacher" className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-bold text-sky-800 underline underline-offset-4">
            Teacher Area
          </a>
        </p>
      )}
    </footer>
  );
}
