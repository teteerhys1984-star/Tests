import { Fragment, useState } from "react";
import { Fig } from "./Fig";
import { Sheet } from "./Sheet";
import { Tx } from "../lib/tx";
import { EXAMS, EX_SUB, IDS, MCQ_LETTERS, ORD, ORD_F, RULES, splitMarks } from "../data";
import { THEMES } from "../lib/themes";
import { loadResults, saveResults } from "../lib/store";
import type { SavedResult } from "../lib/store";

const PASS = "somer173";
const KEY = "m8:teacher-ok";

export default function Teacher() {
  const [ok, setOk] = useState(() => sessionStorage.getItem(KEY) === "1");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState(false);
  const [tab, setTab] = useState<string>("A");
  const [view, setView] = useState<"sol" | "paper">("sol");
  const [results, setResults] = useState<SavedResult[]>(() => loadResults());
  const [open, setOpen] = useState<number | null>(null);

  if (!ok) {
    return (
      <main className="landing">
        <form
          className="paper gate"
          onSubmit={(e) => {
            e.preventDefault();
            if (pw === PASS) {
              sessionStorage.setItem(KEY, "1");
              setOk(true);
            } else setErr(true);
          }}
        >
          <div className="lock">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="4" y="10" width="16" height="11" rx="3" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14.500v2.500" />
            </svg>
          </div>
          <h2>منطقة المعلم</h2>
          <p style={{ color: "var(--muted)", marginBottom: 14 }}>الحلول النموذجية وسلّم التصحيح ونتائج الطلاب — أدخل كلمة السر للمتابعة.</p>
          <div className="input">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="8" cy="15" r="4" /><path d="M11 13l9-9M16 8l3 3M14 10l2 2" /></svg>
            <input type="password" dir="ltr" value={pw} onChange={(e) => { setPw(e.target.value); setErr(false); }} placeholder="كلمة السر" autoFocus aria-label="كلمة السر" />
          </div>
          {err && <div role="alert" style={{ color: "var(--bad)", marginBottom: 10 }}>كلمة السر غير صحيحة، حاول مجدداً.</div>}
          <button className="btn primary" style={{ width: "100%", height: 52, fontSize: 18 }} type="submit">دخول ←</button>
        </form>
      </main>
    );
  }

  const exam = EXAMS[tab];
  const theme = THEMES.find((t) => t.id === tab);

  return (
    <div className="workspace" style={theme ? (theme.vars as React.CSSProperties) : undefined}>
      <section className="paper noprint">
        <div className="line">
          <div>
            <h2>🔓 منطقة المعلم</h2>
            <span>الحلول النموذجية مع سلّم العلامات — الدرجة الكلية {RULES.grand}</span>
          </div>
          <div className="actions" style={{ marginTop: 0 }}>
            <button className="btn" onClick={() => window.print()}>🖨 طباعة</button>
            <button className="btn" onClick={() => { sessionStorage.removeItem(KEY); setOk(false); setPw(""); }}>قفل</button>
          </div>
        </div>
        <div className="subtabs" style={{ marginTop: 12, marginBottom: 0 }}>
          {IDS.map((id) => (
            <button key={id} className="btn sm" aria-pressed={tab === id} onClick={() => setTab(id)}>
              النموذج {id}
            </button>
          ))}
          <button className="btn sm" aria-pressed={tab === "R"} onClick={() => setTab("R")}>نتائج الطلاب ({results.length})</button>
          <button className="btn sm" aria-pressed={tab === "S"} onClick={() => setTab("S")}>سلّم الدرجات</button>
        </div>
      </section>

      {tab === "S" && (
        <section className="paper">
          <h2>سلّم الدرجات العام (600)</h2>
          <table className="rv-table">
            <thead><tr><th>القسم</th><th>المطلوب</th><th>درجة كل بند</th><th>المجموع</th></tr></thead>
            <tbody>
              <tr><td>السؤال الأول — اختيار من متعدد</td><td>5 من 6</td><td>14</td><td>70</td></tr>
              <tr><td>السؤال الثاني — إكمال فراغات</td><td>3 من 4</td><td>10</td><td>30</td></tr>
              <tr><td>التمارين (جبر وهندسة)</td><td>4 من 5</td><td>75</td><td>300</td></tr>
              <tr><td>المسائل (هندسة)</td><td>2 من 3</td><td>100</td><td>200</td></tr>
              <tr><th colSpan={3}>المجموع</th><th>600</th></tr>
            </tbody>
          </table>
          <div className="callout"><span className="ci">💡</span><div>
            <b>إرشادات التصحيح:</b> يُحتسب للطالب الأفضل ضمن العدد المطلوب في كل قسم. في الأسئلة الهندسية تُمنح الدرجة على: (١) ذكر المعطيات والمبرهنة المستخدمة، (٢) التعويض الصحيح، (٣) النتيجة مع الوحدة، (٤) التعليل بلغة سليمة. العمليات تُجرى من اليسار إلى اليمين، ويُقبل أي حلّ صحيح مكافئ.
          </div></div>
        </section>
      )}

      {tab === "R" && (
        <section className="paper">
          <h2>نتائج الطلاب المحفوظة على هذا الجهاز</h2>
          {results.length === 0 ? <p style={{ color: "var(--muted)" }}>لا توجد نتائج بعد.</p> : (
            <table className="rv-table">
              <thead><tr><th>الطالب</th><th>النموذج</th><th>اختيار من متعدد</th><th>التاريخ</th><th /></tr></thead>
              <tbody>
                {results.map((r, i) => (
                  <Fragment key={i}>
                    <tr>
                      <td>{r.name}</td><td dir="ltr" style={{ textAlign: "right" }}>{r.id}</td><td dir="ltr" style={{ textAlign: "right" }}>{r.mcqScore}/70</td>
                      <td>{new Date(r.at).toLocaleString("ar-SY")}</td>
                      <td>
                        <button className="btn" onClick={() => setOpen(open === i ? null : i)}>{open === i ? "إخفاء" : "إجابات"}</button>{" "}
                        <button className="btn" onClick={() => { const n = results.filter((_, k) => k !== i); setResults(n); saveResults(n); }}>حذف</button>
                      </td>
                    </tr>
                    {open === i && <tr><td colSpan={5}><pre style={{ whiteSpace: "pre-wrap", font: "inherit", fontSize: 14, margin: 0 }}>{r.text}</pre></td></tr>}
                  </Fragment>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}

      {exam && (
        <>
          <div className="subtabs noprint">
            <button className="btn sm" aria-pressed={view === "sol"} onClick={() => setView("sol")}>الحلول</button>
            <button className="btn sm" aria-pressed={view === "paper"} onClick={() => setView("paper")}>ورقة الأسئلة</button>
          </div>
          {view === "paper" ? <Sheet id={tab} exam={exam} /> : (
            <>
              <section className="paper">
                <h2>النموذج {tab} — مفتاح الإجابة (السؤال الأول)</h2>
                <div className="key-row">
                  {exam.mcq.map((q, i) => <span className="tag ok" key={i}>{i + 1}: {MCQ_LETTERS[q.a]}</span>)}
                </div>
                {exam.mcq.map((q, i) => (
                  <div className="teacher-q" key={i}>
                    <strong>{i + 1}) <Tx s={q.q} /></strong>
                    <div className="choices" style={{ marginTop: 4 }}>
                      {q.o.map((o, j) => (
                        <div key={j} style={{ display: "flex", gap: 10, alignItems: "center", padding: "4px 10px", borderRadius: 10, background: j === q.a ? "#dff3e8" : "transparent", fontWeight: j === q.a ? 700 : 500 }}>
                          <b>{MCQ_LETTERS[j]}</b><Tx s={o} /> {j === q.a && "✓"}
                        </div>
                      ))}
                    </div>
                    <div className="sol"><span className="lbl">التعليل</span><Tx s={q.why} /></div>
                  </div>
                ))}
              </section>

              <section className="paper">
                <h2>السؤال الثاني — إكمال الفراغات ({RULES.fill.each} درجات لكل فقرة)</h2>
                {exam.fill.map((f, i) => (
                  <div className="teacher-q" key={i}>
                    <strong>{i + 1}) <Tx s={f.q} /></strong>
                    <div className="sol">
                      <span className="lbl">الإجابة النموذجية</span>
                      <b><Tx s={f.a} /></b>
                      <div><Tx s={f.why} /></div>
                    </div>
                  </div>
                ))}
              </section>

              {exam.ex.map((x, i) => {
                const marks = splitMarks(75, x.parts.length);
                return (
                  <section className="paper" key={i}>
                    <h2>التمرين {ORD[i]} <span className="tag">75 درجة</span></h2>
                    {x.intro ? <div className="intro"><Tx s={x.intro} /></div> : EX_SUB[i] && <p>{EX_SUB[i]}</p>}
                    {x.fig && <div style={{ maxWidth: 420 }}><Fig spec={x.fig} /></div>}
                    {x.parts.map((p, j) => (
                      <div className="teacher-q" key={j}>
                        <strong>{j + 1}) <Tx s={p.q} /> <span className="tag">{marks[j]} د</span></strong>
                        <ol className="sol">
                          <span className="lbl">الحل</span>
                          {p.sol.map((l, k) => <li key={k}><Tx s={l} /></li>)}
                        </ol>
                      </div>
                    ))}
                  </section>
                );
              })}

              {exam.pb.map((x, i) => {
                const marks = splitMarks(100, x.parts.length);
                return (
                  <section className="paper" key={i}>
                    <h2>المسألة {ORD_F[i]} <span className="tag">100 درجة</span></h2>
                    <div className="intro">
                      <Fig spec={x.fig} />
                      <div><Tx s={x.intro} /></div>
                    </div>
                    {x.parts.map((p, j) => (
                      <div className="teacher-q" key={j}>
                        <strong>{j + 1}) <Tx s={p.q} /> <span className="tag">{marks[j]} د</span></strong>
                        <ol className="sol">
                          <span className="lbl">الحل</span>
                          {p.sol.map((l, k) => <li key={k}><Tx s={l} /></li>)}
                        </ol>
                      </div>
                    ))}
                  </section>
                );
              })}
            </>
          )}
        </>
      )}
    </div>
  );
}
