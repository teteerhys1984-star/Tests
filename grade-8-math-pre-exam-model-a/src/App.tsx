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
  CloudCheck,
} from "lucide-react";
import {
  blank,
  diagramOf,
  intros,
  items,
  makeResult,
  parts,
  partOf,
  Result,
  sum,
  titles,
  totals,
} from "./exam";
import { Diagram, Editor, Preview, Text } from "./math";
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN } from "./config";
import {
  newAttemptId,
  retryPending,
  sendWithRetry,
  type SendStatus,
  type SubmissionPayload,
} from "./sheets";

const letters = "ABCD";
/* مفاتيح التخزين المحلي معزولة بمعرّف الاختبار (لا تتداخل مع أي اختبار آخر) */
const KEY = {
  state: `${EXAM_ID}:state:v1`,
  attempts: `${EXAM_ID}:attempts:v1`,
  mute: `${EXAM_ID}:mute:v1`,
  lastPayload: `${EXAM_ID}:lastPayload:v1`,
};
type Row = { id: number; result: Result };
const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
const label = (i: number) => `${titles[items[i].s]} · ${items[i].n}`;
const marks = (m: number) => `${m} ${m === 2 ? "درجة" : "درجات"}`;
const empty = (a: string[]) => !a.some((s) => s.trim());

function ltxPlain(t: string) {
  let r = t;
  for (let k = 0; k < 5; k++)
    r = r
      .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, "($1)/($2)")
      .replace(/\\d?frac(\d)(\d)/g, "$1/$2")
      .replace(/\\sqrt\{([^{}]*)\}/g, "√($1)")
      .replace(/\\textcolor\{[^}]*\}\{([^{}]*)\}/g, "$1");
  return r
    .replace(/\\sqrt(\d)/g, "√$1")
    .replace(/\\times/g, "×")
    .replace(/\\cdots/g, "…")
    .replace(/\\parallel/g, "∥")
    .replace(/\^\{([^{}]*)\}/g, "^$1")
    .replace(/[{}\\]/g, "");
}
const plain = (s: string) =>
  s
    .split("@")
    .map((v, j) => (j % 2 && v.startsWith("!") ? ltxPlain(v.slice(1)) : v))
    .join("");
function answerText(a: string[], i: number) {
  const q = items[i];
  return q.choices
    ? q.choices[Number.parseInt(a[0])]
      ? (q.s === 1 ? "" : letters[Number.parseInt(a[0])] + ") ") +
        plain(q.choices[Number.parseInt(a[0])])
      : "—"
    : a.map((s, j) => plain(q.fields[j]) + ": " + (s || "—")).join("، ");
}
function counts(r: Result) {
  const correct = r.scores.filter((s, i) => sum(s) === items[i].m).length;
  const none = r.answers.filter(empty).length;
  return { correct, none, wrong: items.length - correct - none };
}
function reportText(r: Result): string {
  const c = counts(r);
  return [
    `الرياضيات — الصف الثامن\nاسم الطالب: ${r.name}\nالدرجة: ${fmt(r.total)}/100 · ${fmt(r.total)}%\nصحيحة: ${c.correct}، غير صحيحة أو جزئية: ${c.wrong}، دون إجابة: ${c.none}`,
    ...titles.map(
      (s, j) =>
        s +
        ": " +
        fmt(sum(r.scores.filter((_, i) => items[i].s === j).flat())) +
        "/" +
        totals[j],
    ),
    ...items.map((q, i) =>
      [
        label(i) + " (" + q.src + ")",
        plain(intros[q.s]),
        plain(q.t),
        "إجابة الطالب: " + answerText(r.answers[i], i),
        "الحل: " + plain(q.sol),
        q.crit
          .map((c, j) => `${c.t}: ${fmt(r.scores[i][j])}/${c.w}`)
          .join("، "),
        `${fmt(sum(r.scores[i]))}/${q.m}`,
      ].join("\n"),
    ),
  ].join("\n\n");
}
function report(r: Result) {
  const text = reportText(r);
  const url = URL.createObjectURL(
    new Blob(["\ufeff", text], { type: "text/plain;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = `نتيجة-${r.name.replace(/[^\p{L}\d ]/gu, "").trim() || "الطالب"}.txt`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}
const GRADE_LABELS: [number, string][] = [
  [95, "ممتاز"],
  [85, "جيد جداً"],
  [75, "جيد"],
  [65, "مقبول"],
  [50, "ضعيف"],
];
function gradeLabel(p: number) {
  const f = GRADE_LABELS.find(([m]) => p >= m);
  return f ? f[1] : "يحتاج إلى دعم";
}
/** حمولة الإرسال إلى Google Sheets — بالحقول المعتمدة في grade5-math-unit1. */
export function buildPayload({
  r,
  attemptId,
  startAt,
  submitAt,
  elapsedSec,
}: {
  r: Result;
  attemptId: string;
  startAt: string;
  submitAt: string;
  elapsedSec: number;
}): SubmissionPayload {
  const max = sum(totals);
  const marks = items.map((_, i) => sum(r.scores[i]));
  const qStatus = titles.map((_, j) => {
    const idx = items.map((_, i) => i).filter((i) => items[i].s === j);
    if (idx.every((i) => marks[i] === items[i].m)) return "full";
    if (idx.some((i) => marks[i] > 0)) return "partial";
    return "wrong";
  });
  const sub = items.map((q, i) => {
    if (empty(r.answers[i])) return "unanswered";
    if (marks[i] === q.m) return "correct";
    return marks[i] > 0 ? "partial" : "wrong";
  });
  const count = (a: string[], v: string) => a.filter((x) => x === v).length;
  const percentage = Math.round((r.total / max) * 100);
  return {
    token: SHEETS_TOKEN,
    attemptId,
    examId: EXAM_ID,
    examTitle: EXAM_TITLE,
    studentName: r.name,
    startAt,
    submitAt,
    elapsedSec,
    summary: {
      total: r.total,
      max,
      percentage,
      gradeLabel: gradeLabel(percentage),
      fullQuestions: count(qStatus, "full"),
      partialQuestions: count(qStatus, "partial"),
      wrongQuestions: count(qStatus, "wrong"),
      correctSubparts: count(sub, "correct"),
      partialSubparts: count(sub, "partial"),
      wrongSubparts: count(sub, "wrong"),
      unansweredSubparts: count(sub, "unanswered"),
    },
    lessons: titles.map((t, j) => ({
      title: t,
      awarded: sum(items.flatMap((q, i) => (q.s === j ? [marks[i]] : []))),
      max: totals[j],
    })),
    details: items.map((q, i) => ({
      q: q.s + 1,
      qTitle: titles[q.s],
      lessons: titles[q.s],
      label: "الفرع " + q.n,
      status: sub[i],
      awarded: marks[i],
      marks: q.m,
      studentAnswer: answerText(r.answers[i], i),
      correctAnswer: plain(q.sol),
    })),
    reportText: reportText(r),
  };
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
function Summary({ r }: { r: Result }) {
  const c = counts(r);
  return (
    <div className="result-head">
      <h1>نتيجة الاختبار</h1>
      <h2>{r.name}</h2>
      <div className="big" dir="ltr">
        {fmt(r.total)} / 100 · {fmt(r.total)}%
      </div>
      <div className="stats">
        <span>
          صحيحة: <b>{c.correct}</b>
        </span>
        <span>
          غير صحيحة أو جزئية: <b>{c.wrong}</b>
        </span>
        <span>
          دون إجابة: <b>{c.none}</b>
        </span>
      </div>
      <small>
        التصحيح آلي. يمكن للمعلم مراجعة الحلول الكتابية وتعديل درجاتها.
      </small>
    </div>
  );
}

type Mode = "paper" | "key" | "review" | "result";
function Card({
  i,
  mode,
  result,
  teacher,
  onScore,
}: {
  i: number;
  mode: Mode;
  result?: Result | null;
  teacher?: boolean;
  onScore?: (i: number, j: number, v: number) => void;
}) {
  const q = items[i];
  const first = items[i - 1]?.s !== q.s;
  const showKey = mode === "key" || !!result;
  return (
    <article className="paper">
      {first && (
        <>
          <div className="part">{parts[partOf[q.s]]}</div>
          <h2>
            {titles[q.s]} ·{" "}
            {result &&
              `${fmt(sum(result.scores.filter((_, j) => items[j].s === q.s).flat()))} من `}
            {totals[q.s]} درجة
          </h2>
        </>
      )}
      <div className="line">
        <b>
          {label(i)}
          {teacher && ` · ${q.src}`}
        </b>
        <span>
          {result && `${fmt(sum(result.scores[i]))} من `}
          {marks(q.m)}
        </span>
      </div>
      {first && (
        <div className="intro">
          <div>
            <Text s={intros[q.s]} />
          </div>
          <Diagram kind={diagramOf[q.s]} />
        </div>
      )}
      <h3>
        <Text s={q.t} />
      </h3>
      {q.choices && (
        <div className="options">
          {q.choices.map((s, j) => (
            <span key={j}>
              {q.s === 1 ? "" : letters[j] + ") "}
              <Text s={s} />
            </span>
          ))}
        </div>
      )}
      {result && (
        <div className="given">
          <b>إجابة الطالب</b>
          {q.choices ? (
            <Text s={answerTextMath(result.answers[i], i)} />
          ) : (
            result.answers[i].map((s, j) => (
              <div key={j}>
                <Text s={q.fields[j]} /> : <Preview s={s || "—"} />
              </div>
            ))
          )}
        </div>
      )}
      {showKey && (
        <div className="solution">
          <strong>الحل</strong> <Text s={q.sol} />
          {q.crit.map((c, j) => (
            <div key={j}>
              {c.t}:{" "}
              {result &&
                (teacher ? (
                  <select
                    value={result.scores[i][j]}
                    onChange={(e) => onScore?.(i, j, +e.target.value)}
                  >
                    {Array.from({ length: c.w * 2 + 1 }, (_, n) => (
                      <option key={n} value={n / 2}>
                        {fmt(n / 2)}
                      </option>
                    ))}
                  </select>
                ) : (
                  fmt(result.scores[i][j])
                ))}{" "}
              {result ? "من" : "الدرجة:"} {c.w}
            </div>
          ))}
        </div>
      )}
    </article>
  );
}
function answerTextMath(a: string[], i: number) {
  const q = items[i];
  const k = Number.parseInt(a[0]);
  if (!q.choices || !q.choices[k]) return "—";
  return (q.s === 1 ? "" : letters[k] + ") ") + q.choices[k];
}

const load = <T,>(k: string, d: T): T => {
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : d;
  } catch {
    return d;
  }
};

export default function App() {
  const [view, V] = useState("home"),
    [name, N] = useState(""),
    [muted, M] = useState(false),
    [answers, A] = useState(blank),
    [idx, I] = useState(0),
    [pass, P] = useState(""),
    [error, E] = useState(""),
    [rows, R] = useState<Row[]>([]),
    [result, S] = useState<Result | null>(null),
    [id, D] = useState(0),
    [tab, T] = useState("list"),
    [saved, Sv] = useState(false),
    [startAt, setStartAt] = useState(""),
    [send, setSend] = useState<SendStatus>("idle");
  useEffect(() => {
    M(localStorage.getItem(KEY.mute) === "1");
    const d = load<{ answers: string[][]; name: string; idx: number; startAt?: string } | null>(
      KEY.state,
      null,
    );
    if (d && Array.isArray(d.answers) && d.answers.length === items.length) {
      A(
        blank().map((b, i) =>
          b.map((_, j) => String(d.answers[i]?.[j] ?? "")),
        ),
      );
      N(String(d.name || ""));
      setStartAt(String(d.startAt || ""));
      I(Math.min(Math.max(+d.idx || 0, 0), items.length - 1));
      V("exam");
    }
  }, []);
  useEffect(() => {
    if (view === "exam")
      localStorage.setItem(KEY.state, JSON.stringify({ answers, name, idx, startAt }));
  }, [answers, name, idx, view]);
  useEffect(() => {
    void retryPending();
  }, []);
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
      /* ignore */
    }
  };
  function home() {
    V("home");
    P("");
    R([]);
    S(null);
    D(0);
    T("list");
    N("");
    I(0);
    A(blank());
    E("");
    Sv(false);
    setStartAt("");
    setSend("idle");
    window.scrollTo(0, 0);
  }
  function submit() {
    const r = makeResult(name, answers);
    const list = load<Row[]>(KEY.attempts, []);
    const nid = list.reduce((m, x) => Math.max(m, x.id), 0) + 1;
    localStorage.setItem(
      KEY.attempts,
      JSON.stringify([...list, { id: nid, result: r }]),
    );
    localStorage.removeItem(KEY.state);
    S(r);
    V("result");
    sound(true);
    window.scrollTo(0, 0);
    const submitAt = new Date().toISOString();
    const started = startAt || submitAt;
    const payload = buildPayload({
      r,
      attemptId: newAttemptId(),
      startAt: started,
      submitAt,
      elapsedSec: Math.max(0, Math.floor((Date.parse(submitAt) - Date.parse(started)) / 1000)),
    });
    try {
      localStorage.setItem(KEY.lastPayload, JSON.stringify(payload));
    } catch {
      /* التخزين غير متاح */
    }
    setSend("sending");
    void sendWithRetry(payload).then((ok) => setSend(ok ? "success" : "failed"));
  }
  function resend() {
    let payload: SubmissionPayload | null = null;
    try {
      payload = JSON.parse(localStorage.getItem(KEY.lastPayload) || "null");
    } catch {
      payload = null;
    }
    if (!payload) return;
    setSend("sending");
    void sendWithRetry(payload).then((ok) => setSend(ok ? "success" : "failed"));
  }
  function teacherLogin() {
    if (pass !== "somer173") {
      E("كلمة المرور غير صحيحة");
      return;
    }
    E("");
    R(load<Row[]>(KEY.attempts, []));
    V("teacher");
    T("list");
    S(null);
    window.scrollTo(0, 0);
  }
  function saveReview() {
    if (!result) return;
    const list = load<Row[]>(KEY.attempts, []).map((x) =>
      x.id === id ? { id, result } : x,
    );
    localStorage.setItem(KEY.attempts, JSON.stringify(list));
    R(list);
    Sv(true);
  }
  const login = view === "login",
    teacher = view === "teacher",
    exam = view === "exam";
  const done = answers.map((a) => a.every((v) => !!v.trim()));
  const go = (i: number) => {
    I(i);
    window.scrollTo(0, 0);
  };
  const setScore = (i: number, j: number, v: number) => {
    if (!result) return;
    const scores = result.scores.map((s) => [...s]);
    scores[i][j] = v;
    S({ ...result, scores, total: sum(scores.flat()) });
    Sv(false);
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
              <button
                onClick={() => {
                  E("");
                  V("login");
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
                localStorage.setItem(KEY.mute, muted ? "0" : "1");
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
                  teacherLogin();
                  return;
                }
                if (!name.trim()) {
                  E("أدخل اسم الطالب");
                  return;
                }
                N(name.trim());
                setStartAt(new Date().toISOString());
                sound();
                V("exam");
                E("");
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
                    <em>الرياضيات</em> — الصف الثامن
                  </>
                )}
              </h1>
              {!login && (
                <div className="facts">
                  <span>
                    <ClipboardList />9 أقسام
                  </span>
                  <i />
                  <span>
                    <Layers />
                    {items.length} فرعًا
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
                  id="name"
                  maxLength={90}
                  autoComplete="off"
                  type={login ? "password" : "text"}
                  placeholder={login ? "أدخل كلمة المرور" : "أدخل اسمك الكامل"}
                  value={login ? pass : name}
                  onChange={(e) => (login ? P : N)(e.target.value)}
                />
              </div>
              <button className="primary">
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
                <span>
                  تمت الإجابة عن {done.filter(Boolean).length} من {items.length}
                </span>
              </div>
              <nav>
                {titles.map((s, j) => (
                  <button
                    key={s}
                    aria-pressed={items[idx].s === j}
                    onClick={() => go(items.findIndex((q) => q.s === j))}
                  >
                    <span>{s}</span>
                    <small>{totals[j]} درجة</small>
                  </button>
                ))}
              </nav>
              <div className="numbers">
                {items.map(
                  (q, i) =>
                    q.s === items[idx].s && (
                      <button
                        key={i}
                        className={done[i] ? "done" : ""}
                        aria-pressed={idx === i}
                        onClick={() => go(i)}
                      >
                        {done[i] && <Check size={13} />}
                        {q.n}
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
                    aria-pressed={
                      tab === ["list", "paper", "key"][j] ||
                      (j === 0 && tab === "review")
                    }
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
                            Sv(false);
                          }}
                        >
                          {row.result.name}
                          <b dir="ltr">{fmt(row.result.total)} / 100</b>
                        </button>
                      ))}
                </>
              ) : (
                <>
                  <h2>الرياضيات — الصف الثامن</h2>
                  جميع الأسئلة إلزامية · المجموع: {totals.join(" + ")} = 100
                  درجة
                  {tab === "key" && (
                    <p>
                      المرجع: ورقة الامتحان المرفوعة (نموذج 2 · امتحان الفصل
                      الأول · الصف الثامن)، الصفحتان 1 و2. الدرجة المكتوبة على
                      الورقة 600، وقد أُعيد توزيعها على 100 درجة بحسب تعقيد كل
                      فرع. تُجمع درجات المعايير المتحققة فقط، وتُقبل الصيغ
                      المتكافئة؛ وتُمنح نصف درجة معيار النتيجة إذا كانت القيمة
                      صحيحة لكن لم تُكتب بالصيغة المطلوبة (غير مختزلة، أو أقواس
                      لم تُفكّ، أو غير معيارية). تُصحَّح البراهين آلياً بالكلمات
                      المفتاحية فقط، لذا يُنصح بمراجعتها يدوياً من تبويب
                      المحاولات قبل اعتماد النتيجة.
                    </p>
                  )}
                </>
              )}
            </div>
          )}
          {view === "result" && result && (
            <div className="paper">
              <Summary r={result} />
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
              <div className="tools">
                <button
                  className="primary"
                  onClick={resend}
                  disabled={send === "sending"}
                >
                  <CloudCheck />
                  إعادة إرسال النتيجة
                </button>
                <small>
                  {send === "sending" && "جارٍ الإرسال إلى المعلم…"}
                  {send === "success" && "تم إرسال النتيجة ✓"}
                  {send === "failed" && "تعذّر الإرسال — سيُعاد تلقائياً لاحقاً"}
                  {send === "idle" && "لم يُرسَل بعد"}
                </small>
              </div>
            </div>
          )}
          {teacher && tab === "review" && result && (
            <div className="paper">
              <Summary r={result} />
              <div className="tools">
                <button onClick={() => report(result)}>
                  <Download />
                  تنزيل التقرير TXT
                </button>
              </div>
            </div>
          )}
          {exam && (
            <article className="paper">
              <div className="part">{parts[partOf[items[idx].s]]}</div>
              <div className="line">
                <b>{label(idx)}</b>
                <span>
                  {marks(items[idx].m)} {done[idx] ? "· مجاب" : "· غير مكتمل"}
                </span>
              </div>
              <div className="intro">
                <div>
                  <Text s={intros[items[idx].s]} />
                </div>
                <Diagram kind={diagramOf[items[idx].s]} />
              </div>
              <h3>
                <Text s={items[idx].t} />
              </h3>
              <Editor
                key={idx}
                i={idx}
                a={answers[idx]}
                change={(v) => A(answers.map((x, j) => (j === idx ? v : x)))}
              />
            </article>
          )}
          {view === "result" &&
            result &&
            items.map((_, i) => (
              <Card key={i} i={i} mode="result" result={result} />
            ))}
          {teacher &&
            tab === "review" &&
            result &&
            items.map((_, i) => (
              <Card
                key={i}
                i={i}
                mode="review"
                result={result}
                teacher
                onScore={setScore}
              />
            ))}
          {teacher &&
            (tab === "paper" || tab === "key") &&
            items.map((_, i) => (
              <Card key={i} i={i} mode={tab as Mode} teacher />
            ))}
          {exam && (
            <div className="actions">
              <button disabled={!idx} onClick={() => go(idx - 1)}>
                <ArrowRight />
                السابق
              </button>
              {idx < items.length - 1 && (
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
          {teacher && tab === "review" && result && (
            <div className="actions">
              <button className="primary" onClick={saveReview}>
                <Save />
                حفظ المراجعة
              </button>
              {saved && <span className="ok">تم حفظ المراجعة</span>}
            </div>
          )}
        </main>
      )}
      <Footer />
    </>
  );
}
