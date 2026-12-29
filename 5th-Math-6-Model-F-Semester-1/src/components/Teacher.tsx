import { useState } from "react";
import { LockKeyhole, Printer, Lightbulb, Rocket, KeyRound, ListChecks, BookOpenCheck, FlaskConical, Users, CheckCircle2, Download } from "lucide-react";
import type { Br, Model } from "../data/types";
import { GROUPS, SECTIONS, key, branchScore, answered, checkInp, groupScore, groupMax, totalScore, type Work } from "../data/structure";
import { T, Tex, Lite } from "./../lib/tex";
import { Figure } from "./Figures";
import { Widget, ALL_WIDGETS } from "./Widgets";
import { MainTabs, SubTabs, SectionNote } from "./QTabs";
import { PaperHead } from "./ExamView";

export type Attempt = { model: string; name: string; work: Work; at: number };

/* عرض الشكل مع إظهار الإجابة الصحيحة عليه (للمعلّم) */
function KeyFigure({ br, fig }: { br: Br; fig?: Br["fig"] }) {
  if (!fig) return null;
  const idx = br.inp?.findIndex((x) => x.kind === "shade" || x.kind === "tick") ?? -1;
  if (idx < 0) return <Figure fig={fig} />;
  const inp = br.inp![idx];
  if (inp.kind === "shade") return <Figure fig={{ ...fig, n: Number(inp.ans), cells: undefined }} />;
  return <Figure fig={fig} val={inp.ans.split("|")[0]} />;
}

function Solution({ model, g, b }: { model: Model; g: number; b: number }) {
  const q = model.q[g];
  const br = q.br[b];
  return (
    <div>
      {q.intro && <p><T s={q.intro} /></p>}
      <h3 style={{ lineHeight: 2, fontWeight: 600 }}>
        <span className="pill" style={{ marginInlineEnd: 8 }}>{b + 1}</span><T s={br.t} /> <small>({GROUPS[g].marks[b]} د)</small>
      </h3>
      <KeyFigure br={br} fig={br.fig || q.fig} />
      {br.o && (
        <div className="row wrap" style={{ margin: "8px 0" }}>
          {br.o.map((o, j) => (
            <span key={j} className="chip" style={j === br.c ? { background: "var(--acc2)", borderColor: "var(--pd)", fontWeight: 700 } : undefined}>
              {"أبجد"[j]}) <T s={o} />{j === br.c && " ✓"}
            </span>
          ))}
        </div>
      )}
      <div className="answer">
        <CheckCircle2 size={18} style={{ verticalAlign: "middle" }} /> الإجابة النهائية:{" "}
        {br.o ? <>({"أبجد"[br.c!]}) <T s={br.o[br.c!]} /></> : br.inp?.map((inp, i) => (
          <span key={i} style={{ marginInlineEnd: 16, display: "inline-block" }}>
            {br.inp!.length > 1 && <><T s={inp.label} /> = </>}
            {inp.kind === "shade" ? <><Tex s={inp.ans} /> مربّعاً</> : /[ء-ي]/.test(inp.ans.split("|")[0]) ? inp.ans.split("|")[0] : <Lite s={inp.ans.split("|")[0]} />}
          </span>
        ))}
      </div>
      <div className="sol">
        <h4><ListChecks size={19} /> الحل خطوة بخطوة</h4>
        <ol>{br.sol.map((s, i) => <li key={i}><T s={s} /></li>)}</ol>
      </div>
      {br.why && <div className="why"><p><span className="lbl"><Lightbulb size={17} style={{ verticalAlign: "middle" }} /> لماذا تعمل هذه الطريقة؟ </span><T s={br.why} /></p></div>}
      {br.plus && <div className="plus" style={{ marginTop: 10 }}><p><span className="lbl"><Rocket size={17} style={{ verticalAlign: "middle" }} /> إثراء: </span><T s={br.plus} /></p></div>}
      {br.w && <Widget w={br.w} />}
    </div>
  );
}

function Solutions({ model }: { model: Model }) {
  const [g, setG] = useState(0);
  const [b, setB] = useState(0);
  return (
    <>
      <div className="box"><MainTabs gi={g} setG={(x) => { setG(x); setB(0); }} /></div>
      <div className="box">
        <SectionNote gi={g} />
        <div className="heading row wrap" style={{ borderBottom: "1.5px solid var(--line)", paddingBottom: 14, marginBottom: 12 }}>
          <h2>{GROUPS[g].title}</h2><span className="mk">{groupMax(g)} درجة</span>
          <SubTabs gi={g} bi={b} setB={setB} />
        </div>
        <Solution key={g + "-" + b + model.id} model={model} g={g} b={b} />
      </div>
    </>
  );
}

/* ورقة الاختبار القابلة للطباعة */
export function Blank({ model }: { model: Model }) {
  return (
    <div className="review">
      <div className="row screen" style={{ justifyContent: "flex-end", marginBottom: 10 }}>
        <button className="primary" onClick={() => print()}><Printer size={18} /> طباعة الورقة</button>
      </div>
      <PaperHead model={model} />
      {[0, 1, 2].map((s) => (
        <section key={s}>
          <h2 style={{ fontSize: 18, margin: "18px 0 6px" }}>{SECTIONS[s]}</h2>
          {GROUPS.map((grp, g) => grp.section !== s ? null : (
            <div key={g} className="box">
              <h3>{grp.title} <small>({groupMax(g)} درجة)</small></h3>
              {grp.rule && <small>{grp.rule}</small>}
              {model.q[g].intro && <p><T s={model.q[g].intro} /></p>}
              {model.q[g].fig && <Figure fig={model.q[g].fig!} />}
              {model.q[g].br.map((br, b) => (
                <article key={b}>
                  <p><b>{b + 1})</b> <T s={br.t} /> <small>({grp.marks[b]} د)</small></p>
                  {br.fig && <Figure fig={br.fig} />}
                  {br.o && <div className="row wrap">{br.o.map((o, j) => <span key={j} className="chip">{"أبجد"[j]}) <T s={o} /></span>)}</div>}
                </article>
              ))}
            </div>
          ))}
        </section>
      ))}
      <p style={{ textAlign: "center" }}>========== انتهت الأسئلة ==========</p>
    </div>
  );
}

/* نتيجة محاولة (للطالب بدون الإجابات، وللمعلّم مع الإجابات النموذجية) */
export function Result({ model, name, work, teacher }: { model: Model; name: string; work: Work; teacher?: boolean }) {
  const mark = totalScore(model, work);
  const stat = (g: number, b: number) => {
    const br = model.q[g].br[b];
    const s = branchScore(g, b, br, work);
    return answered(g, b, br, work) ? (s === GROUPS[g].marks[b] ? "صحيح" : s > 0 ? "جزئي" : "غير صحيح") : "دون إجابة";
  };
  const all = model.q.flatMap((qq, g) => qq.br.map((_, b) => stat(g, b)));
  function download() {
    const lines = [`اختبار الرياضيات — النموذج ${model.id} — ${name}`, `الدرجة: ${mark}/600`, ""];
    model.q.forEach((qq, g) => {
      lines.push(`${GROUPS[g].title}: ${groupScore(model, g, work)}/${groupMax(g)}`);
      qq.br.forEach((_, b) => lines.push(`  ${b + 1}) ${stat(g, b)} — ${branchScore(g, b, qq.br[b], work)}/${GROUPS[g].marks[b]}`));
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\uFEFF" + lines.join("\n")], { type: "text/plain;charset=utf-8" }));
    a.download = `result-${model.id}.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
  }
  return (
    <div className="review">
      <section className="box summary">
        <h1>نتيجة الاختبار — النموذج {model.id}</h1>
        <p>الطالب: <b>{name}</b></p>
        <div className="big"><Tex s={`${mark}\\ /\\ 600`} /></div>
        <div className="chipst">{["صحيح", "جزئي", "غير صحيح", "دون إجابة"].map((t) => <strong key={t}>{t}: {all.filter((x) => x === t).length}</strong>)}</div>
        <p><small>يُحتسب الأفضل: خمسة فروع من السؤال الأول، وثلاثة من الثاني، وأفضل مسألتين من المسائل الثلاث. خطوات الحل في «مساحة الحساب» تراجعها المعلّمة/المعلّم يدوياً.</small></p>
        <div className="row wrap screen">
          <button className="primary" onClick={download}><Download size={18} /> تنزيل تقرير</button>
          <button onClick={() => print()}><Printer size={18} /> طباعة</button>
        </div>
      </section>
      {model.q.map((qq, g) => (
        <section className="box" key={g}>
          <h2>{GROUPS[g].title} · {groupScore(model, g, work)} من {groupMax(g)}</h2>
          {qq.br.map((br, b) => {
            const st = stat(g, b);
            return (
              <article key={b}>
                <h3>{b + 1}) <span className={st === "صحيح" ? "ok" : st === "دون إجابة" ? "na" : "no"}>{st}</span> · {branchScore(g, b, br, work)} من {GROUPS[g].marks[b]} د</h3>
                {teacher && (
                  <>
                    <p><T s={br.t} /></p>
                    {br.o ? (
                      <div className="criterion">اختيار الطالب: {work[key(g, b, "c")] !== undefined ? <>({"أبجد"[+work[key(g, b, "c")]]}) <T s={br.o[+work[key(g, b, "c")]]} /></> : "—"} · الصحيح: ({"أبجد"[br.c!]}) <T s={br.o[br.c!]} /></div>
                    ) : br.inp?.map((inp, i) => (
                      <div className="criterion" key={i}>
                        <T s={inp.label} />: إجابة الطالب <b>{work[key(g, b, i)] ? (inp.kind === "shade" ? `${work[key(g, b, i)].split(",").length} مربّع` : <Lite s={work[key(g, b, i)]} />) : "—"}</b>{" "}
                        {checkInp(inp, work[key(g, b, i)]) ? <span className="ok">✓</span> : <span className="no">✗</span>} · النموذجية: {/[ء-ي]/.test(inp.ans) ? inp.ans.split("|")[0] : <Lite s={inp.ans.split("|")[0]} />}
                      </div>
                    ))}
                    {work[key(g, b, "s")] && <div className="criterion"><b>مساحة الحساب:</b> <span style={{ whiteSpace: "pre-wrap" }}>{work[key(g, b, "s")]}</span></div>}
                  </>
                )}
              </article>
            );
          })}
        </section>
      ))}
    </div>
  );
}

import { MODELS } from "../data";
function Attempts({ attempts }: { attempts: Attempt[] }) {
  const [sel, setSel] = useState(0);
  if (!attempts.length) return <div className="box">لا توجد محاولات محفوظة على هذا الجهاز بعد.</div>;
  const a = attempts[Math.min(sel, attempts.length - 1)];
  const model = MODELS.find((m) => m.id === a.model)!;
  return (
    <>
      <div className="box screen">
        <p>المحاولات المحفوظة على هذا الجهاز (هذا النموذج):</p>
        <select value={sel} onChange={(e) => setSel(+e.target.value)}>
          {attempts.map((x, j) => <option key={j} value={j}>{j + 1} · النموذج {x.model} · {x.name} — {totalScore(MODELS.find((m) => m.id === x.model)!, x.work)} / 600</option>)}
        </select>
      </div>
      <Result model={model} name={a.name} work={a.work} teacher />
    </>
  );
}

function Lab() {
  return (
    <>
      <div className="box">
        <h2><FlaskConical style={{ verticalAlign: "middle" }} /> مختبر الإثراء — الوحدة الثانية</h2>
        <p>أدوات تفاعلية تشرح أفكار الوحدة الثانية بعمق: القيمة المنزلية والمقارنة والضرب والمضاعف المشترك الأصغر والكسور والأجزاء العشرية والمستطيل والمربع. غيّر الأرقام بحرية واستنتج القاعدة بنفسك قبل قراءتها.</p>
      </div>
      {ALL_WIDGETS.map((x) => (
        <div className="box" key={x.t}>
          <h3>{x.t}</h3>
          <Widget w={x.w} />
        </div>
      ))}
    </>
  );
}

export function Teacher({ model, attempts }: { model: Model; attempts: Attempt[] }) {
  const [ok, setOk] = useState(() => sessionStorage.getItem("ta-5th-math-6-model-F") === "1");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [tab, setTab] = useState("sol");
  if (!ok)
    return (
      <main className="container">
        <form
          className="box gate"
          onSubmit={(e) => {
            e.preventDefault();
            if (pw === "somer173") { sessionStorage.setItem("ta-5th-math-6-model-F", "1"); setOk(true); }
            else setErr("كلمة المرور غير صحيحة");
          }}
        >
          <div className="lockico"><LockKeyhole size={36} /></div>
          <h1>منطقة المعلّم</h1>
          <p>الحلول النموذجية والشروحات الإثرائية محمية بكلمة مرور.</p>
          <div className="input"><KeyRound size={20} /><input type="password" autoFocus value={pw} onChange={(e) => { setPw(e.target.value); setErr(""); }} placeholder="أدخل كلمة المرور" /></div>
          {err && <p role="alert" style={{ color: "#b3261e", fontWeight: 600 }}>{err}</p>}
          <button className="start" style={{ width: "100%" }}>دخول</button>
        </form>
      </main>
    );
  const tabs = [["sol", "الحلول والشرح", BookOpenCheck], ["blank", "ورقة الاختبار", Printer], ["lab", "مختبر الإثراء", FlaskConical], ["att", "المحاولات", Users]] as const;
  return (
    <main className="container">
      <div className="box screen">
        <div className="row wrap" style={{ justifyContent: "space-between" }}>
          <h2><LockKeyhole size={22} style={{ verticalAlign: "middle" }} /> منطقة المعلّم</h2>
          <span className="modelbadge">النموذج {model.id} · {model.palette}</span>
        </div>
        <div className="ttabs" style={{ marginTop: 12 }}>
          {tabs.map(([id, label, Ico]) => (
            <button key={id} className={tab === id ? "on" : ""} onClick={() => setTab(id)}><Ico size={18} /> {label}</button>
          ))}
          <button onClick={() => { sessionStorage.removeItem("ta-5th-math-6-model-F"); setOk(false); setPw(""); }}>تسجيل الخروج</button>
        </div>
      </div>
      {tab === "sol" && <Solutions model={model} />}
      {tab === "blank" && <Blank model={model} />}
      {tab === "lab" && <Lab />}
      {tab === "att" && <Attempts attempts={attempts} />}
    </main>
  );
}
