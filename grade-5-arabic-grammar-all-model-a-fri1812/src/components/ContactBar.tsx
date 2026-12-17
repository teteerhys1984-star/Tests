import { IconPhone, IconWhatsApp } from "./Icons";

export function ContactBar() {
  return (
    <footer className="no-print mt-8 border-t-2 border-indigo-100 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-3 px-4 py-4 text-center sm:flex-row sm:justify-between sm:text-right">
        <div>
          <p className="text-xs font-bold text-indigo-500">للتواصل</p>
          <p className="text-base font-extrabold text-indigo-950">المهندس سومر شاهين</p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <a
            href="tel:0930215022"
            className="inline-flex items-center gap-2 rounded-full border-2 border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-bold text-indigo-800 transition hover:bg-indigo-100"
          >
            <IconPhone width={18} height={18} />
            <span>الهاتف: </span>
            <span dir="ltr">0930215022</span>
          </a>
          <a
            href="https://wa.me/963930215022"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="التواصل عبر واتساب"
            className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:brightness-95"
          >
            <IconWhatsApp width={20} height={20} />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
