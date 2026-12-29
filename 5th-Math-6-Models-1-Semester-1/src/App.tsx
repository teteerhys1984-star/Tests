import { useState } from "react";
import { Calculator, GraduationCap, UserRound, ClipboardList, Award, Info, ArrowLeft, LockKeyhole, Palette, RotateCcw } from "lucide-react";
import { MODELS } from "./data";
import { totalScore, type Work } from "./data/structure";
import { Ribbon, ContactFooter } from "./components/Contact";
import { ExamView, PaperHead } from "./components/ExamView";
import { Teacher, Result, type Attempt } from "./components/Teacher";
import { T } from "./lib/tex";

type Draft = { name: string; work: Work; gi: number; bi: number };
const read = <X,>(k: string, d: X): X => {
  try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as X) : d; } catch { return d; }
};
const save = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } };
const SW: Record<string, string> = { A: "#e6188d", B: "#8d6bf2", C: "#0a96c4", D: "#b76e79", E: "#b0245f", F: "#8a6482" };
const SWS: Record<string, string[]> = {
  A: ["#e6188d", "#ff6cc7", "#00bfcf", "#ffd23f"],
  B: ["#8d6bf2", "#ff7eb8", "#7fd8ff", "#f0eaff"],
  C: ["#0a96c4", "#8f7bff", "#ff4fd8", "#c6e9ff"],
  D: ["#b76e79", "#ebb9a4", "#d4a05d", "#fceae6"],
  E: ["#b0245f", "#5b6bd6", "#8fcfa2", "#fde6ef"],
  F: ["#8a6482", "#c9b0c4", "#8fa896", "#d9c2ae"],
};

function chime(end: boolean) {
  try {
    const c = new AudioContext();
    (end ? [523, 659, 784] : [523, 784]).forEach((hz, n) => {
      const o = c.createOscillator(), a = c.createGain(), t = c.currentTime + n * 0.13;
      o.frequency.value = hz; o.connect(a); a.connect(c.destination);
      a.gain.setValueAtTime(0.08, t); a.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      o.start(t); o.stop(t + 0.36);
    });
  } catch { /* no audio */ }
}

export default function App() {
  const [mid, setMid] = useState<string>(() => read("model", "A"));
  const [view, setView] = useState<"student" | "teacher">("student");
  const [stages, setStages] = useState<Record<string, "landing" | "exam" | "result">>({});
  const [drafts, setDrafts] = useState<Record<string, Draft | null>>(() => Object.fromEntries(MODELS.map((m) => [m.id, read<Draft | null>("draft-" + m.id, null)])));
  const [attempts, setAttempts] = useState<Attempt[]>(() => read("attempts-v2", []));
  const [last, setLast] = useState<Record<string, Attempt>>({});
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const model = MODELS.find((m) => m.id === mid)!;
  const stage = stages[mid] || "landing";
  const draft = drafts[mid];

  const setStage = (s: "landing" | "exam" | "result") => setStages((x) => ({ ...x, [mid]: s }));
  const pickModel = (id: string) => { setMid(id); save("model", id); setError(""); setName(""); window.scrollTo(0, 0); };
  const update = (d: Draft | null) => { setDrafts((x) => ({ ...x, [mid]: d })); if (d) save("draft-" + mid, d); else localStorage.removeItem("draft-" + mid); };

  function start(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("يرجى كتابة اسم الطالب");
    update({ name: name.trim(), work: {}, gi: 0, bi: 0 });
    chime(false);
    setStage("exam");
    window.scrollTo(0, 0);
  }
  function submit() {
    if (!draft) return;
    const at: Attempt = { model: mid, name: draft.name, work: draft.work, at: Date.now() };
    const all = [at, ...attempts];
    setAttempts(all); save("attempts-v2", all);
    setLast((x) => ({ ...x, [mid]: at }));
    update(null);
    chime(true);
    setStage("result");
    window.scrollTo(0, 0);
  }

  return (
    <div className={"app theme-" + mid}>
      <Ribbon />
      <header className="top screen">
        <div className="bar">
          <div className="brand">
            <span><Calculator size={26} /></span>
            <div>رياضيات الخامس<small>6 نماذج · الوحدة الثانية</small></div>
          </div>
          <nav className="modeltabs" aria-label="النماذج">
            {MODELS.map((m) => (
              <button key={m.id} className={"mtab " + (m.id === mid ? "on" : "")} style={{ ["--sw" as string]: SW[m.id] }} onClick={() => pickModel(m.id)} title={m.palette}>
                <i />نموذج {m.id}
              </button>
            ))}
          </nav>
          <button className={"tbtn " + (view === "teacher" ? "on" : "")} onClick={() => { setView(view === "teacher" ? "student" : "teacher"); window.scrollTo(0, 0); }}>
            <LockKeyhole size={18} /> منطقة المعلّم
          </button>
        </div>
      </header>

      {view === "teacher" ? (
        <Teacher model={model} attempts={attempts} />
      ) : stage === "landing" ? (
        <main className="welcome">
          <div className="landing">
            <form onSubmit={start}>
              <div className="grade"><GraduationCap size={21} /> الصف الخامس · الفصل الأول</div>
              <h1>اختبار <em>الرياضيات</em><br />النموذج {model.id}</h1>
              <div className="stats row">
                <ClipboardList size={20} /> 9 أسئلة رئيسية<i className="vsep" /><Award size={21} /> 600 درجة<i className="vsep" />ساعة ونصف
              </div>
              <label htmlFor="student">اسم الطالب</label>
              <div className="input">
                <UserRound size={22} />
                <input id="student" type="text" value={name} maxLength={80} placeholder="اكتب اسمك هنا" onChange={(e) => { setName(e.target.value); setError(""); }} />
              </div>
              {error && <div role="alert">{error}</div>}
              <button className="start">ابدأ الاختبار <ArrowLeft /></button>
              {draft && (
                <button type="button" className="resume" onClick={() => { setStage("exam"); window.scrollTo(0, 0); }}>
                  <RotateCcw size={18} /> متابعة اختبار {draft.name} غير المكتمل
                </button>
              )}
              <small><Info size={17} /> اختر الإجابة وسجّل خطواتك — لكل سؤال رئيسي تبويب مستقل وفروعه بداخله</small>
            </form>
            <div className="art" style={{ backgroundImage: `url(${model.art})` }} role="img" aria-label={`رسمة النموذج ${model.id}`}>
              <div className="tag"><Palette size={19} /> {model.palette}<span className="swatches" style={{ marginInlineStart: "auto" }}>{SWS[mid].map((c) => <i key={c} style={{ background: c }} />)}</span></div>
            </div>
          </div>
          <p style={{ textAlign: "center", maxWidth: 780 }}><small><T s={model.tagline} /></small></p>
        </main>
      ) : stage === "exam" && draft ? (
        <main className="container">
          <PaperHead model={model} name={draft.name} />
          <div style={{ height: 16 }} />
          <ExamView
            model={model}
            work={draft.work}
            edit={(k, v) => update({ ...draft, work: { ...draft.work, [k]: v } })}
            gi={draft.gi}
            bi={draft.bi}
            go={(gi, bi) => update({ ...draft, gi, bi })}
            onSubmit={submit}
          />
        </main>
      ) : stage === "result" && last[mid] ? (
        <main className="container">
          <Result model={model} name={last[mid].name} work={last[mid].work} />
          <div className="row screen" style={{ justifyContent: "center" }}>
            <button className="primary" onClick={() => setStage("landing")}>العودة إلى بداية النموذج {mid}</button>
            <span className="modelbadge">{totalScore(model, last[mid].work)} / 600</span>
          </div>
        </main>
      ) : (
        <main className="welcome"><button onClick={() => setStage("landing")}>العودة</button></main>
      )}
      <ContactFooter />
    </div>
  );
}
