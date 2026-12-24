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
import { Editor, Lines, Preview, Text, answered } from "./math";
import { Figure } from "./figures";
import {
  SEP,
  titles,
  type PubField,
  type PubQ,
  type QKey,
  type Result,
} from "@/lib/types";

type Row = { id: number; result: Result };
const sum = (a: number[]) => a.reduce((s, x) => s + x, 0);

function plain(s: string) {
  return s
    .replace(/@/g, "")
    .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, "($1)/($2)")
    .replace(/\\sqrt\{([^{}]*)\}/g, "√($1)")
    .replace(/\\widehat\{([^{}]*)\}/g, "∠$1")
    .replace(/\\overrightarrow\{([^{}]*)\}/g, "$1→")
    .replace(/\\left|\\right/g, "")
    .replace(/\^\{([^{}]*)\}/g, "^($1)")
    .replace(/\\times/g, "×")
    .replace(/\\div/g, "÷")
    .replace(/\\cdot/g, "·")
    .replace(/\\parallel/g, "∥")
    .replace(/\\perp/g, "⊥")
    .replace(/\\approx/g, "≈")
    .replace(/\\leftrightarrow/g, "↔")
    .replace(/\\in/g, "∈")
    .replace(/\\le(?![a-z])/g, "≤")
    .replace(/\\mathrm\{([^{}]*)\}/g, "$1")
    .replace(/\\circ/g, "°")
    .replace(/\\[,;! ]/g, " ")
    .replace(/\\([a-zA-Z]+)/g, "$1")
    .replace(/[{}]/g, "");
}

function ansText(f: PubField, v: string) {
  if (f.k === "choice" || f.k === "select")
    return f.o?.[Number.parseInt(v)] ? plain(f.o[Number.parseInt(v)]) : "—";
  if (f.k === "proof")
    return (
      v
        .split(SEP)
        .map((s, k) => `${(f.p ?? ["الخطوات", "التعليل", "الاستنتاج"])[k] ?? ""}: ${s || "—"}`)
        .join(" | ") || "—"
    );
  return v || "—";
}

function Summary({ r, qs, keys }: { r: Result; qs: PubQ[]; keys: QKey[] }) {
  const c = counts(r, qs, keys);
  return (
    <>
      <h1>نتيجة الاختبار</h1>
      <h2>{r.name}</h2>
      <h2>
        <bdi dir="ltr">
          {r.total} / 100 · {r.total}%
        </bdi>
      </h2>
      <p>
        فروع صحيحة: {c.ok}　 خاطئة أو جزئية: {c.bad}　 دون إجابة: {c.empty}
      </p>
      <p>
        {titles[0]}: {secScore(r, qs, 0)} من {secMax(qs, 0)}　 {titles[1]}:{" "}
        {secScore(r, qs, 1)} من {secMax(qs, 1)}
      </p>
      <small>
        التصحيح آلي. يمكن للمعلم مراجعة الحلول الكتابية وتعديل درجاتها.
      </small>
    </>
  );
}
function counts(r: Result, qs: PubQ[], keys: QKey[]) {
  let ok = 0,
    bad = 0,
    empty = 0;
  qs.forEach((q, i) =>
    q.fields.forEach((f, j) => {
      if (!answered(f, r.answers[i][j])) empty++;
      else if (r.scores[i][j] === keys[i].keys[j].w) ok++;
      else bad++;
    }),
  );
  return { ok, bad, empty };
}
const secScore = (r: Result, qs: PubQ[], s: number) =>
  sum(r.scores.filter((_, i) => qs[i].sec === s).flat());
const secMax = (qs: PubQ[], s: number) =>
  sum(qs.filter((q) => q.sec === s).map((q) => q.m));

function report(r: Result, qs: PubQ[], keys: QKey[]) {
  const c = counts(r, qs, keys);
  const first = (s: number) => qs.findIndex((q) => q.sec === s);
  const out: string[] = [
    `الرياضيات — الصف الثامن\nاسم الطالب: ${r.name}\nالعلامة النهائية: ${r.total}/100\nالنسبة: ${r.total}%\nفروع صحيحة: ${c.ok}، خاطئة أو جزئية: ${c.bad}، دون إجابة: ${c.empty}`,
    ...titles.map((t, s) => `${t}: ${secScore(r, qs, s)}/${secMax(qs, s)}`),
  ];
  qs.forEach((q, i) => {
    const lines = [
      `=== ${titles[q.sec]} · سؤال ${i - first(q.sec) + 1} — ${sum(r.scores[i])}/${q.m} ===`,
    ];
    if (q.intro) lines.push(plain(q.intro));
    q.fields.forEach((f, j) => {
      const k = keys[i].keys[j];
      lines.push(
        `- ${plain(f.l)}`,
        `  إجابة الطالب: ${ansText(f, r.answers[i][j])}`,
        `  الإجابة الصحيحة: ${plain(k.ans)}`,
        `  الشرح: ${plain(k.sol).replace(/\n/g, " ")}`,
        `  العلامة: ${r.scores[i][j]}/${k.w}`,
      );
    });
    out.push(lines.join("\n"));
  });
  const text = out.join("\n\n");
  const url = URL.createObjectURL(
    new Blob(["\ufeff", text], { type: "text/plain;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = `نتيجة-${r.name.replace(/[^\p{L}\d ]/gu, "").trim().replace(/ +/g, "-")}.txt`;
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

function Given({ f, v }: { f: PubField; v: string }) {
  if (f.k === "choice" || f.k === "select")
    return v !== "" && f.o?.[Number.parseInt(v)] ? (
      <Text s={f.o[Number.parseInt(v)]} />
    ) : (
      <>—</>
    );
  if (f.k === "proof") {
    const labels = f.p ?? ["خطوات الإثبات", "التعليل", "الاستنتاج"];
    const p = v.split(SEP);
    return (
      <>
        {labels.map((l, k) => (
          <div key={k}>
            <small>{l}</small>
            <Preview s={p[k]?.trim() ? p[k] : "—"} />
          </div>
        ))}
      </>
    );
  }
  return <Preview s={v || "—"} />;
}

function Review({
  q,
  i,
  k,
  ans,
  sc,
  edit,
  source,
  label,
}: {
  q: PubQ;
  i: number;
  k: QKey;
  ans?: string[];
  sc?: number[];
  edit?: (j: number, v: number) => void;
  source?: boolean;
  label: string;
}) {
  return (
    <>
      <div className="line">
        <b>{label}</b>
        <span>
          {sc && `${sum(sc)} من `}
          {q.m} درجات
        </span>
      </div>
      {(q.intro || q.fig) && (
        <div className={`intro${q.intro ? "" : " solo"}`}>
          {q.intro && (
            <div>
              <Text s={q.intro} />
            </div>
          )}
          <Figure id={q.fig} />
        </div>
      )}
      {source && (
        <div className="given">
          <b>
            مصدر السؤال · {k.origin === "book" ? "من الكتاب" : "من إعداد المنصة"}
          </b>
          <Text s={k.src} />
        </div>
      )}
      {q.fields.map((f, j) => (
        <div className="rv" key={`${i}-${j}`}>
          <h3>
            <Text s={f.l} />
          </h3>
          {f.o && !ans && (
            <div className="options">
              {f.o.map((s, o) => (
                <span key={o}>
                  {"أبجد"[o]}) <Text s={s} />
                </span>
              ))}
            </div>
          )}
          {ans && (
            <div className="given">
              <b>إجابة الطالب</b>
              <Given f={f} v={ans[j]} />
            </div>
          )}
          <div className="solution">
            <strong>الإجابة الصحيحة:</strong> <Text s={k.keys[j].ans} />
            <div>
              <strong>الحل:</strong>
              <Lines s={k.keys[j].sol} />
            </div>
            <div>
              <strong>معيار التصحيح:</strong> <Text s={k.keys[j].crit} />
            </div>
            <div>
              {sc ? (
                edit ? (
                  <>
                    العلامة:{" "}
                    <select
                      value={sc[j]}
                      onChange={(e) => edit(j, +e.target.value)}
                    >
                      {Array.from({ length: k.keys[j].w + 1 }, (_, n) => (
                        <option key={n}>{n}</option>
                      ))}
                    </select>{" "}
                    من {k.keys[j].w}
                  </>
                ) : (
                  <>
                    العلامة: {sc[j]} من {k.keys[j].w}
                  </>
                )
              ) : (
                <>العلامة: {k.keys[j].w}</>
              )}
            </div>
          </div>
        </div>
      ))}
    </>
  );
}

export default function Page() {
  const [qs, setQs] = useState<PubQ[]>([]),
    [view, V] = useState("home"),
    [name, N] = useState(""),
    [muted, M] = useState(false),
    [answers, A] = useState<string[][]>([]),
    [idx, I] = useState(0),
    [pass, P] = useState(""),
    [error, E] = useState(""),
    [busy, B] = useState(false),
    [keys, K] = useState<QKey[]>([]),
    [rows, R] = useState<Row[]>([]),
    [result, S] = useState<Result | null>(null),
    [id, D] = useState(0),
    [tab, T] = useState("list");

  const blank = (list: PubQ[]) => list.map((q) => q.fields.map(() => ""));

  useEffect(() => {
    fetch("/api/questions")
      .then((r) => r.json())
      .then((d: { questions: PubQ[] }) => {
        M(localStorage.mute === "1");
        setQs(d.questions);
        A(blank(d.questions));
        try {
          const raw = localStorage.getItem("math8x");
          if (!raw) return;
          const s = JSON.parse(raw);
          const ok =
            Array.isArray(s.answers) &&
            s.answers.length === d.questions.length &&
            d.questions.every(
              (q, i) =>
                Array.isArray(s.answers[i]) &&
                s.answers[i].length === q.fields.length,
            );
          if (!ok || typeof s.name !== "string") throw 0;
          A(s.answers);
          N(s.name);
          I(Math.min(Math.max(0, Number(s.idx) || 0), d.questions.length - 1));
          V("exam");
        } catch {
          localStorage.removeItem("math8x");
        }
      })
      .catch(() => E("تعذّر تحميل الأسئلة، أعد تحميل الصفحة"));
  }, []);
  useEffect(() => {
    if (view === "exam")
      localStorage.setItem("math8x", JSON.stringify({ answers, name, idx }));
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
    A(blank(qs));
    E("");
    window.scrollTo(0, 0);
  }
  async function submit() {
    B(true);
    E("");
    try {
      const res = await fetch("/api/exam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers, name }),
      });
      if (!res.ok) {
        E("تعذّر الحفظ، حاول مجدداً");
        return;
      }
      const data = await res.json();
      K(data.keys);
      S(data.result);
      localStorage.removeItem("math8x");
      V("result");
      sound(true);
      window.scrollTo(0, 0);
    } catch {
      E("تعذّر الاتصال بالخادم، حاول مجدداً");
    } finally {
      B(false);
    }
  }
  async function teacherCall(save = false) {
    B(true);
    E("");
    try {
      const res = await fetch("/api/teacher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password: pass,
          ...(save ? { id, scores: result?.scores } : {}),
        }),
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
      R(data.rows);
      V("teacher");
      T("list");
      S(null);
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
  const loaded = qs.length > 0;
  const first = (s: number) => qs.findIndex((q) => q.sec === s);
  const num = (i: number) => i - first(qs[i].sec) + 1;
  const label = (i: number) => `${titles[qs[i].sec]} · ${num(i)}`;
  const totalBranches = qs.reduce((s, q) => s + q.fields.length, 0);
  const done = qs.map((q, i) =>
    q.fields.every((f, j) => answered(f, answers[i]?.[j] ?? "")),
  );
  const doneBranches = qs.reduce(
    (s, q, i) =>
      s + q.fields.filter((f, j) => answered(f, answers[i]?.[j] ?? "")).length,
    0,
  );
  const go = (i: number) => {
    I(i);
    window.scrollTo(0, 0);
  };
  const cur = qs[idx];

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
                  teacherCall();
                  return;
                }
                if (!loaded) {
                  E("جارٍ تحميل الأسئلة، حاول بعد لحظات");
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
                    <ClipboardList />
                    {qs.length || 20} سؤالًا
                  </span>
                  <i />
                  <span>
                    <Layers />
                    {totalBranches || "—"} فرعًا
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
                  autoComplete="off"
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
          {exam && cur && (
            <div className="paper navigation">
              <div className="line">
                <strong>{name}</strong>
                <span>
                  تمت الإجابة عن {doneBranches} من {totalBranches} فرعًا
                </span>
              </div>
              <nav>
                {titles.map((s, j) => (
                  <button
                    key={s}
                    aria-pressed={cur.sec === j}
                    onClick={() => go(first(j))}
                  >
                    {s} · {secMax(qs, j)} درجة
                  </button>
                ))}
              </nav>
              <div className="numbers">
                {qs.map(
                  (q, i) =>
                    q.sec === cur.sec && (
                      <button
                        key={i}
                        className={done[i] ? "done" : ""}
                        aria-pressed={idx === i}
                        aria-label={`${label(i)}${done[i] ? " (مجاب)" : ""}`}
                        onClick={() => go(i)}
                      >
                        {done[i] && <Check size={13} />}
                        {num(i)}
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
                {["المحاولات", "الأسئلة والإجابات"].map((s, j) => (
                  <button
                    key={j}
                    aria-pressed={tab === ["list", "key"][j]}
                    onClick={() => {
                      T(["list", "key"][j]);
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
                  <h3>سجل محاولات الطلاب</h3>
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
                  <h2>اختبار الرياضيات — الصف الثامن</h2>
                  {tab === "key" &&
                    "جميع الأسئلة إلزامية · المجموع: 50 + 50 = 100 درجة. تُقبل الصيغ المكافئة رياضياً في الإجابات العددية والجبرية، وتُصحَّح الفروع الكتابية في الهندسة بمعايير محددة ويمكن للمعلم مراجعتها وتعديل علاماتها."}
                </>
              )}
            </div>
          )}
          {result && (
            <div className="paper">
              <Summary r={result} qs={qs} keys={keys} />
              <div className="tools">
                <button onClick={() => report(result, qs, keys)}>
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
          {exam && cur && (
            <article className="paper">
              <div className="line">
                <b>{label(idx)}</b>
                <span>
                  {cur.m} درجات {done[idx] ? "· مجاب" : "· غير مكتمل"}
                </span>
              </div>
              {(cur.intro || cur.fig) && (
                <div className={`intro${cur.intro ? "" : " solo"}`}>
                  {cur.intro && (
                    <div>
                      <Text s={cur.intro} />
                    </div>
                  )}
                  <Figure id={cur.fig} />
                </div>
              )}
              <Editor
                key={idx}
                q={cur}
                a={answers[idx]}
                change={(v) => A(answers.map((x, j) => (j === idx ? v : x)))}
              />
            </article>
          )}
          {!exam &&
            ((teacher && tab !== "list") || result) &&
            qs.map((q, i) => {
              const firstOfSec = i === first(q.sec);
              return (
                <article key={i} className="paper">
                  {firstOfSec && (
                    <h2>
                      {titles[q.sec]} ·{" "}
                      {result && `${secScore(result, qs, q.sec)} من `}
                      {secMax(qs, q.sec)} درجة
                    </h2>
                  )}
                  <Review
                    q={q}
                    i={i}
                    k={keys[i]}
                    label={label(i)}
                    source={teacher}
                    ans={result?.answers[i]}
                    sc={result?.scores[i]}
                    edit={
                      teacher && result
                        ? (j, v) => {
                            const scores = structuredClone(result.scores);
                            scores[i][j] = v;
                            S({ ...result, scores, total: sum(scores.flat()) });
                          }
                        : undefined
                    }
                  />
                </article>
              );
            })}
          {exam && (
            <div className="actions">
              <button disabled={!idx || busy} onClick={() => go(idx - 1)}>
                <ArrowRight />
                السابق
              </button>
              {idx < qs.length - 1 && (
                <button
                  className="primary"
                  disabled={busy}
                  onClick={() => go(idx + 1)}
                >
                  التالي
                  <ArrowLeft />
                </button>
              )}
              <button disabled={busy} className="dark" onClick={submit}>
                تسليم الاختبار
              </button>
            </div>
          )}
          {teacher && result && (
            <button
              className="primary"
              disabled={busy}
              onClick={() => teacherCall(true)}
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
