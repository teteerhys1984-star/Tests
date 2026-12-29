import { ArrowLeft, Award, Calculator, ClipboardList, FlaskConical, GraduationCap, Info, LockKeyhole, UserRound, Volume2, VolumeX } from "lucide-react";
import { useEffect, useState } from "react";
import { ContactStrip } from "./components/Contact";
import { Exam, Result } from "./components/Exam";
import { Lab } from "./components/Lab";
import { Teacher } from "./components/Teacher";
import { models } from "./data/models";
import type { Model } from "./data/types";
import type { Attempt } from "./grade";

function read<V>(k: string, fallback: V): V {
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as V) : fallback;
  } catch {
    return fallback;
  }
}
const store = (k: string, v: unknown) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* التخزين غير متاح */
  }
};

type State = { draft: Attempt | null; result: Attempt | null; q: number; b: number };
const empty: State = { draft: null, result: null, q: 0, b: 0 };

function beep(end: boolean) {
  try {
    const c = new AudioContext();
    (end ? [523, 659, 784] : [523, 784]).forEach((hz, n) => {
      const o = c.createOscillator();
      const g = c.createGain();
      const t = c.currentTime + n * 0.13;
      o.frequency.value = hz;
      o.connect(g);
      g.connect(c.destination);
      g.gain.setValueAtTime(0.1, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      o.start(t);
      o.stop(t + 0.36);
    });
  } catch {
    /* لا صوت */
  }
}

function Landing({ model, start }: { model: Model; start: (name: string, section: string) => void }) {
  const [name, setName] = useState("");
  const [section, setSection] = useState("");
  const [error, setError] = useState("");
  return (
    <main className="welcome">
      <div className="landing">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim()) start(name.trim(), section.trim());
            else setError("يرجى كتابة اسم الطالب");
          }}
        >
          <div className="grade">
            <GraduationCap size={21} /> الصف الخامس · الوحدة الثانية
          </div>
          <h1>
            اختبار <em>الرياضيات</em>
          </h1>
          <div className="theme-name">
            النموذج {model.id} · <bdi dir="ltr">{model.theme}</bdi>
          </div>
          <div className="stats row">
            <ClipboardList size={20} /> 9 أسئلة <i />
            <Award size={21} /> 600 درجة <i /> ساعة ونصف
          </div>
          <label htmlFor="student">اسم الطالب</label>
          <div className="input">
            <UserRound />
            <input id="student" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="اكتب اسمك هنا" />
          </div>
          <label htmlFor="section">الشعبة</label>
          <div className="input">
            <GraduationCap />
            <input id="section" value={section} onChange={(e) => setSection(e.target.value)} maxLength={20} placeholder="اختياري" />
          </div>
          {error && <div role="alert">{error}</div>}
          <button className="start">
            ابدأ الاختبار <ArrowLeft />
          </button>
          <small className="row">
            <Info size={17} /> اقرأ تعليمات الاختيار في كل قسم
          </small>
        </form>
        <div className="art" style={{ backgroundImage: `url(${model.img})` }} role="img" aria-label={`رسمة النموذج ${model.id}`} />
      </div>
    </main>
  );
}

function Password({ unlock }: { unlock: () => void }) {
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");
  return (
    <main className="welcome">
      <div className="landing single">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (pass === "somer173") unlock();
            else setError("كلمة المرور غير صحيحة");
          }}
        >
          <div className="grade">
            <LockKeyhole size={19} /> خاص بالمدرّس
          </div>
          <h1>منطقة المعلّم</h1>
          <label htmlFor="pass">كلمة المرور</label>
          <div className="input">
            <LockKeyhole />
            <input id="pass" type="password" dir="ltr" value={pass} onChange={(e) => setPass(e.target.value)} />
          </div>
          {error && <div role="alert">{error}</div>}
          <button className="start">
            دخول <ArrowLeft />
          </button>
        </form>
      </div>
    </main>
  );
}

export default function App() {
  const [page, setPage] = useState<string>(() => read("5th-math-6-model-p:page", "P"));
  const [states, setStates] = useState<Record<string, State>>(() => read("5th-math-6-model-p:states", {}));
  const [records, setRecords] = useState<Record<string, Attempt[]>>(() => read("5th-math-6-model-p:records", {}));
  const [muted, setMuted] = useState(() => read("5th-math-6-model-p:mute", false));
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => store("5th-math-6-model-p:states", states), [states]);
  useEffect(() => store("5th-math-6-model-p:records", records), [records]);

  const model = models.find((m) => m.id === page);
  const theme = model || models[0];

  useEffect(() => {
    Object.entries(theme.vars).forEach(([k, v]) => document.documentElement.style.setProperty(k, v));
  }, [theme]);

  const go = (p: string) => {
    setPage(p);
    store("5th-math-6-model-p:page", p);
    if (p !== "teacher") setUnlocked(false);
    window.scrollTo(0, 0);
  };

  const st = (model && states[model.id]) || empty;
  const patch = (x: Partial<State>) => setStates((s) => ({ ...s, [model!.id]: { ...(s[model!.id] || empty), ...x } }));

  return (
    <>
      <ContactStrip position="top" />
      <header>
        <div className="bar row">
          <div className="brand row">
            <span>
              <Calculator size={28} />
            </span>
            منصّة الرياضيات
          </div>
          <div className="row wrap">
            <button
              title={muted ? "تشغيل الصوت" : "كتم الصوت"}
              aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
              onClick={() => {
                setMuted(!muted);
                store("5th-math-6-model-p:mute", !muted);
              }}
            >
              {muted ? <VolumeX /> : <Volume2 />}
            </button>
            <button className={page === "lab" ? "active" : ""} onClick={() => go("lab")}>
              <FlaskConical size={18} /> مختبر الإثراء
            </button>
            <button className={page === "teacher" ? "active" : ""} onClick={() => go("teacher")}>
              <LockKeyhole size={18} /> منطقة المعلّم
            </button>
          </div>
        </div>
        <nav className="models" role="tablist" aria-label="النماذج">
          {models.map((m) => (
            <button role="tab" aria-selected={page === m.id} key={m.id} style={m.vars as React.CSSProperties} className={page === m.id ? "model-tab on" : "model-tab"} onClick={() => go(m.id)}>
              <img src={m.img} alt="" />
              <span>
                النموذج {m.id}
                <small>{m.themeAr}</small>
              </span>
            </button>
          ))}
        </nav>
      </header>

      {model && !st.draft && !st.result && (
        <Landing
          key={model.id}
          model={model}
          start={(name, section) => {
            patch({ draft: { name, section, w: { started: String(Date.now()) } }, q: 0, b: 0 });
            if (!muted) beep(false);
          }}
        />
      )}

      {model && (st.draft || st.result) && (
        <main className="container">
          {st.draft ? (
            <Exam
              key={model.id}
              model={model}
              attempt={st.draft}
              qi={st.q}
              bi={st.b}
              go={(q, b) => patch({ q, b })}
              edit={(k, v) => patch({ draft: { ...st.draft!, w: { ...st.draft!.w, [k]: v } } })}
              submit={() => {
                const done = { ...st.draft!, date: new Date().toLocaleDateString("en-GB") };
                setRecords((r) => ({ ...r, [model.id]: [done, ...(r[model.id] || [])] }));
                patch({ draft: null, result: done });
                if (!muted) beep(true);
                window.scrollTo(0, 0);
              }}
            />
          ) : (
            // تعكس النتيجة أي تعديل يجريه المعلم
            <Result model={model} attempt={records[model.id]?.find((a) => a.name === st.result!.name && a.w.started === st.result!.w.started) || st.result!} again={() => patch(empty)} />
          )}
        </main>
      )}

      {page === "lab" && (
        <main className="container">
          <Lab />
        </main>
      )}

      {page === "teacher" &&
        (unlocked ? (
          <main className="container">
            <Teacher records={records} save={(id, list) => setRecords((r) => ({ ...r, [id]: list }))} />
          </main>
        ) : (
          <Password unlock={() => setUnlocked(true)} />
        ))}

      <footer>
        <ContactStrip position="bottom" />
        <p className="screen">منصّة اختبارات الرياضيات · الصف الخامس · الوحدة الثانية</p>
      </footer>
    </>
  );
}
