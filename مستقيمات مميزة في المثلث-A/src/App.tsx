import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { Footer, TopBar } from "@/components/Contact";
import { Tx } from "@/components/Math";
import { K } from "@/components/ui";
import { TeacherProvider } from "@/lib/teacher";
import type { Section } from "@/content/types";
import { introSection } from "@/content/intro";
import { axisSection } from "@/content/axis";
import { altitudeSection } from "@/content/altitude";
import { medianSection } from "@/content/median";
import { bisectorSection } from "@/content/bisector";
import { compareSection } from "@/content/compare";
import { problemsSection } from "@/content/problems";
import { teacherSection } from "@/content/solutions";

const SECTIONS: Section[] = [introSection, axisSection, altitudeSection, medianSection, bisectorSection, compareSection, problemsSection, teacherSection];

const VISITED_KEY = "geo8-unit3-visited";

function secStyle(s: Section) {
  if (s.kind === "brand") return { bg: "bg-brand", soft: "bg-brand-soft", dark: "text-brand-dark", hex: "#335b7b", border: "border-brand" };
  const k = K[s.kind];
  return { bg: k.bg, soft: k.soft, dark: k.dark, hex: k.hex, border: k.border };
}

function parseHash(): { sec: number; tab: number } | null {
  const m = window.location.hash.match(/^#\/([a-z]+)\/(\d+)$/);
  if (!m) return null;
  const sec = SECTIONS.findIndex((s) => s.id === m[1]);
  if (sec < 0) return null;
  const tab = Math.min(Number(m[2]), SECTIONS[sec].tabs.length - 1);
  return { sec, tab };
}

function LogoMark({ size = 52 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden>
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3f6f93" />
          <stop offset="1" stopColor="#234560" />
        </linearGradient>
      </defs>
      <rect width="56" height="56" rx="16" fill="url(#lg)" />
      <path d="M28 10 L48 45 H8 Z" fill="rgba(255,255,255,0.08)" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M28 10 L16 45" stroke="#d69a1c" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M28 10 L23 45" stroke="#dd6a4f" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M28 10 L33 45" stroke="#1f9b89" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M28 10 L40 45" stroke="#9d90f0" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function Ring({ value }: { value: number }) {
  const R = 20;
  const C = 2 * Math.PI * R;
  return (
    <div className="relative grid h-14 w-14 place-items-center" role="img" aria-label={`تقدّمك في الدرس ${Math.round(value * 100)} بالمئة`}>
      <svg viewBox="0 0 48 48" className="absolute inset-0 -rotate-90">
        <circle cx="24" cy="24" r={R} fill="none" stroke="#e3ddcf" strokeWidth="5" />
        <circle cx="24" cy="24" r={R} fill="none" stroke="#1f9b89" strokeWidth="5" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - value)} style={{ transition: "stroke-dashoffset .6s" }} />
      </svg>
      <span className="relative text-sm font-bold text-ink">
        <Tx>{`$${Math.round(value * 100)}\\%$`}</Tx>
      </span>
    </div>
  );
}

export default function App() {
  const initial = useMemo(() => {
    const h = parseHash();
    if (h) return h;
    return { sec: 0, tab: 0 };
  }, []);
  const [sec, setSec] = useState(initial.sec);
  const [tab, setTab] = useState(initial.tab);
  const [visited, setVisited] = useState<Set<string>>(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem(VISITED_KEY) ?? "[]") as string[]);
    } catch {
      return new Set();
    }
  });
  const anchor = useRef<HTMLDivElement>(null);
  const tabBar = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  const go = useCallback((s: number, t: number) => {
    setSec(s);
    setTab(t);
  }, []);

  /* external navigation (buttons in problems / footer) */
  useEffect(() => {
    const h = (e: Event) => {
      const d = (e as CustomEvent<{ section: string; tab?: number }>).detail;
      const i = SECTIONS.findIndex((x) => x.id === d.section);
      if (i >= 0) go(i, d.tab ?? 0);
    };
    window.addEventListener("geo-goto", h);
    const hc = () => {
      const p = parseHash();
      if (p) go(p.sec, p.tab);
    };
    window.addEventListener("hashchange", hc);
    return () => {
      window.removeEventListener("geo-goto", h);
      window.removeEventListener("hashchange", hc);
    };
  }, [go]);

  /* track visits, update hash, scroll */
  const section = SECTIONS[sec];
  useEffect(() => {
    const key = `${section.id}:${tab}`;
    if (section.id !== "teacher") {
      setVisited((prev) => {
        if (prev.has(key)) return prev;
        const n = new Set(prev);
        n.add(key);
        try {
          localStorage.setItem(VISITED_KEY, JSON.stringify([...n]));
        } catch {
          /* ignore */
        }
        return n;
      });
    }
    try {
      history.replaceState(null, "", `#/${section.id}/${tab}`);
    } catch {
      /* ignore */
    }
    if (first.current) {
      first.current = false;
    } else {
      anchor.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    const el = tabBar.current?.querySelector<HTMLElement>(`[data-tab="${tab}"]`);
    el?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [section.id, tab]);

  const flat = useMemo(() => SECTIONS.flatMap((s, si) => s.tabs.map((t, ti) => ({ si, ti, title: t.title, sec: s }))), []);
  const idx = flat.findIndex((f) => f.si === sec && f.ti === tab);
  const prev = idx > 0 ? flat[idx - 1] : null;
  const next = idx < flat.length - 1 ? flat[idx + 1] : null;

  const lessonTabs = SECTIONS.filter((s) => s.id !== "teacher").reduce((a, s) => a + s.tabs.length, 0);
  const progress = Math.min(1, visited.size / lessonTabs);
  const st = secStyle(section);
  const current = section.tabs[tab];

  return (
    <TeacherProvider>
      <div className="min-h-screen">
        <TopBar />

        <header className="border-b border-line bg-white/70 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4">
            <div className="flex items-center gap-4">
              <LogoMark />
              <div>
                <h1 className="text-xl font-extrabold leading-tight text-ink md:text-3xl">مستقيمات مميّزة في المثلث</h1>
                <p className="text-sm text-muted md:text-base">
                  الوحدة الثالثة · المحور <span className="text-axis">●</span> الارتفاع <span className="text-alt">●</span> المتوسط <span className="text-med">●</span> المنصِّف{" "}
                  <span className="text-bis">●</span>
                </p>
              </div>
            </div>
            <div className="hidden items-center gap-3 sm:flex">
              <div className="text-end text-sm leading-tight text-muted">
                تقدّمك
                <br />
                في الدرس
              </div>
              <Ring value={progress} />
            </div>
          </div>
        </header>

        {/* section navigation */}
        <nav className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur-md" aria-label="أقسام الدرس">
          <div className="no-scrollbar mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-2.5">
            {SECTIONS.map((s, i) => {
              const style = secStyle(s);
              const active = i === sec;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => go(i, 0)}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-2xl px-4 py-2 text-[0.97rem] font-bold transition ${
                    active ? `${style.bg} text-white shadow-lg` : `bg-white text-ink-2 ring-1 ring-line hover:${style.soft}`
                  }`}
                  style={!active ? { ["--tw-ring-color" as string]: "#e3ddcf" } : undefined}
                >
                  <span className={`grid h-6 w-6 place-items-center rounded-lg text-sm ${active ? "bg-white/25" : style.soft + " " + style.dark}`}>{s.icon}</span>
                  <Tx>{s.short}</Tx>
                </button>
              );
            })}
          </div>
        </nav>

        <main className="mx-auto max-w-7xl px-4 pb-4 pt-6" ref={anchor} style={{ scrollMarginTop: 72 }}>
          {/* section banner */}
          <div className={`relative overflow-hidden rounded-[2rem] ${st.soft} p-5 md:p-7`} style={{ boxShadow: `inset 0 0 0 1px ${st.hex}33` }}>
            <svg className="pointer-events-none absolute -end-6 -top-6 h-40 w-40 opacity-[0.12]" viewBox="0 0 100 100" aria-hidden>
              <path d="M50 8 L94 88 H6 Z" fill="none" stroke={st.hex} strokeWidth="4" strokeLinejoin="round" />
              <path d="M50 8 L50 88" stroke={st.hex} strokeWidth="3" />
            </svg>
            <div className="relative">
              <div className={`text-sm font-bold ${st.dark}`}>
                <Tx>{section.title}</Tx>
              </div>
              <h2 className="mt-0.5 text-2xl font-extrabold text-ink md:text-3xl">
                <Tx>{current.title}</Tx>
              </h2>
              <p className="mt-1 max-w-3xl text-ink-2">
                <Tx>{section.tagline}</Tx>
              </p>
            </div>
          </div>

          {/* tab bar */}
          <div ref={tabBar} className="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-2" role="tablist" aria-label="تبويبات القسم">
            {section.tabs.map((t, i) => {
              const active = i === tab;
              const seen = visited.has(`${section.id}:${i}`) && section.id !== "teacher";
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  data-tab={i}
                  aria-selected={active}
                  onClick={() => go(sec, i)}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-4 py-2 text-[0.95rem] font-semibold transition ${
                    active ? `${st.bg} border-transparent text-white shadow-md` : "border-line bg-white text-ink-2 hover:border-brand/40 hover:bg-brand-soft/60"
                  }`}
                >
                  <span className={`grid h-5 w-5 place-items-center rounded-full text-[0.7rem] ${active ? "bg-white/25" : seen ? "bg-med text-white" : "bg-paper-2 text-muted"}`}>
                    {seen && !active ? <Check size={12} strokeWidth={3} /> : <Tx>{`$${i + 1}$`}</Tx>}
                  </span>
                  <Tx>{t.title}</Tx>
                </button>
              );
            })}
          </div>

          {/* content */}
          <div key={`${section.id}-${tab}`} className="rise mt-4 rounded-[2rem] border border-line bg-white/60 p-4 shadow-soft md:p-8" role="tabpanel">
            {current.render()}
          </div>

          {/* prev / next */}
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {prev ? (
              <button
                type="button"
                onClick={() => go(prev.si, prev.ti)}
                className="group flex cursor-pointer items-center gap-3 rounded-2xl border border-line bg-white p-4 text-start shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift"
              >
                <ChevronRight className="shrink-0 text-muted transition group-hover:translate-x-1" />
                <span className="min-w-0">
                  <span className="block text-xs text-muted">السابق</span>
                  <span className="block truncate font-bold text-ink">
                    <Tx>{prev.title}</Tx>
                  </span>
                </span>
              </button>
            ) : (
              <span />
            )}
            {next ? (
              <button
                type="button"
                onClick={() => go(next.si, next.ti)}
                className="group flex cursor-pointer items-center justify-between gap-3 rounded-2xl bg-gradient-to-l from-brand to-brand-dark p-4 text-start text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl sm:col-start-2"
              >
                <span className="min-w-0">
                  <span className="block text-xs text-white/70">التالي</span>
                  <span className="block truncate font-bold">
                    <Tx>{next.title}</Tx>
                  </span>
                </span>
                <ChevronLeft className="shrink-0 transition group-hover:-translate-x-1" />
              </button>
            ) : null}
          </div>
        </main>

        <Footer onGo={(id) => go(Math.max(0, SECTIONS.findIndex((s) => s.id === id)), 0)} />
      </div>
    </TeacherProvider>
  );
}
