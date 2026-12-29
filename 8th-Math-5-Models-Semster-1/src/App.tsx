import { useState } from "react";
import { ContactBar, Footer } from "./components/Contact";
import ExamView from "./components/ExamView";
import Teacher from "./components/Teacher";
import Hub from "./components/Hub";
import { HUB_THEME, THEMES } from "./lib/themes";

type Tab = "A" | "B" | "C" | "D" | "E" | "hub" | "teacher";

export default function App() {
  const [tab, setTab] = useState<Tab>(() => (sessionStorage.getItem("m8:tab") as Tab) || "A");
  const go = (t: Tab) => {
    setTab(t);
    sessionStorage.setItem("m8:tab", t);
    window.scrollTo({ top: 0 });
  };
  const theme = THEMES.find((t) => t.id === tab) ?? HUB_THEME;

  return (
    <div className="app" style={theme.vars as React.CSSProperties}>
      <ContactBar />
      <header className="hd noprint">
        <div className="hd-in">
          <div className="brand">
            <span className="brand-ic" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none" stroke="var(--ink)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 26V6l22 20z" />
                <path d="M5 20h6v6" />
                <path d="M17 26a8 8 0 0 0-3-6" />
              </svg>
            </span>
            <div>
              منصة اختبارات الرياضيات
              <small>الصف الثامن · جبر وهندسة · خمسة نماذج + مركز إثراء</small>
            </div>
          </div>
          <div className="tools">
            <button className="btn sm" onClick={() => go("hub")}>✨ مركز الإثراء</button>
          </div>
        </div>
      </header>
      <nav className="tabsbar noprint" aria-label="النماذج">
        <div className="tabs" role="tablist">
          {THEMES.map((t) => (
            <button key={t.id} role="tab" aria-selected={tab === t.id} className="tab" onClick={() => go(t.id as Tab)}>
              <span className="dot" style={{ background: t.swatch[0] }}>{t.letter}</span>
              <span>
                النموذج {t.letter}
                <small dir="ltr" style={{ textAlign: "right" }}>{t.name}</small>
              </span>
            </button>
          ))}
          <button role="tab" aria-selected={tab === "hub"} className="tab sep" onClick={() => go("hub")}>
            <span className="dot" style={{ background: "#2a8a6a" }}>✦</span>
            <span>مركز الإثراء<small>شرح تفاعلي</small></span>
          </button>
          <button role="tab" aria-selected={tab === "teacher"} className="tab" onClick={() => go("teacher")}>
            <span className="dot" style={{ background: "#3d3b4f" }}>🔒</span>
            <span>منطقة المعلم<small>الحلول</small></span>
          </button>
        </div>
      </nav>
      {tab === "hub" ? <Hub /> : tab === "teacher" ? <Teacher /> : <ExamView key={tab} id={tab} />}
      <Footer />
    </div>
  );
}
