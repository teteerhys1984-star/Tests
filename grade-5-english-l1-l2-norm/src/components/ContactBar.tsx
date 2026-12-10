import { IconHeart, IconPhone, IconWhatsApp } from "./icons";

/** شريط التواصل الإلزامي — أسفل واجهة الاختبار والنتائج */
export function ContactBar() {
  return (
    <footer className="no-print relative z-10 mx-auto mt-10 w-full max-w-3xl px-4 pb-8">
      <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-line bg-card/90 px-5 py-4 shadow-soft backdrop-blur-sm sm:flex-row">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary">
            <IconHeart className="h-4.5 w-4.5" />
          </span>
          <div className="leading-tight">
            <p className="text-[11px] font-medium text-soft">إعداد ومتابعة</p>
            <p className="text-sm font-bold text-ink">المهندس سومر شاهين</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <a
            href="tel:0930215022"
            dir="ltr"
            className="group inline-flex items-center gap-2 rounded-xl border border-line bg-bg px-3.5 py-2 text-sm font-bold text-deep transition hover:border-primary/50 hover:bg-primary/10 hover:shadow-soft"
            title="اتصال مباشر"
          >
            <IconPhone className="h-4 w-4 text-primary transition group-hover:rotate-12" />
            <span className="en">0930 215 022</span>
          </a>
          <a
            href="https://wa.me/963930215022"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-bold text-white shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift"
            style={{ backgroundColor: "#25D366" }}
            title="مراسلة عبر واتساب"
          >
            <IconWhatsApp className="h-4.5 w-4.5" />
            <span>واتساب</span>
          </a>
        </div>
      </div>
      <p className="mt-3 text-center text-[11px] text-soft">
        اختبار اللغة الإنجليزية · الصف الخامس الأساسي · النموذج A
      </p>
    </footer>
  );
}
