/* زخارف خلفية هادئة ذات طابع تعليمي — طبقة ثابتة خلف المحتوى */

export function BackgroundDecor() {
  return (
    <div aria-hidden className="no-print pointer-events-none fixed inset-0 overflow-hidden">
      {/* توهج علوي ناعم */}
      <div
        className="absolute -top-32 left-1/2 h-80 w-[42rem] max-w-[120vw] -translate-x-1/2 rounded-full opacity-60 blur-3xl"
        style={{ background: "radial-gradient(closest-side, #E7DCF3, transparent)" }}
      />
      <div
        className="absolute top-40 -right-24 h-72 w-72 rounded-full opacity-50 blur-3xl"
        style={{ background: "radial-gradient(closest-side, #DFF2EE, transparent)" }}
      />
      <div
        className="absolute bottom-10 -left-24 h-72 w-72 rounded-full opacity-50 blur-3xl"
        style={{ background: "radial-gradient(closest-side, #F8E8F0, transparent)" }}
      />
      {/* شبكة نقاط خفيفة */}
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage: "radial-gradient(#C7B5DF 0.8px, transparent 0.8px)",
          backgroundSize: "26px 26px",
          maskImage: "linear-gradient(to bottom, rgba(0,0,0,.5), rgba(0,0,0,.15))",
        }}
      />
      {/* خربشات عائمة */}
      <svg className="anim-float absolute top-24 right-[6%] h-10 w-10 text-lilac/70" style={{ ["--rot" as string]: "12deg" }} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2l2.4 5.2 5.6.6-4.2 3.9 1.2 5.6L12 14.8 7 17.3l1.2-5.6L4 7.8l5.6-.6L12 2z" />
      </svg>
      <svg className="anim-float absolute top-[38%] left-[4%] h-9 w-9 text-teal/60" style={{ animationDelay: "1.2s", ["--rot" as string]: "-10deg" }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
      </svg>
      <svg className="anim-float absolute bottom-[18%] right-[8%] h-11 w-11 text-blush/60" style={{ animationDelay: "2s", ["--rot" as string]: "8deg" }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </svg>
      <svg className="anim-float absolute top-[62%] left-[10%] hidden h-8 w-8 text-sun/70 md:block" style={{ animationDelay: "0.6s" }} viewBox="0 0 24 24" fill="currentColor">
        <circle cx="12" cy="12" r="5" />
        <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <line x1="12" y1="2" x2="12" y2="4.5" />
          <line x1="12" y1="19.5" x2="12" y2="22" />
          <line x1="2" y1="12" x2="4.5" y2="12" />
          <line x1="19.5" y1="12" x2="22" y2="12" />
        </g>
      </svg>
    </div>
  );
}
