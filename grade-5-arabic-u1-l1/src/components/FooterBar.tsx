import { IconFish, IconPhone, IconWhatsApp, IconLock } from "./icons";

export function FooterBar({ onTeacher }: { onTeacher: () => void }) {
  return (
    <footer className="relative z-10 mt-14 border-t border-line/60 bg-primary text-white">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-5 px-4 py-6 sm:flex-row sm:px-6">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-white/10 text-2xl">
            <IconFish />
          </span>
          <div className="leading-tight">
            <p className="font-display text-base font-bold">Grade 5 Arabic U1 L1</p>
            <p className="text-xs text-white/70">اختبار السمكة الذهبية · اللغة العربية · الصف الخامس · الفصل الأول</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <div className="flex items-center gap-2 rounded-full bg-white/10 py-2 ps-4 pe-2">
            <span className="text-sm text-white/85">إعداد وتطوير: المهندس سومر شاهين</span>
            <span className="h-5 w-px bg-white/20" />
            <a
              href="tel:0930215022"
              className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-sm font-semibold text-accent transition hover:bg-white/20"
              aria-label="الاتصال بالمهندس سومر شاهين"
            >
              <IconPhone className="text-base" />
              <span dir="ltr">0930215022</span>
            </a>
          </div>

          <a
            href="https://wa.me/963930215022"
            target="_blank"
            rel="noopener noreferrer"
            className="grid size-11 place-items-center rounded-full bg-[#25D366] text-white shadow-pop transition hover:scale-105 hover:brightness-105"
            aria-label="تواصل عبر واتساب"
            title="تواصل عبر واتساب"
          >
            <IconWhatsApp className="text-[22px]" />
          </a>
        </div>

        <button
          onClick={onTeacher}
          className="flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-xs text-white/75 transition hover:border-white/40 hover:bg-white/10 hover:text-white"
        >
          <IconLock className="text-sm" />
          منطقة المعلم
        </button>
      </div>
    </footer>
  );
}
