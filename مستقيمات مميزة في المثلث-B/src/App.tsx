import { useEffect, useState } from "react";
import { TopBar, Footer } from "./components/Contact";
import { Tabs, KIND, type Kind } from "./components/ui";
import { Home, type Section } from "./content/home";
import { lesson1 } from "./content/lesson1";
import { lesson2 } from "./content/lesson2";
import { lesson3 } from "./content/lesson3";
import { lesson4 } from "./content/lesson4";
import { compare } from "./content/compare";
import { problemTabs } from "./content/problems";
import { TeacherArea } from "./components/Teacher";

const NAV: { id: Section; label: string; icon: string; color: string }[] = [
  { id: "home", label: "الرئيسية", icon: "🏠", color: "#243049" },
  { id: "l1", label: "1 · المحور", icon: "⟂", color: KIND.perp.color },
  { id: "l2", label: "2 · الارتفاع", icon: "⊥", color: KIND.alt.color },
  { id: "l3", label: "3 · المتوسط", icon: "◐", color: KIND.med.color },
  { id: "l4", label: "4 · المنصّف", icon: "∠", color: KIND.bis.color },
  { id: "compare", label: "المقارنة الشاملة", icon: "⚖️", color: "#2f6fcb" },
  { id: "problems", label: "المسائل العشر", icon: "📝", color: "#c2527a" },
  { id: "teacher", label: "منطقة المعلم", icon: "🔐", color: "#059669" },
];

const LESSON_META: Record<"l1" | "l2" | "l3" | "l4", { kind: Kind; n: number; title: string; sub: string }> = {
  l1: { kind: "perp", n: 1, title: "محور ضلع في المثلث", sub: "العمودي في المنتصف ← الدائرة المحيطة" },
  l2: { kind: "alt", n: 2, title: "ارتفاع مثلث", sub: "من الرأس عموديًّا ← مركز التعامد" },
  l3: { kind: "med", n: 3, title: "المتوسط في المثلث", sub: "من الرأس إلى المنتصف ← مركز الثقل" },
  l4: { kind: "bis", n: 4, title: "منصّف زاوية مثلث", sub: "يقسم الزاوية نصفين ← الدائرة الداخلة" },
};

function Banner({ color, soft, num, title, sub, icon }: { color: string; soft: string; num: string; title: string; sub: string; icon: string }) {
  return (
    <div className="relative mb-6 overflow-hidden rounded-[1.75rem] p-5 md:p-7" style={{ background: `linear-gradient(120deg, ${color}, ${color}cc)`, color: "#fff", boxShadow: `0 18px 40px ${color}44` }}>
      <div className="pointer-events-none absolute -left-8 -top-10 text-[9rem] font-black leading-none opacity-15">{icon}</div>
      <div className="relative flex items-center gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-2xl font-bold" style={{ background: soft, color }}>{num}</div>
        <div>
          <h2 className="text-2xl font-bold md:text-3xl">{title}</h2>
          <p className="text-white/90">{sub}</p>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [sec, setSec] = useState<Section>(() => {
    const h = location.hash.replace("#", "") as Section;
    return NAV.some((n) => n.id === h) ? h : "home";
  });
  useEffect(() => {
    history.replaceState(null, "", "#" + sec);
  }, [sec]);
  const go = (s: Section) => {
    setSec(s);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const lessonTabs = { l1: lesson1, l2: lesson2, l3: lesson3, l4: lesson4 } as const;

  return (
    <div dir="rtl" className="min-h-screen">
      <TopBar />
      <nav className="sticky top-0 z-30 border-b border-white/70 bg-[#f7f5f0]/90 shadow-[0_6px_24px_rgba(36,48,73,0.06)] backdrop-blur-lg" aria-label="التنقل الرئيسي">
        <div className="scroll-x mx-auto flex max-w-6xl gap-2 px-4 py-2.5">
          {NAV.map((n) => {
            const active = sec === n.id;
            return (
              <button
                key={n.id}
                onClick={() => go(n.id)}
                aria-current={active ? "page" : undefined}
                className="flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold transition-all hover:-translate-y-0.5"
                style={active ? { background: n.color, color: "#fff", borderColor: n.color, boxShadow: `0 8px 20px ${n.color}44` } : { background: "#fff", color: "#475569", borderColor: "#e2e8f0" }}
              >
                <span style={{ color: active ? "#fff" : n.color }}>{n.icon}</span>
                {n.label}
              </button>
            );
          })}
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-4 pb-4 pt-6">
        <div key={sec} className="fade-up">
          {sec === "home" && <Home go={go} />}
          {(sec === "l1" || sec === "l2" || sec === "l3" || sec === "l4") && (() => {
            const m = LESSON_META[sec];
            const K = KIND[m.kind];
            return (
              <>
                <Banner color={K.color} soft={K.soft} num={String(m.n)} title={`الدرس ${m.n}: ${m.title}`} sub={m.sub} icon={K.icon} />
                <Tabs tabs={lessonTabs[sec]} accent={K.color} storeKey={sec} />
              </>
            );
          })()}
          {sec === "compare" && (
            <>
              <Banner color="#2f6fcb" soft="#eaf1fc" num="⚖️" title="المقارنة الشاملة بين الخطوط الأربعة" sub="المحور · الارتفاع · المتوسط · المنصّف — في صفحة واحدة" icon="⚖" />
              <Tabs tabs={compare} accent="#2f6fcb" storeKey="compare" />
            </>
          )}
          {sec === "problems" && (
            <>
              <Banner color="#c2527a" soft="#fbe9f0" num="10" title="عشر مسائل شاملة" sub="تجمع الدروس الأربعة — الحلول التفصيلية في منطقة المعلم" icon="✎" />
              <Tabs tabs={problemTabs} accent="#c2527a" storeKey="problems" />
            </>
          )}
          {sec === "teacher" && <TeacherArea />}
        </div>
      </main>
      <Footer />
    </div>
  );
}
