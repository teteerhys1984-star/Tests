import { useEffect, useRef, useState } from "react";
import { PROBLEMS } from "./data/problems";
import ProblemView from "./components/ProblemView";
import TeacherView, { Gate } from "./components/TeacherView";
import { ContactCard, ContactPill } from "./components/Contact";
import { M } from "./components/Maths";

function HeroArt() {
  return (
    <svg viewBox="0 0 260 220" className="w-full max-w-[300px] h-auto drop-shadow-sm" style={{ direction: "ltr" }} aria-hidden>
      <defs>
        <linearGradient id="tri" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.28" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.08" />
        </linearGradient>
      </defs>
      <circle cx="130" cy="122" r="92" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="5 6" />
      <polygon points="130,28 30,186 230,186" fill="url(#tri)" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
      <line x1="130" y1="28" x2="130" y2="186" stroke="#f5c9ad" strokeWidth="2.5" />
      <line x1="30" y1="186" x2="180" y2="107" stroke="#bfe0d3" strokeWidth="2.5" strokeDasharray="6 5" className="anim-dash" />
      <line x1="230" y1="186" x2="80" y2="107" stroke="#c9c1e2" strokeWidth="2.5" strokeDasharray="6 5" className="anim-dash" />
      <circle cx="130" cy="133" r="8" fill="#f1cf7a" stroke="#fff" strokeWidth="2.5" />
      {[[130, 28], [30, 186], [230, 186]].map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r="6" fill="#fff" />
      ))}
      <text x="130" y="14" textAnchor="middle" fill="#fff" fontSize="18" className="kx">A</text>
      <text x="14" y="198" textAnchor="middle" fill="#fff" fontSize="18" className="kx">B</text>
      <text x="246" y="198" textAnchor="middle" fill="#fff" fontSize="18" className="kx">C</text>
      <text x="130" y="209" textAnchor="middle" fill="#fff" fontSize="16" className="kx">M</text>
      <text x="150" y="130" textAnchor="start" fill="#f1cf7a" fontSize="17" className="kx">G</text>
    </svg>
  );
}

export default function App() {
  const [mode, setMode] = useState<"student" | "teacher">("student");
  const [idx, setIdx] = useState(0);
  const [unlocked, setUnlocked] = useState(() => {
    try {
      return sessionStorage.getItem("sg_teacher") === "1";
    } catch {
      return false;
    }
  });
  const tabsRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  const p = PROBLEMS[idx];

  useEffect(() => {
    const el = tabsRef.current?.querySelector<HTMLElement>("[data-active='true']");
    el?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [idx, mode]);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const top = contentRef.current?.getBoundingClientRect().top ?? 0;
    window.scrollTo({ top: window.scrollY + top - 130, behavior: "smooth" });
  }, [idx, mode]);

  const unlock = () => {
    setUnlocked(true);
    try {
      sessionStorage.setItem("sg_teacher", "1");
    } catch {
      /* ignore */
    }
  };
  const lock = () => {
    setUnlocked(false);
    try {
      sessionStorage.removeItem("sg_teacher");
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="min-h-screen" dir="rtl">
      {/* top contact bar */}
      <div className="text-white" style={{ background: "linear-gradient(90deg,#2d5d56,#3f7d74 50%,#4f8c92)" }}>
        <div className="max-w-6xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-2xl bg-white/15 grid place-items-center text-xl">📐</span>
            <div className="leading-tight">
              <div className="text-[11px] text-white/70">إعداد وإشراف</div>
              <div className="font-bold text-lg">المهندس سومر شاهين</div>
            </div>
          </div>
          <ContactPill />
        </div>
      </div>

      {/* hero */}
      <header className="relative overflow-hidden text-white" style={{ background: "linear-gradient(135deg,#3f7d74 0%,#5b8f8a 55%,#6f8fb0 100%)" }}>
        <div className="absolute inset-0 opacity-[0.12]" style={{ backgroundImage: "linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)", backgroundSize: "28px 28px" }} />
        <div className="relative max-w-6xl mx-auto px-4 py-10 sm:py-14 grid md:grid-cols-[1.3fr_1fr] gap-8 items-center">
          <div>
            <span className="inline-block px-3.5 py-1 rounded-full bg-white/15 border border-white/25 text-sm mb-4">ورقة مسائل هندسة • الصف الثامن</span>
            <h1 className="text-3xl sm:text-5xl font-bold leading-tight">
              الوحدة الثالثة
              <span className="block text-[#f6e3b4] mt-1">مستقيمات مميزة في المثلث</span>
            </h1>
            <p className="mt-4 text-white/85 max-w-xl leading-loose">
              عشر مسائل، لكل مسألة <b>تبويب مستقل</b> فيه رسم احترافي ومختبر تفاعلي وإثراء يتجاوز الكتاب. والحلول التفصيلية في <b>منطقة المعلم</b>.
            </p>
            <div className="flex flex-wrap gap-2 mt-5">
              {["محور الضلع", "الارتفاع", "المتوسط", "منصّف الزاوية", "مراكز المثلث"].map((t) => (
                <span key={t} className="px-3 py-1 rounded-full bg-white/90 text-tealdeep text-sm font-medium">
                  {t}
                </span>
              ))}
            </div>
            <div className="mt-6 inline-flex items-center gap-3 bg-white/12 border border-white/25 rounded-2xl px-4 py-2 text-sm backdrop-blur">
              <M tex="AG:GM=2:1" className="!text-white" />
              <span className="w-px h-5 bg-white/30" />
              <M tex="\angle AIB=90^\circ+\frac{C}{2}" className="!text-white" />
            </div>
          </div>
          <div className="grid place-items-center anim-float">
            <HeroArt />
          </div>
        </div>
        <svg className="block w-full h-6 text-[#fbf9f4]" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden>
          <path d="M0,10 C25,0 75,0 100,10 Z" fill="currentColor" />
        </svg>
      </header>

      {/* nav */}
      <div className="sticky top-0 z-30 backdrop-blur-md bg-[#fbf9f4]/85 border-b border-[#e3e8e2]">
        <div className="max-w-6xl mx-auto px-4 pt-3 pb-2">
          <div className="flex items-center justify-between gap-3 mb-2">
            <div className="inline-flex p-1 rounded-2xl bg-white border border-[#d9e3dc] shadow-sm">
              <button
                onClick={() => setMode("student")}
                className={`px-4 py-1.5 rounded-xl text-sm font-semibold transition cursor-pointer ${mode === "student" ? "bg-teal text-white shadow" : "text-ink/65 hover:bg-mist"}`}
              >
                📚 المسائل
              </button>
              <button
                onClick={() => setMode("teacher")}
                className={`px-4 py-1.5 rounded-xl text-sm font-semibold transition cursor-pointer ${mode === "teacher" ? "bg-[#5f4f86] text-white shadow" : "text-ink/65 hover:bg-[#efecf5]"}`}
              >
                {unlocked ? "🔓" : "🔒"} منطقة المعلم
              </button>
            </div>
            <div className="text-xs text-ink/50 hidden sm:block">{mode === "student" ? "اختر المسألة من التبويبات" : "الحلول التفصيلية"}</div>
          </div>
          <div ref={tabsRef} className="scroll-x flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
            {PROBLEMS.map((q, i) => {
              const active = i === idx;
              const t = mode === "teacher";
              return (
                <button
                  key={q.id}
                  data-active={active}
                  onClick={() => setIdx(i)}
                  className={`shrink-0 flex items-center gap-2 ps-1.5 pe-4 py-1.5 rounded-full border text-sm font-medium transition-all cursor-pointer ${
                    active
                      ? t
                        ? "bg-[#5f4f86] text-white border-[#5f4f86] shadow-md"
                        : "bg-teal text-white border-teal shadow-md"
                      : "bg-white text-ink/75 border-[#d9e3dc] hover:bg-mist"
                  }`}
                >
                  <span className={`w-7 h-7 rounded-full grid place-items-center text-xs font-bold ${active ? "bg-white/25" : t ? "bg-[#efecf5] text-[#5f4f86]" : "bg-mist text-tealdeep"}`}>
                    {q.id}
                  </span>
                  <span className="whitespace-nowrap">{q.short}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* content */}
      <main ref={contentRef} className="max-w-6xl mx-auto px-4 py-8 sm:py-10">
        {mode === "student" ? (
          <ProblemView
            key={"s" + p.id}
            p={p}
            onTeacher={() => setMode("teacher")}
            onPrev={idx > 0 ? () => setIdx(idx - 1) : undefined}
            onNext={idx < PROBLEMS.length - 1 ? () => setIdx(idx + 1) : undefined}
          />
        ) : unlocked ? (
          <TeacherView key={"t" + p.id} p={p} onLock={lock} onStudent={() => setMode("student")} />
        ) : (
          <Gate onUnlock={unlock} />
        )}
      </main>

      {/* footer */}
      <footer className="max-w-6xl mx-auto px-4 pb-10">
        <ContactCard />
        <p className="text-center text-xs text-ink/50 mt-5">© المهندس سومر شاهين — مختبر الهندسة التفاعلي • الصف الثامن</p>
      </footer>
    </div>
  );
}
