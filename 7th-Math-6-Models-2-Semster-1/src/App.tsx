import { useState } from "react";
import {
  Calculator, ShieldUser, ArrowLeft, ArrowRight, UserRound, CloudCheck, ClipboardList, Award, CheckCircle2,
  Printer, Download, GraduationCap, LockKeyhole, Sparkles, Lightbulb, Home, KeyRound, FileText, Users, ListChecks,
} from "lucide-react";
import "@fontsource/ibm-plex-sans-arabic/300.css";
import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/500.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";
import "@fontsource/ibm-plex-sans-arabic/700.css";
import { A } from "./models/a";
import { B } from "./models/b";
import { C } from "./models/c";
import { D_ } from "./models/d";
import { E_ } from "./models/e";
import { F_ } from "./models/f";
import { GRAND, BRANCHES, QTITLES, QSHORT, qTotal, type Model, type Branch } from "./core";
import { Text, Written, Editor } from "./Tools";
import FigView from "./FigView";
import Labs from "./Labs";

const MODELS: Model[] = [A, B, C, D_, E_, F_];
const PASS = "somer173";
const LET = "أبجد";

type Ans = { c?: number; s?: string; f?: string };
type Attempt = { model: string; name: string; ans: Record<string, Ans>; at: number };
const K = (q: number, j: number) => `${q}.${j}`;
const load = <T,>(k: string, d: T): T => {
  try {
    return JSON.parse(localStorage.getItem(k) || "null") ?? d;
  } catch {
    return d;
  }
};
const save = (k: string, v: unknown) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* ignore */
  }
};
const isMC = (b: Branch) => !!b.o;
const answered = (a: Attempt, q: number, j: number, b: Branch) => {
  const x = a.ans[K(q, j)];
  if (!x) return false;
  return isMC(b) ? x.c !== undefined : !!((x.f || "").trim() || (x.s || "").trim());
};
const countAns = (a: Attempt, m: Model) => m.q.reduce((s, q, i) => s + q.b.filter((b, j) => answered(a, i, j, b)).length, 0);
const mcScore = (a: Attempt, m: Model) => {
  let got = 0,
    tot = 0;
  m.q.forEach((q, i) =>
    q.b.forEach((b, j) => {
      if (isMC(b)) {
        tot += b.m;
        if (a.ans[K(i, j)]?.c === b.a) got += b.m;
      }
    }),
  );
  return { got, tot };
};
const figOf = (m: Model, q: number, b: Branch, sol = false) => (sol ? b.sf ?? m.q[q].sf ?? b.fig ?? m.q[q].fig : b.fig ?? m.q[q].fig);

/* ===== شعار واتساب والتواصل ===== */
function WaLogo() {
  return (
    <span className="walogo" aria-hidden>
      <svg width="21" height="21" viewBox="0 0 24 24" fill="#fff">
        <path d="M20.52 3.48A11.87 11.87 0 0 0 12.06 0C5.48 0 .13 5.35.13 11.93c0 2.1.55 4.15 1.59 5.96L.03 24l6.27-1.64a11.99 11.99 0 0 0 5.75 1.46h.01C18.64 23.82 24 18.47 24 11.9c0-3.18-1.24-6.17-3.48-8.42Zm-8.46 18.33a9.92 9.92 0 0 1-5.05-1.38l-.36-.21-3.72.98.99-3.63-.23-.37a9.9 9.9 0 1 1 8.37 4.61Zm5.43-7.41c-.3-.15-1.77-.87-2.04-.97-.28-.1-.48-.15-.68.15-.19.3-.77.97-.94 1.17-.18.2-.35.22-.65.07-1.75-.87-2.9-1.56-4.05-3.54-.3-.51.3-.48.87-1.59.1-.2.05-.37-.03-.52l-.92-2.22c-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.53.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.47 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.1 4.5 1.89.82 2.64.89 3.59.74 1.15-.17 2.05-.94 2.34-1.85.29-.9.29-1.21.2-1.36-.07-.1-.27-.17-.57-.32Z" />
      </svg>
    </span>
  );
}
function Contact({ foot = false }: { foot?: boolean }) {
  const Tag = foot ? "footer" : "div";
  return (
    <Tag className="contact">
      <span className="who">
        <GraduationCap size={18} /> <b>المهندس سومر شاهين</b>
      </span>
      <a className="tel" href="tel:0930215022" dir="ltr">
        0930215022
      </a>
      <a className="wa" href="https://wa.me/963930215022" target="_blank" rel="noreferrer" aria-label="تواصل عبر واتساب">
        <WaLogo />
        <span>راسلني على واتساب</span>
      </a>
    </Tag>
  );
}

function ModelTabs({ v, set }: { v: number; set: (i: number) => void }) {
  return (
    <nav className="mtabs" aria-label="النماذج">
      {MODELS.map((m, i) => (
        <button key={m.id} data-p={m.palette} className={i === v ? "sel" : ""} onClick={() => set(i)}>
          <b>
            <span className="dot" />
            الأنموذج {m.letter}
          </b>
          <em>{m.theme}</em>
        </button>
      ))}
    </nav>
  );
}

/* ===== الامتحان ===== */
function Exam({ m, a, setA, submit }: { m: Model; a: Attempt; setA: (a: Attempt) => void; submit: () => void }) {
  const [pos, setPos] = useState<[number, number]>([0, 0]);
  const [q, j] = pos;
  const Q = m.q[q],
    b = Q.b[j],
    w: Ans = a.ans[K(q, j)] || {};
  const edit = (x: Ans) => setA({ ...a, ans: { ...a.ans, [K(q, j)]: { ...w, ...x } } });
  const go = (nq: number, nj: number) => {
    setPos([nq, nj]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const next = () => (j < Q.b.length - 1 ? go(q, j + 1) : q < 6 ? go(q + 1, 0) : undefined);
  const prev = () => (j > 0 ? go(q, j - 1) : q > 0 ? go(q - 1, m.q[q - 1].b.length - 1) : undefined);
  const last = q === 6 && j === Q.b.length - 1;
  const f = figOf(m, q, b);
  return (
    <>
      <section className="box nav">
        <div className="between">
          <strong>
            <UserRound />
            {a.name}
          </strong>
          <small>
            الفروع المُجابة: {countAns(a, m)} من {BRANCHES}
          </small>
          <button className="primary" onClick={submit}>
            تسليم الاختبار
          </button>
        </div>
        <div className="numbers">
          {m.q.map((g, i) => {
            const n = g.b.filter((bb, jj) => answered(a, i, jj, bb)).length;
            return (
              <button key={i} className={i === q ? "selected" : n === g.b.length ? "done" : n ? "part" : ""} onClick={() => go(i, 0)}>
                <b>{i + 1}</b>
                <span>{QSHORT[i]}</span>
              </button>
            );
          })}
        </div>
        <small>كل الأسئلة والفروع إلزامية • الأخضر مكتمل، والملوّن الفاتح جزئي</small>
      </section>
      <section className="box">
        <div className="between">
          <h2>
            {QTITLES[q]} <small>({qTotal(q)} درجة)</small>
          </h2>
          <div className="row">
            {Q.b.map((bb, jj) => (
              <button key={jj} className={jj === j ? "selected" : answered(a, q, jj, bb) ? "done" : ""} onClick={() => go(q, jj)} title={bb.l}>
                {bb.l || jj + 1}
              </button>
            ))}
          </div>
        </div>
        <h3>
          <Text s={Q.h} />
        </h3>
        <div className="solve">
          <div className="question">
            <div className="qhead">
              <small>
                الفرع {b.l || j + 1} • {b.m} من {qTotal(q)}
              </small>
            </div>
            <h3>
              <Text s={b.t} />
            </h3>
            {f && <FigView f={f} key={q + "." + j} />}
            {b.o?.map((o, k) => (
              <button key={k} className={w.c === k ? "choice picked" : "choice"} onClick={() => edit({ c: k })}>
                <span>{LET[k]}</span>
                <Text s={o} />
              </button>
            ))}
          </div>
          <Editor key={q + "." + j} mc={isMC(b)} steps={w.s || ""} final={w.f || ""} set={(s, fi) => edit({ s, f: fi })} />
        </div>
        <div className="between bottom">
          <button disabled={q === 0 && j === 0} onClick={prev}>
            <ArrowRight />
            السابق
          </button>
          <small>
            <CloudCheck />
            تم الحفظ تلقائياً
          </small>
          {last ? (
            <button className="primary" onClick={submit}>
              تسليم الاختبار
            </button>
          ) : (
            <button className="primary" onClick={next}>
              التالي
              <ArrowLeft />
            </button>
          )}
        </div>
      </section>
    </>
  );
}

/* ===== نتيجة الطالب (بلا حلول) ===== */
function StudentResult({ m, a, home }: { m: Model; a: Attempt; home: () => void }) {
  const n = countAns(a, m);
  const download = () => {
    const txt = [
      `${a.name} — الأنموذج ${m.letter} (${m.theme})`,
      `الفروع المُجابة: ${n} من ${BRANCHES}`,
      "",
      ...m.q.flatMap((Q, qi) =>
        Q.b.map((b, j) => {
          const x = a.ans[K(qi, j)] || {};
          const ans = isMC(b) ? (x.c !== undefined ? LET[x.c] + ". " + b.o![x.c] : "—") : `${x.s || ""}\nالإجابة: ${x.f || "—"}`;
          return `${QSHORT[qi]} / ${b.l || j + 1}: ${ans}`.replace(/\|/g, "");
        }),
      ),
    ].join("\n\n");
    const el = document.createElement("a");
    el.href = URL.createObjectURL(new Blob(["\ufeff", txt], { type: "text/plain;charset=utf-8" }));
    el.download = `${a.name}-الأنموذج-${m.letter}.txt`;
    document.body.appendChild(el);
    el.click();
    el.remove();
  };
  return (
    <>
      <section className="box summary">
        <CheckCircle2 size={54} color="var(--blue)" />
        <h2 style={{ justifyContent: "center" }}>تم تسليم الاختبار • {a.name}</h2>
        <p>
          الأنموذج {m.letter} — {m.theme}
        </p>
        <h1 dir="ltr" style={{ margin: "6px 0" }}>
          {n} / {BRANCHES}
        </h1>
        <p>عدد الفروع التي أجبت عنها. سيراجع المعلّم إجاباتك ويعلن الدرجة والحلول النموذجية.</p>
        <div className="row">
          <button className="primary" onClick={download}>
            <Download /> تحميل إجاباتك TXT
          </button>
          <button onClick={() => window.print()}>
            <Printer /> طباعة
          </button>
          <button onClick={home}>
            <Home /> العودة إلى المنصة
          </button>
        </div>
      </section>
      {m.q.map((Q, qi) => (
        <section className="box" key={qi}>
          <h2>{QTITLES[qi]}</h2>
          {Q.b.map((b, j) => {
            const x = a.ans[K(qi, j)] || {};
            return (
              <article key={j}>
                <h3>
                  {b.l || j + 1}. <Text s={b.t} />
                </h3>
                <div className="submitted">
                  {isMC(b) ? (
                    <>الاختيار: {x.c !== undefined ? <Text s={`${LET[x.c]}. ${b.o![x.c]}`} /> : "—"}</>
                  ) : (
                    <>
                      <Written s={x.s} />
                      <b>الإجابة: </b>
                      <Written s={x.f} />
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      ))}
    </>
  );
}

/* ===== المعلّم ===== */
function SolCard({ m, q, j, dedupe = false }: { m: Model; q: number; j: number; dedupe?: boolean }) {
  const b = m.q[q].b[j];
  let f = figOf(m, q, b, true);
  if (dedupe && j > 0 && f === figOf(m, q, m.q[q].b[j - 1], true)) f = undefined;
  return (
    <div className="sol">
      <div className="between">
        <h3 style={{ margin: 0 }}>
          الفرع {b.l || j + 1}
        </h3>
        <span className="score-pill">{b.m} درجة</span>
      </div>
      <h3>
        <Text s={b.t} />
      </h3>
      {f && <FigView f={f} />}
      {b.o && (
        <div>
          {b.o.map((o, k) => (
            <div key={k} className={"choice-k" + (k === b.a ? " right" : "")}>
              <b>{LET[k]}</b> <Text s={o} /> {k === b.a && <CheckCircle2 size={18} />}
            </div>
          ))}
        </div>
      )}
      <div className="ans">
        <KeyRound size={16} style={{ display: "inline", verticalAlign: "-3px" }} /> الإجابة:{" "}
        {isMC(b) ? <Text s={b.o![b.a as number]} /> : <Written s={String(b.a)} />}
      </div>
      <h4>خطوات الحل (من اليسار إلى اليمين)</h4>
      <ol>
        {b.s.map((st, i) => (
          <li key={i}>
            <span>
              <Text s={st} />
            </span>
          </li>
        ))}
      </ol>
      {b.tip && (
        <div className="tip">
          <b><Lightbulb size={16} style={{ display: "inline", verticalAlign: "-3px" }} /> ملاحظة للمعلّم: </b>
          <Text s={b.tip} />
        </div>
      )}
    </div>
  );
}

function Paper({ m }: { m: Model }) {
  return (
    <section className="box paper" data-p={m.palette}>
      <div className="ph">
        <div className="pill">الصف السابع</div>
        <div className="pill sm">
          رياضيات — الأنموذج {m.letter}
        </div>
      </div>
      {m.q.map((Q, qi) => (
        <div key={qi}>
          <div className="seclab">
            {QTITLES[qi]} <span dir="ltr">({qTotal(qi)})</span>
          </div>
          <div className="qi">
            <Text s={Q.h} />
          </div>
          {Q.fig && <FigView f={Q.fig} />}
          {Q.b.map((b, j) => (
            <div key={j} className="qi">
              {b.l || j + 1}- <Text s={b.t} />
              {b.fig && <FigView f={b.fig} />}
              {b.o ? (
                <table>
                  <tbody>
                    <tr>
                      {b.o.map((o, k) => (
                        <td key={k}>
                          <Text s={o} />
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              ) : (
                <div className="space" />
              )}
            </div>
          ))}
        </div>
      ))}
      <div className="end">
        <hr /> انتهت الأسئلة <hr />
      </div>
    </section>
  );
}

function Teacher({ tm, setTm, attempts }: { tm: number; setTm: (i: number) => void; attempts: Attempt[] }) {
  const m = MODELS[tm];
  const [mode, setMode] = useState<"sol" | "all" | "paper" | "att">("sol");
  const [pos, setPos] = useState<[number, number]>([0, 0]);
  const [sel, setSel] = useState(0);
  const mine = attempts.filter((t) => t.model === m.id);
  const cur = mine[sel];
  const [q, j] = pos;
  const modes: [typeof mode, string, React.ReactNode][] = [
    ["sol", "الحلول بالتبويبات", <ListChecks key="a" />],
    ["all", "مفتاح الحل كاملاً", <KeyRound key="b" />],
    ["paper", "نسخة الاختبار للطباعة", <FileText key="c" />],
    ["att", `محاولات الطلاب (${mine.length})`, <Users key="d" />],
  ];
  return (
    <>
      <section className="box tools">
        <div className="between">
          <h2>
            <ShieldUser /> منطقة المعلّم
          </h2>
          <small>حلول مفصّلة، مفتاح للطباعة، وورقة اختبار جاهزة لكل أنموذج</small>
        </div>
        <ModelTabs v={tm} set={(i) => (setTm(i), setPos([0, 0]), setSel(0))} />
        <div className="modes">
          {modes.map(([k, t, ic]) => (
            <button key={k} className={mode === k ? "selected" : ""} onClick={() => setMode(k)}>
              {ic} {t}
            </button>
          ))}
          {mode !== "sol" && (
            <button onClick={() => window.print()}>
              <Printer /> طباعة
            </button>
          )}
        </div>
      </section>

      {mode === "sol" && (
        <section className="box">
          <div className="numbers">
            {m.q.map((_, i) => (
              <button key={i} className={i === q ? "selected" : ""} onClick={() => setPos([i, 0])}>
                <b>{i + 1}</b>
                <span>{QSHORT[i]}</span>
              </button>
            ))}
          </div>
          <div className="between">
            <h2>
              {QTITLES[q]} <small>({qTotal(q)} درجة)</small>
            </h2>
            <div className="row">
              {m.q[q].b.map((bb, jj) => (
                <button key={jj} className={jj === j ? "selected" : ""} onClick={() => setPos([q, jj])}>
                  {bb.l || jj + 1}
                </button>
              ))}
            </div>
          </div>
          <h3>
            <Text s={m.q[q].h} />
          </h3>
          <SolCard m={m} q={q} j={j} key={q + "." + j + m.id} />
          <div className="en">
            <b><Sparkles size={16} style={{ display: "inline", verticalAlign: "-3px" }} /> إثراء الدرس: </b>
            {m.q[q].en.replace(/^إثراء:\s*/, "")}
          </div>
        </section>
      )}

      {mode === "all" &&
        m.q.map((Q, qi) => (
          <section className="box" key={qi}>
            <h2>
              {QTITLES[qi]} <small>({qTotal(qi)} درجة)</small>
            </h2>
            <h3>
              <Text s={Q.h} />
            </h3>
            {Q.b.map((_, jj) => (
              <article key={jj}>
                <SolCard m={m} q={qi} j={jj} dedupe />
              </article>
            ))}
            <div className="en">
              <b><Sparkles size={16} style={{ display: "inline", verticalAlign: "-3px" }} /> إثراء الدرس: </b>
              {Q.en.replace(/^إثراء:\s*/, "")}
            </div>
          </section>
        ))}

      {mode === "paper" && <Paper m={m} />}

      {mode === "att" && (
        <section className="box">
          {mine.length === 0 ? (
            <p>لا توجد محاولات محفوظة لهذا الأنموذج على هذا المتصفح بعد.</p>
          ) : (
            <>
              <div className="between">
                <h2>محاولات الأنموذج {m.letter}</h2>
                <select value={sel} onChange={(e) => setSel(+e.target.value)} aria-label="محاولات الطلاب">
                  {mine.map((t, k) => (
                    <option key={k} value={k}>
                      {k + 1} • {t.name} — {countAns(t, m)}/{BRANCHES}
                    </option>
                  ))}
                </select>
              </div>
              {cur && (
                <>
                  <p className="good">
                    الطالب: <b>{cur.name}</b> • أسئلة الاختيار من متعدد المصحّحة آلياً: {mcScore(cur, m).got} / {mcScore(cur, m).tot} • باقي الفروع يصحّحها المعلّم بالمقارنة مع المفتاح.
                  </p>
                  {m.q.map((Q, qi) =>
                    Q.b.map((b, jj) => {
                      const x = cur.ans[K(qi, jj)] || {};
                      return (
                        <article key={qi + "." + jj} className="att">
                          <b>
                            {QSHORT[qi]} / {b.l || jj + 1}
                          </b>
                          {isMC(b) ? (
                            <div>
                              إجابته: {x.c !== undefined ? <Text s={`${LET[x.c]}. ${b.o![x.c]}`} /> : "—"}{" "}
                              {x.c === b.a ? <span className="mark-ok">✓ صحيحة</span> : <span className="mark-no">✗ الصحيح: {LET[b.a as number]}</span>}
                            </div>
                          ) : (
                            <>
                              <div className="submitted">
                                <Written s={x.s} />
                                <b>النهائية: </b>
                                <Written s={x.f} />
                              </div>
                              <div className="ans">
                                المفتاح: <Written s={String(b.a)} />
                              </div>
                            </>
                          )}
                        </article>
                      );
                    }),
                  )}
                </>
              )}
            </>
          )}
        </section>
      )}
    </>
  );
}

/* ===== التطبيق ===== */
export default function App() {
  const [page, setPage] = useState<"home" | "exam" | "result" | "login" | "teacher" | "labs">("home");
  const [mi, setMi] = useState(0);
  const [tm, setTm] = useState(0);
  const [auth, setAuth] = useState<boolean>(() => sessionStorage.getItem("auth") === "1");
  const [err, setErr] = useState(false);
  const [attempts, setAttempts] = useState<Attempt[]>(() => load("attempts-v2", []));
  const [a, setAtt] = useState<Attempt | null>(null);
  const [last, setLast] = useState<Attempt | null>(null);
  const m = MODELS[mi];
  const palette = page === "teacher" ? MODELS[tm].palette : m.palette;
  const go = (p: typeof page) => {
    setPage(p);
    setErr(false);
    window.scrollTo(0, 0);
  };
  const draft = load<Attempt | null>("draft-" + m.id, null);
  const store = (v: Attempt) => {
    setAtt(v);
    save("draft-" + v.model, v);
  };
  const submit = () => {
    if (!a) return;
    const fin = { ...a, at: Date.now() };
    const next = [fin, ...attempts];
    setAttempts(next);
    save("attempts-v2", next);
    localStorage.removeItem("draft-" + fin.model);
    setLast(fin);
    setAtt(null);
    go("result");
  };
  const loginPage = page === "login" || (page === "teacher" && !auth);
  const welcome = page === "home" || loginPage;

  return (
    <div className="app" data-p={palette} lang="ar" dir="rtl">
      <Contact />
      <header>
        <div className="between">
          <div className="brand" onClick={() => go("home")}>
            <span>
              <Calculator size={27} />
            </span>
            الرياضيات
            <i />
            <small>الصف السابع</small>
          </div>
          <div className="row">
            <button className={page === "home" || page === "exam" || page === "result" ? "on" : ""} onClick={() => go(a ? "exam" : "home")}>
              <Home /> النماذج
            </button>
            <button className={page === "labs" ? "on" : ""} onClick={() => go("labs")}>
              <Sparkles /> مركز الإثراء
            </button>
            <button className={page === "teacher" || page === "login" ? "on" : ""} onClick={() => go(auth ? "teacher" : "login")}>
              <ShieldUser /> منطقة المعلّم
            </button>
          </div>
        </div>
      </header>

      {welcome ? (
        <main className="welcome">
          {page === "home" && <ModelTabs v={mi} set={setMi} />}
          <section className="landing" key={page + m.id}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const v = String(new FormData(e.currentTarget).get("entry") || "").trim();
                if (!v) return setErr(true);
                if (loginPage) {
                  if (v !== PASS) return setErr(true);
                  sessionStorage.setItem("auth", "1");
                  setAuth(true);
                  go("teacher");
                } else {
                  store({ model: m.id, name: v, ans: {}, at: 0 });
                  go("exam");
                }
              }}
            >
              <div className="badge">
                <GraduationCap />
                {loginPage ? "دخول خاص" : `الأنموذج ${m.letter} • ${m.theme}`}
              </div>
              <h1>{loginPage ? "منطقة المعلّم" : "اختبار الرياضيات"}</h1>
              {!loginPage && (
                <div className="facts">
                  <span>
                    <ClipboardList />7 أسئلة
                  </span>
                  <i />
                  <span>
                    <Award />
                    {GRAND} درجة
                  </span>
                  <i />
                  <span>
                    <CheckCircle2 />
                    جميعها إلزامية
                  </span>
                </div>
              )}
              {loginPage && (
                <p className="muted" style={{ marginBottom: 22 }}>
                  الحلول النموذجية والمفاتيح محمية بكلمة سر. أدخلها للمتابعة.
                </p>
              )}
              <label>
                {loginPage ? "كلمة المرور" : "اسم الطالب"}
                <div className="entry">
                  {loginPage ? <LockKeyhole /> : <UserRound />}
                  <input required maxLength={90} name="entry" type={loginPage ? "password" : "text"} placeholder={loginPage ? "أدخل كلمة المرور" : "أدخل اسمك الكامل"} onChange={() => setErr(false)} dir={loginPage ? "ltr" : "auto"} />
                </div>
              </label>
              {err && <small role="alert">{loginPage ? "كلمة المرور غير صحيحة" : "يرجى كتابة اسم الطالب"}</small>}
              <button className="primary start">
                {loginPage ? "دخول" : "بدء الاختبار"}
                <ArrowLeft />
              </button>
              {!loginPage && draft && (
                <button
                  type="button"
                  className="resume"
                  onClick={() => {
                    setAtt(draft);
                    go("exam");
                  }}
                >
                  متابعة اختبار {draft.name}
                </button>
              )}
              {!loginPage && (
                <div className="auto">
                  <CloudCheck />
                  يتم حفظ إجاباتك تلقائياً
                </div>
              )}
            </form>
            <div className="art" style={{ backgroundImage: `url(${m.cover})` }} role="img" aria-label={`غلاف الأنموذج ${m.letter}`}>
              <div className="cap">
                <span>{m.tagline}</span>
                <em>
                  MODEL {m.id} · {m.theme}
                </em>
              </div>
            </div>
          </section>
          {page === "home" && (
            <p className="hero-note">
              ستة نماذج متكاملة بنفس ترتيب الأسئلة وأفكارها: الأعداد والكسور، المستوي، التناظر، الجبر، الرباعيات والدائرة. جرّب{" "}
              <b>مركز الإثراء</b> قبل الاختبار.
            </p>
          )}
        </main>
      ) : (
        <main className="content">
          {page === "exam" && a ? (
            <Exam m={MODELS.find((x) => x.id === a.model)!} a={a} setA={store} submit={submit} />
          ) : page === "result" && last ? (
            <StudentResult m={MODELS.find((x) => x.id === last.model)!} a={last} home={() => go("home")} />
          ) : page === "labs" ? (
            <Labs />
          ) : page === "teacher" ? (
            <Teacher tm={tm} setTm={setTm} attempts={attempts} />
          ) : (
            <section className="box summary">
              <p>لا يوجد اختبار نشط.</p>
              <button className="primary" onClick={() => go("home")}>
                العودة إلى المنصة
              </button>
            </section>
          )}
        </main>
      )}
      <Contact foot />
    </div>
  );
}
