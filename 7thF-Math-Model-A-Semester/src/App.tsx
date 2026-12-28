import { useEffect, useState } from "react";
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
  Award,
  CheckCircle2,
  Printer,
  Download,
  GraduationCap,
  LockKeyhole,
} from "lucide-react";
import {
  heads,
  titles,
  shortTitles,
  parts,
  items,
  total,
  groups,
  stages,
  units,
  first,
  extractionNotes,
  TOTAL,
} from "./exam";
import {
  answered,
  blank,
  mark,
  rule,
  plain,
  sum,
  percent,
  type Attempt,
} from "./grade";
import { Text, Written, Diagram, Editor } from "./Tools";
import "@fontsource-variable/cairo";
import { EXAM_ID } from "./config";
import {
  buildPayload,
  newAttemptId,
  retryPending,
  sendWithRetry,
  type SendStatus,
  type SubmissionPayload,
} from "./submit";
const NS = EXAM_ID + ":";
const load = (key: string, fallback: any) => {
  try {
    return JSON.parse(localStorage.getItem(NS + key) || "null") ?? fallback;
  } catch {
    return fallback;
  }
};
const save = (key: string, value: unknown) =>
  localStorage.setItem(NS + key, JSON.stringify(value));
const title = (q: number) => titles[q];
const N = items.length;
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
      <a
        aria-label="واتساب"
        href="https://wa.me/963930215022"
        target="_blank"
        rel="noreferrer"
      >
        <svg width="27" height="27" viewBox="0 0 24 24" fill="#16b977">
          <path d="M20.52 3.48A11.87 11.87 0 0 0 12.06 0C5.48 0 .13 5.35.13 11.93c0 2.1.55 4.15 1.59 5.96L.03 24l6.27-1.64a11.99 11.99 0 0 0 5.75 1.46h.01C18.64 23.82 24 18.47 24 11.9c0-3.18-1.24-6.17-3.48-8.42Zm-8.46 18.33a9.92 9.92 0 0 1-5.05-1.38l-.36-.21-3.72.98.99-3.63-.23-.37a9.9 9.9 0 1 1 8.37 4.61Zm5.43-7.41c-.3-.15-1.77-.87-2.04-.97-.28-.1-.48-.15-.68.15-.19.3-.77.97-.94 1.17-.18.2-.35.22-.65.07-1.75-.87-2.9-1.56-4.05-3.54-.3-.51.3-.48.87-1.59.1-.2.05-.37-.03-.52l-.92-2.22c-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.53.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.47 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.1 4.5 1.89.82 2.64.89 3.59.74 1.15-.17 2.05-.94 2.34-1.85.29-.9.29-1.21.2-1.36-.07-.1-.27-.17-.57-.32Z" />
        </svg>
      </a>
    </footer>
  );
}
function Result({
  a,
  update,
  paper = false,
  showSend = false,
  sendStatus = "idle",
  onResend,
}: {
  a?: Attempt;
  update?: (v: Attempt) => void;
  paper?: boolean;
  showSend?: boolean;
  sendStatus?: SendStatus;
  onResend?: () => void;
}) {
  const marks = items.map((_, i) => mark(a || blank(), i)),
    score = marks.reduce((s, t) => s + t.score, 0),
    right = marks.filter((t, i) => t.score === items[i].m).length,
    empty = marks.filter((t) => !t.used).length,
    stats = `صحيحة: ${right}   •   غير صحيحة أو جزئية: ${N - right - empty}   •   بلا إجابة: ${empty}`;
  const grouped = groups.map((_, q) =>
    marks.filter((_, i) => items[i].q === q),
  );
  const complete = grouped.filter(
    (g, q) => g.reduce((s, m) => s + m.score, 0) === total(q),
  ).length;
  const skipped = grouped.filter((g) => g.every((m) => !m.used)).length;
  const mainStats = `الأسئلة — صحيحة: ${complete} • غير صحيحة أو جزئية: ${groups.length - complete - skipped} • بلا إجابة: ${skipped}`;
  const pct = a ? percent(a) : 0;
  const chosen = (i: number) => {
    const w = a?.work[i];
    return w?.choice != null ? items[i].options[w.choice] : "";
  };
  const letter = (i: number, k: number) =>
    items[i].kind === "mc" ? "ABCD"[k] : "";
  function download() {
    if (!a) return;
    const txt = [
      "اختبار الرياضيات — الصف السابع",
      "اسم الطالب: " + a.name,
      `الدرجة: ${score}/${TOTAL} — النسبة: ${pct}%`,
      mainStats,
      "الفروع — " + stats,
      ...groups.flatMap((g, q) => [
        "",
        "==== " +
          title(q) +
          " (" +
          grouped[q].reduce((s, m) => s + m.score, 0) +
          "/" +
          total(q) +
          ") ==== " +
          plain(heads[q]),
        ...g.map((b, j) => {
          const i = first(q) + j,
            w = a.work[i];
          return [
            `${j + 1}. ${plain(b.text)}`,
            `الدرجة: ${marks[i].score}/${b.m}`,
            a.adjust?.[i] != null
              ? "بعد مراجعة المعلّم"
              : `الخطوات: ${marks[i].steps} • الإجابة: ${marks[i].final}`,
            b.kind !== "work"
              ? "اختيار الطالب: " +
                (w.choice != null
                  ? letter(i, w.choice) + " " + plain(chosen(i))
                  : "—")
              : stages(i)
                  .map((l, k) => l + ": " + (w.fields[k] || "—"))
                  .join("\n"),
            "الإجابة الصحيحة: " +
              plain(b.answer) +
              " " +
              (units[i] || ""),
            "الشرح: " + plain(b.why),
            "المعيار: " + rule(i),
            "",
          ].join("\n");
        }),
      ]),
    ].join("\n");
    const el = document.createElement("a");
    el.href = URL.createObjectURL(
      new Blob(["\ufeff", txt], { type: "text/plain;charset=utf-8" }),
    );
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
          {a
            ? "نتيجة الاختبار • " + a.name
            : paper
              ? "اختبار الرياضيات • الصف السابع"
              : "سلم التصحيح • " + TOTAL + " درجة"}
        </h2>
        {a ? (
          <>
            <h1 dir="ltr">
              {score} / {TOTAL} · {pct}%
            </h1>
            <p>{mainStats}</p>
            <p>الفروع — {stats}</p>
          </>
        ) : (
          <p>
            جميع الأسئلة والفروع إلزامية • المجموع{" "}
            {groups.reduce((s, _, q) => s + total(q), 0)} درجة
          </p>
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
          {showSend && a && (
            <>
              <button
                className="primary"
                onClick={onResend}
                disabled={sendStatus === "sending"}
              >
                <CloudCheck />
                إعادة إرسال النتيجة
              </button>
              <small>
                {sendStatus === "sending" && "جارٍ الإرسال إلى المعلم…"}
                {sendStatus === "success" && "تم إرسال النتيجة ✓"}
                {sendStatus === "failed" &&
                  "تعذّر الإرسال — سيُعاد تلقائياً لاحقاً"}
                {sendStatus === "idle" && "لم يُرسَل بعد"}
              </small>
            </>
          )}
        </div>
      </section>
      {!a && !paper && (
        <>
          <section className="box">
            <h2>توزيع الدرجات</h2>
            <table className="dist">
              <tbody>
                {groups.map((g, q) => (
                  <tr key={q}>
                    <td>{title(q)}</td>
                    <td>{g.length} فروع</td>
                    <td dir="ltr">{g.map((b) => b.m).join(" + ")}</td>
                    <td dir="ltr">
                      <b>{total(q)}</b>
                    </td>
                  </tr>
                ))}
                <tr>
                  <td colSpan={3}>المجموع الكلي</td>
                  <td dir="ltr">
                    <b>{TOTAL}</b>
                  </td>
                </tr>
              </tbody>
            </table>
          </section>
          <section className="box">
            <h2>ملاحظات الاستخراج من الصورة</h2>
            <ol className="notes">
              {extractionNotes.map((t, k) => (
                <li key={k}>
                  <Text s={t} />
                </li>
              ))}
            </ol>
          </section>
        </>
      )}
      {groups.map((g, q) => (
        <section className="box" key={q}>
          <div className="between">
            <h2>{title(q)}</h2>
            <b dir="ltr">
              {a &&
                items.reduce(
                  (s, b, i) => s + (b.q === q ? marks[i].score : 0),
                  0,
                ) + " / "}
              {total(q)}
            </b>
          </div>
          {parts[q] !== parts[q - 1] && <small className="part-note">{parts[q]}</small>}
          <h3>
            <Text s={heads[q]} />
          </h3>
          <Diagram i={first(q)} />
          {g.map((b, j) => {
            const i = first(q) + j,
              r = marks[i],
              w = a?.work[i];
            return (
              <article key={i}>
                <div className="between">
                  <h3>
                    {j + 1}. <Text s={b.text} />
                  </h3>
                  <b dir="ltr">
                    {a && r.score + " / "}
                    {b.m}
                  </b>
                </div>
                {b.kind === "mc" &&
                  b.options.map((o, k) => (
                    <span className="opt" key={k}>
                      {"ABCD"[k]}. <Text s={o} />
                    </span>
                  ))}
                {paper ? (
                  <div style={{ height: 90 }} />
                ) : (
                  <>
                    {w && (
                      <div className="submitted">
                        {b.kind !== "work" ? (
                          <>
                            الاختيار:{" "}
                            {w.choice != null ? (
                              <>
                                {letter(i, w.choice)}{" "}
                                <Text s={chosen(i)} />
                              </>
                            ) : (
                              "—"
                            )}
                          </>
                        ) : (
                          stages(i).map((l, k) => (
                            <div key={k}>
                              {l}: <Written s={w.fields[k]} />
                            </div>
                          ))
                        )}
                        <div>
                          {a?.adjust?.[i] != null
                            ? "بعد مراجعة المعلّم"
                            : `الخطوات: ${r.steps} • الإجابة: ${r.final}`}
                        </div>
                      </div>
                    )}
                    <p className="good">
                      الإجابة الصحيحة:{" "}
                      {b.kind !== "work" ? (
                        <>
                          {b.kind === "mc" && "ABCD"[b.options.indexOf(b.answer)] + ". "}
                          <Text s={b.answer} />
                        </>
                      ) : (
                        <Written s={b.answer} />
                      )}{" "}
                      {units[i]}
                    </p>
                    <p>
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
                          {Array.from(
                            { length: b.m / 5 + 1 },
                            (_, v) => v * 5,
                          ).map((v) => (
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
    </>
  );
}
export default function App() {
  const [a, setA] = useState<Attempt>(() => load("draft", blank())),
    [list, setList] = useState<Attempt[]>(() => load("attempts", [])),
    [page, open] = useState(load("draft", null) ? "exam" : "home"),
    [i, index] = useState<number>(() => load("index", 0)),
    [mute, toggle] = useState<boolean>(() => load("mute", false)),
    [err, error] = useState(false),
    [view, show] = useState(-1);
  const [send, setSend] = useState<SendStatus>("idle");
  const b = items[i],
    w = a.work[i],
    teacher = page === "teacher",
    login = page === "login",
    exam = page === "exam",
    home = page === "home",
    count = items.filter((_, j) => answered(a, j)).length;
  // إعادة إرسال الحمولات المعلّقة لهذا الاختبار (بمفاتيحه المعزولة) عند التحميل.
  useEffect(() => {
    void retryPending();
  }, []);
  function go(p: string) {
    open(p);
    error(false);
    window.scrollTo(0, 0);
  }
  function move(j: number) {
    index(j);
    save("index", j);
    window.scrollTo(0, 0);
  }
  function store(v: Attempt) {
    setA(v);
    save("draft", v);
  }
  function edit(work: typeof w) {
    store({ ...a, work: a.work.map((t, k) => (i === k ? work : t)) });
  }
  function submit() {
    const attemptId = newAttemptId();
    const next = [a, ...list];
    save("attempts", next);
    setList(next);
    localStorage.removeItem(NS + "draft");
    const startAt =
      (load("startAt", new Date().toISOString()) as string) ||
      new Date().toISOString();
    const submitAt = new Date().toISOString();
    const elapsedSec = Math.max(
      0,
      Math.floor((Date.parse(submitAt) - Date.parse(startAt)) / 1000),
    );
    const payload: SubmissionPayload = buildPayload({
      attempt: a,
      attemptId,
      startAt,
      submitAt,
      elapsedSec,
    });
    try {
      save("lastPayload", payload);
    } catch {
      /* التخزين غير متاح */
    }
    setSend("sending");
    void sendWithRetry(payload).then((ok) => setSend(ok ? "success" : "failed"));
    if (!mute) sound(true);
    go("result");
  }
  function resend() {
    const raw = localStorage.getItem(NS + "lastPayload");
    if (!raw) return;
    let payload: SubmissionPayload;
    try {
      payload = JSON.parse(raw);
    } catch {
      return;
    }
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
              onClick={() => {
                save("mute", !mute);
                toggle(!mute);
              }}
            >
              {mute ? <VolumeX /> : <Volume2 />}
            </button>
            {teacher || login ? (
              <button onClick={() => go(load("draft", null) ? "exam" : "home")}>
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
                const v = String(
                  new FormData(e.currentTarget).get("entry") || "",
                ).trim();
                if (!v) return error(true);
                if (login) {
                  if (v !== "somer173") return error(true);
                  show(-1);
                  go("teacher");
                } else {
                  store({ ...blank(), name: v });
                  save("startAt", new Date().toISOString());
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
                    {groups.length} أسئلة
                  </span>
                  <i />
                  <span>
                    <Award />
                    {TOTAL} درجة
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
                    placeholder={
                      login ? "أدخل كلمة المرور" : "أدخل اسمك الكامل"
                    }
                    onChange={() => error(false)}
                  />
                </div>
              </label>
              {err && (
                <small role="alert">
                  {login ? "كلمة المرور غير صحيحة" : "يرجى كتابة اسم الطالب"}
                </small>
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
            <div className="art" />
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
                  <small>الفروع المُجابة: {count} من {N}</small>
                  <button className="primary" onClick={submit}>
                    تسليم الاختبار
                  </button>
                </div>
                <div className="numbers">
                  {groups.map((g, q) => {
                    const f = first(q);
                    return (
                      <button
                        key={q}
                        className={
                          q === b.q
                            ? "selected"
                            : g.every((_, j) => answered(a, f + j))
                              ? "done"
                              : g.some((_, j) => answered(a, f + j))
                                ? "part"
                                : ""
                        }
                        onClick={() => move(f)}
                      >
                        {shortTitles[q]}
                      </button>
                    );
                  })}
                </div>
                <small>
                  كل الأسئلة والفروع إلزامية • الأخضر الزيتوني مكتمل، والتيل الفاتح جزئي
                </small>
              </section>
              <section className="box">
                <div className="between">
                  <h2>
                    {title(b.q)} <small>({total(b.q)} درجة)</small>
                  </h2>
                  <div className="row">
                    {groups[b.q].length > 1 &&
                      groups[b.q].map((_, j) => (
                      <button
                        key={j}
                        className={
                          b.j === j
                            ? "selected"
                            : answered(a, i - b.j + j)
                              ? "done"
                              : ""
                        }
                        onClick={() => move(i - b.j + j)}
                      >
                        {j + 1}
                      </button>
                    ))}
                  </div>
                </div>
                <small className="part-note">{parts[b.q]}</small>
                <h3>
                  <Text s={heads[b.q]} />
                </h3>
                <div className={b.kind === "work" ? "solve" : "solve one"}>
                  <div className="question">
                    <small>
                      الفرع {b.j + 1} من {groups[b.q].length}
                    </small>
                    <h3>
                      <Text s={b.text} />
                    </h3>
                    <Diagram key={i} i={i} />
                    {b.options.map((o, k) => (
                      <button
                        className={
                          (w.choice === k ? "choice picked" : "choice") +
                          (b.kind === "cmp" ? " cmp" : "")
                        }
                        key={k}
                        onClick={() => edit({ ...w, choice: k })}
                      >
                        {b.kind === "mc" && <span>{"ABCD"[k]}</span>}
                        <Text s={o} />
                      </button>
                    ))}
                  </div>
                  {b.kind === "work" && (
                    <Editor key={i} i={i} w={w} set={edit} />
                  )}
                </div>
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
                    <button className="primary" onClick={submit}>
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
            </>
          ) : teacher ? (
            <>
              <section className="box tools">
                <h2>منطقة المعلّم</h2>
                <div className="row">
                  <button onClick={() => show(-1)}>سلم التصحيح</button>
                  <button onClick={() => show(-2)}>
                    نسخة الاختبار للطباعة
                  </button>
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
                        {k + 1} • {t.name} —{" "}
                        {sum(t)}/{TOTAL}
                      </option>
                    ))}
                  </select>
                </div>
                <p>
                  المحاولات محفوظة على هذا المتصفح فقط. راجع التعليلات والصيغ
                  البديلة وعدّل درجة الفرع عند الحاجة.
                </p>
              </section>
              <Result
                a={list[view]}
                paper={view === -2}
                update={(v) => {
                  const next = list.map((t, k) => (view === k ? v : t));
                  save("attempts", next);
                  setList(next);
                }}
              />
            </>
          ) : (
            <>
              <Result
                a={a}
                showSend={!teacher && page === "result"}
                sendStatus={send}
                onResend={resend}
              />
              <button onClick={() => go("home")}>العودة إلى البداية</button>
            </>
          )}
        </main>
      )}
      <Contact />
    </>
  );
}
