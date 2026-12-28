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
  sections,
  items,
  total,
  groups,
  units,
  grand,
  firstOf,
  paperInfo,
  extraction,
  type Item,
} from "./exam";
import { answered, blank, mark, rule, type Attempt } from "./grade";
import { Text, MathText, Written, Diagram, Editor } from "./Tools";
import { EXAM_ID } from "./config";
import { buildReport } from "./report";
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
const K_DRAFT = `${EXAM_ID}:draft`;
const K_ATTEMPTS = `${EXAM_ID}:attempts`;
const K_INDEX = `${EXAM_ID}:index`;
const K_MUTE = `${EXAM_ID}:mute`;
const K_META = `${EXAM_ID}:meta`;
type Meta = { attemptId: string; startAt: string };
const load = (key: string, fallback: any) => {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") ?? fallback;
  } catch {
    return fallback;
  }
};
const save = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore storage errors */
  }
};
const title = (q: number) => titles[q];
const L = "ABCD";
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
function Opt({ b, o }: { b: Pick<Item, "kind">; o: string }) {
  return b.kind === "cmp" ? <MathText s={o} /> : <Text s={o} />;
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
}: {
  a?: Attempt;
  update?: (v: Attempt) => void;
  paper?: boolean;
}) {
  const marks = items.map((_, i) => mark(a || blank(), i)),
    score = marks.reduce((s, t) => s + t.score, 0),
    pct = Math.round((score / grand) * 100),
    right = marks.filter((t, i) => t.score === items[i].m).length,
    empty = marks.filter((t) => !t.used).length,
    stats = `صحيحة: ${right}   •   غير صحيحة أو جزئية: ${N - right - empty}   •   بلا إجابة: ${empty}`;
  const grouped = groups.map((_, q) => marks.filter((_, i) => items[i].q === q));
  const complete = grouped.filter(
    (g, q) => g.reduce((s, m) => s + m.score, 0) === total(q),
  ).length;
  const skipped = grouped.filter((g) => g.every((m) => !m.used)).length;
  const mainStats = `الأسئلة — صحيحة: ${complete} • غير صحيحة أو جزئية: ${groups.length - complete - skipped} • بلا إجابة: ${skipped}`;
  function download() {
    if (!a) return;
    const txt = buildReport(a);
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
              : `سلم التصحيح • ${grand} درجة`}
        </h2>
        {paper && (
          <p className="paper">
            {paperInfo.model} • {paperInfo.exam} • {paperInfo.subject} • المدة:{" "}
            {paperInfo.duration} • الدرجة: {paperInfo.total} • الاسم: ..............
          </p>
        )}
        {a ? (
          <>
            <h1 dir="ltr">
              {score} / {grand} · {pct}%
            </h1>
            <p>{mainStats}</p>
            <p>الفروع — {stats}</p>
          </>
        ) : (
          <p>
            جميع الأسئلة والفروع إلزامية • المجموع {grand} درجة •{" "}
            {groups.map((_, q) => title(q) + " " + total(q)).join(" • ")}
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
        </div>
      </section>
      {!a && !paper && (
        <section className="box notes">
          <h2>ملاحظات الاستخراج من صورة الورقة</h2>
          <ul>
            {extraction.map((t, k) => (
              <li key={k}>
                <Text s={t} />
              </li>
            ))}
          </ul>
        </section>
      )}
      {groups.map((g, q) => {
        const multi = g.length > 1;
        return (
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
            {(q === 0 || q === 1 || q === 2 || q === 7) && (
              <div className="sect">{sections[q]}</div>
            )}
            <h3>
              <Text s={heads[q]} />
            </h3>
            <Diagram q={q} />
            {g.map((b, j) => {
              const i = firstOf(q) + j,
                r = marks[i],
                w = a?.work[i];
              return (
                <article key={i}>
                  <div className="between">
                    <h3>
                      {multi && j + 1 + ". "}
                      <Text s={b.text} />
                    </h3>
                    <b dir="ltr">
                      {a && r.score + " / "}
                      {b.m}
                    </b>
                  </div>
                  {b.options.map((o, k) => (
                    <span className="opt" key={k}>
                      {b.kind === "cmp" ? "" : L[k] + ". "}
                      <Opt b={b} o={o} />
                    </span>
                  ))}
                  {paper ? (
                    <div style={{ height: 90 }} />
                  ) : (
                    <>
                      {w && (
                        <div className="submitted">
                          {b.options.length > 0 && (
                            <>
                              الاختيار:{" "}
                              {w.choice != null ? (
                                <>
                                  {b.kind === "cmp" ? "" : L[w.choice] + ". "}
                                  <Opt b={b} o={b.options[w.choice]} />
                                </>
                              ) : (
                                "—"
                              )}
                            </>
                          )}
                          {b.f.map((l, k) => (
                            <div key={k}>
                              {l}: <Written s={w.fields[k]} />
                            </div>
                          ))}
                          <div>
                            {a?.adjust?.[i] != null
                              ? "بعد مراجعة المعلّم"
                              : b.n > 0
                                ? `الخطوات: ${r.steps} • الإجابة: ${r.final}`
                                : `الإجابة: ${r.final}`}
                          </div>
                        </div>
                      )}
                      <p className="good">
                        الإجابة الصحيحة:{" "}
                        {b.options.length ? (
                          <>
                            {b.kind === "cmp" ? "" : L[b.ans!] + ". "}
                            <Opt b={b} o={b.answer} />
                          </>
                        ) : b.kind === "text" || b.kind === "proof" ? (
                          <bdi>{b.answer}</bdi>
                        ) : (
                          <Written s={b.answer} />
                        )}{" "}
                        {units[i] && units[i] !== "°" ? units[i] : ""}
                      </p>
                      <p>
                        <Text s={b.why} />
                      </p>
                      <small>
                        <Text s={rule(i)} />
                      </small>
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
                            {Array.from({ length: b.m / 5 + 1 }, (_, v) => (
                              <option key={v}>{v * 5}</option>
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
        );
      })}
    </>
  );
}
export default function App() {
  const [a, setA] = useState<Attempt>(() => load(K_DRAFT, blank())),
    [list, setList] = useState<Attempt[]>(() => load(K_ATTEMPTS, [])),
    [page, open] = useState(load(K_DRAFT, null) ? "exam" : "home"),
    [i, index] = useState<number>(() =>
      Math.min(N - 1, Math.max(0, load(K_INDEX, 0))),
    ),
    [mute, toggle] = useState<boolean>(() => load(K_MUTE, false)),
    [err, error] = useState(false),
    [view, show] = useState(-1),
    [sendStatus, setSendStatus] = useState<SendStatus>("idle"),
    [lastPayload, setLastPayload] = useState<SubmissionPayload | null>(null);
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
    save(K_INDEX, j);
    window.scrollTo(0, 0);
  }
  function store(v: Attempt) {
    setA(v);
    save(K_DRAFT, v);
  }
  function edit(work: typeof w) {
    store({ ...a, work: a.work.map((t, k) => (i === k ? work : t)) });
  }
  function dispatch(payload: SubmissionPayload) {
    setLastPayload(payload);
    setSendStatus("sending");
    void sendWithRetry(payload).then((ok) =>
      setSendStatus(ok ? "success" : "failed"),
    );
  }
  function submit() {
    const next = [a, ...list];
    save(K_ATTEMPTS, next);
    setList(next);
    const meta: Meta = load(K_META, null) ?? {
      attemptId: newAttemptId(),
      startAt: new Date().toISOString(),
    };
    const submitAt = new Date().toISOString();
    const startMs = Date.parse(meta.startAt);
    const elapsedSec = Number.isFinite(startMs)
      ? Math.max(0, Math.round((Date.parse(submitAt) - startMs) / 1000))
      : 0;
    try {
      localStorage.removeItem(K_DRAFT);
      localStorage.removeItem(K_META);
    } catch {
      /* ignore */
    }
    if (!mute) sound(true);
    dispatch(
      buildPayload({
        attempt: a,
        attemptId: meta.attemptId,
        startAt: meta.startAt,
        submitAt,
        elapsedSec,
      }),
    );
    go("result");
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
                save(K_MUTE, !mute);
                toggle(!mute);
              }}
            >
              {mute ? <VolumeX /> : <Volume2 />}
            </button>
            {teacher || login ? (
              <button onClick={() => go(load(K_DRAFT, null) ? "exam" : "home")}>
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
                  save(K_META, {
                    attemptId: newAttemptId(),
                    startAt: new Date().toISOString(),
                  });
                  store({ ...blank(), name: v });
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
                    {grand} درجة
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
            <div className="art" aria-hidden="true">
              <span className="chip c1" dir="ltr">
                <b>x² + 2x = 8</b>
              </span>
              <span className="chip c3" dir="ltr">
                <b>π ≈ 3.14</b>
              </span>
            </div>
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
                    الفروع المُجابة: {count} من {N}
                  </small>
                  <button className="primary" onClick={submit}>
                    تسليم الاختبار
                  </button>
                </div>
                <div className="numbers">
                  {groups.map((g, q) => {
                    const first = firstOf(q);
                    return (
                      <button
                        key={q}
                        title={title(q)}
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
                        {q + 1}
                      </button>
                    );
                  })}
                </div>
                <small>
                  {paperInfo.model} • {paperInfo.exam} • الدرجة الكلية{" "}
                  {paperInfo.total} • كل الأسئلة والفروع إلزامية • الأخضر مكتمل،
                  والأصفر الفاتح جزئي
                </small>
              </section>
              <section className="box">
                <div className="between">
                  <h2>
                    {title(b.q)} <small>({total(b.q)} درجة)</small>
                  </h2>
                  {groups[b.q].length > 1 && (
                    <div className="row">
                      {groups[b.q].map((_, j) => (
                        <button
                          key={j}
                          aria-label={"الفرع " + (j + 1)}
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
                  )}
                </div>
                <div className="sect">{sections[b.q]}</div>
                <h3>
                  <Text s={heads[b.q]} />
                </h3>
                <div className={b.f.length ? "solve" : "solve one"}>
                  <div className="question">
                    <small>
                      {groups[b.q].length > 1 ? `الفرع ${b.j + 1} • ` : ""}
                      {title(b.q)}
                    </small>
                    <h3>
                      <Text s={b.text} />
                    </h3>
                    <Diagram q={b.q} />
                    <div className={b.kind === "cmp" ? "opts-cmp" : ""}>
                      {b.options.map((o, k) => (
                        <button
                          className={
                            (w.choice === k ? "choice picked" : "choice") +
                            (b.kind === "cmp" ? " cmp" : "")
                          }
                          key={k}
                          aria-pressed={w.choice === k}
                          onClick={() => edit({ ...w, choice: k })}
                        >
                          {b.kind !== "cmp" && <span>{L[k]}</span>}
                          <Opt b={b} o={o} />
                        </button>
                      ))}
                    </div>
                  </div>
                  {b.f.length > 0 && <Editor key={i} i={i} w={w} set={edit} />}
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
                        {k + 1} • {t.name} —{" "}
                        {items.reduce((s, _, j) => s + mark(t, j).score, 0)}/
                        {grand}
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
                  save(K_ATTEMPTS, next);
                  setList(next);
                }}
              />
            </>
          ) : (
            <>
              {sendStatus !== "idle" && (
                <section className="box tools" role="status" aria-live="polite">
                  {sendStatus === "sending" && (
                    <p>جارٍ إرسال النتيجة إلى المعلّم…</p>
                  )}
                  {sendStatus === "success" && (
                    <p>تم إرسال النتيجة إلى المعلّم بنجاح.</p>
                  )}
                  {sendStatus === "failed" && (
                    <div className="row between">
                      <p>
                        تعذّر إرسال النتيجة الآن — حُفظت محلياً وسيُعاد إرسالها
                        تلقائياً عند فتح الاختبار.
                      </p>
                      {lastPayload && (
                        <button
                          className="primary"
                          onClick={() => dispatch(lastPayload)}
                        >
                          إعادة الإرسال
                        </button>
                      )}
                    </div>
                  )}
                </section>
              )}
              <Result a={a} />
              <button onClick={() => go("home")}>العودة إلى البداية</button>
            </>
          )}
        </main>
      )}
      <Contact />
    </>
  );
}
