import { PhoneIcon, WhatsAppIcon } from "./Icons";

export default function ContactBar() {
  return (
    <footer className="print:hidden mt-10 border-t border-amber-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-3 px-4 py-4 sm:flex-row">
        <div className="text-center sm:text-right">
          <p className="text-xs text-slate-500">للتواصل والاستفسار</p>
          <p className="text-base font-bold text-slate-800">المهندس سومر شاهين</p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <a
            href="tel:0930215022"
            className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-semibold text-sky-800 transition hover:bg-sky-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <PhoneIcon className="h-4 w-4" />
            <span>الهاتف:</span>
            <span dir="ltr">0930215022</span>
          </a>
          <a
            href="https://wa.me/963930215022"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp"
            className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <WhatsAppIcon className="h-5 w-5" />
            <span dir="ltr">WhatsApp</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
