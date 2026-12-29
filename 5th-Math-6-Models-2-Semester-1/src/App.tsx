import { useState } from "react";
import {
  Calculator, LockKeyhole, UserRound, GraduationCap, ArrowLeft, ClipboardList, Award, Info, Sparkles, Home,
} from "lucide-react";
import type { ModelDef, Work } from "./lib/types";
import { themeStyle, THEMES } from "./lib/themes";
import { totalMax } from "./lib/grade";
import { M } from "./lib/m";
import { ContactFooter, ContactTop } from "./components/Contact";
import { ExamView, ResultView, type Draft } from "./components/Exam";
import { TeacherArea, TeacherGate, type Attempt } from "./components/Teacher";
import { modelA } from "./models/modelA";
import { modelB } from "./models/modelB";
import { modelC } from "./models/modelC";
import { modelD } from "./models/modelD";
import { modelE } from "./models/modelE";
import { modelF } from "./models/modelF";

const MODELS: ModelDef[] = [modelA, modelB, modelC, modelD, modelE, modelF];

const read = <T,>(k: string, d: T): T => {
  try { return JSON.parse(localStorage.getItem(k) || "null") ?? d; } catch { return d; }
};
const save = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } };

type View = "landing" | "exam" | "result";

function Landing({ model, onStart }: { model: ModelDef; onStart: (name: string) => void }) {
  const [name, setName] = useState("");
  const [err, setErr] = useState("");
  const total = totalMax(model);
  return (
    <main className="welcome">
      <div className="landing">
        <form onSubmit={(e) => { e.preventDefault(); name.trim() ? onStart(name.trim()) : setErr("يرجى كتابة اسم الطالب"); }}>
          <div className="grade"><GraduationCap size={21} /> الصف الخامس · الوحدة الثانية</div>
          <h1>اختبار <em>الرياضيات</em> — النموذج <M s={model.letter} /></h1>
          <div className="stats row">
            <ClipboardList size={20} /> <span><M s="9" /> أسئلة</span> <i />
            <Award size={21} /> <span><M s={String(total)} /> درجة</span> <i />
            <Sparkles size={20} /> {model.palette}
          </div>
          <p style={{ margin: "10px 0 0", color: "var(--ink-2)" }}>{model.tagline}</p>
          <div className="rules">
            <b>تعليمات:</b> السؤال الأول: اختر خمسة من ستة · السؤال الثاني: اختر ثلاثة من أربعة · أربعة تمارين كاملة · مسألتان من ثلاث. الزمن المقترح: ساعة ونصف.
          </div>
          <label htmlFor="student">اسم الطالب</label>
          <div className="input">
            <UserRound />
            <input id="student" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="اكتب اسمك هنا" />
          </div>
          {err && <div role="alert">{err}</div>}
          <button className="start">ابدأ الاختبار <ArrowLeft /></button>
          <small><Info size={17} /> تُحفظ إجاباتك تلقائياً على هذا الجهاز</small>
        </form>
        <div className="art" style={{ backgroundImage: `url(${model.art})` }} role="img" aria-label={`رسمة النموذج ${model.letter}`}>
          <div className="badge">✨ النموذج {model.letter} · {model.palette}</div>
        </div>
      </div>
    </main>
  );
}

export default function App() {
  const [cur, setCur] = useState<string>("A");
  const [views, setViews] = useState<Record<string, View>>(() =>
    Object.fromEntries(MODELS.map((m) => [m.id, read<Draft | null>("draft-" + m.id, null) ? "exam" : "landing"])),
  );
  const [drafts, setDrafts] = useState<Record<string, Draft | null>>(() =>
    Object.fromEntries(MODELS.map((m) => [m.id, read<Draft | null>("draft-" + m.id, null)])),
  );
  const [results, setResults] = useState<Record<string, { name: string; w: Work } | null>>({});
  const [attempts, setAttempts] = useState<Attempt[]>(() => read<Attempt[]>("attempts", []));
  const [teacher, setTeacher] = useState(() => sessionStorage.getItem("teacher") === "1");

  const isTeacher = cur === "T";
  const model = MODELS.find((m) => m.id === cur) || MODELS[0];
  const view = views[model.id];
  const draft = drafts[model.id];

  const setDraft = (d: Draft | null) => {
    setDrafts((s) => ({ ...s, [model.id]: d }));
    if (d) save("draft-" + model.id, d); else localStorage.removeItem("draft-" + model.id);
  };
  const setView = (v: View) => setViews((s) => ({ ...s, [model.id]: v }));
  const go = (id: string) => { setCur(id); window.scrollTo(0, 0); };

  const submit = () => {
    if (!draft) return;
    if (!confirm("هل تريد تسليم الاختبار الآن؟")) return;
    const a: Attempt = { model: model.id, name: draft.name, w: draft.w, at: Date.now() };
    const all = [a, ...attempts];
    setAttempts(all);
    save("attempts", all);
    setResults((s) => ({ ...s, [model.id]: { name: draft.name, w: draft.w } }));
    setDraft(null);
    setView("result");
    window.scrollTo(0, 0);
  };

  return (
    <div className="app" style={themeStyle(isTeacher ? "A" : model.id)}>
      <ContactTop />
      <header className="screen">
        <div className="bar row">
          <div className="brand row">
            <span><Calculator size={28} /></span>
            منصة اختبارات الرياضيات
          </div>
          <div className="row">
            {!isTeacher && view === "exam" && draft ? <strong>{draft.name}</strong> : null}
            {!isTeacher && view !== "landing" && (
              <button onClick={() => setView("landing")}><Home size={18} /> الرئيسية</button>
            )}
          </div>
        </div>
      </header>
      <nav className="mtabs screen" aria-label="النماذج">
        <div className="in" role="tablist">
          {MODELS.map((m) => {
            const on = cur === m.id;
            return (
              <button
                key={m.id} role="tab" aria-selected={on} className={"mtab" + (on ? " on" : "")}
                style={on ? { background: THEMES[m.id].vars["--accent"] } : undefined}
                onClick={() => go(m.id)}
              >
                <span className="dot" style={{ background: on ? "#ffffff44" : THEMES[m.id].vars["--accent"] }}>{m.letter}</span>
                النموذج {m.letter}
              </button>
            );
          })}
          <button role="tab" aria-selected={isTeacher} className={"mtab" + (isTeacher ? " on" : "")} style={isTeacher ? { background: "#4b3b57" } : undefined} onClick={() => go("T")}>
            <LockKeyhole size={18} /> منطقة المعلّم
          </button>
        </div>
      </nav>

      {isTeacher ? (
        teacher ? (
          <TeacherArea models={MODELS} attempts={attempts} onClear={() => { setAttempts([]); save("attempts", []); }} />
        ) : (
          <TeacherGate onOk={() => { sessionStorage.setItem("teacher", "1"); setTeacher(true); }} />
        )
      ) : view === "landing" ? (
        draft ? (
          <ResumeOrNew model={model} draft={draft} onResume={() => setView("exam")} onNew={(n) => { setDraft({ name: n, w: {}, g: 0, b: 0 }); setView("exam"); }} />
        ) : (
          <Landing model={model} onStart={(n) => { setDraft({ name: n, w: {}, g: 0, b: 0 }); setView("exam"); }} />
        )
      ) : view === "exam" && draft ? (
        <ExamView model={model} draft={draft} setDraft={setDraft} onSubmit={submit} />
      ) : results[model.id] ? (
        <ResultView model={model} name={results[model.id]!.name} w={results[model.id]!.w} />
      ) : (
        <Landing model={model} onStart={(n) => { setDraft({ name: n, w: {}, g: 0, b: 0 }); setView("exam"); }} />
      )}
      <ContactFooter />
    </div>
  );
}

function ResumeOrNew({ model, draft, onResume, onNew }: { model: ModelDef; draft: Draft; onResume: () => void; onNew: (n: string) => void }) {
  return (
    <div>
      <main className="container">
        <section className="box row wrap" style={{ justifyContent: "space-between" }}>
          <span>لديك محاولة غير مكتملة باسم <b>{draft.name}</b> في النموذج {model.letter}.</span>
          <button className="active" onClick={onResume}>متابعة المحاولة <ArrowLeft size={18} /></button>
        </section>
      </main>
      <Landing model={model} onStart={onNew} />
    </div>
  );
}
