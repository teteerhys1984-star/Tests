import { useEffect, useState } from "react";
import {
  Volume2,
  VolumeX,
  LockKeyhole,
  GraduationCap,
  ArrowLeft,
  ArrowRight,
  Phone,
  UserRound,
  ClipboardList,
  Star,
  CheckCircle2,
  House,
  CloudCheck,
  BookOpenCheck,
} from "lucide-react";
import { groups, group, branch, qs, titles, total, intro } from "./exam";
import { complete, type Attempt, type AttemptMeta, type Work, score } from "./grade";
import { Figure, Text, Value } from "./Figures";
import Editor from "./Editor";
import Review from "./Review";
import { STORAGE_KEYS } from "./config";
import { buildReportText } from "./lib/report";
import {
  buildPayload,
  newAttemptId,
  retryPending,
  sendSubmission,
  type SendStatus,
} from "./lib/submit";
import welcomeImg from "./assets/welcome.jpg";
const fresh = (): { name: string; i: number; answers: Work[]; meta?: AttemptMeta } => ({
  name: "",
  i: 0,
  answers: qs.map(() => ({}) as Work),
});
function load(key: string, fallback: any) {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") ?? fallback;
  } catch {
    return fallback;
  }
}
function play(mute: boolean, end = false) {
  if (mute) return;
  try {
    const ctx = new AudioContext();
    (end ? [523, 659, 784] : [523, 784]).forEach((f, i) => {
      const o = ctx.createOscillator(),
        g = ctx.createGain(),
        t = ctx.currentTime + i * 0.13;
      o.frequency.value = f;
      o.connect(g).connect(ctx.destination);
      g.gain.setValueAtTime(0.09, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      o.start(t);
      o.stop(t + 0.36);
    });
  } catch {}
}
export default function App() {
  const [data, update] = useState<ReturnType<typeof fresh>>(() =>
      load(STORAGE_KEYS.draft, fresh()),
    ),
    [view, page] = useState(data.name ? "exam" : "home"),
    [mute, silent] = useState<boolean>(() => load(STORAGE_KEYS.mute, false)),
    [pass, setPass] = useState(""),
    [error, err] = useState(""),
    [attempts, record] = useState<Attempt[]>(() => load(STORAGE_KEYS.attempts, [])),
    [idx, pick] = useState(-1),
    [sendStatus, setSendStatus] = useState<SendStatus>("idle");
  useEffect(() => {
    void retryPending();
  }, []);
  const { name, i, answers } = data,
    g = group(i),
    w = answers[i],
    q = qs[i],
    done = answers.map(complete),
    count = done.filter(Boolean).length;
  function go(s: string) {
    page(s);
    err("");
    setPass("");
    window.scrollTo(0, 0);
  }
  function save(v: typeof data) {
    update(v);
    localStorage.setItem(STORAGE_KEYS.draft, JSON.stringify(v));
  }
  function jump(n: number) {
    save({ ...data, i: n });
    window.scrollTo(0, 0);
  }
  function change(v: Work) {
    save({
      ...data,
      answers: answers.map((a, j) => (i === j ? { ...a, ...v } : a)),
    });
  }
  function submit() {
    const now = new Date();
    const startAt = data.meta?.startAt ?? now.toISOString();
    const frozen: Attempt = {
      name,
      answers,
      meta: {
        attemptId: data.meta?.attemptId ?? newAttemptId(),
        startAt,
        submitAt: now.toISOString(),
        elapsedMs: Math.max(
          0,
          now.getTime() - (new Date(startAt).getTime() || now.getTime()),
        ),
      },
    };
    const all = [frozen, ...attempts];
    record(all);
    localStorage.setItem(STORAGE_KEYS.attempts, JSON.stringify(all));
    localStorage.removeItem(STORAGE_KEYS.draft);
    update(fresh());
    play(mute, true);
    go("result");
    setSendStatus("sending");
    void sendSubmission(
      buildPayload(frozen, buildReportText(frozen)),
    ).then(setSendStatus);
  }
  function resend() {
    const a = attempts[0];
    if (!a?.meta?.attemptId) return;
    setSendStatus("sending");
    void sendSubmission(buildPayload(a, buildReportText(a))).then(setSendStatus);
  }
  const started = !!localStorage.getItem(STORAGE_KEYS.draft);
  const home = view === "home",
    login = view === "login",
    teacher = view === "teacher";
  return (
    <>
      <header>
        <div className="bar row">
          <div className="brand row">
            <span dir="ltr">
              <b>+</b>
              <b>−</b>
              <b>×</b>
              <b>÷</b>
            </span>
            الرياضيات
          </div>
          <div className="row">
            <button
              className="sound"
              aria-label={mute ? "تشغيل الصوت" : "كتم الصوت"}
              onClick={() => {
                silent(!mute);
                localStorage.setItem(STORAGE_KEYS.mute, JSON.stringify(!mute));
                play(!mute);
              }}
            >
              {mute ? <VolumeX /> : <Volume2 />}
            </button>
            {home || view === "exam" ? (
              <button onClick={() => go("login")}>
                <LockKeyhole size={17} />
                منطقة المعلّم
              </button>
            ) : (
              <button onClick={() => go(started ? "exam" : "home")}>
                <House size={18} />
                {started ? "للأسئلة" : "الرئيسية"}
              </button>
            )}
          </div>
        </div>
      </header>
      <main className={home || login ? "welcome" : ""}>
        {home || login ? (
          <section className="hero">
            <div className="entry">
              <span className="badge row">
                <GraduationCap size={22} /> الصف الخامس
              </span>
              <h1>
                {login ? (
                  "منطقة المعلّم"
                ) : (
                  <>
                    اختبار{" "}
                    <span>
                      الرياضيات
                      <svg viewBox="0 0 200 14">
                        <path d="M4 11 Q72 -2 195 7Q84 6 4 14" fill="#ff9f34" />
                      </svg>
                    </span>
                  </>
                )}
              </h1>
              {home && (
                <div className="facts row">
                  <span>
                    <ClipboardList />9 أسئلة
                  </span>
                  <span>
                    <Star />
                    100 درجة
                  </span>
                  <span>
                    <CheckCircle2 />
                    كلّها إلزامية
                  </span>
                </div>
              )}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (login) {
                    if (pass !== "somer173")
                      return err("كلمة المرور غير صحيحة");
                    pick(-1);
                    go("teacher");
                  } else if (name.trim()) {
                    save({
                      ...data,
                      name: name.trim(),
                      meta: {
                        ...data.meta,
                        startAt: data.meta?.startAt ?? new Date().toISOString(),
                      },
                    });
                    play(mute);
                    go("exam");
                  } else err("اكتب اسم الطالب أولًا");
                }}
              >
                <label htmlFor="entry">
                  {login ? "كلمة المرور" : "اسم الطالب"}
                </label>
                <div className="input">
                  {home ? <UserRound /> : <LockKeyhole />}
                  <input
                    id="entry"
                    autoComplete="off"
                    type={home ? "text" : "password"}
                    required
                    maxLength={70}
                    placeholder={home ? "اكتب اسمك هنا" : "أدخل كلمة المرور"}
                    value={home ? name : pass}
                    onChange={(e) =>
                      home
                        ? update({ ...data, name: e.target.value })
                        : setPass(e.target.value)
                    }
                  />
                </div>
                {error && <p role="alert">{error}</p>}
                <button className="primary">
                  {login ? "دخول" : "ابدأ الاختبار"}
                  <ArrowLeft />
                </button>
              </form>
            </div>
            <div className="art">
              <img src={welcomeImg} alt="آلة حاسبة مبتسمة تحمل قلمًا" />
            </div>
          </section>
        ) : view === "exam" ? (
          <>
            <section className="card tracker">
              <div className="row justify-between flex-wrap">
                <strong>{name}</strong>
                <span>تمت الإجابة عن {count} من 29 فرعًا</span>
                <small className="row">
                  <CloudCheck /> محفوظ تلقائيًا
                </small>
              </div>
              <div className="progress">
                <div style={{ width: (count / 29) * 100 + "%" }} />
              </div>
              <nav>
                {titles.map((t, j) => (
                  <button
                    key={t}
                    aria-label={"السؤال " + t}
                    className={
                      g === j
                        ? "active"
                        : done.slice(groups[j], groups[j + 1]).every(Boolean)
                          ? "done"
                          : ""
                    }
                    onClick={() => jump(groups[j])}
                  >
                    {j + 1}
                  </button>
                ))}
              </nav>
            </section>
            <section className="card question">
              <div className="row justify-between flex-wrap">
                <h2>
                  السؤال {titles[g]} <small>• {total(g)} درجة</small>
                </h2>
                <div className="row">
                  <small>الفروع</small>
                  {qs.slice(groups[g], groups[g + 1]).map((_, k) => {
                    const n = groups[g] + k;
                    return (
                      <button
                        key={n}
                        className={n === i ? "active" : done[n] ? "done" : ""}
                        onClick={() => jump(n)}
                      >
                        {k + 1}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="examgrid">
                <div className="prompt">
                  <p>
                    <Text s={intro[g]} />
                  </p>
                  <h3>
                    {branch(i)}. <Text s={q.t} />
                  </h3>
                  <small>{q.m} درجة • إلزامي</small>
                  <Figure
                    key={i}
                    g={g}
                    i={i}
                    answers={answers}
                    change={change}
                  />
                  {q.options && (
                    <div className="options">
                      {q.options.map((x, j) => (
                        <button
                          key={x}
                          aria-pressed={w["النتيجة النهائية"] === x}
                          onClick={() => change({ "النتيجة النهائية": x })}
                        >
                          <span>{"أبجد"[j]}</span>
                          <Value s={x} />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <Editor key={i} i={i} w={w} change={change} />
              </div>
              <div className="actions row justify-between">
                <button disabled={!i} onClick={() => jump(i - 1)}>
                  <ArrowRight /> السابق
                </button>
                <button className="send" onClick={() => go("review")}>
                  مراجعة الإجابات
                </button>
                {i < 28 && (
                  <button className="primary" onClick={() => jump(i + 1)}>
                    التالي
                    <ArrowLeft />
                  </button>
                )}
              </div>
            </section>
          </>
        ) : view === "review" ? (
          <section className="card">
            <h2>مراجعة الإجابات قبل التسليم</h2>
            <p>
              تحقق من اكتمال كل سؤال قبل التسليم النهائي. يمكنك فتح أي سؤال
              للمراجعة أو الإكمال ثم العودة إلى هذه الصفحة.
            </p>
            {titles.map((t, gi) => {
              const list = answers.slice(groups[gi], groups[gi + 1]);
              const doneCount = list.filter((w, k) =>
                complete(w, groups[gi] + k),
              ).length;
              return (
                <div className="row flex-wrap review-row" key={t}>
                  <span>
                    السؤال {t} — {doneCount} من {list.length} مكتمل
                  </span>
                  <button
                    onClick={() => {
                      jump(groups[gi]);
                      go("exam");
                    }}
                  >
                    فتح الأسئلة
                  </button>
                </div>
              );
            })}
            <p>
              الفروع المُجابة: {count} من 29
              {count < 29 &&
                " — توجد فروع غير مكتملة؛ يمكنك التسليم أيضاً وستُحسب كما هي في النتيجة والتقرير."}
            </p>
            <div className="row flex-wrap">
              <button onClick={() => go("exam")}>العودة إلى الاختبار</button>
              <button className="send" onClick={submit}>
                تسليم الاختبار
              </button>
            </div>
          </section>
        ) : teacher ? (
          <>
            <section className="card">
              <h2 className="row">
                <BookOpenCheck /> منطقة المعلّم
              </h2>
              <p>المحاولات المحفوظة على هذا الجهاز: {attempts.length}</p>
              <div className="row flex-wrap">
                <button
                  className={idx === -1 ? "active" : ""}
                  onClick={() => pick(-1)}
                >
                  الاختبار وسلّم التصحيح
                </button>
                {attempts.map((a, j) => (
                  <button
                    key={j}
                    className={idx === j ? "active" : ""}
                    onClick={() => pick(j)}
                  >
                    {a.name} ·{" "}
                    {a.answers.reduce(
                      (s, x, k) => s + score(k, x, a.review?.[k]),
                      0,
                    )}{" "}
                    / 100
                  </button>
                ))}
              </div>
              <small>
                تُقبل الصيغ العددية المتكافئة. يُحتسب كل بند مستقلًا، وغير المجاب
                عنه صفر. يمكن تعديل درجة كل بند بعد مراجعة عمل الطالب. تُحفظ
                التعديلات تلقائيًا.
              </small>
            </section>
            <Review
              key={idx}
              teacher
              attempt={attempts[idx]}
              adjust={(n, points) => {
                const next = attempts.map((a, j) =>
                  j === idx
                    ? { ...a, review: { ...a.review, [n]: points } }
                    : a,
                );
                record(next);
                localStorage.setItem(STORAGE_KEYS.attempts, JSON.stringify(next));
              }}
            />
          </>
        ) : (
          <Review attempt={attempts[0]} sendStatus={sendStatus} onResend={resend} />
        )}
      </main>
      <footer className="row justify-center">
        <strong>المهندس سومر شاهين</strong>
        <i />
        <a href="tel:0930215022" dir="ltr">
          <Phone size={17} />
          0930215022
        </a>
        <a className="wa" aria-label="واتساب" href="https://wa.me/963930215022">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20.52 3.48A11.88 11.88 0 0 0 1.83 17.82L.15 24l6.32-1.66A11.88 11.88 0 0 0 20.52 3.48ZM12 21.75a9.9 9.9 0 0 1-5.26-1.51l-3.7.97.99-3.61A9.9 9.9 0 1 1 12 21.75Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15l-.94 1.16c-.18.2-.35.23-.65.08a8.13 8.13 0 0 1-4.01-3.51c-.3-.51.3-.47.86-1.59.1-.2.05-.37-.02-.52l-.91-2.2c-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.28.3-1.04 1.02-1.04 2.48s1.06 2.87 1.21 3.07c.15.2 2.1 3.21 5.08 4.5 1.89.82 2.63.89 3.57.75.58-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.3-.2-.6-.35Z" />
          </svg>
        </a>
      </footer>
    </>
  );
}
