"use client";
import { Fragment, useEffect, useState } from "react";
import {
  ArrowLeft, ArrowRight, Calculator, GraduationCap, UserRound, Volume2, VolumeX, LockKeyhole,
  Phone, ClipboardList, Award, Layers, Info, Printer, Download, Check, Save, House,
} from "lucide-react";
import {
  counted, groups, items, Key, label, letters, percent, pools, Result, sections, sum, TOTAL, totalOf,
} from "./exam";
import { Diagram, Editor, Preview, Text } from "./math";
import { report } from "./report";

const STORE = "math8-aplus";
const blank = () => items.map((q) => q.fields.map(() => ""));
type Row = { id: number; result: Result };

function status(r: Result, i: number): [string, string] {
  if (!r.answers[i].some((s) => s.trim())) return ["دون إجابة", ""];
  const s = sum(r.scores[i]);
  return s === items[i].m ? ["صحيحة", "ok"] : s > 0 ? ["صحيحة جزئيًا", "part"] : ["خاطئة", "no"];
}

function Summary({ r }: { r: Result }) {
  const count = (v: string) => items.filter((_, i) => status(r, i)[0] === v).length;
  const used = counted(r.scores, r.answers);
  return (
    <>
      <h1>نتيجة الاختبار</h1>
      <h2>{r.name}</h2>
      <h2 dir="ltr">
        {r.total} / {TOTAL} · {percent(r.total)}%
      </h2>
      <p>
        صحيحة: {count("صحيحة")}　 خاطئة: {count("خاطئة")}　 صحيحة جزئيًا: {count("صحيحة جزئيًا")}　 دون إجابة:{" "}
        {count("دون إجابة")}
      </p>
      <table className="breakdown">
        <thead>
          <tr>
            <th>السؤال</th>
            <th>الدرجة</th>
            <th>الفروع</th>
          </tr>
        </thead>
        <tbody>
          {groups.map((g, j) => {
            const own = items.flatMap((q, i) => (q.g === j ? [i] : []));
            const got = sum(own.map((i) => sum(r.scores[i])));
            const max = sum(own.map((i) => items[i].m));
            const single = g.pool === "q1" || g.pool === "q2";
            return (
              <tr key={j}>
                <td>
                  {g.title}
                  {!single && !used[own[0]] && " (خارج الاحتساب)"}
                </td>
                <td>
                  {single ? sum(own.filter((i) => used[i]).map((i) => sum(r.scores[i]))) : got} من{" "}
                  {single ? pools[g.pool].marks : max}
                </td>
                <td>
                  {own.map((i) => (
                    <div key={i}>
                      {items[i].no}: {sum(r.scores[i])}/{items[i].m}
                      {single && !used[i] && " (خارج الاحتساب)"}
                    </div>
                  ))}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <small>
        {Object.values(pools).map((p) => p.rule).join(" · ")}. التصحيح آلي، ويمكن للمعلم مراجعة الحلول الكتابية وتعديل
        درجاتها.
      </small>
    </>
  );
}

function Given({ a, i }: { a: string[]; i: number }) {
  const q = items[i];
  if (q.choices) {
    const j = a[0] === "" ? -1 : Number(a[0]);
    return q.choices[j] ? (
      <div>
        {letters[j]}) <Text s={q.choices[j]} />
      </div>
    ) : (
      <div>—</div>
    );
  }
  return (
    <>
      {a.map((s, j) => (
        <div key={j}>
          <Text s={q.fields[j]} />:
          <Preview s={s || "—"} />
        </div>
      ))}
    </>
  );
}

function Footer() {
  return (
    <footer>
      <strong>المهندس سومر شاهين</strong>
      <i />
      <a href="tel:0930215022">
        <Phone size={17} />
        0930215022
      </a>
      <a
        aria-label="واتساب"
        href="https://wa.me/963930215022"
        target="_blank"
        rel="noreferrer"
      >
        <svg width="25" height="25" viewBox="0 0 24 24" fill="#19af64">
          <path
            fillRule="evenodd"
            d="M12 1a11 11 0 0 0-9.5 16.54L1 23l5.64-1.48A11 11 0 1 0 12 1Zm0 2a9 9 0 1 1-4.95 16.52l-3.27.86.87-3.2A9 9 0 0 1 12 3Zm-3.5 4c-.45 0-1.8 1.1-1.8 2.8 0 2 2.9 6.1 6.65 7.2 2.45.86 3.96-.55 4.1-1.52.15-.85.08-1.06-.28-1.23l-2.28-1.09c-.39-.18-.57-.13-.8.2l-.98 1.14c-.28.31-.63.17-.98 0a8 8 0 0 1-3.09-2.83c-.2-.36-.07-.5.1-.68l.78-1c.14-.26.07-.49-.01-.7L9.09 7.3C8.96 7 8.75 7 8.5 7Z"
          />
        </svg>
      </a>
    </footer>
  );
}
export default function Page() {
  const [view, V] = useState("home"),
    [name, N] = useState(""),
    [muted, M] = useState(false),
    [answers, A] = useState(blank),
    [idx, I] = useState(0),
    [pass, P] = useState(""),
    [error, E] = useState(""),
    [saved, Sv] = useState(""),
    [busy, B] = useState(false),
    [keys, K] = useState<Key[]>([]),
    [rows, R] = useState<Row[]>([]),
    [result, S] = useState<Result | null>(null),
    [id, D] = useState(0),
    [tab, T] = useState("list");
  useEffect(() => {
    try {
      M(localStorage.getItem("mute") === "1");
      const stored = localStorage.getItem(STORE);
      if (!stored) return;
      const d = JSON.parse(stored);
      const valid =
        typeof d.name === "string" &&
        d.answers?.length === items.length &&
        items.every((q, i) => d.answers[i]?.length === q.fields.length);
      if (!valid) return localStorage.removeItem(STORE);
      A(d.answers);
      N(d.name);
      I(items[d.idx] ? d.idx : 0);
      V("exam");
    } catch {
      localStorage.removeItem(STORE);
    }
  }, []);
  useEffect(() => {
    if (view === "exam") localStorage.setItem(STORE, JSON.stringify({ answers, name, idx }));
  }, [answers, name, idx, view]);
  const sound = (end = false) => {
    if (muted) return;
    try {
      const c = new AudioContext();
      (end ? [523, 659, 784] : [440, 659]).forEach((f, j) => {
        const o = c.createOscillator(),
          g = c.createGain(),
          t = c.currentTime + j * 0.13;
        o.frequency.value = f;
        o.connect(g);
        g.connect(c.destination);
        g.gain.setValueAtTime(0.09, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
        o.start(t);
        o.stop(t + 0.4);
      });
      setTimeout(() => c.close(), 1200);
    } catch {}
  };
  function home() {
    V("home");
    P("");
    K([]);
    R([]);
    S(null);
    D(0);
    T("list");
    N("");
    I(0);
    A(blank());
    E("");
    Sv("");
    window.scrollTo(0, 0);
  }
  async function send(teacher: boolean, save = false) {
    B(true);
    E("");
    Sv("");
    try {
      const res = await fetch("/api/exam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          teacher ? { teacher, password: pass, ...(save ? { id, scores: result?.scores } : {}) } : { answers, name },
        ),
      });
      if (!res.ok) {
        E(res.status === 403 ? "كلمة المرور غير صحيحة" : "تعذّر الحفظ، حاول مجدداً");
        return;
      }
      const data = await res.json();
      K(data.keys);
      if (teacher) {
        R(data.rows);
        V("teacher");
        if (save) Sv("تم حفظ المراجعة");
        else {
          T("list");
          S(null);
          window.scrollTo(0, 0);
        }
      } else {
        S(data.result);
        localStorage.removeItem(STORE);
        V("result");
        sound(true);
        window.scrollTo(0, 0);
      }
    } catch {
      E("تعذّر الاتصال بالخادم، حاول مجدداً");
    } finally {
      B(false);
    }
  }
  const login = view === "login",
    teacher = view === "teacher",
    exam = view === "exam";
  const done = answers.map((a) => a.every((v) => !!v.trim()));
  const section = (i: number) => groups[items[i].g].section;
  const go = (i: number) => {
    I(i);
    window.scrollTo(0, 0);
  };
  const used = result ? counted(result.scores, result.answers) : [];
  return (
    <>
      <header>
        <div>
          <div className="brand">
            <span>
              <Calculator size={26} />
            </span>
            الرياضيات
          </div>
          <div className="tools">
            {view === "home" ? (
              <button onClick={() => { E(""); V("login"); }}>
                <LockKeyhole size={18} />
                منطقة المعلم
              </button>
            ) : (
              !exam && (
                <button onClick={home}>
                  <House size={18} />
                  الرئيسية
                </button>
              )
            )}
            <button
              aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
              onClick={() => {
                localStorage.setItem("mute", muted ? "0" : "1");
                M(!muted);
              }}
            >
              {muted ? <VolumeX /> : <Volume2 />}
            </button>
          </div>
        </div>
      </header>
      {view === "home" || login ? (
        <main className="landing">
          <div className="cover">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (login) {
                  send(true);
                  return;
                }
                if (!name.trim()) {
                  E("أدخل اسم الطالب");
                  return;
                }
                N(name.trim());
                sound();
                V("exam");
                E("");
              }}
            >
              <div className="badge">
                <GraduationCap size={21} />
                {login ? "منطقة المعلم" : "الصف الثامن"}
              </div>
              <h1>
                {login ? (
                  "دخول المعلم"
                ) : (
                  <>
                    اختبار <em>الرياضيات</em>
                  </>
                )}
              </h1>
              {!login && (
                <div className="facts">
                  <span>
                    <ClipboardList />3 أقسام رئيسية
                  </span>
                  <i />
                  <span>
                    <Layers />
                    {items.length} فرعًا
                  </span>
                  <i />
                  <span>
                    <Award />
                    {TOTAL} درجة
                  </span>
                </div>
              )}
              <label htmlFor="name">{login ? "كلمة المرور" : "اسم الطالب"}</label>
              <div className="input">
                {login ? <LockKeyhole /> : <UserRound />}
                <input
                  key={view}
                  required
                  id="name"
                  maxLength={90}
                  type={login ? "password" : "text"}
                  placeholder={login ? "أدخل كلمة المرور" : "أدخل اسمك الكامل"}
                  value={login ? pass : name}
                  onChange={(e) => (login ? P : N)(e.target.value)}
                />
              </div>
              <button className="primary" disabled={busy}>
                {login ? "تسجيل الدخول" : "ابدأ الاختبار"}
                <ArrowLeft />
              </button>
              {!login && (
                <p className="hint">
                  <Info size={17} />
                  أجب حسب تعليمات كل قسم
                </p>
              )}
              {error && <p role="alert">{error}</p>}
            </form>
            <div className="art" />
          </div>
        </main>
      ) : (
        <main className="workspace">
          {exam && (
            <div className="paper navigation">
              <div className="line">
                <strong>{name}</strong>
                <span>
                  تمت الإجابة عن {done.filter(Boolean).length} من {items.length}
                </span>
              </div>
              <nav>
                {sections.map((s, j) => (
                  <button key={j} aria-pressed={section(idx) === j} onClick={() => go(items.findIndex((_, i) => section(i) === j))}>
                    {s.nav} · {s.marks} درجة
                  </button>
                ))}
              </nav>
              <div className="numbers">
                {items.map((q, i) =>
                  section(i) === section(idx) ? (
                    <Fragment key={i}>
                      {items[i - 1]?.g !== q.g && <span className="group-caption">{groups[q.g].title}</span>}
                      <button
                        className={done[i] ? "done" : ""}
                        aria-pressed={idx === i}
                        aria-label={`${label(i)}، ${done[i] ? "مجاب" : "غير مكتمل"}`}
                        onClick={() => go(i)}
                      >
                        {done[i] && <Check size={13} />}
                        {q.no}
                      </button>
                    </Fragment>
                  ) : null,
                )}
              </div>
            </div>
          )}
          {teacher && (
            <div className="paper">
              <h2>منطقة المعلم</h2>
              <div className="tools">
                {["المحاولات", "الاختبار", "سلّم التصحيح"].map((s, j) => (
                  <button
                    key={j}
                    aria-pressed={tab === ["list", "paper", "key"][j]}
                    onClick={() => {
                      T(["list", "paper", "key"][j]);
                      S(null);
                      Sv("");
                    }}
                  >
                    {s}
                  </button>
                ))}
                <button onClick={() => window.print()}>
                  <Printer />
                  طباعة
                </button>
              </div>
              {tab === "list" ? (
                <>
                  <h3>نتائج الطلاب</h3>
                  {!rows.length
                    ? "لا توجد محاولات بعد"
                    : rows.map((row) => (
                        <button
                          key={row.id}
                          className="record"
                          onClick={() => {
                            S(row.result);
                            D(row.id);
                            T("review");
                          }}
                        >
                          {row.result.name}
                          <b dir="ltr">
                            {row.result.total} / {TOTAL}
                          </b>
                        </button>
                      ))}
                </>
              ) : (
                <>
                  <h2>اختبار الرياضيات — الصف الثامن</h2>
                  امتحان الفصل الأول · المجموع: 70 + 30 + 300 + 200 = {TOTAL} درجة
                  {tab === "key" && (
                    <>
                      <p>
                        درجات الأقسام كما وردت في الورقة. {Object.values(pools).map((p) => p.rule).join(" · ")}.
                      </p>
                      <p>
                        قواعد الدرجات الجزئية: تُمنح درجة كل معيار متحقق على حدة، وتُقبل الصيغ المكافئة. الكسر الصحيح
                        غير المختزل ينال نصف درجة الناتج. معايير الخطوات تُمنح لمن كتبها، وفي مسائل «تحقّق / أثبت» لا
                        تكفي كتابة النتيجة المعطاة دون عمل. التصحيح الآلي للبراهين يعتمد على العبارات الأساسية، لذا
                        يُرجى مراجعتها يدويًا من تبويب «المحاولات».
                      </p>
                    </>
                  )}
                </>
              )}
            </div>
          )}
          {result && (
            <div className="paper summary">
              <Summary r={result} />
              <div className="tools">
                <button onClick={() => report(result, keys)}>
                  <Download />
                  تنزيل التقرير TXT
                </button>
                <button onClick={() => window.print()}>
                  <Printer />
                  طباعة
                </button>
              </div>
            </div>
          )}
          {(!teacher || tab !== "list") &&
            items.map((q, i) => {
              if (exam && i !== idx) return null;
              const key = keys[i],
                g = groups[q.g],
                s = sections[g.section],
                newGroup = items[i - 1]?.g !== q.g,
                newSection = i === 0 || section(i - 1) !== g.section;
              return (
                <article key={i} className="paper">
                  {!exam && newSection && (
                    <h2>
                      {s.heading} {s.note}
                    </h2>
                  )}
                  <div className="line">
                    <b>{label(i)}</b>
                    <span>
                      {result && `${sum(result.scores[i])} من `}
                      {q.m} {q.m === 10 ? "درجات" : "درجة"}{" "}
                      {exam && (done[i] ? "· مجاب" : "· غير مكتمل")}
                      {result && (
                        <>
                          <span className={`status ${status(result, i)[1]}`}>{status(result, i)[0]}</span>
                          {!used[i] && <span className="status">خارج الاحتساب</span>}
                        </>
                      )}
                    </span>
                  </div>
                  {(exam || newGroup) && (
                    <div className="intro">
                      <div>
                        {exam && (
                          <p className="stem">
                            <strong>
                              {s.heading} {s.note}
                            </strong>
                          </p>
                        )}
                        <p className="stem">
                          <strong>{g.title}:</strong> {g.intro[0] && <Text s={g.intro[0]} />} {g.note}
                        </p>
                        {g.intro.slice(1).map((line, j) => (
                          <p className="stem" key={j}>
                            <Text s={line} />
                          </p>
                        ))}
                      </div>
                      {g.figure && <Diagram name={g.figure} />}
                    </div>
                  )}
                  <h3>
                    {!q.choices && g.section === 1 && /[ABC]/.test(q.no) ? null : <span>{q.no}- </span>}
                    <Text s={q.t} />
                  </h3>
                  {exam ? (
                    <Editor key={i} i={i} a={answers[i]} change={(v) => A((old) => old.map((x, j) => (j === i ? v : x)))} />
                  ) : (
                    <>
                      {q.choices && (
                        <div className="options">
                          {q.choices.map((c, j) => (
                            <span key={j}>
                              {letters[j]}) <Text s={c} />
                            </span>
                          ))}
                        </div>
                      )}
                      {result && (
                        <div className="given">
                          <b>إجابة الطالب</b>
                          <Given a={result.answers[i]} i={i} />
                        </div>
                      )}
                      {key && (result || tab === "key") && (
                        <div className="solution">
                          <p className="stem">
                            <strong>الإجابة الصحيحة: </strong>
                            <Text s={key.answer} />
                          </p>
                          <p className="stem">
                            <strong>الحل: </strong>
                            <Text s={key.solution} />
                          </p>
                          {key.criteria.map((c, j) => (
                            <div key={j}>
                              {c}:{" "}
                              {result &&
                                (teacher ? (
                                  <select
                                    aria-label={`${label(i)} — ${c}`}
                                    value={result.scores[i][j]}
                                    onChange={(e) => {
                                      const scores = structuredClone(result.scores);
                                      scores[i][j] = +e.target.value;
                                      Sv("");
                                      S({ ...result, scores, total: totalOf(scores, result.answers) });
                                    }}
                                  >
                                    {Array.from({ length: key.weights[j] + 1 }, (_, n) => (
                                      <option key={n}>{n}</option>
                                    ))}
                                  </select>
                                ) : (
                                  result.scores[i][j]
                                ))}{" "}
                              {result ? "من" : ""} {key.weights[j]}
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </article>
              );
            })}
          {exam && (
            <div className="actions">
              <button disabled={!idx || busy} onClick={() => go(idx - 1)}>
                <ArrowRight />
                السابق
              </button>
              {idx < items.length - 1 && (
                <button className="primary" disabled={busy} onClick={() => go(idx + 1)}>
                  التالي
                  <ArrowLeft />
                </button>
              )}
              <button disabled={busy} className="dark" onClick={() => send(false)}>
                تسليم الاختبار
              </button>
            </div>
          )}
          {teacher && result && (
            <button className="primary" disabled={busy} onClick={() => send(true, true)}>
              <Save />
              حفظ المراجعة
            </button>
          )}
          {saved && <p role="status">{saved}</p>}
          {error && <p role="alert">{error}</p>}
        </main>
      )}
      <Footer />
    </>
  );
}
