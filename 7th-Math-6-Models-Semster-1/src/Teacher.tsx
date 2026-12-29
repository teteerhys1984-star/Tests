import { useState } from "react";
import { ArrowLeft, LockKeyhole, Printer, GraduationCap } from "lucide-react";
import { K, T } from "./Math";
import { Figure } from "./fig";
import { pal } from "./theme";
import type { Geo, Item, Model } from "./types";

export function Login({ m, ok }: { m: Model; ok: () => void }) {
  const [err, setErr] = useState(false);
  const [v, setV] = useState("");
  return (
    <main className="welcome">
      <section className="landing">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (v.trim() === "somer173") ok();
            else setErr(true);
          }}
        >
          <div className="badge">
            <GraduationCap />
            دخول خاص
          </div>
          <h1>منطقة المعلّم</h1>
          <p className="blurb">حلول النماذج الستة بخطواتها الكاملة وسلّم التصحيح وملاحظات التقويم، محمية بكلمة مرور.</p>
          <label>
            كلمة المرور
            <div className="entry">
              <LockKeyhole />
              <input
                autoFocus
                type="password"
                value={v}
                placeholder="أدخل كلمة المرور"
                onChange={(e) => {
                  setV(e.target.value);
                  setErr(false);
                }}
              />
            </div>
          </label>
          {err && <small role="alert">كلمة المرور غير صحيحة</small>}
          <button className="primary start">
            دخول
            <ArrowLeft />
          </button>
        </form>
        <div className="art" style={{ backgroundImage: `url(${m.img})` }} />
      </section>
    </main>
  );
}

function Steps({ s }: { s: string[] }) {
  return (
    <ol className="solsteps">
      {s.map((x, i) => (
        <li key={i}><T s={x} /></li>
      ))}
    </ol>
  );
}

function ItemSol({ it, lab }: { it: Item; lab: string }) {
  return (
    <div className="sol">
      <div className="sol-h">
        <b><K s={lab} /></b>
        <T s={it.q} />
        <span className="mk"><K s={String(it.m)} /></span>
      </div>
      <Steps s={it.sol} />
      <div className="final">الناتج: <T s={it.ans} /></div>
    </div>
  );
}

function GeoSol({ g }: { g: Geo }) {
  return (
    <div className="sol">
      <p className="gintro"><T s={g.intro} /></p>
      <div className="geo-body">
        <Figure f={g.figSol} caption="الشكل بعد إتمام الرسم (الحل)" />
        <div className="parts-sol">
          {g.parts.map((p, i) => (
            <div key={i} className="psol">
              <div className="sol-h">
                <b><K s={`${i + 1}`} />-</b>
                <span><T s={p.q} /></span>
                <span className="mk"><K s={String(p.m)} /></span>
              </div>
              <Steps s={p.sol} />
              <div className="final"><T s={p.ans} /></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Solutions({ m }: { m: Model }) {
  const p = pal[m.id];
  const L = "أبجد";
  return (
    <main className="content teacher">
      <section className="box">
        <div className="between">
          <h2>حلول النموذج <K s={m.id} /> — «{m.tag}»</h2>
          <button onClick={() => window.print()}><Printer />طباعة الحلول</button>
        </div>
        <p className="muted">لوحة الألوان: <b>{m.palette}</b> <span className="sw" style={{ background: p.acc }} /><span className="sw" style={{ background: p.acc2 }} /></p>
        <div className="tip">📝 <b>ملاحظة للمعلّم:</b> {m.tip}</div>
        <table className="marks">
          <thead>
            <tr><th>القسم</th><th>أولاً</th><th>ثانياً</th><th>ثالثاً</th><th>رابعاً</th><th>المجموع</th></tr>
          </thead>
          <tbody>
            <tr>
              <td>الدرجة</td>
              {[105, 60, 235, 200, 600].map((x) => <td key={x}><K s={String(x)} /></td>)}
            </tr>
          </tbody>
        </table>
      </section>

      <section className="box">
        <h2>أولاً: الاختيار من متعدد <small>(105)</small></h2>
        <div className="answers-grid">
          {m.mcq.map((q, i) => (
            <div key={i} className="ans-card">
              <div className="ans-top"><b><K s={`${i + 1}`} /></b><span className="mk"><K s="15" /></span></div>
              <div className="ans-q"><T s={q.q} /></div>
              <div className="ans-ok">✓ <b>{L[q.ans]}</b> — <T s={q.opts[q.ans]} /></div>
              <div className="ans-why"><T s={q.why} /></div>
            </div>
          ))}
        </div>
      </section>

      <section className="box">
        <h2>ثانياً: ملء الفراغات <small>(60)</small></h2>
        <div className="answers-grid">
          {m.blanks.map((q, i) => (
            <div key={i} className="ans-card">
              <div className="ans-top"><b><K s={`${i + 1}`} /></b><span className="mk"><K s="15" /></span></div>
              <div className="ans-q"><T s={q.q} /></div>
              <div className="ans-ok">✓ <T s={q.ans} /></div>
              <div className="ans-why"><T s={q.why} /></div>
            </div>
          ))}
        </div>
      </section>

      <section className="box">
        <h2>ثالثاً: التمارين الثلاثة</h2>
        <h3>التمرين الأول</h3>
        <ItemSol it={m.ex1[0]} lab="\mathrm{A})" />
        <ItemSol it={m.ex1[1]} lab="\mathrm{B})" />
        <ItemSol it={m.ex1[2]} lab="2-)" />
        <h3>التمرين الثاني</h3>
        <GeoSol g={m.ex2} />
        <h3>التمرين الثالث</h3>
        {m.ex3.map((it, i) => <ItemSol key={i} it={it} lab={`\\mathrm{${"ABC"[i]}})`} />)}
      </section>

      <section className="box">
        <h2>رابعاً: المسألتان</h2>
        <h3>المسألة الأولى</h3>
        <GeoSol g={m.p1} />
        <h3>المسألة الثانية</h3>
        <GeoSol g={m.p2} />
      </section>
    </main>
  );
}
