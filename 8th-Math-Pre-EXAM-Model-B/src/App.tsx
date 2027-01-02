import { useEffect, useState, type CSSProperties } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Calculator,
  Check,
  ClipboardList,
  Download,
  GraduationCap,
  House,
  Layers,
  LockKeyhole,
  Phone,
  Printer,
  Save,
  UserRound,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  answerText,
  blank,
  correctText,
  fmt,
  grade,
  groupHeads,
  items,
  sc,
  sum,
  titles,
  totalOf,
  totals,
  type Result,
} from "./exam";
import { plain } from "./calc";
import { Diagram, Editor, Lines, Preview, Sec, Text } from "./math";
import cover from "./assets/cover.jpg";
import mobile from "./assets/mobile.jpg";

type Row = { id: number; result: Result };
const N = items.length;
const EPS = 1e-6;
const first = (g: number) => items.findIndex((q) => q.g === g);

function stats(r: Result) {
  let correct = 0,
    empty = 0,
    partial = 0,
    wrong = 0;
  items.forEach((q, i) => {
    const s = sum(r.scores[i]);
    if (!r.answers[i].some((v) => v.trim())) empty++;
    else if (Math.abs(s - q.m) < EPS) correct++;
    else if (s > EPS) partial++;
    else wrong++;
  });
  return { correct, empty, partial, wrong };
}

function report(r: Result) {
  const st = stats(r);
  const lines = [
    `الرياضيات — الصف الثامن`,
    `اسم الطالب: ${r.name}`,
    `الدرجة: ${r.total} / 100 · ${r.total}%`,
    `صحيحة: ${st.correct}، جزئية: ${st.partial}، غير صحيحة: ${st.wrong}، دون إجابة: ${st.empty}`,
    ...titles.map(
      (s, j) =>
        `${s}: ${sc(sum(r.scores.filter((_, i) => items[i].g === j).flat()))} / ${sc(totals[j])}`,
    ),
    ...items.map((q, i) =>
      [
        `${titles[q.g]} · ${q.sec}`,
        plain(q.ctx ?? ""),
        plain(q.q),
        `إجابة الطالب:\n${plain(answerText(q, r.answers[i]))}`,
        `الإجابة الصحيحة / الحل: ${plain(correctText(q))}`,
        q.kind === "calc" || q.kind === "fill" ? `الحل: ${plain(q.sol)}` : `التوضيح: ${plain(q.sol)}`,
        "معايير التصحيح: " +
          q.crit.map((c, j) => `${plain(c.t)} ${fmt(r.scores[i][j])}/${fmt(c.w)}`).join("، "),
        `الدرجة: ${sc(sum(r.scores[i]))} / ${sc(q.m)}`,
      ]
        .filter(Boolean)
        .join("\n"),
    ),
  ].join("\n\n");
  const url = URL.createObjectURL(new Blob(["\ufeff", lines], { type: "text/plain;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `نتيجة-${r.name.replace(/[^\p{L}\d ]/gu, "").trim() || "طالب"}.txt`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

function Footer() {
  return (
    <footer>
      <strong>المهندس سومر شاهين</strong>
      <span className="sep" />
      <a href="tel:0930215022">
        <Phone size={17} />
        0930215022
      </a>
      <a aria-label="واتساب" href="https://wa.me/963930215022" target="_blank" rel="noreferrer">
        <svg width="25" height="25" viewBox="0 0 24 24" fill="#2faa72">
          <path
            fillRule="evenodd"
            d="M12 1a11 11 0 0 0-9.5 16.54L1 23l5.64-1.48A11 11 0 1 0 12 1Zm0 2a9 9 0 1 1-4.95 16.52l-3.27.86.87-3.2A9 9 0 0 1 12 3Zm-3.5 4c-.45 0-1.8 1.1-1.8 2.8 0 2 2.9 6.1 6.65 7.2 2.45.86 3.96-.55 4.1-1.52.15-.85.08-1.06-.28-1.23l-2.28-1.09c-.39-.18-.57-.13-.8.2l-.98 1.14c-.28.31-.63.17-.98 0a8 8 0 0 1-3.09-2.83c-.2-.36-.07-.5.1-.68l.78-1c.14-.26.07-.49-.01-.7L9.09 7.3C8.96 7 8.75 7 8.5 7Z"
          />
        </svg>
      </a>
    </footer>
  );
}

const loadRows = (): Row[] => {
  try {
    const v = JSON.parse(localStorage.getItem("math8_attempts") || "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};

export default function App() {
  const [view, V] = useState<"home" | "login" | "exam" | "result" | "teacher">("home");
  const [name, setName] = useState("");
  const [muted, setMuted] = useState(false);
  const [answers, setAnswers] = useState<string[][]>(blank);
  const [idx, setIdx] = useState(0);
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");
  const [rows, setRows] = useState<Row[]>(loadRows);
  const [result, setResult] = useState<Result | null>(null);
  const [rid, setRid] = useState(0);
  const [tab, setTab] = useState("list");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setMuted(localStorage.getItem("mute") === "1");
    try {
      const d = JSON.parse(localStorage.getItem("math8") || "null");
      const ok =
        d &&
        typeof d.name === "string" &&
        Array.isArray(d.answers) &&
        d.answers.length === N &&
        d.answers.every((a: unknown, i: number) => Array.isArray(a) && a.length === items[i].fields.length);
      if (ok) {
        setAnswers(d.answers);
        setName(d.name);
        setIdx(Math.min(Math.max(0, Number(d.idx) || 0), N - 1));
        V("exam");
      } else if (d) localStorage.removeItem("math8");
    } catch {
      localStorage.removeItem("math8");
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready && view === "exam") localStorage.setItem("math8", JSON.stringify({ answers, name, idx }));
  }, [answers, name, idx, view, ready]);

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
    } catch {
      /* audio unavailable */
    }
  };

  function home() {
    V("home");
    setPass("");
    setResult(null);
    setRid(0);
    setTab("list");
    setName("");
    setIdx(0);
    setAnswers(blank());
    setError("");
    window.scrollTo(0, 0);
  }
  function submit() {
    const scores = grade(answers);
    const r: Result = { name, answers, scores, total: totalOf(scores) };
    const all = loadRows();
    const id = all.reduce((m, x) => Math.max(m, x.id), 0) + 1;
    const next = [...all, { id, result: r }];
    localStorage.setItem("math8_attempts", JSON.stringify(next));
    setRows(next);
    localStorage.removeItem("math8");
    setResult(r);
    V("result");
    sound(true);
    window.scrollTo(0, 0);
  }
  function saveReview() {
    if (!result) return;
    const next = rows.map((x) => (x.id === rid ? { id: rid, result } : x));
    localStorage.setItem("math8_attempts", JSON.stringify(next));
    setRows(next);
    setError("");
    setTab("list");
    setResult(null);
    window.scrollTo(0, 0);
  }

  const login = view === "login";
  const teacher = view === "teacher";
  const exam = view === "exam";
  const done = answers.map((a) => a.every((v) => !!v.trim()));
  const go = (i: number) => {
    setIdx(i);
    window.scrollTo(0, 0);
  };
  const reviewing = teacher && tab === "review";
  const showCards = view === "result" || (teacher && tab !== "list" && (tab !== "review" || !!result)) || exam;
  const showKey = tab === "key";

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
              <button
                onClick={() => {
                  V("login");
                  setError("");
                }}
              >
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
                setMuted(!muted);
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
                  if (pass === "somer173") {
                    setRows(loadRows());
                    V("teacher");
                    setTab("list");
                    setError("");
                    window.scrollTo(0, 0);
                  } else setError("كلمة المرور غير صحيحة");
                  return;
                }
                if (!name.trim()) {
                  setError("أدخل اسم الطالب");
                  return;
                }
                setName(name.trim());
                setAnswers(blank());
                setIdx(0);
                sound();
                V("exam");
                setError("");
                window.scrollTo(0, 0);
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
                    <em>الرياضيات</em>
                  </>
                )}
              </h1>
              {!login && (
                <div className="facts">
                  <span>
                    <ClipboardList />
                    {titles.length} أقسام رئيسية
                  </span>
                  <span className="sep" />
                  <span>
                    <Layers />
                    {N} فرعًا
                  </span>
                  <span className="sep" />
                  <span>
                    <Award />
                    100 درجة
                  </span>
                </div>
              )}
              <label htmlFor="name">{login ? "كلمة المرور" : "اسم الطالب"}</label>
              <div className="input">
                {login ? <LockKeyhole /> : <UserRound />}
                <input
                  key={view}
                  id="name"
                  maxLength={90}
                  autoComplete={login ? "current-password" : "off"}
                  type={login ? "password" : "text"}
                  placeholder={login ? "أدخل كلمة المرور" : "أدخل اسمك الكامل"}
                  value={login ? pass : name}
                  onChange={(e) => (login ? setPass : setName)(e.target.value)}
                />
              </div>
              <button className="primary" type="submit">
                {login ? "تسجيل الدخول" : "ابدأ الاختبار"}
                <ArrowLeft />
              </button>
              {error && <p role="alert">{error}</p>}
            </form>
            <div className="art" style={{ "--cover": `url(${cover})`, "--mob": `url(${mobile})` } as CSSProperties} />
          </div>
        </main>
      ) : (
        <main className="workspace">
          {exam && (
            <div className="paper navigation">
              <div className="line">
                <strong>{name}</strong>
                <span>
                  تمت الإجابة عن {done.filter(Boolean).length} من {N}
                </span>
              </div>
              <nav>
                {titles.map((s, j) => (
                  <button key={s} aria-pressed={items[idx].g === j} onClick={() => go(first(j))}>
                    {s} · {fmt(totals[j])} درجة
                  </button>
                ))}
              </nav>
              <div className="numbers">
                {items.map(
                  (q, i) =>
                    q.g === items[idx].g && (
                      <button
                        key={i}
                        dir="ltr"
                                                className={done[i] ? "done" : ""}
                        aria-pressed={idx === i}
                        onClick={() => go(i)}
                      >
                        {done[i] && <Check size={13} />}
                        {q.tag}
                      </button>
                    ),
                )}
              </div>
            </div>
          )}

          {teacher && (
            <div className="paper">
              <h2>منطقة المعلم</h2>
              <div className="tools">
                {[
                  ["المحاولات", "list"],
                  ["الاختبار", "paper"],
                  ["سلّم التصحيح", "key"],
                ].map(([l, t]) => (
                  <button
                    key={t}
                    aria-pressed={tab === t || (t === "list" && reviewing)}
                    onClick={() => {
                      setTab(t);
                      setResult(null);
                    }}
                  >
                    {l}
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
                            setResult(structuredClone(row.result));
                            setRid(row.id);
                            setTab("review");
                          }}
                        >
                          {row.result.name}
                          <b dir="ltr">{row.result.total} / 100</b>
                        </button>
                      ))}
                  <p className="mark">السجلات محفوظة على هذا الجهاز وهذا المتصفح.</p>
                </>
              ) : (
                <>
                  <h2>الرياضيات — الصف الثامن</h2>
                  {reviewing && result && (
                    <p>
                      الطالب: <strong>{result.name}</strong> · المجموع{" "}
                      <b dir="ltr">{result.total} / 100</b>
                    </p>
                  )}
                  المجموع: {titles.map((s, j) => `${s} ${fmt(totals[j])}`).join(" + ")} = 100 درجة
                  {(showKey || reviewing) && (
                    <p>
                      الدرجات الأصلية في الصورة من 600 (أولاً 100، ثانياً 300، ثالثاً 200) وقد وُزّعت على 100 بنسبة ثابتة
                      (÷ 6) للحفاظ على الأهمية النسبية لكل سؤال. التصحيح آلي أولي؛ البراهين والصياغات المكتوبة تحتاج
                      مراجعة المعلم، ويمكنه تعديل درجة كل معيار ثم حفظ التعديلات.
                    </p>
                  )}
                </>
              )}
            </div>
          )}

          {view === "result" && result && (
            <div className="paper">
              <h1>نتيجة الاختبار</h1>
              <h2>{result.name}</h2>
              <p className="score" dir="ltr">
                {result.total} / 100 · {result.total}%
              </p>
              <div className="stats">
                {(() => {
                  const s = stats(result);
                  return (
                    <>
                      <span>صحيحة: {s.correct}</span>
                      <span>جزئية: {s.partial}</span>
                      <span>غير صحيحة: {s.wrong}</span>
                      <span>دون إجابة: {s.empty}</span>
                    </>
                  );
                })()}
              </div>
              <div className="tools">
                <button onClick={() => report(result)}>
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

          {showCards &&
            items.map((q, i) => {
              if (exam && i !== idx) return null;
              const firstOfGroup = items[i - 1]?.g !== q.g;
              const r = result;
              return (
                <article key={i} className="paper">
                  {!exam && firstOfGroup && (
                    <h2>
                      {titles[q.g]} · {groupHeads[q.g]} ·{" "}
                      {r && `${sc(sum(r.scores.filter((_, j) => items[j].g === q.g).flat()))} من `}
                      {fmt(totals[q.g])} درجة
                    </h2>
                  )}
                  <div className="line">
                    <b>
                      {titles[q.g]} · <Sec s={q.sec} />
                    </b>
                    <span>
                      {r && `${sc(sum(r.scores[i]))} من `}
                      {fmt(q.m)} درجة {exam && (done[i] ? "· مجاب" : "· غير مكتمل")}
                    </span>
                  </div>
                  {teacher && <p className="src">المرجع: {q.src}</p>}
                  {(exam || items[i - 1]?.ctx !== q.ctx) && (q.ctx || q.fig) && (
                    <div className="intro">
                      <div>{q.ctx && <Lines s={q.ctx} />}</div>
                      {q.fig && <Diagram fig={q.fig} />}
                    </div>
                  )}
                  <h3>
                    <Text s={q.q} />
                  </h3>
                  {exam ? (
                    <Editor
                      key={i}
                      q={q}
                      a={answers[i]}
                      change={(v) => setAnswers(answers.map((x, j) => (j === i ? v : x)))}
                    />
                  ) : (
                    <>
                      {q.choices && (
                        <div className="options">
                          {q.choices.map((s, j) => (
                            <span key={j} dir="ltr">
                              {"ABCD"[j]}) <Text s={s} />
                            </span>
                          ))}
                        </div>
                      )}
                      {r && (
                        <div className="given">
                          <b>إجابة الطالب</b>
                          {q.kind === "calc" ? (
                            r.answers[i].map((s, j) => (
                              <div key={j}>
                                <Text s={q.fields[j]} /> : <Preview s={s || "—"} />
                              </div>
                            ))
                          ) : (
                            <div
                              dir={q.kind === "mcq" ? "ltr" : undefined}
                              style={{ whiteSpace: "pre-wrap", textAlign: q.kind === "mcq" ? "right" : undefined }}
                            >
                              <Text s={answerText(q, r.answers[i])} />
                            </div>
                          )}
                        </div>
                      )}
                      {(r || showKey) && (
                        <div className="solution">
                          {q.kind !== "calc" && (
                            <div className="ln">
                              <strong>الإجابة الصحيحة: </strong>
                              <bdi dir={q.kind === "mcq" ? "ltr" : undefined}>
                                <Text s={correctText(q)} />
                              </bdi>
                            </div>
                          )}
                          <strong>{q.kind === "calc" ? "الحل" : "التوضيح"}</strong>
                          <Lines s={q.sol} />
                          {q.crit.map((c, j) => (
                            <div key={j} className="crit">
                              <span>
                                <Text s={c.t} />
                              </span>
                              <span>
                                {r &&
                                  (reviewing ? (
                                    <select
                                      value={r.scores[i][j]}
                                      onChange={(e) => {
                                        const scores = structuredClone(r.scores);
                                        scores[i][j] = +e.target.value;
                                        setResult({ ...r, scores, total: totalOf(scores) });
                                      }}
                                    >
                                      {Array.from(new Set([0, c.w / 2, c.w, r.scores[i][j]]))
                                        .sort((x, y) => x - y)
                                        .map((n) => (
                                          <option key={n} value={n}>
                                            {fmt(n)}
                                          </option>
                                        ))}
                                    </select>
                                  ) : (
                                    fmt(r.scores[i][j])
                                  ))}{" "}
                                {r ? "من" : ""} {fmt(c.w)}
                              </span>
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
              <button disabled={!idx} onClick={() => go(idx - 1)}>
                <ArrowRight />
                السابق
              </button>
              {idx < N - 1 && (
                <button className="primary" onClick={() => go(idx + 1)}>
                  التالي
                  <ArrowLeft />
                </button>
              )}
              <button className="dark" onClick={submit}>
                تسليم الاختبار
              </button>
            </div>
          )}
          {reviewing && result && (
            <button className="primary" onClick={saveReview}>
              <Save />
              حفظ التعديلات
            </button>
          )}
        </main>
      )}
      <Footer />
    </>
  );
}
