import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { Icon } from "./Icons";
import { TeX } from "./RichText";

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return reduced;
}

function HeroAtom({ progress }: { progress: number }) {
  return (
    <svg viewBox="0 0 480 480" className="hero-atom" role="img" aria-label="رسم زخرفي متحرك لذرّة">
      <defs>
        <radialGradient id="hero-core" cx="38%" cy="32%">
          <stop offset="0" stopColor="#fda4af" />
          <stop offset="1" stopColor="#7c3aed" />
        </radialGradient>
        <filter id="soft-glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="8" /></filter>
      </defs>
      <circle cx="240" cy="240" r="42" fill="#a78bfa" opacity=".24" filter="url(#soft-glow)" />
      {[0, 60, 120].map((rotation, index) => (
        <g key={rotation} style={{ transform: `rotate(${rotation + progress * (index % 2 ? -24 : 24)}deg)`, transformOrigin: "240px 240px" }}>
          <ellipse cx="240" cy="240" rx={175 - progress * 18} ry={66 + progress * 12} fill="none" stroke={index === 1 ? "#60a5fa" : "#a5b4fc"} strokeWidth="2" strokeDasharray={index === 2 ? "3 9" : undefined} />
          <circle cx={415 - progress * 18} cy="240" r="10" fill={index === 1 ? "#38bdf8" : "#6366f1"} stroke="white" strokeWidth="3" />
        </g>
      ))}
      <circle cx="240" cy="240" r={48 + progress * 10} fill="url(#hero-core)" stroke="white" strokeOpacity=".7" strokeWidth="2" />
      {[[225, 230], [253, 228], [239, 255], [216, 255], [263, 252]].map(([x, y], index) => <circle key={index} cx={x} cy={y} r="11" fill={index % 2 ? "#fda4af" : "#ddd6fe"} opacity=".95" />)}
      <path d="M228 240h24M240 228v24" stroke="white" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function Intro({ studentName, onNameChange, onStart }: { studentName: string; onNameChange: (name: string) => void; onStart: () => void }) {
  const heroRef = useRef<HTMLElement>(null);
  const structureRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);
  const [structureProgress, setStructureProgress] = useState(0);
  const [error, setError] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) { setProgress(0); setStructureProgress(1); return; }
    let frame = 0;
    const update = () => {
      frame = 0;
      if (heroRef.current) {
        const rect = heroRef.current.getBoundingClientRect();
        setProgress(Math.max(0, Math.min(1, -rect.top / Math.max(rect.height * 0.8, 1))));
      }
      if (structureRef.current) {
        const rect = structureRef.current.getBoundingClientRect();
        setStructureProgress(Math.max(0, Math.min(1, (window.innerHeight * 0.82 - rect.top) / Math.max(rect.height * 0.7, 1))));
      }
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); if (frame) cancelAnimationFrame(frame); };
  }, [reducedMotion]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!studentName.trim()) { setError(true); return; }
    setError(false);
    onStart();
  };

  const structureStyle = (index: number): CSSProperties => ({
    transform: `translate(${index === 0 ? (1 - structureProgress) * 70 : index === 2 ? (1 - structureProgress) * -70 : 0}px, ${(1 - structureProgress) * (index === 1 ? -45 : 35)}px) rotate(${(1 - structureProgress) * (index - 1) * 5}deg)`,
    opacity: 0.35 + structureProgress * 0.65,
  });

  return (
    <main>
      <section ref={heroRef} className="intro-hero">
        <div className="hero-grid" style={{ transform: `translateY(${progress * 90}px)`, opacity: 1 - progress * 0.55 }} />
        <div className="hero-orb hero-orb-one" style={{ transform: `translate3d(0, ${progress * 130}px, 0) scale(${1 + progress * 0.5})` }} />
        <div className="hero-orb hero-orb-two" style={{ transform: `translate3d(0, ${progress * -80}px, 0)` }} />
        <div className="site-container relative z-10 grid min-h-[100svh] items-center gap-8 py-16 lg:grid-cols-[1.08fr_.92fr] lg:py-20">
          <div className="order-2 lg:order-1" style={{ transform: `translateY(${progress * -35}px)`, opacity: 1 - progress * 0.65 }}>
            <div className="hero-kicker hero-enter hero-delay-1"><span className="h-2 w-2 rounded-full bg-cyan-300" />الوحدة الرابعة: المادة والطاقة</div>
            <h1 className="hero-title">
              <span className="hero-line"><span>اختبار الكيمياء</span></span>
              <span className="hero-line hero-delay-1"><span>الصف السابع</span></span>
              <span className="hero-line hero-delay-2"><span className="text-indigo-200">الدرس الأول: الذرّة</span></span>
            </h1>
            <p className="hero-description hero-enter hero-delay-3">اختبار تفاعلي من اختيار الإجابة الصحيحة، بأسئلة متنوعة ورسوم علمية واضحة.</p>
            <form onSubmit={submit} className="start-card hero-enter hero-delay-4" noValidate>
              <label htmlFor="student-name" className="mb-2 block text-sm font-extrabold text-slate-800">اسم الطالب</label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Icon name="user" className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input id="student-name" name="studentName" value={studentName} onChange={(event) => { onNameChange(event.target.value); if (event.target.value.trim()) setError(false); }} maxLength={80} autoComplete="name" required aria-required="true" aria-invalid={error} aria-describedby={error ? "name-error" : undefined} className="name-input" placeholder="اكتب اسمك هنا" />
                </div>
                <button type="submit" className="primary-button shrink-0"><span>ابدأ الاختبار</span><Icon name="play" className="h-4 w-4" /></button>
              </div>
              {error && <p id="name-error" role="alert" className="mt-2 text-sm font-bold text-rose-600">اكتب اسم الطالب أولاً.</p>}
              <p className="mt-3 flex items-center gap-2 text-xs font-semibold text-slate-500"><Icon name="save" className="h-4 w-4" />تُحفظ إجاباتك تلقائياً على هذا الجهاز عند توفر التخزين.</p>
            </form>
          </div>
          <div className="order-1 flex items-center justify-center lg:order-2" style={{ transform: `translateY(${progress * 75}px) scale(${1 + progress * 0.22})`, opacity: 1 - progress * 0.55 }}>
            <div className="hero-atom-wrap hero-enter hero-delay-2"><HeroAtom progress={progress} /><span className="atom-chip atom-chip-one"><TeX>A</TeX></span><span className="atom-chip atom-chip-two"><TeX>Z</TeX></span></div>
          </div>
        </div>
        <div className="scroll-cue no-print" aria-hidden="true"><span /><Icon name="chevron" className="h-4 w-4" /></div>
      </section>

      <section ref={structureRef} className="structure-section">
        <div className="site-container py-20 sm:py-28">
          <div className="mx-auto max-w-2xl text-center">
            <p className="section-eyebrow">قبل البدء</p>
            <h2 className="section-title">كل ما تحتاجه لخوض الاختبار</h2>
            <p className="section-copy">اقرأ كل فرع، واختر إجابة واحدة من الخيارات الأربعة. يمكنك التنقل والعودة إلى إجاباتك قبل التسليم.</p>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-3">
            {[
              { value: "12", label: "سؤالاً رئيسياً", detail: "ثلاثة فروع في كل سؤال" },
              { value: "36", label: "فرع اختيار من متعدد", detail: "أربعة خيارات لكل فرع" },
              { value: "100", label: "علامة نهائية", detail: "موزعة على جميع الفروع" },
            ].map((item, index) => (
              <article key={item.value} className="structure-card" style={structureStyle(index)}>
                <strong dir="ltr">{item.value}</strong><h3>{item.label}</h3><p>{item.detail}</p>
              </article>
            ))}
          </div>
          <div className="instructions-strip" style={{ opacity: structureProgress, transform: `translateY(${(1 - structureProgress) * 35}px)` }}>
            <span><Icon name="check" />لا تظهر صحة الإجابة أثناء الحل.</span>
            <span><Icon name="save" />يمكنك إغلاق الصفحة والعودة لاحقاً عند توفر التخزين.</span>
            <span><Icon name="file" />بعد التسليم تحصل على نتيجتك وتقريرك الكامل.</span>
          </div>
        </div>
      </section>
    </main>
  );
}
