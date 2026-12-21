import { useState, useEffect } from "react";
import {
  Volume2,
  VolumeX,
  BookOpen,
  GraduationCap,
  LockKeyhole,
  ArrowLeft,
  ArrowRight,
  UserRound,
  FileText,
  Layers3,
  Award,
  ShieldCheck,
  Phone,
  Printer,
  Download,
  Check,
  CloudCheck,
  LogOut,
  SquarePen,
} from "lucide-react";
import {
  qs,
  names,
  stems,
  totals,
  fresh,
  labels,
  type Attempt,
  type Work,
} from "./exam";
import { report, alts } from "./grade";
import { Angles, Editor, Grid, T } from "./Tools";
import { STORAGE_KEYS, TEACHER_PASSWORD } from "./config";
import { buildReportText, describeAnswer } from "./lib/report";
import { buildPayload, newAttemptId, retryPending, sendSubmission, type SendStatus } from "./lib/submit";
const read = (k: string, f: any) =>
  JSON.parse(localStorage.getItem(k) || "null") ?? f;
const save = (k: string, v: any) => localStorage.setItem(k, JSON.stringify(v));
const title = (g: number) => "السؤال " + names[g];
const display = (k: string, v: string) =>
  k === "plot"
    ? Object.entries(JSON.parse(v))
        .map(([p, c]) => p + "(" + c + ")")
        .join(" ")
    : v;
function work(w: Work) {
  return (
    Object.entries(w)
      .filter(([k, v]) => labels[k] && v)
      .map(([k, v]) => labels[k] + ": " + display(k, v))
      .join("\n") || "لم تُكتب إجابة"
  );
}
function download(a: Attempt) {
  const body = buildReportText(a);
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob(["\ufeff" + body], { type: "text/plain;charset=utf-8" }),
  );
  link.download =
    "الرياضيات-" + a.name.replace(/[^\p{L}\p{N} ]/gu, "") + ".txt";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
function tone(end = false) {
  try {
    const c = new AudioContext();
    (end ? [523, 659, 784] : [494, 659]).forEach((f, j) => {
      const o = c.createOscillator(),
        g = c.createGain(),
        t = c.currentTime + j * 0.13;
      o.frequency.value = f;
      o.connect(g);
      g.connect(c.destination);
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      o.start(t);
      o.stop(t + 0.4);
    });
  } catch {}
}
function Review({
  a,
  edit,
  mode = "result",
}: {
  a: Attempt;
  edit?: (i: number, v: string) => void;
  mode?: string;
}) {
  const { sum, right, wrong, blank, rows } = report(a.answers),
    result = mode === "result",
    paper = mode === "paper";
  return (
    <>
      <section className="sheet">
        <div className="spread">
          <h2>
            {result
              ? "نتيجة الاختبار • " + a.name
              : paper
                ? "اختبار الرياضيات — الصف السابع"
                : "دليل التصحيح • المجموع 100 درجة"}
          </h2>
          <div className="row noPrint">
            <button onClick={() => window.print()}>
              <Printer />
              طباعة
            </button>
            {result && (
              <button onClick={() => download(a)}>
                <Download />
                تقرير TXT
              </button>
            )}
          </div>
        </div>
        {result ? (
          <>
            <h1 dir="ltr">
              {sum} / 100 · {sum}%
            </h1>
            <p>
              فروع صحيحة: {right}　 |　 غير صحيحة أو جزئية: {wrong}　 |　 بلا
              إجابة: {blank}
            </p>
            <small>
              التصحيح آلي وفق المعايير أدناه. يمكن للمعلّم مراجعة التعليل وطرق
              الحل البديلة وتعديل الدرجة.
            </small>
          </>
        ) : (
          <p>
            جميع الأسئلة والفروع إلزامية. المجموع:{" "}
            {totals.reduce((s, v) => s + v, 0)} درجة.
          </p>
        )}
        {mode === "key" && (
          <p>
            تُقبل الصيغ العددية المكافئة وترتيبات العوامل الصحيحة. تُحتسب درجات كل
            خطوة مستقلة، وتُحجب درجة النتيجة عند الخطأ. راجع الصياغات الحرة
            والحلول غير النمطية يدوياً من سجل المحاولات.
          </p>
        )}
      </section>
      {names.map((_, g) => (
        <section key={g} className="sheet review">
          <h2>
            {title(g)} ·{" "}
            <bdi dir="ltr">
              {result &&
                rows.reduce((s, x, i) => s + (qs[i].g === g ? x.total : 0), 0) +
                  " / "}
              {totals[g]}
            </bdi>{" "}
            درجة
          </h2>
          {mode === "key" && (
            <small>
              {g < 7 ? "الصفحة 1 • الصورتان 1 و3" : "الصفحة 2 • الصورتان 2 و4"}
            </small>
          )}
          <p>
            <T v={stems[g]} />
          </p>
          {g === 8 && <Angles />}
          {g === 7 && <Grid i={21} answers={a.answers} />}
          {qs.map(
            (q, i) =>
              g === q.g && (
                <article key={i}>
                  <strong>
                    {q.b + 1}. <T v={q.text} />　 (
                    <bdi dir="ltr">
                      {result && rows[i].total + " / "}
                      {q.m}
                    </bdi>{" "}
                    درجة)
                  </strong>
                  {q.options && (
                    <p>
                      {q.options.map((x, j) => (
                        <span key={x}>
                          {" "}
                          {"أبجد"[j]}) <T v={x} />　
                        </span>
                      ))}
                    </p>
                  )}
                  {result && (
                    <div className="submission">
                      عمل الطالب:
                      <br />
                      <T v={work(a.answers[i])} />
                    </div>
                  )}
                  {!paper && (
                    <>
                      <p className="good">
                        الإجابة الصحيحة: <T v={q.key} />
                      </p>
                      {alts[i] && (
                        <small>
                          يُقبل أيضاً: <T v={alts[i]} />
                        </small>
                      )}
                      <p>
                        <T v={q.why} />
                      </p>
                      {rows[i].parts.map((p) => (
                        <div key={p.rule}>
                          <T v={p.rule} /> :{" "}
                          <bdi dir="ltr">
                            {result && p.got + " / "}
                            {p.max}
                          </bdi>
                        </div>
                      ))}
                      {a.answers[i].review !== undefined && (
                        <strong>درجة المعلّم: {rows[i].total}</strong>
                      )}
                      {edit && rows[i].answered && (
                        <label>
                          مراجعة الدرجة{" "}
                          <select
                            value={a.answers[i].review ?? ""}
                            onChange={(e) => edit(i, e.target.value)}
                          >
                            <option value="">آلي</option>
                            {Array.from({ length: q.m + 1 }, (_, j) => (
                              <option key={j}>{j}</option>
                            ))}
                          </select>
                        </label>
                      )}
                    </>
                  )}
                </article>
              ),
          )}
        </section>
      ))}
    </>
  );
}
export default function App() {
  const [a, setA] = useState<Attempt>(() => read(STORAGE_KEYS.draft, fresh())),
    [attempts, store] = useState<Attempt[]>(() => read(STORAGE_KEYS.attempts, [])),
    [muted, mute] = useState<boolean>(() => read(STORAGE_KEYS.mute, false)),
    [screen, show] = useState("student"),
    [err, error] = useState(""),
    [view, choose] = useState("list"),
    [entry, input] = useState(""),
    [reviewing, setReviewing] = useState(false),
    [sendStatus, setSendStatus] = useState<SendStatus>("idle");
  useEffect(() => { void retryPending(); }, []);
  useEffect(() => save(STORAGE_KEYS.draft, a), [a]);
  useEffect(() => save(STORAGE_KEYS.attempts, attempts), [attempts]);
  useEffect(() => save(STORAGE_KEYS.mute, muted), [muted]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen, a.index, a.submitted, view]);
  const login = screen === "login",
    teacher = screen === "teacher",
    home = login || (!teacher && !a.name),
    i = a.index,
    q = qs[i],
    w = a.answers[i],
    go = (index: number) => setA({ ...a, index }),
    jump = (s: string) => {
      show(s);
      error("");
      input("");
      choose("list");
    },
    change = (k: string, v: string) =>
      setA((prev) => ({
        ...prev,
        answers: prev.answers.map((x, j) => (i === j ? { ...x, [k]: v } : x)),
      })),
    done = (j: number) => !!a.answers[j].final?.trim(),
    count = qs.filter((_, j) => done(j)).length;
  function submit() {
    const now = new Date(), startAt = a.meta?.startAt ?? now.toISOString();
    const finished: Attempt = { ...a, submitted: true, meta: {startAt, submitAt:now.toISOString(), attemptId: a.meta?.attemptId ?? newAttemptId(), elapsedMs:Math.max(0,now.getTime()-Date.parse(startAt))} };
    store([finished, ...attempts]); setA(finished); setReviewing(false);
    if (!muted) tone(true);
    setSendStatus("sending"); void sendSubmission(buildPayload(finished,buildReportText(finished))).then(setSendStatus);
  }
  function resend() { if (!a.meta?.attemptId) return; setSendStatus("sending"); void sendSubmission(buildPayload(a,buildReportText(a))).then(setSendStatus); }
  return (
    <div className="app">
      <header>
        <div className="wrap spread">
          <div className="row brand">
            <span>
              <BookOpen size={27} />
            </span>
            الرياضيات
          </div>
          <div className="row">
            <button
              className="access"
              onClick={() => jump(screen === "student" ? "login" : "student")}
            >
              {screen === "student" ? (
                <>
                  <LockKeyhole />
                  منطقة المعلّم
                </>
              ) : (
                <>
                  <LogOut />
                  العودة للطالب
                </>
              )}
            </button>
            <button
              className="sound"
              title={muted ? "تشغيل الصوت" : "كتم الصوت"}
              onClick={() => mute(!muted)}
            >
              {muted ? <VolumeX /> : <Volume2 />}
            </button>
          </div>
        </div>
      </header>
      {home ? (
        <main className="home">
          <section className="welcome">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!entry.trim())
                  return error(login ? "أدخل كلمة المرور" : "أدخل اسم الطالب");
                if (login)
                  return entry === TEACHER_PASSWORD
                    ? jump("teacher")
                    : error("كلمة المرور غير صحيحة");
                setA({ ...fresh(), name: entry.trim(), meta: {startAt: new Date().toISOString()} });
                input("");
                if (!muted) tone();
              }}
            >
              <div className="badge">
                <GraduationCap />
                الصف السابع
              </div>
              <h1>
                {login ? (
                  "منطقة المعلّم"
                ) : (
                  <>
                    اختبار{" "}
                    <span>
                      الرياضيات
                      <svg viewBox="0 0 200 15">
                        <path
                          d="M4 12 Q99 -4 196 10"
                          fill="none"
                          stroke="#ffaf39"
                          strokeWidth="6"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                  </>
                )}
              </h1>
              {!login && (
                <>
                  <div className="stats">
                    <div>
                      <FileText />
                      10 أسئلة
                    </div>
                    <div>
                      <Layers3 />
                      32 فرعًا
                    </div>
                    <div>
                      <Award />
                      100 درجة
                    </div>
                  </div>
                </>
              )}
              <label htmlFor="entry">
                {login ? "كلمة المرور" : "اسم الطالب"}
              </label>
              <div className="input">
                {login ? <LockKeyhole /> : <UserRound />}
                <input
                  id="entry"
                  required
                  maxLength={80}
                  type={login ? "password" : "text"}
                  placeholder={login ? "أدخل كلمة المرور" : "أدخل اسمك الكامل"}
                  value={entry}
                  onChange={(e) => {
                    input(e.target.value);
                    error("");
                  }}
                />
              </div>
              {err && <div role="alert">{err}</div>}
              <button className="primary start">
                {login ? "دخول" : "بدء الاختبار"}
                <ArrowLeft />
              </button>
              {!login && (
                <small>
                  <ShieldCheck />
                  جميع الأسئلة إلزامية
                </small>
              )}
            </form>
            <div className="art" />
          </section>
        </main>
      ) : (
        <main className="wrap body">
          {teacher ? (
            <>
              <nav className="row sheet noPrint">
                {["list", "key", "paper"].map((v, j) => (
                  <button
                    key={v}
                    className={view === v ? "primary" : ""}
                    onClick={() => choose(v)}
                  >
                    {["محاولات الطلاب", "دليل التصحيح", "ورقة الاختبار"][j]}
                  </button>
                ))}
              </nav>
              {view === "list" ? (
                <section className="sheet">
                  <h2>محاولات الطلاب على هذا الجهاز</h2>
                  {!attempts.length && <p>لا توجد محاولات مسلّمة.</p>}
                  {attempts.map((t, n) => (
                    <button key={n} onClick={() => choose(String(n))}>
                      {t.name} · {report(t.answers).sum} / 100
                    </button>
                  ))}
                </section>
              ) : attempts[+view] ? (
                <Review
                  a={attempts[+view]}
                  edit={(j, v) => {
                    const t = attempts[+view],
                      next = {
                        ...t,
                        answers: t.answers.map((x, k) =>
                          k === j
                            ? ({ ...x, review: v || undefined } as Work)
                            : x,
                        ),
                      };
                    store(attempts.map((x, k) => (k === +view ? next : x)));
                    if (a.submitted && +view === 0) setA(next);
                  }}
                />
              ) : (
                <Review a={fresh()} mode={view} />
              )}
            </>
          ) : a.submitted ? (
            <>
              <button className="noPrint" onClick={() => setA(fresh())}>
                اختبار جديد
              </button>
              <Review a={a} />
              <section className="sheet noPrint"><p>حالة الإرسال: {sendStatus === "success" ? "تم التأكيد" : sendStatus === "sending" ? "جارٍ الإرسال" : sendStatus === "failed" ? "تعذر الإرسال؛ محفوظ لإعادة المحاولة" : "يمكن إعادة الإرسال"}</p><button onClick={resend} disabled={!a.meta?.attemptId || sendStatus === "sending"}>إعادة الإرسال</button></section>
            </>
          ) : reviewing ? (
            <section className="sheet"><h2>مراجعة الإجابات قبل التسليم</h2>{qs.map((item,j)=><article key={j}><strong>{title(item.g)} - الفرع {item.b+1}</strong><p><T v={item.text} /></p><p><T v={describeAnswer(a.answers[j])} /></p><button onClick={() => { go(j); setReviewing(false); }}>تعديل</button></article>)}<div className="row"><button onClick={() => setReviewing(false)}>العودة للاختبار</button><button className="submit" onClick={submit}>تأكيد التسليم</button></div></section>
          ) : (
            <>
              <section className="sheet top">
                <div className="spread">
                  <strong>
                    <UserRound /> {a.name}
                  </strong>
                  <small>
                    <CloudCheck />
                    حُفظ تلقائياً · {count} من 32
                  </small>
                </div>
                <div className="track">
                  <div style={{ width: (count / 32) * 100 + "%" }} />
                </div>
                <div className="numbers">
                  {names.map((_, g) => (
                    <button
                      key={g}
                      title={title(g)}
                      className={
                        g === q.g
                          ? "primary"
                          : qs.every((x, j) => x.g !== g || done(j))
                            ? "complete"
                            : ""
                      }
                      onClick={() => go(qs.findIndex((x) => x.g === g))}
                    >
                      {g + 1}
                    </button>
                  ))}
                </div>
              </section>
              <section className="sheet">
                <div className="spread">
                  <h2>
                    {title(q.g)} · {totals[q.g]} درجة
                  </h2>
                  <small>جميع الفروع إلزامية</small>
                </div>
                <div className="row branches">
                  {qs.map(
                    (x, j) =>
                      q.g === x.g && (
                        <button
                          key={j}
                          className={i === j ? "primary" : ""}
                          onClick={() => go(j)}
                        >
                          الفرع {x.b + 1}
                          {done(j) && <Check />}
                        </button>
                      ),
                  )}
                </div>
                <div className="solve">
                  <div className="prompt">
                    <div className="badge">
                      <SquarePen />
                      الفرع {q.b + 1} · {q.m} درجة
                    </div>
                    <p>
                      <T v={stems[q.g]} />
                    </p>
                    <h3>
                      <T v={q.text} />
                    </h3>
                    {q.options?.map((v, j) => (
                      <button
                        className={"option " + (w.final === v ? "picked" : "")}
                        key={v}
                        onClick={() => change("final", v)}
                      >
                        <b>{"أبجد"[j]}</b>
                        <T v={v} />
                        {w.final === v && <Check />}
                      </button>
                    ))}
                    {q.g === 7 && (
                      <Grid
                        key={i}
                        i={i > 21 ? 21 : i}
                        answers={a.answers}
                        change={i <= 21 ? change : undefined}
                      />
                    )}
                    {q.g === 8 && <Angles />}
                  </div>
                  <Editor key={i} i={i} w={w} change={change} />
                </div>
                <div className="spread actions">
                  <button disabled={!i} onClick={() => go(i - 1)}>
                    <ArrowRight />
                    السابق
                  </button>
                  {i < 31 && (
                    <button className="primary" onClick={() => go(i + 1)}>
                      التالي
                      <ArrowLeft />
                    </button>
                  )}
                  <button className="submit" onClick={() => setReviewing(true)}>
                    تسليم الاختبار
                  </button>
                </div>
              </section>
            </>
          )}
        </main>
      )}
      <footer>
        <div className="row">
          المهندس سومر شاهين
          <i />
          <a href="tel:0930215022" dir="ltr">
            0930215022
            <Phone size={16} />
          </a>
          <a
            aria-label="واتساب"
            href="https://wa.me/963930215022"
            target="_blank"
            rel="noreferrer"
          >
            <svg viewBox="0 0 24 24" width="25" fill="#16b86c">
              <path d="M12 .5A11.5 11.5 0 0 0 2 17.6L.4 23.7l6.2-1.6A11.5 11.5 0 1 0 12 .5m0 2a9.5 9.5 0 1 1-5.1 17.5l-3.6 1 1-3.7A9.5 9.5 0 0 1 12 2.5M7.6 6.6c-.4 0-1.8 1.3-1.5 3.2.5 3.3 5.3 8 9.2 8 1.5 0 2.9-1.3 2.8-2.7 0-.4-2.8-1.8-3.2-1.7-.4 0-1.1 1.5-1.6 1.5-.7 0-3.8-2.5-4-3.6 0-.4 1.2-1.2 1.1-1.7L9.2 6.8c-.2-.3-1.2-.2-1.6-.2" />
            </svg>
          </a>
        </div>
      </footer>
    </div>
  );
}
