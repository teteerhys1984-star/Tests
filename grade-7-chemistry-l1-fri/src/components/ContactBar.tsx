import { LESSON_META } from "../data/quiz";
import { PhoneIcon, WhatsAppIcon } from "./Icons";

export function ContactBar({ compact = false }: { compact?: boolean }) {
  const { contact } = LESSON_META;
  return (
    <footer
      className={`mx-auto w-full max-w-6xl px-4 ${compact ? "mt-6" : "mt-10"} pb-6`}
      aria-label="معلومات التواصل"
    >
      <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-[#E8E3ED] bg-[#F0EDF6]/75 px-4 py-3 sm:flex-row sm:px-5">
        <div className="flex items-center gap-3 text-center sm:text-right">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#796A9E] ring-1 ring-[#E8E3ED]">
            <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" strokeLinecap="round" />
              <circle cx="12" cy="12" r="4" />
            </svg>
          </span>
          <div>
            <p className="text-[11px] font-medium text-[#817B8D]">إعداد ومتابعة</p>
            <p className="text-sm font-semibold text-[#302D3A]">{contact.name}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={contact.phoneHref}
            className="inline-flex min-h-9 items-center gap-2 rounded-xl bg-white px-3 py-1.5 text-xs font-medium text-[#302D3A] ring-1 ring-[#E8E3ED] transition-colors hover:bg-[#F8F7FC] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#796A9E]"
            aria-label={`اتصال هاتفي بالرقم ${contact.phoneDisplay}`}
          >
            <PhoneIcon className="h-4 w-4 text-[#796A9E]" />
            <span dir="ltr" className="font-semibold tracking-wide">{contact.phoneDisplay}</span>
          </a>
          <a
            href={contact.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-9 items-center gap-2 rounded-xl bg-[#91BEB5] px-3 py-1.5 text-xs font-semibold text-[#1F3A34] transition-colors hover:bg-[#82B1A8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#796A9E]"
            aria-label="التواصل عبر واتساب"
          >
            <WhatsAppIcon className="h-4 w-4" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
