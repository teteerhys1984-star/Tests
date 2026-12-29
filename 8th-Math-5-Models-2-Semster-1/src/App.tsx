import { useState } from "react";
import { BookOpenCheck, Calculator, FlaskConical, ShieldCheck } from "lucide-react";
import { MODELS, TAB_COLORS } from "./data/models";
import { ModelApp } from "./components/ModelApp";
import { Enrich } from "./components/Enrich";
import { TeacherBadge, TeacherGate, TeacherModelSolutions } from "./components/Teacher";
import { SiteFooter, TopContact } from "./components/Contact";

type Tab = "A" | "B" | "C" | "D" | "E" | "F" | "enrich" | "teacher";

export default function App() {
  const [tab, setTab] = useState<Tab>(() => (sessionStorage.getItem("m8-tab") as Tab) || "A");
  const [unlocked, setUnlocked] = useState(() => sessionStorage.getItem("m8-teacher") === "1");
  const [tm, setTm] = useState<(typeof MODELS)[number]["id"]>("A");

  const pick = (t: Tab) => {
    setTab(t);
    sessionStorage.setItem("m8-tab", t);
    window.scrollTo({ top: 0 });
  };
  const theme = tab === "enrich" ? "A" : tab === "teacher" ? tm : tab;
  const model = MODELS.find((m) => m.id === tab);
  const tmModel = MODELS.find((m) => m.id === tm)!;

  return (
    <div className="app" data-theme={theme} dir="rtl" lang="ar">
      <TopContact />
      <header className="site-header">
        <div className="in">
          <div className="brand">
            <span className="logo"><Calculator size={26} /></span>
            <span>
              الرياضيات — الصف الثامن
              <small>منصّة اختبارات الفصل الأول · جبر وهندسة · ستة نماذج</small>
            </span>
          </div>
          {tab === "teacher" && unlocked && <TeacherBadge />}
        </div>
      </header>
      <div className="tabs-wrap no-print">
        <div className="tabs" role="tablist" aria-label="نماذج الاختبار">
          {MODELS.map((m) => (
            <button
              key={m.id}
              role="tab"
              className="tab"
              aria-selected={tab === m.id}
              style={{ ["--tc" as string]: TAB_COLORS[m.id][0], ["--tt" as string]: TAB_COLORS[m.id][1] }}
              onClick={() => pick(m.id)}
            >
              <span className="dot">{m.id}</span>
              <span>النموذج {m.id}<small>{m.title}</small></span>
            </button>
          ))}
          <button role="tab" className="tab sep" aria-selected={tab === "enrich"} style={{ ["--tc" as string]: "#8a6d3b", ["--tt" as string]: "#fff" }} onClick={() => pick("enrich")}>
            <span className="dot"><FlaskConical size={17} /></span>
            <span>مركز الإثراء<small>تجارب تفاعلية</small></span>
          </button>
          <button role="tab" className="tab" aria-selected={tab === "teacher"} style={{ ["--tc" as string]: "#2d3a4a", ["--tt" as string]: "#fff" }} onClick={() => pick("teacher")}>
            <span className="dot"><ShieldCheck size={17} /></span>
            <span>منطقة المعلم<small>الحلول والتصحيح</small></span>
          </button>
        </div>
      </div>

      <div className="main">
        {model && <ModelApp key={model.id} model={model} />}
        {tab === "enrich" && <Enrich />}
        {tab === "teacher" && !unlocked && <TeacherGate onOpen={() => setUnlocked(true)} />}
        {tab === "teacher" && unlocked && (
          <main className="workspace">
            <div className="paper no-print">
              <div className="line">
                <b><BookOpenCheck size={16} style={{ display: "inline", verticalAlign: "-3px" }} /> الحلول النموذجية</b>
                <button className="btn" onClick={() => { sessionStorage.removeItem("m8-teacher"); setUnlocked(false); }}>قفل المنطقة</button>
              </div>
              <div className="secnav" role="tablist">
                {MODELS.map((m) => (
                  <button key={m.id} className="btn" role="tab" aria-pressed={tm === m.id} onClick={() => setTm(m.id)}>
                    النموذج {m.id} · {m.title}
                  </button>
                ))}
              </div>
            </div>
            <TeacherModelSolutions key={tmModel.id} model={tmModel} />
          </main>
        )}
      </div>
      <SiteFooter />
    </div>
  );
}
