"use client";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  GraduationCap,
  UserRound,
  Volume2,
  VolumeX,
  LockKeyhole,
  Phone,
  ClipboardList,
  Award,
  Layers,
  Info,
  Printer,
  Download,
  Check,
  Save,
  House,
} from "lucide-react";
import { groups, items, Key, Result, titles, totals } from "./exam";
import { Diagram, Editor, Preview, Text } from "./math";
const blank = () => items.map((q) => q.fields.map(() => ""));
const sum = (a: number[]) => a.reduce((s, x) => s + x, 0);
const letters = "أبجد";
type Row = { id: number; result: Result };
const label = (i: number) =>
  `${titles[items[i].main]} · ${i - items.findIndex((x) => x.main === items[i].main) + 1}`;
function answer(a: string[], i: number) {
  return items[i].choices
    ? items[i].choices![Number.parseInt(a[0])] || "—"
    : a.map((s, j) => items[i].fields[j] + ": " + (s || "—")).join("، ");
}
function Summary({ r }: { r: Result }) {
  const correct = r.scores.filter((s, i) => sum(s) === items[i].m).length,
    empty = r.answers.filter((a) => !a.some((s) => s.trim())).length;
  return (
    <>
      <h1>نتيجة الاختبار</h1>
      <h2>{r.name}</h2>
      <h2 dir="ltr">
        {r.total} / 100 · {r.total}%
      </h2>
      <p>
        صحيحة: {correct}　 غير صحيحة أو جزئية: {31 - empty - correct}　 دون
        إجابة: {empty}
      </p>
      <small>
        التصحيح آلي. يمكن للمعلم مراجعة الحلول الكتابية وتعديل درجاتها.
      </small>
    </>
  );
}
function report(r: Result, keys: Key[]) {
  const correct = r.scores.filter((s, i) => sum(s) === items[i].m).length,
    empty = r.answers.filter((a) => !a.some((s) => s.trim())).length;
  const text = [
    `الرياضيات — الصف الثامن\n${r.name}\n${r.total}/100 · ${r.total}%\nصحيحة: ${correct}، غير صحيحة أو جزئية: ${31 - empty - correct}، دون إجابة: ${empty}`,
    ...titles.map(
      (s, j) =>
        s +
        ": " +
        sum(r.scores.filter((_, i) => items[i].main === j).flat()) +
        "/" +
        totals[j],
    ),
    ...items.map((q, i) =>
      [
        label(i),
        groups[q.g],
        q.t,
        answer(r.answers[i], i),
        keys[i].solution,
        keys[i].criteria
          .map((c, j) => `${c}: ${r.scores[i][j]}/${keys[i].weights[j]}`)
          .join("، "),
        `${sum(r.scores[i])}/${q.m}`,
      ].join("\n"),
    ),
  ]
    .join("\n\n")
    .replaceAll("@", "");
  const url = URL.createObjectURL(
    new Blob(["\ufeff", text], { type: "text/plain;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = `نتيجة-${r.name.replace(/[^\p{L}\d ]/gu, "")}.txt`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 500);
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
    [busy, B] = useState(false),
    [keys, K] = useState<Key[]>([]),
    [rows, R] = useState<Row[]>([]),
    [result, S] = useState<Result | null>(null),
    [id, D] = useState(0),
    [tab, T] = useState("list");
  useEffect(() => {
    M(localStorage.mute === "1");
    if (localStorage.math8) {
      try {
        const d = JSON.parse(localStorage.math8);
        A(d.answers);
        N(d.name);
        I(d.idx);
        V("exam");
      } catch {
        localStorage.removeItem("math8");
      }
    }
  }, []);
  useEffect(() => {
    if (view === "exam")
      localStorage.math8 = JSON.stringify({ answers, name, idx });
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
    window.scrollTo(0, 0);
  }
  async function send(teacher: boolean, save = false) {
    B(true);
    E("");
    try {
      const res = await fetch("/api/exam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          teacher
            ? {
                teacher,
                password: pass,
                ...(save ? { id, scores: result?.scores } : {}),
              }
            : { answers, name },
        ),
      });
      if (!res.ok) {
        E(
          res.status === 403
            ? "كلمة المرور غير صحيحة"
            : "تعذّر الحفظ، حاول مجدداً",
        );
        return;
      }
      const data = await res.json();
      K(data.keys);
      if (teacher) {
        R(data.rows);
        V("teacher");
        T("list");
        S(null);
      } else {
        S(data.result);
        localStorage.removeItem("math8");
        V("result");
        sound(true);
      }
      window.scrollTo(0, 0);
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
  const go = (i: number) => {
    I(i);
    window.scrollTo(0, 0);
  };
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
              <button onClick={() => V("login")}>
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
                localStorage.mute = muted ? "0" : "1";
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
                    <ClipboardList />3 أسئلة رئيسية
                  </span>
                  <i />
                  <span>
                    <Layers />
                    31 فرعًا
                  </span>
                  <i />
                  <span>
                    <Award />
                    100 درجة
                  </span>
                </div>
              )}
              <label htmlFor="name">
                {login ? "كلمة المرور" : "اسم الطالب"}
              </label>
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
                  جميع الأسئلة والفروع إلزامية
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
                <span>تمت الإجابة عن {done.filter(Boolean).length} من 31</span>
              </div>
              <nav>
                {titles.map((s, j) => (
                  <button
                    key={s}
                    aria-pressed={items[idx].main === j}
                    onClick={() => go(items.findIndex((q) => q.main === j))}
                  >
                    {s} · {totals[j]} درجة
                  </button>
                ))}
              </nav>
              <div className="numbers">
                {items.map(
                  (q, i) =>
                    q.main === items[idx].main && (
                      <button
                        key={i}
                        className={done[i] ? "done" : ""}
                        aria-pressed={idx === i}
                        onClick={() => go(i)}
                      >
                        {done[i] && <Check size={13} />}
                        {label(i).split(" · ")[1]}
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
                {["المحاولات", "الاختبار", "سلّم التصحيح"].map((s, j) => (
                  <button
                    key={j}
                    aria-pressed={tab === ["list", "paper", "key"][j]}
                    onClick={() => {
                      T(["list", "paper", "key"][j]);
                      S(null);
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
                          <b dir="ltr">{row.result.total} / 100</b>
                        </button>
                      ))}
                </>
              ) : (
                <>
                  <h2>اختبار الرياضيات — الصف الثامن</h2>جميع الأسئلة إلزامية ·
                  المجموع: 20 + 40 + 40 = 100 درجة
                  {tab === "key" && (
                    <p>
                      المرجع: الصفحتان 1 و2 (مكررتان في 4 و5). الأصل: 70 و30
                      للمجموعتين الأوليين، و75 لكل تمرين و100 لكل مسألة. التوزيع
                      أدناه بعد إعادة الوزن. تُجمع درجات المعايير المتحققة فقط.
                      تُقبل الصيغ المتكافئة، وتُمنح نصف درجة معيار النتيجة للقيمة
                      الصحيحة بغير الصيغة المطلوبة في الكسر الثاني والقوتين.
                      راجع البراهين والصياغات البديلة يدويًا قبل اعتماد النتيجة.
                    </p>
                  )}
                </>
              )}
            </div>
          )}
          {result && (
            <div className="paper">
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
                first = items[i - 1]?.main !== q.main;
              return (
                <article key={i} className="paper">
                  {!exam && first && (
                    <h2>
                      {titles[q.main]} ·{" "}
                      {result &&
                        `${sum(result.scores.filter((_, j) => items[j].main === q.main).flat())} من `}
                      {totals[q.main]} درجة
                    </h2>
                  )}
                  <div className="line">
                    <b>
                      {label(i)} {teacher && `· صفحة ${q.page}`}
                    </b>
                    <span>
                      {result && `${sum(result.scores[i])} من `}
                      {q.m} {q.m === 2 ? "درجة" : "درجات"}{" "}
                      {exam && (done[i] ? "· مجاب" : "· غير مكتمل")}
                    </span>
                  </div>
                  {(exam || items[i - 1]?.g !== q.g) && (
                    <div className="intro">
                      <div>
                        <Text s={groups[q.g]} />
                      </div>
                      <Diagram g={q.g} />
                    </div>
                  )}
                  <h3>
                    <Text s={q.t} />
                  </h3>
                  {exam ? (
                    <Editor
                      i={i}
                      a={answers[i]}
                      change={(v) =>
                        A(answers.map((x, j) => (j === i ? v : x)))
                      }
                    />
                  ) : (
                    <>
                      {q.choices && (
                        <div className="options">
                          {q.choices.map((s, j) => (
                            <span key={j}>
                              {letters[j]}) <Text s={s} />
                            </span>
                          ))}
                        </div>
                      )}
                      {result && (
                        <div className="given">
                          <b>إجابة الطالب</b>
                          {q.choices ? (
                            <Text s={answer(result.answers[i], i)} />
                          ) : (
                            result.answers[i].map((s, j) => (
                              <div key={j}>
                                <Text s={q.fields[j]} /> :{" "}
                                <Preview s={s || "—"} />
                              </div>
                            ))
                          )}
                        </div>
                      )}
                      {(result || tab === "key") && (
                        <div className="solution">
                          <strong>الحل</strong> <Text s={key.solution} />
                          {key.criteria.map((c, j) => (
                            <div key={j}>
                              {c}:{" "}
                              {result &&
                                (teacher ? (
                                  <select
                                    value={result.scores[i][j]}
                                    onChange={(e) => {
                                      const scores = structuredClone(
                                        result.scores,
                                      );
                                      scores[i][j] = +e.target.value;
                                      S({
                                        ...result,
                                        scores,
                                        total: sum(scores.flat()),
                                      });
                                    }}
                                  >
                                    {Array.from(
                                      { length: key.weights[j] + 1 },
                                      (_, n) => (
                                        <option key={n}>{n}</option>
                                      ),
                                    )}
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
              {idx < 30 && (
                <button
                  className="primary"
                  disabled={busy}
                  onClick={() => go(idx + 1)}
                >
                  التالي
                  <ArrowLeft />
                </button>
              )}
              <button
                disabled={busy}
                className="dark"
                onClick={() => send(false)}
              >
                تسليم الاختبار
              </button>
            </div>
          )}
          {teacher && result && (
            <button
              className="primary"
              disabled={busy}
              onClick={() => send(true, true)}
            >
              <Save />
              حفظ المراجعة
            </button>
          )}
          {error && <p role="alert">{error}</p>}
        </main>
      )}
      <Footer />
    </>
  );
}
