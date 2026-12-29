import { useEffect, useState } from "react";
import { BookOpenCheck, Calculator, FlaskConical, ShieldUser } from "lucide-react";
import { models } from "./models";
import { pal, vars } from "./theme";
import { K } from "./Math";
import { ContactBottom, ContactTop } from "./Contact";
import { Landing, Paper, emptyAns, type Ans } from "./Paper";
import { Login, Solutions } from "./Teacher";
import Enrich from "./Enrich";

type View = "exam" | "enrich" | "teacher";
function load<T>(k: string, d: T): T {
  try {
    return JSON.parse(localStorage.getItem(k) || "null") ?? d;
  } catch {
    return d;
  }
}
const save = (k: string, v: unknown) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* ignore */
  }
};

export default function App() {
  const [view, setView] = useState<View>("exam");
  const [mi, setMi] = useState(0);
  const [names, setNames] = useState<Record<string, string>>(() => load("7th-math-E-names", {}));
  const [started, setStarted] = useState<Record<string, boolean>>(() => load("7th-math-E-started", {}));
  const [answers, setAnswers] = useState<Record<string, Ans>>(() => load("7th-math-E-answers", {}));
  const [done, setDone] = useState<Record<string, boolean>>(() => load("7th-math-E-done", {}));
  const [auth, setAuth] = useState(() => sessionStorage.getItem("ta-7th-E") === "1");
  const m = models[mi];

  useEffect(() => {
    save("7th-math-E-names", names);
  }, [names]);
  useEffect(() => {
    save("7th-math-E-started", started);
  }, [started]);
  useEffect(() => {
    save("7th-math-E-answers", answers);
  }, [answers]);
  useEffect(() => {
    save("7th-math-E-done", done);
  }, [done]);
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [view, mi, started[m.id]]);

  const go = (v: View) => setView(v);

  return (
    <div className="app" style={vars(pal[m.id])}>
      <ContactTop />
      <header>
        <div className="between">
          <div className="brand">
            <span><Calculator size={26} /></span>
            الرياضيات
            <i />
            <small>الصف السابع</small>
          </div>
          <nav className="row mainnav">
            <button className={view === "exam" ? "navon" : ""} onClick={() => go("exam")}><BookOpenCheck />الاختبارات</button>
            <button className={view === "enrich" ? "navon" : ""} onClick={() => go("enrich")}><FlaskConical />الإثراء التفاعلي</button>
            <button className={view === "teacher" ? "navon" : ""} onClick={() => go("teacher")}><ShieldUser />منطقة المعلّم</button>
          </nav>
        </div>
      </header>

      {view !== "enrich" && (
        <div className="tabsbar">
          <div className="tabs-in" role="tablist" aria-label="نماذج الاختبار">
            {models.map((x, i) => {
              const p = pal[x.id];
              return (
                <button
                  key={x.id}
                  role="tab"
                  aria-selected={i === mi}
                  className={"mtab" + (i === mi ? " sel" : "")}
                  style={{ ["--tc" as string]: p.acc, ["--td" as string]: p.accD, ["--tl" as string]: p.accL }}
                  onClick={() => setMi(i)}
                >
                  <span className="dots">
                    <i style={{ background: p.acc }} />
                    <i style={{ background: p.acc2 }} />
                  </span>
                  <span className="mt-t">
                    النموذج <K s={x.id} />
                    <small>{x.palette}</small>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {view === "exam" &&
        (started[m.id] ? (
          <Paper
            key={m.id}
            m={m}
            name={names[m.id] || ""}
            ans={answers[m.id] || emptyAns()}
            setAns={(a) => setAnswers({ ...answers, [m.id]: a })}
            onBack={() => setStarted({ ...started, [m.id]: false })}
            onSubmit={() => {
              setDone({ ...done, [m.id]: true });
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            submitted={!!done[m.id]}
          />
        ) : (
          <Landing
            key={m.id}
            m={m}
            name={names[m.id] || ""}
            setName={(s) => setNames({ ...names, [m.id]: s })}
            start={() => setStarted({ ...started, [m.id]: true })}
          />
        ))}

      {view === "enrich" && <main className="content"><Enrich /></main>}

      {view === "teacher" &&
        (auth ? (
          <Solutions key={m.id} m={m} />
        ) : (
          <Login
            m={m}
            ok={() => {
              sessionStorage.setItem("ta-7th-E", "1");
              setAuth(true);
            }}
          />
        ))}

      <ContactBottom />
    </div>
  );
}
