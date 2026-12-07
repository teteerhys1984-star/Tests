import { useState } from "react";

/* Animated geometry scene: a translation in motion + a midline triangle + a
   translated circle — the visual thesis of the exam's two units. */
function GeometryScene() {
  return (
    <svg viewBox="0 0 460 430" className="w-full max-w-md h-auto select-none" aria-hidden="true">
      <defs>
        <radialGradient id="ss-wash" cx="50%" cy="40%" r="75%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#EDF1F8" />
        </radialGradient>
      </defs>
      <rect x="1" y="1" width="458" height="428" rx="20" fill="url(#ss-wash)" stroke="#E6EAF1" />
      {/* faint diagonals */}
      <line x1="30" y1="400" x2="430" y2="60" stroke="#355C9A" strokeOpacity="0.06" strokeWidth="2" />
      <line x1="60" y1="420" x2="450" y2="120" stroke="#70AAA3" strokeOpacity="0.07" strokeWidth="2" />

      <g className="anim-drift">
        {/* midline triangle */}
        <polygon points="90,150 40,290 240,290" fill="rgba(112,170,163,0.12)" stroke="#355C9A" strokeWidth="2.4" strokeLinejoin="round" />
        <line x1="65" y1="220" x2="165" y2="220" stroke="#4E8B83" strokeWidth="3" strokeLinecap="round" />
        <path d="M105 220 l8 0 m-4 -5 v10" stroke="#C8873A" strokeWidth="0" />
        <path d="M110 214 l6 6 -6 6" fill="none" stroke="#4E8B83" strokeWidth="2" strokeLinecap="round" />
        <path d="M135 284 l6 6 -6 6" fill="none" stroke="#4E8B83" strokeWidth="2" strokeLinecap="round" />
        <circle cx="65" cy="220" r="3.4" fill="#C8873A" />
        <circle cx="165" cy="220" r="3.4" fill="#C8873A" />
        <circle cx="90" cy="150" r="3.6" fill="#355C9A" />
        <circle cx="40" cy="290" r="3.6" fill="#355C9A" />
        <circle cx="240" cy="290" r="3.6" fill="#355C9A" />
      </g>

      {/* translation: parallelogram sliding along its vector */}
      <line x1="235" y1="185" x2="392" y2="76" stroke="#6D83B8" strokeWidth="1.6" strokeDasharray="5 6" className="anim-dash" />
      <path d="M392 76 l-12 2.5 4.5 9.5 Z" fill="#6D83B8" />
      <g>
        <polygon points="230,150 268,96 340,96 302,150" fill="rgba(53,92,154,0.10)" stroke="#355C9A" strokeWidth="2.2" strokeLinejoin="round" />
      </g>
      <g className="anim-vec">
        <polygon points="230,150 268,96 340,96 302,150" fill="rgba(229,168,91,0.16)" stroke="#C8873A" strokeWidth="2.2" strokeLinejoin="round" strokeDasharray="1 0" opacity="0.95" />
      </g>

      {/* translated circle */}
      <circle cx="330" cy="300" r="46" fill="rgba(112,170,163,0.12)" stroke="#4E8B83" strokeWidth="2.2" />
      <circle cx="392" cy="352" r="46" fill="none" stroke="#4E8B83" strokeWidth="2" strokeDasharray="6 6" />
      <line x1="330" y1="300" x2="392" y2="352" stroke="#6D83B8" strokeWidth="1.5" strokeDasharray="4 5" />
      <circle cx="330" cy="300" r="3.4" fill="#4E8B83" />
      <circle cx="392" cy="352" r="3.4" fill="#4E8B83" />

      {/* compass arc flourish */}
      <path d="M60 380 A 150 150 0 0 1 190 396" fill="none" stroke="#E5A85B" strokeWidth="1.6" strokeDasharray="3 7" strokeLinecap="round" />
      <path d="M340 30 A 120 120 0 0 1 430 96" fill="none" stroke="#70AAA3" strokeWidth="1.6" strokeDasharray="3 7" strokeLinecap="round" />
    </svg>
  );
}

const META = [
  { k: "10", v: "مسائل رئيسية" },
  { k: "40", v: "فقرة اختيار من متعدد" },
  { k: "2", v: "وحدتان دراسيتان" },
  { k: "∞", v: "بدون أي مؤقّت" },
];

export function StartScreen({
  initialName,
  hasSavedProgress,
  onStart,
}: {
  initialName: string;
  hasSavedProgress: boolean;
  onStart: (name: string) => void;
}) {
  const [name, setName] = useState(initialName);
  const [touched, setTouched] = useState(false);
  const ok = name.trim().length >= 2;

  const submit = () => {
    setTouched(true);
    if (ok) onStart(name.trim());
  };

  return (
    <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:py-16">
      <div className="stagger">
        <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-1.5 text-[11px] font-semibold text-primary shadow-card">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          منهاج الصف الثامن · الهندسة · الفصل الأول
        </div>
        <h2 className="mt-5 font-display text-3xl font-extrabold leading-[1.25] text-ink sm:text-4xl lg:text-[2.75rem]">
          Grade 8 Geometry U1 &amp; U2
          <span className="mt-2 block text-lg font-semibold text-soft sm:text-xl">
            متوازيات الأضلاع والانسحاب · مثلثات ومنصفات أضلاع ومستقيمات متوازية
          </span>
        </h2>
        <p className="mt-5 max-w-xl leading-8 text-soft">
          عشر مسائل هندسية مترابطة، لكل منها شكل هندسي دقيق وأربع فقرات اختيار من متعدد.
          تتدرّج المسائل من الخواص الأساسية حتى مسألتين تركيبيتين بمستوى متقدم جداً —
          ويُحفظ تقدمك تلقائياً، فلا تقلق من انقطاع الاتصال أو إغلاق الصفحة.
        </p>

        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {META.map((m) => (
            <div key={m.v} className="rounded-2xl border border-line bg-surface p-3 text-center shadow-card transition-transform hover:-translate-y-0.5">
              <div className="font-display text-2xl font-extrabold text-primary" dir="ltr">{m.k}</div>
              <div className="mt-1 text-[11px] font-medium text-soft">{m.v}</div>
            </div>
          ))}
        </div>

        <form
          className="mt-8 max-w-xl rounded-2xl border border-line bg-surface p-5 shadow-card"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <label htmlFor="student-name" className="mb-2 block font-display text-sm font-bold text-ink">
            اسم الطالب <span className="text-bad">*</span>
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              id="student-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => setTouched(true)}
              placeholder="اكتب اسمك الكامل للبدء…"
              autoComplete="name"
              className={`h-12 flex-1 rounded-xl border-2 bg-canvas px-4 text-sm text-ink outline-none transition-colors placeholder:text-soft/70 focus:border-primary ${
                touched && !ok ? "border-bad" : "border-line"
              }`}
            />
            <button
              type="submit"
              className="h-12 rounded-xl bg-primary px-7 font-display text-sm font-bold text-white shadow-card transition-all hover:bg-primary-deep hover:shadow-lift active:scale-[0.97] sm:w-auto"
            >
              {hasSavedProgress ? "متابعة الاختبار" : "بدء الاختبار"}
            </button>
          </div>
          <p className={`mt-2 text-[11px] ${touched && !ok ? "text-bad" : "text-soft"}`}>
            {touched && !ok
              ? "الاسم إلزامي — لا يمكن بدء الاختبار بدونه."
              : hasSavedProgress
                ? "لديك إجابات محفوظة مسبقاً، سيتم استعادتها تلقائياً."
                : "يُحفظ اسمك وإجاباتك محلياً على هذا الجهاز فقط."}
          </p>
        </form>
      </div>

      <div className="hidden justify-center lg:flex">
        <GeometryScene />
      </div>
    </div>
  );
}
