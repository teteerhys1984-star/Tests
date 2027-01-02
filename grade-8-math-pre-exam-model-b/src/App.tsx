import { useEffect, useState, type CSSProperties } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Calculator,
  Check,
  ClipboardList,
  CloudCheck,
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
  SCALE,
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
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN } from "./config";
import {
  newAttemptId,
  retryPending,
  sendWithRetry,
  type SendStatus,
  type SubmissionPayload,
} from "./sheets";

/* مفاتيح التخزين المحلي معزولة بمعرّف الاختبار (لا تتداخل مع أي اختبار آخر) */
const KEY = {
  state: `${EXAM_ID}:state:v1`,
  attempts: `${EXAM_ID}:attempts:v1`,
  mute: `${EXAM_ID}:mute:v1`,
  lastPayload: `${EXAM_ID}:lastPayload:v1`,
};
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

function reportText(r: Result): string {
  const st = stats(r);
  return [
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
}
function report(r: Result) {
  const lines = reportText(r);
  const url = URL.createObjectURL(new Blob(["\ufeff", lines], { type: "text/plain;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `نتيجة-${r.name.replace(/[^\p{L}\d ]/gu, "").trim() || "طالب"}.txt`;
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
  const exact = (p: number) => p / SCALE;
  const max = exact(sum(totals));
  const marks = items.map((_, i) => sum(r.scores[i]));
  const qStatus = titles.map((_, j) => {
    const idx = items.map((_, i) => i).filter((i) => items[i].g === j);
    if (idx.every((i) => marks[i] === items[i].m)) return "full";
    if (idx.some((i) => marks[i] > 0)) return "partial";
    return "wrong";
  });
  const sub = items.map((q, i) => {
    if (!r.answers[i].some((v) => v.trim())) return "unanswered";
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
      awarded: exact(sum(items.flatMap((q, i) => (q.g === j ? [marks[i]] : [])))),
      max: exact(totals[j]),
    })),
    details: items.map((q, i) => ({
      q: q.g + 1,
      qTitle: titles[q.g],
      lessons: titles[q.g],
      label: `${titles[q.g]} · ${q.sec}`,
      status: sub[i],
      awarded: exact(marks[i]),
      marks: exact(q.m),
      studentAnswer: plain(answerText(q, r.answers[i])),
      correctAnswer: plain(correctText(q)),
    })),
    reportText: reportText(r),
  };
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
    const v = JSON.parse(localStorage.getItem(KEY.attempts) || "[]");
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
  const [startAt, setStartAt] = useState("");
  const [send, setSend] = useState<SendStatus>("idle");

  useEffect(() => {
    setMuted(localStorage.getItem(KEY.mute) === "1");
    try {
      const d = JSON.parse(localStorage.getItem(KEY.state) || "null");
      const ok =
        d &&
        typeof d.name === "string" &&
        Array.isArray(d.answers) &&
        d.answers.length === N &&
        d.answers.every((a: unknown, i: number) => Array.isArray(a) && a.length === items[i].fields.length);
      if (ok) {
        setAnswers(d.answers);
        setName(d.name);
        setStartAt(String(d.startAt || ""));
        setIdx(Math.min(Math.max(0, Number(d.idx) || 0), N - 1));
        V("exam");
      } else if (d) localStorage.removeItem(KEY.state);
    } catch {
      localStorage.removeItem(KEY.state);
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready && view === "exam")
      localStorage.setItem(KEY.state, JSON.stringify({ answers, name, idx, startAt }));
  }, [answers, name, idx, view, ready, startAt]);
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
    setStartAt("");
    setSend("idle");
    window.scrollTo(0, 0);
  }
  function submit() {
    const scores = grade(answers);
    const r: Result = { name, answers, scores, total: totalOf(scores) };
    const all = loadRows();
    const id = all.reduce((m, x) => Math.max(m, x.id), 0) + 1;
    const next = [...all, { id, result: r }];
    localStorage.setItem(KEY.attempts, JSON.stringify(next));
    setRows(next);
    localStorage.removeItem(KEY.state);
    setResult(r);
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
  function saveReview() {
    if (!result) return;
    const next = rows.map((x) => (x.id === rid ? { id: rid, result } : x));
    localStorage.setItem(KEY.attempts, JSON.stringify(next));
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
                localStorage.setItem(KEY.mute, muted ? "0" : "1");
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
                setStartAt(new Date().toISOString());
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
              <div className="tools">
                <button className="primary" onClick={resend} disabled={send === "sending"}>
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
