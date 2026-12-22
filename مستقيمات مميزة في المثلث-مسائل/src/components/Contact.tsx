const PHONE_DISPLAY = "0930215022";
const WA_LINK = "https://wa.me/963930215022?text=" + encodeURIComponent("مرحباً م. سومر، أريد الاستفسار عن مسائل الهندسة (مستقيمات مميزة في المثلث)");

export function WaLogo({ size = 44 }: { size?: number }) {
  return (
    <span
      className="relative inline-grid place-items-center rounded-full shrink-0"
      style={{ width: size, height: size, background: "linear-gradient(145deg,#4ee27f,#16a34a)", boxShadow: "0 6px 16px -4px rgba(22,163,74,.6)" }}
    >
      <svg viewBox="0 0 24 24" width={size * 0.62} height={size * 0.62} fill="#fff" aria-hidden>
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
      </svg>
    </span>
  );
}

/** Slim pill used in the top bar */
export function ContactPill() {
  return (
    <a
      href={WA_LINK}
      target="_blank"
      rel="noopener noreferrer"
      className="group inline-flex items-center gap-3 ps-1.5 pe-4 py-1.5 rounded-full bg-white/95 text-ink shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
      aria-label="تواصل مع المهندس سومر شاهين عبر واتساب"
    >
      <span className="relative isolate pulse-ring rounded-full">
        <WaLogo size={38} />
      </span>
      <span className="leading-tight text-start">
        <span className="block text-[11px] text-ink/55">تواصل عبر واتساب</span>
        <span className="block font-bold tracking-wide ltr text-[15px] group-hover:text-[#15803d] transition-colors">{PHONE_DISPLAY}</span>
      </span>
    </a>
  );
}

/** Large card for the footer */
export function ContactCard() {
  return (
    <div className="relative overflow-hidden rounded-[2rem] text-white p-6 sm:p-8" style={{ background: "linear-gradient(135deg,#2d5d56 0%,#3f7d74 55%,#5a9a8a 100%)" }}>
      <svg className="absolute -left-10 -top-10 opacity-15" width="260" height="260" viewBox="0 0 100 100" fill="none" stroke="#fff" strokeWidth="1.2">
        <polygon points="50,8 8,88 92,88" />
        <line x1="50" y1="8" x2="50" y2="88" />
        <line x1="8" y1="88" x2="71" y2="48" />
        <line x1="92" y1="88" x2="29" y2="48" />
        <circle cx="50" cy="61" r="3" fill="#fff" />
      </svg>
      <div className="relative flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-start">
        <div>
          <div className="text-sm text-white/70 mb-1">إعداد وإشراف</div>
          <div className="text-2xl sm:text-3xl font-bold">المهندس سومر شاهين</div>
          <p className="text-white/80 mt-1 text-sm">للاستفسارات والدروس الخصوصية وأسئلة الهندسة — راسلني مباشرةً</p>
        </div>
        <a
          href={WA_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-4 bg-white text-ink rounded-full ps-2 pe-6 py-2 shadow-2xl hover:scale-[1.03] transition-transform"
        >
          <span className="relative isolate pulse-ring rounded-full">
            <WaLogo size={58} />
          </span>
          <span className="text-start leading-tight">
            <span className="block text-xs text-ink/55">اضغط للمحادثة على واتساب</span>
            <span className="block text-2xl font-bold ltr tracking-wider text-[#15803d]">{PHONE_DISPLAY}</span>
          </span>
        </a>
      </div>
    </div>
  );
}
