import { useState } from "react";
import { LockKeyhole, Printer, ClipboardCheck, BookCheck, Trash2 } from "lucide-react";
import type { ModelDef, Work } from "../lib/types";
import { M, T } from "../lib/m";
import { branchEarned, branchMax, fieldId, gradeField, groupEarned, groupMax, totalEarned, totalMax } from "../lib/grade";
import { THEMES, themeStyle } from "../lib/themes";

export interface Attempt { model: string; name: string; w: Work; at: number }
const L4 = "أبجد";

export function TeacherGate({ onOk }: { onOk: () => void }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  return (
    <main className="welcome">
      <div className="landing" style={{ gridTemplateColumns: "1fr", maxWidth: 520 }}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (pw === "somer173") onOk();
            else setErr("كلمة المرور غير صحيحة");
          }}
        >
          <div className="grade"><LockKeyhole size={20} /> محمية بكلمة مرور</div>
          <h1>منطقة <em>المعلّم</em></h1>
          <p>هنا الحلول النموذجية المفصّلة لجميع النماذج، ونتائج محاولات الطلاب.</p>
          <label htmlFor="pw">كلمة المرور</label>
          <div className="input">
            <LockKeyhole />
            <input id="pw" type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="أدخل كلمة المرور" autoComplete="off" />
          </div>
          {err && <div role="alert">{err}</div>}
          <button className="start">دخول</button>
        </form>
      </div>
    </main>
  );
}

function Solutions({ models }: { models: ModelDef[] }) {
  const [mi, setMi] = useState(0);
  const [gi, setGi] = useState(0);
  const [bi, setBi] = useState(0);
  const m = models[mi], g = m.groups[gi], b = g.branches[Math.min(bi, g.branches.length - 1)];
  const bIdx = Math.min(bi, g.branches.length - 1);
  return (
    <div style={themeStyle(m.id)} className="sol-theme">
      <div className="t-tabs" role="tablist" aria-label="النماذج">
        {models.map((x, i) => (
          <button key={x.id} role="tab" aria-selected={mi === i} className={mi === i ? "active" : ""} style={mi === i ? { background: THEMES[x.id].vars["--accent"] } : undefined}
            onClick={() => { setMi(i); setGi(0); setBi(0); }}>
            النموذج {x.letter} <small style={{ color: "inherit", opacity: 0.8 }}>· {x.palette}</small>
          </button>
        ))}
      </div>
      <div className="t-tabs sm" role="tablist" aria-label="الأسئلة الرئيسية">
        {m.groups.map((x, i) => (
          <button key={i} role="tab" aria-selected={gi === i} className={gi === i ? "active" : ""} onClick={() => { setGi(i); setBi(0); }}>{x.title}</button>
        ))}
      </div>
      <div className="t-tabs sm" role="tablist" aria-label="الفروع">
        <span style={{ alignSelf: "center" }}>الفروع:</span>
        {g.branches.map((_, i) => (
          <button key={i} role="tab" aria-selected={bIdx === i} className={bIdx === i ? "active" : ""} onClick={() => setBi(i)}><M s={String(i + 1)} /></button>
        ))}
      </div>
      <div className="sol-card">
        <h4>{g.title} — الفرع <M s={String(bIdx + 1)} /> <span className="pill"><M s={String(branchMax(b))} /> درجة</span></h4>
        <p className="intro" style={{ margin: "4px 0" }}><T s={g.intro} /></p>
        {g.figure}
        <p><b>نص الفرع: </b><T s={b.text} /></p>
        {b.figure?.({ pick: "" })}
        {b.fields.map((f, i) => (
          <div className="key-row" key={i}>
            <b><T s={f.label} />:</b>
            {f.kind === "choice" ? (
              <>
                <span>الخيارات:</span>
                {f.options!.map((o, j) => (
                  <span key={j} style={{ fontWeight: String(j) === f.answer![0] ? 700 : 400, color: String(j) === f.answer![0] ? "var(--accent-deep)" : undefined }}>
                    ({L4[j]}) <T s={o} />
                  </span>
                ))}
                <b>⟸ الصحيحة: <T s={f.shown} /></b>
              </>
            ) : (
              <b><T s={f.shown} /></b>
            )}
            <span className="mk"><M s={String(f.marks)} /> د</span>
          </div>
        ))}
        <h4 style={{ marginTop: 12 }}>خطوات الحل</h4>
        <ol>{b.solution.map((s, i) => <li key={i}><T s={s} /></li>)}</ol>
        {g.choose && <small>ملاحظة: يُحتسب أفضل {g.choose === 5 ? "خمسة" : "ثلاثة"} فروع فقط من إجابات الطالب.</small>}
        {g.pool && <small>ملاحظة: تُحتسب أفضل مسألتين من الثلاث.</small>}
      </div>
    </div>
  );
}

function Attempts({ models, attempts, onClear }: { models: ModelDef[]; attempts: Attempt[]; onClear: () => void }) {
  const [sel, setSel] = useState(0);
  if (!attempts.length) return <p>لا توجد محاولات محفوظة على هذا الجهاز بعد.</p>;
  const a = attempts[Math.min(sel, attempts.length - 1)];
  const m = models.find((x) => x.id === a.model)!;
  return (
    <div style={themeStyle(m.id)}>
      <div className="row wrap">
        <select value={sel} onChange={(e) => setSel(+e.target.value)} aria-label="اختيار المحاولة">
          {attempts.map((x, i) => {
            const mm = models.find((y) => y.id === x.model)!;
            return <option key={i} value={i}>{i + 1} · {x.name} — نموذج {x.model} — {totalEarned(mm, x.w)} / {totalMax(mm)}</option>;
          })}
        </select>
        <button onClick={() => print()}><Printer size={16} /> طباعة</button>
        <button onClick={() => { if (confirm("حذف جميع المحاولات المحفوظة؟")) onClear(); }}><Trash2 size={16} /> حذف الكل</button>
      </div>
      <section className="box summary" style={{ marginTop: 14 }}>
        <h2>{a.name} — النموذج {a.model}</h2>
        <h2 dir="ltr" style={{ textAlign: "right" }}><M s={`${totalEarned(m, a.w)} / ${totalMax(m)}`} /></h2>
        <small>{new Date(a.at).toLocaleString("ar")}</small>
      </section>
      {m.groups.map((g, gi) => (
        <section key={gi} className="box review">
          <h3>{g.title} · <M s={String(groupEarned(g, a.w, gi))} /> من <M s={String(groupMax(g))} /></h3>
          {g.branches.map((b, bi) => (
            <article key={bi}>
              <strong><M s={`${bi + 1})`} /> </strong><T s={b.text} /> — <M s={`${branchEarned(b, a.w, gi, bi)}/${branchMax(b)}`} />
              {b.fields.map((f, fi) => {
                const v = a.w[fieldId(gi, bi, fi)] || "";
                const e = gradeField(f, v);
                const shownV = f.kind === "choice" ? (v ? `(${L4[+v]})` : "—") : f.kind === "pick" ? (v ? "مدخل على الرسم" : "—") : v || "—";
                return (
                  <div className="criterion" key={fi}>
                    <b><T s={f.label} /></b> (<M s={String(f.marks)} /> د) · إجابة الطالب: <span dir="auto">{shownV}</span> · النموذج: <T s={f.shown} /> ·{" "}
                    <span className={e ? "ok" : "no"}>{e ? "صحيح" : v ? "غير صحيح (راجع التعليل يدوياً)" : "دون إجابة"}</span>
                  </div>
                );
              })}
            </article>
          ))}
        </section>
      ))}
    </div>
  );
}

export function TeacherArea({ models, attempts, onClear }: { models: ModelDef[]; attempts: Attempt[]; onClear: () => void }) {
  const [tab, setTab] = useState<"sol" | "att">("sol");
  return (
    <main className="container">
      <section className="box">
        <div className="row wrap">
          <h2>منطقة المعلّم</h2>
          <div className="t-tabs screen" style={{ margin: 0, marginInlineStart: "auto" }} role="tablist">
            <button role="tab" aria-selected={tab === "sol"} className={tab === "sol" ? "active" : ""} onClick={() => setTab("sol")}><BookCheck size={17} /> الحلول النموذجية</button>
            <button role="tab" aria-selected={tab === "att"} className={tab === "att" ? "active" : ""} onClick={() => setTab("att")}><ClipboardCheck size={17} /> محاولات الطلاب</button>
          </div>
        </div>
        {tab === "sol" ? (
          <>
            <p>لكل نموذج تبويب مستقل، ولكل سؤال رئيسي تبويب، ولكل فرع تبويب داخلي. الحلول مفصّلة بخطوات مع سلّم الدرجات.</p>
            <Solutions models={models} />
            <div className="row screen" style={{ marginTop: 14 }}><button onClick={() => print()}><Printer size={16} /> طباعة الفرع الحالي</button></div>
          </>
        ) : (
          <Attempts models={models} attempts={attempts} onClear={onClear} />
        )}
      </section>
    </main>
  );
}
