import { useEffect, useRef, useState } from "react";
import {
  Calculator,
  Volume2,
  VolumeX,
  ShieldUser,
  ArrowLeft,
  ArrowRight,
  Phone,
  UserRound,
  CloudCheck,
  ClipboardList,
  Layers,
  CheckCircle2,
  Printer,
  Download,
  GraduationCap,
  LockKeyhole,
  Send,
  RotateCw,
  ListChecks,
} from "lucide-react";
import {
  heads,
  items,
  groups,
  total,
  grand,
  itemTotal,
  firstOf,
  sheetLine,
  closing,
  extractionNotes,
} from "./exam";
import { answered, blank, rule, type Attempt } from "./grade";
import { Text, Written, Editor, Grid, PaperTable } from "./Tools";
import { EXAM_ID } from "./config";
import { buildReport, pct, stats, title } from "./report";
import {
  buildPayload,
  newAttemptId,
  retryPending,
  sendWithRetry,
  type SendStatus,
  type SubmissionPayload,
} from "./submit";
import "@fontsource-variable/cairo";

const N = items.length;
// كل مفاتيح localStorage لهذا الاختبار مسبوقة بمعرّفه، فلا تتداخل مع أي اختبار آخر في المتصفح نفسه.
const NS = EXAM_ID + ":";
const load = (key: string, fallback: any) => {
  try {
    return JSON.parse(localStorage.getItem(NS + key) || "null") ?? fallback;
  } catch {
    return fallback;
  }
};
const save = (key: string, value: unknown) => {
  try {
    localStorage.setItem(NS + key, JSON.stringify(value));
  } catch {
    /* التخزين غير متاح أو ممتلئ: التطبيق يكمل بلا حفظ */
  }
};
function sound(end: boolean) {
  try {
    const ctx = new AudioContext();
    [440, end ? 880 : 660].forEach((f, j) => {
      const o = ctx.createOscillator(),
        g = ctx.createGain();
      o.frequency.value = f;
      o.connect(g);
      g.connect(ctx.destination);
      const t = ctx.currentTime + j * 0.14;
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      o.start(t);
      o.stop(t + 0.36);
      if (j) o.onended = () => ctx.close();
    });
  } catch {}
}
function Contact() {
  return (
    <footer>
      <span>المهندس سومر شاهين</span>
      <i />
      <a href="tel:0930215022" dir="ltr">
        0930215022 <Phone size={17} />
      </a>
      <a aria-label="واتساب" href="https://wa.me/963930215022" target="_blank" rel="noreferrer">
        <svg width="27" height="27" viewBox="0 0 24 24" fill="#25d366">
          <path d="M20.52 3.48A11.87 11.87 0 0 0 12.06 0C5.48 0 .13 5.35.13 11.93c0 2.1.55 4.15 1.59 5.96L.03 24l6.27-1.64a11.99 11.99 0 0 0 5.75 1.46h.01C18.64 23.82 24 18.47 24 11.9c0-3.18-1.24-6.17-3.48-8.42Zm-8.46 18.33a9.92 9.92 0 0 1-5.05-1.38l-.36-.21-3.72.98.99-3.63-.23-.37a9.9 9.9 0 1 1 8.37 4.61Zm5.43-7.41c-.3-.15-1.77-.87-2.04-.97-.28-.1-.48-.15-.68.15-.19.3-.77.97-.94 1.17-.18.2-.35.22-.65.07-1.75-.87-2.9-1.56-4.05-3.54-.3-.51.3-.48.87-1.59.1-.2.05-.37-.03-.52l-.92-2.22c-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.53.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.47 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.1 4.5 1.89.82 2.64.89 3.59.74 1.15-.17 2.05-.94 2.34-1.85.29-.9.29-1.21.2-1.36-.07-.1-.27-.17-.57-.32Z" />
        </svg>
      </a>
    </footer>
  );
}

function Scheme() {
  return (
    <section className="box">
      <h2>سلّم العلامات • المجموع {grand}</h2>
      <div className="scroll">
        <table className="rtable">
          <thead>
            <tr>
              <th>القسم</th>
              <th>الأسئلة</th>
              <th>درجة كل سؤال</th>
              <th>المجموع</th>
            </tr>
          </thead>
          <tbody>
            {groups.map((g, q) => (
              <tr key={q}>
                <td>{title(q)}</td>
                <td dir="ltr">
                  {g[0].no}
                  {g.length > 1 ? " – " + g[g.length - 1].no : ""}
                </td>
                <td>
                  {Object.entries(
                    g.reduce<Record<number, number>>((m, t) => {
                      const v = itemTotal(items.indexOf(t));
                      m[v] = (m[v] || 0) + 1;
                      return m;
                    }, {}),
                  )
                    .map(([v, c]) => `${c} ${c === 1 ? "سؤال" : c <= 10 ? "أسئلة" : "سؤالاً"} بـ ${v} ${+v >= 3 && +v <= 10 ? "درجات" : "درجة"}`)
                    .join(" • ")}
                </td>
                <td dir="ltr">{total(q)}</td>
              </tr>
            ))}
            <tr>
              <td colSpan={3}>المجموع الكلي</td>
              <td dir="ltr">{grand}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <small>قاعدة عامة: لكل فراغ درجته المحددة، وتُمنح درجة جزئية عند وجودها في قواعد السؤال، وتُقبل الصيغ المتكافئة والأخطاء الإملائية في الهمزات والتاء المربوطة والتشكيل.</small>
    </section>
  );
}
function Notes() {
  return (
    <section className="box">
      <h2>
        ملاحظات الاستخراج من الصورة
      </h2>
      <ol className="notes">
        {extractionNotes.map((t, k) => (
          <li key={k}>{t}</li>
        ))}
      </ol>
    </section>
  );
}

function Result({
  a,
  update,
  paper = false,
}: {
  a?: Attempt;
  update?: (v: Attempt) => void;
  paper?: boolean;
}) {
  const att = a || blank();
  const st = stats(att);
  const { marks, score, right, empty, byQ, complete, skipped } = st;
  const sub = `الفروع — صحيحة: ${right} • غير صحيحة أو جزئية: ${N - right - empty} • بلا إجابة: ${empty}`;
  const mainStats = `الأسئلة — صحيحة: ${complete} • غير صحيحة أو جزئية: ${groups.length - complete - skipped} • بلا إجابة: ${skipped}`;
  function download() {
    if (!a) return;
    const txt = buildReport(a);
    const el = document.createElement("a");
    el.href = URL.createObjectURL(new Blob(["\ufeff", txt], { type: "text/plain;charset=utf-8" }));
    el.download = a.name.replace(/[^\p{L}\d _-]/gu, "_") + "-الرياضيات.txt";
    document.body.appendChild(el);
    el.click();
    el.remove();
    setTimeout(() => URL.revokeObjectURL(el.href), 1000);
  }
  return (
    <>
      <section className="box summary">
        <h2>
          {a ? "نتيجة الاختبار • " + a.name : paper ? "اختبار الرياضيات • الصف السابع" : "مفتاح الإجابات والتصحيح • " + grand + " درجة"}
        </h2>
        {a ? (
          <>
            <h1 dir="ltr">
              {score} / {grand} · {pct(score)}%
            </h1>
            <p>{mainStats}</p>
            <p>{sub}</p>
          </>
        ) : (
          <p>جميع الأسئلة والفروع إلزامية • المجموع {grand} درجة</p>
        )}
        <div className="row center">
          {a && (
            <button className="primary" onClick={download}>
              <Download />
              تحميل التقرير TXT
            </button>
          )}
          <button onClick={() => window.print()}>
            <Printer />
            طباعة
          </button>
        </div>
      </section>
      {groups.map((g, q) => (
        <section className="box" key={q}>
          <div className="between">
            <h2>{title(q)}</h2>
            <b dir="ltr">
              {a && byQ[q] + " / "}
              {total(q)}
            </b>
          </div>
          {heads[q] !== g[0].text && (
            <h3>
              <Text s={heads[q]} />
            </h3>
          )}
          {g.map((b) => {
            const i = items.indexOf(b),
              r = marks[i],
              w = att.work[i];
            return (
              <article key={i}>
                <div className="between">
                  <h3>
                    {b.no}. <Text s={b.text} />
                  </h3>
                  <b dir="ltr">
                    {a && r.score + " / "}
                    {itemTotal(i)}
                  </b>
                </div>
                {paper ? (
                  b.table ? (
                    <PaperTable />
                  ) : (
                    <div style={{ height: 46 }} />
                  )
                ) : (
                  <>
                    <div className="scroll">
                      <table className="rtable">
                        <thead>
                          <tr>
                            <th>الفراغ</th>
                            {a && <th>إجابة الطالب</th>}
                            <th>الإجابة الصحيحة</th>
                            {a && <th>الدرجة</th>}
                          </tr>
                        </thead>
                        <tbody>
                          {b.blanks.map((bl, k) => (
                            <tr key={k}>
                              <td>{b.table || b.blanks.length > 1 ? bl.label : "الإجابة"}</td>
                              {a && (
                                <td>
                                  <Written s={w.fields[k]} />
                                </td>
                              )}
                              <td>
                                {bl.ans}
                                {bl.alt && <small> ({bl.alt})</small>}
                              </td>
                              {a && <td dir="ltr">{r.parts[k] + " / " + bl.m}</td>}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {a?.adjust?.[i] != null && <small>الدرجة بعد مراجعة المعلّم (التلقائية: {r.auto})</small>}
                    <p className="good">
                      <Text s={b.why} />
                    </p>
                    <small>{rule(i)}</small>
                    {update && a && (
                      <label>
                        مراجعة درجة الفرع{" "}
                        <select
                          value={a.adjust?.[i] ?? ""}
                          onChange={(e) => {
                            const adjust = { ...a.adjust };
                            if (e.target.value === "") delete adjust[i];
                            else adjust[i] = +e.target.value;
                            update({ ...a, adjust });
                          }}
                        >
                          <option value="">تلقائي</option>
                          {Array.from({ length: itemTotal(i) + 1 }, (_, v) => (
                            <option key={v}>{v}</option>
                          ))}
                        </select>
                      </label>
                    )}
                  </>
                )}
              </article>
            );
          })}
        </section>
      ))}
      {paper && <p className="closing">{closing}</p>}
    </>
  );
}

export default function App() {
  const [a, setA] = useState<Attempt>(() => load("g7g-draft", blank())),
    [list, setList] = useState<Attempt[]>(() => load("g7g-attempts", [])),
    [page, open] = useState(load("g7g-draft", null) ? "exam" : "home"),
    [i, index] = useState<number>(() => Math.min(N - 1, load("g7g-index", 0))),
    [mute, toggle] = useState<boolean>(() => load("g7g-mute", false)),
    [err, error] = useState(false),
    [view, show] = useState(-1),
    [review, reviewing] = useState(false),
    [send, setSend] = useState<SendStatus>("idle");
  const submitted = useRef(false);
  // عند تحميل التطبيق: إعادة إرسال ما بقي معلّقاً لهذا الاختبار (بصمت)
  useEffect(() => {
    void retryPending();
  }, []);
  const b = items[i],
    w = a.work[i] || { fields: [] },
    teacher = page === "teacher",
    login = page === "login",
    exam = page === "exam",
    home = page === "home",
    count = items.filter((_, j) => answered(a, j)).length;
  function go(p: string) {
    open(p);
    error(false);
    window.scrollTo(0, 0);
  }
  function move(j: number) {
    index(j);
    save("g7g-index", j);
    window.scrollTo(0, 0);
  }
  function store(v: Attempt) {
    setA(v);
    save("g7g-draft", v);
  }
  function edit(work: typeof w) {
    store({ ...a, work: a.work.map((t, k) => (i === k ? work : t)) });
  }
  // تسليم: أولاً شاشة المراجعة قبل التسليم، ثم التأكيد يُنهي المحاولة ويرسلها
  function askSubmit() {
    reviewing(true);
    window.scrollTo(0, 0);
  }
  function finalize() {
    if (submitted.current) return;
    submitted.current = true;
    const attemptId = newAttemptId();
    const next = [a, ...list];
    save("attempts", next);
    setList(next);
    try {
      localStorage.removeItem(NS + "g7g-draft");
    } catch {
      /* التخزين غير متاح */
    }
    const startAt: string = load("startAt", null) || new Date().toISOString();
    const submitAt = new Date().toISOString();
    const elapsedSec = Math.max(0, Math.floor((Date.parse(submitAt) - Date.parse(startAt)) / 1000));
    const payload: SubmissionPayload = buildPayload({ attempt: a, attemptId, startAt, submitAt, elapsedSec });
    save("lastPayload", payload);
    reviewing(false);
    setSend("sending");
    void sendWithRetry(payload).then((ok) => setSend(ok ? "success" : "failed"));
    if (!mute) sound(true);
    go("result");
  }
  // إعادة الإرسال بالحمولة نفسها ومعرّف المحاولة نفسه (لا تكرار في الخادم)
  function resend() {
    const payload = load("lastPayload", null) as SubmissionPayload | null;
    if (!payload) return;
    setSend("sending");
    void sendWithRetry(payload).then((ok) => setSend(ok ? "success" : "failed"));
  }
  return (
    <>
      <header>
        <div className="between">
          <div className="brand">
            <span>
              <Calculator size={27} />
            </span>
            الرياضيات
            <i />
            <small>الصف السابع</small>
          </div>
          <div className="row">
            <button
              className="audio"
              title={mute ? "تشغيل الصوت" : "كتم الصوت"}
              aria-label={mute ? "تشغيل الصوت" : "كتم الصوت"}
              onClick={() => {
                save("g7g-mute", !mute);
                toggle(!mute);
              }}
            >
              {mute ? <VolumeX /> : <Volume2 />}
            </button>
            {teacher || login ? (
              <button onClick={() => go(load("g7g-draft", null) ? "exam" : "home")}>
                <ArrowRight />
                عودة
              </button>
            ) : (
              <button onClick={() => go("login")}>
                <ShieldUser />
                منطقة المعلّم
              </button>
            )}
          </div>
        </div>
      </header>
      {home || login ? (
        <main className="welcome">
          <section className="landing">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const v = String(new FormData(e.currentTarget).get("entry") || "").trim();
                if (!v) return error(true);
                if (login) {
                  if (v !== "somer173") return error(true);
                  show(-1);
                  go("teacher");
                } else {
                  store({ ...blank(), name: v });
                  save("startAt", new Date().toISOString());
                  submitted.current = false;
                  setSend("idle");
                  move(0);
                  if (!mute) sound(false);
                  go("exam");
                }
              }}
              key={page}
            >
              <div className="badge">
                <GraduationCap />
                {login ? "دخول خاص" : "الصف السابع"}
              </div>
              <h1>{login ? "منطقة المعلّم" : "اختبار الرياضيات"}</h1>
              {home && (
                <div className="facts">
                  <span>
                    <ClipboardList />
                    25 سؤالاً
                  </span>
                  <i />
                  <span>
                    <Layers />
                    الهندسة والأشكال
                  </span>
                  <i />
                  <span>
                    <CheckCircle2 />
                    جميعها إلزامية
                  </span>
                </div>
              )}
              <label>
                {login ? "كلمة المرور" : "اسم الطالب"}
                <div className="entry">
                  {login ? <LockKeyhole /> : <UserRound />}
                  <input
                    required
                    maxLength={90}
                    name="entry"
                    type={login ? "password" : "text"}
                    placeholder={login ? "أدخل كلمة المرور" : "أدخل اسمك الكامل"}
                    onChange={() => error(false)}
                  />
                </div>
              </label>
              {err && (
                <small role="alert">{login ? "كلمة المرور غير صحيحة" : "يرجى كتابة اسم الطالب"}</small>
              )}
              <button className="primary start">
                {login ? "دخول" : "بدء الاختبار"}
                <ArrowLeft />
              </button>
              {home && (
                <div className="auto">
                  <CloudCheck />
                  يتم حفظ إجاباتك تلقائياً
                </div>
              )}
            </form>
            <div className="art" role="img" aria-label="أشكال هندسية وأدوات رسم" />
          </section>
        </main>
      ) : (
        <main className="content">
          {exam ? (
            <>
              <section className="box nav">
                <div className="between">
                  <strong>
                    <UserRound />
                    {a.name}
                  </strong>
                  <small>
                    الأسئلة المُجابة: {count} من {N}
                  </small>
                  <button className="primary" onClick={askSubmit}>
                    تسليم الاختبار
                  </button>
                </div>
                <div className="numbers">
                  {groups.map((g, q) => {
                    const first = firstOf(q);
                    return (
                      <button
                        key={q}
                        className={
                          q === b.q
                            ? "selected"
                            : g.every((_, j) => answered(a, first + j))
                              ? "done"
                              : g.some((_, j) => answered(a, first + j))
                                ? "part"
                                : ""
                        }
                        onClick={() => move(first)}
                      >
                        {title(q)}
                      </button>
                    );
                  })}
                </div>
                <small>كل الأسئلة والفروع إلزامية • الأصفر مكتمل، والأحمر الفاتح جزئي</small>
              </section>
              {review ? (
              <section className="box review">
                <div className="between">
                  <h2>
                    <ListChecks />
                    مراجعة قبل التسليم
                  </h2>
                  <small>
                    الفروع المُجابة: {count} من {N}
                    {N - count > 0 ? ` • بلا إجابة: ${N - count}` : " • أُجيبت جميع الفروع"}
                  </small>
                </div>
                <small>اضغط رقم أي فرع للعودة إليه وتعديل إجابته. الأصفر مُجاب، والباقي بلا إجابة.</small>
                {groups.map((g, q) => (
                  <div key={q}>
                    <h3>{title(q)}</h3>
                    <div className="row subs">
                      {g.map((t) => {
                        const k = items.indexOf(t);
                        return (
                          <button
                            key={k}
                            aria-label={"السؤال " + t.no}
                            className={answered(a, k) ? "done" : ""}
                            onClick={() => {
                              reviewing(false);
                              move(k);
                            }}
                          >
                            {t.no}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
                <div className="between bottom">
                  <button onClick={() => reviewing(false)}>
                    <ArrowRight />
                    متابعة الحل
                  </button>
                  <button className="primary" onClick={finalize}>
                    تأكيد التسليم
                  </button>
                </div>
              </section>
              ) : (
              <section className="box">
                <div className="between">
                  <h2>{title(b.q)}</h2>
                  <small>{sheetLine}</small>
                </div>
                <div className="row subs">
                  {groups[b.q].map((t, j) => (
                    <button
                      key={j}
                      aria-label={"السؤال " + t.no}
                      className={b.j === j ? "selected" : answered(a, i - b.j + j) ? "done" : ""}
                      onClick={() => move(i - b.j + j)}
                    >
                      {t.no}
                    </button>
                  ))}
                </div>
                {heads[b.q] !== b.text && (
                  <h3>
                    <Text s={heads[b.q]} />
                  </h3>
                )}
                <div className={b.table ? "solve one" : "solve"}>
                  <div className="question">
                    <small>
                      السؤال {b.no} من {N}
                    </small>
                    <h3>
                      {b.no}. <Text s={b.text} />
                    </h3>
                    {b.table && <Grid key={i} i={i} w={w} set={edit} />}
                  </div>
                  {!b.table && <Editor key={i} i={i} w={w} set={edit} />}
                </div>
                {i === N - 1 && <p className="closing">{closing}</p>}
                <div className="between bottom">
                  <button disabled={!i} onClick={() => move(i - 1)}>
                    <ArrowRight />
                    السابق
                  </button>
                  <small>
                    <CloudCheck />
                    تم الحفظ
                  </small>
                  {i === N - 1 ? (
                    <button className="primary" onClick={askSubmit}>
                      تسليم الاختبار
                    </button>
                  ) : (
                    <button className="primary" onClick={() => move(i + 1)}>
                      التالي
                      <ArrowLeft />
                    </button>
                  )}
                </div>
              </section>
              )}
            </>
          ) : teacher ? (
            <>
              <section className="box tools">
                <h2>منطقة المعلّم</h2>
                <div className="row">
                  <button onClick={() => show(-1)}>سلّم التصحيح والإجابات</button>
                  <button onClick={() => show(-2)}>نسخة الاختبار للطباعة</button>
                  <select
                    aria-label="محاولات الطلاب"
                    value={view < 0 ? "" : view}
                    onChange={(e) => show(+e.target.value)}
                  >
                    <option disabled value="">
                      محاولات الطلاب ({list.length})
                    </option>
                    {list.map((t, k) => (
                      <option key={k} value={k}>
                        {k + 1} • {t.name} — {stats(t).score}/{grand}
                      </option>
                    ))}
                  </select>
                </div>
                <p>
                  المحاولات محفوظة على هذا المتصفح فقط. راجع الإجابات المقبولة وعدّل درجة الفرع عند الحاجة.
                </p>
              </section>
              {view === -1 && (
                <>
                  <Scheme />
                  <Notes />
                </>
              )}
              <Result
                a={list[view]}
                paper={view === -2}
                update={(v) => {
                  const next = list.map((t, k) => (view === k ? v : t));
                  save("g7g-attempts", next);
                  setList(next);
                }}
              />
            </>
          ) : (
            <>
              <Result a={a} />
              {send !== "idle" && (
                <section className="box">
                  <h2>
                    <Send />
                    إرسال النتيجة إلى المعلّم
                  </h2>
                  <p>
                    {send === "sending"
                      ? "جارٍ إرسال النتيجة…"
                      : send === "success"
                        ? "تم تأكيد استلام النتيجة من الخادم."
                        : "تعذّر الإرسال الآن. حُفظت النتيجة على هذا الجهاز، وستُعاد المحاولة تلقائياً عند فتح الصفحة لاحقاً."}
                  </p>
                  <div className="row center">
                    <button className="primary" disabled={send === "sending"} onClick={resend}>
                      <RotateCw />
                      إعادة الإرسال
                    </button>
                  </div>
                </section>
              )}
              <button onClick={() => go("home")}>العودة إلى البداية</button>
            </>
          )}
        </main>
      )}
      <Contact />
    </>
  );
}
