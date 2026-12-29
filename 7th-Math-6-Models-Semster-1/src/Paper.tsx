import { useState } from "react";
import { ArrowLeft, Award, CheckCircle2, ClipboardList, CloudCheck, GraduationCap, Printer, UserRound } from "lucide-react";
import { K, T } from "./Math";
import { Figure } from "./fig";
import { pal } from "./theme";
import type { Geo, Model } from "./types";

export type Ans = { m: Record<number, number>; b: Record<number, string> };
export const emptyAns = (): Ans => ({ m: {}, b: {} });

const N = ({ n }: { n: number | string }) => <K s={String(n)} />;
const Mk = ({ m }: { m: number }) => (
  <span className="mk" title="الدرجة">
    <K s={String(m)} />
  </span>
);

export function Emblem() {
  return (
    <svg viewBox="0 0 120 70" className="emblem" aria-hidden>
      <path d="M60 6 6 26l54 20 54-20z" className="em-a" />
      <path d="M26 36v16c10 9 58 9 68 0V36L60 49z" className="em-b" />
      <path d="M108 30v20" className="em-l" />
      <circle cx="108" cy="54" r="4" className="em-c" />
      <path d="M22 60c14-6 28-6 38 2 10-8 24-8 38-2" className="em-l" fill="none" />
    </svg>
  );
}

export function Landing({ m, name, setName, start }: { m: Model; name: string; setName: (s: string) => void; start: () => void }) {
  const [err, setErr] = useState(false);
  const p = pal[m.id];
  return (
    <main className="welcome">
      <section className="landing">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return setErr(true);
            start();
          }}
        >
          <div className="badge">
            <GraduationCap />
            الصف السابع • النموذج <K s={m.id} />
          </div>
          <h1>اختبار الرياضيات</h1>
          <p className="tagline">«{m.tag}»</p>
          <div className="facts">
            <span><ClipboardList />4 أقسام</span>
            <i />
            <span><Award />600 درجة</span>
            <i />
            <span><CheckCircle2 />جميعها إلزامية</span>
          </div>
          <p className="blurb">{m.blurb}</p>
          <label>
            اسم الطالب
            <div className="entry">
              <UserRound />
              <input
                required
                maxLength={90}
                value={name}
                placeholder="أدخل اسمك الكامل"
                onChange={(e) => {
                  setName(e.target.value);
                  setErr(false);
                }}
              />
            </div>
          </label>
          {err && <small role="alert">يرجى كتابة اسم الطالب</small>}
          <button className="primary start">
            بدء الاختبار
            <ArrowLeft />
          </button>
          <div className="auto">
            <CloudCheck />
            يتم حفظ إجاباتك تلقائيًا على هذا الجهاز
          </div>
        </form>
        <div className="art" style={{ backgroundImage: `url(${m.img})` }}>
          <div className="art-chip">
            <span className="sw" style={{ background: p.acc }} />
            <span className="sw" style={{ background: p.acc2 }} />
            <span className="sw" style={{ background: p.accD }} />
            {m.palette}
          </div>
        </div>
      </section>
    </main>
  );
}

function GeoBlock({ g, kind }: { g: Geo; kind: string }) {
  return (
    <div className="geo">
      <p className="gintro"><T s={g.intro} /></p>
      <div className="geo-body">
        <Figure f={g.fig} caption={g.cap} />
        <ol className="qparts">
          {g.parts.map((p, i) => (
            <li key={i}>
              <span className="qn"><N n={i + 1} />-</span>
              <span className="qt"><T s={p.q} /></span>
              <Mk m={p.m} />
            </li>
          ))}
        </ol>
      </div>
      <span className="sr-only">{kind}</span>
    </div>
  );
}

const sum = (xs: { m: number }[]) => xs.reduce((s, x) => s + x.m, 0);

export function Paper({ m, name, ans, setAns, onBack, onSubmit, submitted }: {
  m: Model;
  name: string;
  ans: Ans;
  setAns: (a: Ans) => void;
  onBack: () => void;
  onSubmit: () => void;
  submitted: boolean;
}) {
  const answered = Object.keys(ans.m).length + Object.values(ans.b).filter((v) => v.trim()).length;
  const total = m.mcq.length + m.blanks.length;
  const sec = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  const secs = [["s1", "أولاً"], ["s2", "ثانياً"], ["s3", "ثالثاً"], ["s4", "رابعاً"]];
  const ex2m = sum(m.ex2.parts),
    ex1m = sum(m.ex1),
    ex3m = sum(m.ex3);
  return (
    <main className="content">
      <section className="box nav">
        <div className="between">
          <strong><UserRound />{name}</strong>
          <small>الأسئلة الموضوعية المُجابة: <N n={answered} /> من <N n={total} /></small>
          <div className="row">
            <button onClick={onBack}>الغلاف</button>
            <button onClick={() => window.print()}><Printer />طباعة</button>
            <button className="primary" onClick={onSubmit}>تسليم الاختبار</button>
          </div>
        </div>
        <div className="numbers">
          {secs.map(([id, t], i) => (
            <button key={id} onClick={() => sec(id)} className={i === 0 && answered >= m.mcq.length ? "done" : ""}>{t}</button>
          ))}
        </div>
        {submitted && <div className="good">✓ تم تسليم إجاباتك الموضوعية وحفظها. أما حلول الأسئلة الكتابية فاكتبها في ورقتك وسلّمها لمعلّمك.</div>}
      </section>

      <article className="paper">
        <header className="phead">
          <div className="pill-r">الصف السابع</div>
          <Emblem />
          <div className="pill-l">رياضيات • امتحان الفصل الأول</div>
        </header>
        <div className="pmeta">
          <span>النموذج <K s={m.id} /> — «{m.tag}»</span>
          <span>الدرجة الكلية: <N n={600} /></span>
        </div>

        <h2 id="s1" className="sec">أولاً : اختر الإجابة الصحيحة وانقلها إلى ورقة إجابتك : <span>( <N n={105} /> درجات )</span></h2>
        {m.mcq.map((q, i) => (
          <div className="qrow" key={i}>
            <div className="qline">
              <b><N n={i + 1} />-</b> <T s={q.q} />
              <Mk m={15} />
            </div>
            <div className="opts">
              {q.opts.map((o, k) => (
                <button key={k} className={"opt" + (ans.m[i] === k ? " picked" : "")} onClick={() => setAns({ ...ans, m: { ...ans.m, [i]: k } })}>
                  <T s={o} />
                </button>
              ))}
            </div>
          </div>
        ))}

        <h2 id="s2" className="sec">ثانياً : املأ الفراغات الآتية بما يناسبها : <span>( <N n={60} /> درجة )</span></h2>
        {m.blanks.map((q, i) => (
          <div className="qrow" key={i}>
            <div className="qline">
              <b><N n={i + 1} />-</b> <T s={q.q} />
              <Mk m={15} />
            </div>
            <input
              className="fill"
              dir="auto"
              placeholder="اكتب إجابتك هنا"
              value={ans.b[i] || ""}
              onChange={(e) => setAns({ ...ans, b: { ...ans.b, [i]: e.target.value } })}
            />
          </div>
        ))}

        <h2 id="s3" className="sec">ثالثاً : حل التمارين الثلاثة الآتية : <span>( <N n={ex1m} /> للأول - <N n={ex2m} /> للثاني - <N n={ex3m} /> للثالث )</span></h2>
        <h3 className="ex">التمرين الأول :</h3>
        <div className="qline"><b><N n={1} />-)</b> احسب ناتج ما يلي :</div>
        <div className="exprs">
          {m.ex1.slice(0, 2).map((it, i) => (
            <div key={i} className="expr"><b><K s={`\\mathrm{${"AB"[i]}})`} /></b> <T s={it.q} /></div>
          ))}
        </div>
        <div className="qline"><b><N n={2} />-)</b> <T s={m.ex1[2].q} /></div>

        <h3 className="ex">التمرين الثاني :</h3>
        <GeoBlock g={m.ex2} kind="ex2" />

        <h3 className="ex">التمرين الثالث :</h3>
        <div className="qline">احسب ناتج ما يلي :</div>
        <div className="exprs big">
          {m.ex3.map((it, i) => (
            <div key={i} className="expr"><b><K s={`\\mathrm{${"ABC"[i]}})`} /></b> <T s={it.q} /></div>
          ))}
        </div>

        <h2 id="s4" className="sec">رابعاً : حل المسألتين الآتيتين : <span>( <N n={100} /> درجة لكل مسألة )</span></h2>
        <h3 className="ex">المسألة الأولى :</h3>
        <GeoBlock g={m.p1} kind="p1" />
        <h3 className="ex">المسألة الثانية :</h3>
        <GeoBlock g={m.p2} kind="p2" />

        <div className="endline"><i /><span>انتهت الأسئلة</span><i /></div>
      </article>
    </main>
  );
}
