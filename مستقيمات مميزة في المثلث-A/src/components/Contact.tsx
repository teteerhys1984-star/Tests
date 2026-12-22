import { ArrowUpLeft, MessageCircle, Phone } from "lucide-react";

export const PHONE_LOCAL = "0930215022";
export const WA_URL = `https://wa.me/963930215022?text=${encodeURIComponent("السلام عليكم م. سومر، لدي استفسار بخصوص درس «مستقيمات مميزة في المثلث» (الصف الثامن).")}`;

/** WhatsApp glyph inside a gradient badge. */
export function WaLogo({ size = 40, className = "" }: { size?: number; className?: string }) {
  return (
    <span
      className={`relative grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#5ef08f] via-wa to-wa-dark text-white shadow-[0_6px_16px_-4px_rgba(18,140,126,0.7)] ring-2 ring-white/70 ${className}`}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <svg viewBox="0 0 24 24" width={size * 0.62} height={size * 0.62} fill="currentColor">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
      </svg>
    </span>
  );
}

export function TopBar() {
  return (
    <div className="relative overflow-hidden bg-gradient-to-l from-brand-dark via-brand to-brand-dark text-white">
      <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07]" aria-hidden>
        <defs>
          <pattern id="tp" width="46" height="40" patternUnits="userSpaceOnUse">
            <path d="M23 4 L42 36 H4 Z" fill="none" stroke="#fff" strokeWidth="1.2" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#tp)" />
      </svg>
      <div className="relative mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-2.5">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-bis to-alt text-lg font-extrabold text-white shadow-md ring-2 ring-white/40">س</span>
          <div className="leading-tight">
            <div className="text-[1.05rem] font-bold">المهندس سومر شاهين</div>
            <div className="text-xs text-white/70">شرح تفاعلي لمنهاج الهندسة · الصف الثامن</div>
          </div>
        </div>

        <a
          href={WA_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`تواصل مع المهندس سومر شاهين عبر واتساب على الرقم ${PHONE_LOCAL}`}
          className="group wa-pulse inline-flex items-center gap-3 rounded-full bg-white py-1.5 ps-1.5 pe-5 text-ink shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
        >
          <WaLogo size={40} className="transition group-hover:rotate-[-8deg] group-hover:scale-110" />
          <span className="flex flex-col leading-tight">
            <span className="text-[0.7rem] font-semibold text-wa-dark">راسلني عبر واتساب</span>
            <span dir="ltr" className="num-ltr text-lg font-extrabold tracking-wider text-ink">
              {PHONE_LOCAL}
            </span>
          </span>
          <ArrowUpLeft size={18} className="text-wa-dark transition group-hover:-translate-y-0.5 group-hover:-translate-x-0.5" />
        </a>
      </div>
    </div>
  );
}

export function Footer({ onGo }: { onGo: (sec: string) => void }) {
  const links: [string, string][] = [
    ["axis", "المحور"],
    ["altitude", "الارتفاع"],
    ["median", "المتوسط"],
    ["bisector", "المنصِّف"],
    ["compare", "المقارنة الشاملة"],
    ["problems", "المسائل العشر"],
  ];
  return (
    <footer className="relative mt-16 overflow-hidden bg-ink text-white">
      <svg className="pointer-events-none absolute -start-10 top-0 h-full w-72 opacity-[0.08]" viewBox="0 0 200 300" aria-hidden>
        <path d="M100 10 L190 280 H10 Z" fill="none" stroke="#fff" strokeWidth="2" />
        <path d="M100 10 L100 280" stroke="#6b5cc9" strokeWidth="3" />
        <path d="M100 10 L55 280" stroke="#d69a1c" strokeWidth="3" />
        <path d="M100 10 L145 280" stroke="#1f9b89" strokeWidth="3" />
      </svg>
      <div className="relative mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-[1.2fr_1fr] md:py-14">
        <div>
          <div className="flex items-center gap-3">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-bis to-alt text-2xl font-extrabold shadow-lg">س</span>
            <div>
              <div className="text-2xl font-extrabold">المهندس سومر شاهين</div>
              <div className="text-white/70">الهندسة · الصف الثامن · الوحدة الثالثة</div>
            </div>
          </div>
          <p className="mt-4 max-w-xl leading-9 text-white/80">
            هل لديك سؤال أو ملاحظة حول الدرس أو إحدى المسائل؟ يسعدني تواصلك مباشرةً عبر واتساب — اضغط على الرقم وستفتح المحادثة فوراً.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {links.map(([id, t]) => (
              <button
                key={id}
                type="button"
                onClick={() => onGo(id)}
                className="cursor-pointer rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium text-white/90 transition hover:bg-white/20"
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <a
          href={WA_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`فتح محادثة واتساب مع المهندس سومر شاهين على الرقم ${PHONE_LOCAL}`}
          className="group relative flex items-center gap-5 overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#25d366] via-[#1fb85a] to-[#128c7e] p-6 shadow-2xl transition hover:-translate-y-1 hover:shadow-[0_30px_60px_-20px_rgba(37,211,102,0.6)]"
        >
          <span className="pointer-events-none absolute -end-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
          <span className="pointer-events-none absolute -bottom-12 start-6 h-32 w-32 rounded-full bg-white/10" />
          <span className="relative grid h-20 w-20 shrink-0 place-items-center rounded-[1.6rem] bg-white shadow-xl transition group-hover:rotate-[-6deg] group-hover:scale-105">
            <WaLogo size={60} className="!ring-0" />
          </span>
          <span className="relative flex flex-col leading-snug">
            <span className="flex items-center gap-1.5 text-sm font-semibold text-white/90">
              <MessageCircle size={16} /> ابدأ محادثة واتساب الآن
            </span>
            <span dir="ltr" className="num-ltr text-3xl font-extrabold tracking-widest text-white md:text-4xl">
              {PHONE_LOCAL}
            </span>
            <span className="mt-1 flex items-center gap-1.5 text-sm text-white/85">
              <Phone size={14} /> المهندس سومر شاهين
            </span>
          </span>
        </a>
      </div>
      <div className="relative border-t border-white/10 py-4 text-center text-sm text-white/60">
        الوحدة الثالثة: مستقيمات مميزة في المثلث — منصّة تعليمية تفاعلية · جميع الأشكال مرسومة حسابياً ودقيقة
      </div>
    </footer>
  );
}
