import { Ltr } from "./KMath";

export const PHONE_LOCAL = "0930215022";
export const WA_LINK = "https://wa.me/963930215022?text=" + encodeURIComponent("السلام عليكم م. سومر، أتواصل معك بخصوص منصّة «مستقيمات مميزة في المثلث».");

export function WhatsAppLogo({ size = 44, ring = false }: { size?: number; ring?: boolean }) {
  return (
    <span className={`relative inline-flex shrink-0 items-center justify-center rounded-full ${ring ? "wa-ring" : ""}`} style={{ width: size, height: size }}>
      <span className="relative z-10 flex items-center justify-center rounded-full shadow-lg" style={{ width: size, height: size, background: "linear-gradient(145deg,#3be07f,#1fb455)", boxShadow: "0 6px 18px rgba(37,211,102,.45)" }}>
        <svg viewBox="0 0 24 24" width={size * 0.62} height={size * 0.62} fill="#fff" aria-hidden="true">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
        </svg>
      </span>
    </span>
  );
}

export function TopBar() {
  return (
    <div className="relative z-40 bg-gradient-to-l from-[#1b2540] via-[#243049] to-[#1b2540] text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2.5">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-lg">📐</span>
          <div className="leading-tight">
            <div className="text-[0.72rem] text-white/60">إعداد وتقديم</div>
            <div className="font-bold">المهندس سومر شاهين</div>
          </div>
        </div>
        <a href={WA_LINK} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 rounded-full bg-white/10 py-1 pl-4 pr-1.5 ring-1 ring-white/15 transition-all hover:bg-white/20 hover:ring-[#25D366]/70" aria-label="تواصل مع المهندس سومر شاهين عبر واتساب">
          <span className="hidden text-sm text-white/80 sm:inline">تواصل عبر واتساب</span>
          <span className="font-bold tracking-wider" dir="ltr">
            <Ltr>{PHONE_LOCAL}</Ltr>
          </span>
          <WhatsAppLogo size={36} ring />
        </a>
      </div>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="relative mt-16 overflow-hidden bg-[#1b2540] text-white">
      <svg className="absolute inset-0 h-full w-full opacity-[0.07]" viewBox="0 0 800 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g fill="none" stroke="#fff" strokeWidth="2">
          <polygon points="80,260 260,40 420,260" />
          <polygon points="460,250 620,60 780,250" />
          <circle cx="250" cy="190" r="70" />
          <circle cx="620" cy="190" r="60" />
          <line x1="260" y1="40" x2="250" y2="260" />
        </g>
      </svg>
      <div className="relative mx-auto max-w-6xl px-4 py-10">
        <div className="mx-auto max-w-2xl rounded-[2rem] bg-white/[0.07] p-6 text-center ring-1 ring-white/15 backdrop-blur md:p-8">
          <div className="mb-1 text-sm text-white/60">هل لديك سؤال أو تريد دروسًا إضافية؟</div>
          <div className="text-2xl font-bold">المهندس سومر شاهين</div>
          <div className="mt-1 text-white/70">معلّم الرياضيات والهندسة — صفوف التعليم الأساسي والثانوي</div>
          <a href={WA_LINK} target="_blank" rel="noopener noreferrer" className="group mx-auto mt-6 flex w-fit items-center gap-4 rounded-full bg-gradient-to-l from-[#25D366] to-[#128C4A] py-2 pl-7 pr-2 shadow-[0_14px_40px_rgba(37,211,102,.35)] transition-all hover:-translate-y-1 hover:shadow-[0_18px_46px_rgba(37,211,102,.55)]" aria-label="فتح محادثة واتساب مع المهندس سومر شاهين">
            <span className="rounded-full bg-white p-1">
              <WhatsAppLogo size={52} ring />
            </span>
            <span className="text-right leading-tight">
              <span className="block text-sm text-white/85">اضغط لبدء المحادثة على واتساب</span>
              <span className="block text-2xl font-bold tracking-widest" dir="ltr">
                <Ltr>{PHONE_LOCAL}</Ltr>
              </span>
            </span>
          </a>
        </div>
        <div className="mt-8 text-center text-sm text-white/50">منصّة «مستقيمات مميزة في المثلث» — الصف الثامن · الوحدة الثالثة</div>
      </div>
    </footer>
  );
}
