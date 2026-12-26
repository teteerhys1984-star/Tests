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
  Award,
  CheckCircle2,
  GraduationCap,
  LockKeyhole,
  RotateCcw,
} from "lucide-react";
import "@fontsource-variable/cairo";
import { branches, LABELS, questions, qTitle, qTotal } from "./exam";
import { isAnswered, isComplete, num } from "./exam/grade";
import type { Answers } from "./exam/types";
import { AnswerArea, Lines, Text } from "./Tools";
import { Result, type Attempt } from "./Results";
import { TeacherArea } from "./Teacher";
import art1 from "./assets/art1.jpg";
import art2 from "./assets/art2.jpg";
import art3 from "./assets/art3.jpg";
import art4 from "./assets/art4.jpg";

const load = <T,>(key: string, fallback: T): T => {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
};
const save = (key: string, value: unknown) => localStorage.setItem(key, JSON.stringify(value));

function sound(end: boolean) {
  try {
    const ctx = new AudioContext();
    const notes = end ? [523, 659, 784, 1047] : [440, 660];
    notes.forEach((f, j) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = f;
      o.type = "sine";
      o.connect(g);
      g.connect(ctx.destination);
      const t = ctx.currentTime + j * 0.14;
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      o.start(t);
      o.stop(t + 0.36);
      if (j === notes.length - 1) o.onended = () => ctx.close();
    });
  } catch {
    /* audio unavailable */
  }
}

function Contact() {
  return (
    <footer className="noprint">
      <span>المهندس سومر شاهين</span>
      <i />
      <a href="tel:0930215022" dir="ltr">
        0930215022 <Phone size={17} />
      </a>
      <a aria-label="واتساب" href="https://wa.me/963930215022" target="_blank" rel="noreferrer">
        <svg width="27" height="27" viewBox="0 0 24 24" fill="#25d366" aria-hidden="true">
          <path d="M20.52 3.48A11.87 11.87 0 0 0 12.06 0C5.48 0 .13 5.35.13 11.93c0 2.1.55 4.15 1.59 5.96L.03 24l6.27-1.64a11.99 11.99 0 0 0 5.75 1.46h.01C18.64 23.82 24 18.47 24 11.9c0-3.18-1.24-6.17-3.48-8.42Zm-8.46 18.33a9.92 9.92 0 0 1-5.05-1.38l-.36-.21-3.72.98.99-3.63-.23-.37a9.9 9.9 0 1 1 8.37 4.61Zm5.43-7.41c-.3-.15-1.77-.87-2.04-.97-.28-.1-.48-.15-.68.15-.19.3-.77.97-.94 1.17-.18.2-.35.22-.65.07-1.75-.87-2.9-1.56-4.05-3.54-.3-.51.3-.48.87-1.59.1-.2.05-.37-.03-.52l-.92-2.22c-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.53.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.47 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.1 4.5 1.89.82 2.64.89 3.59.74 1.15-.17 2.05-.94 2.34-1.85.29-.9.29-1.21.2-1.36-.07-.1-.27-.17-.57-.32Z" />
        </svg>
      </a>
    </footer>
  );
}

const ARTS = [art1, art2, art3, art4];
const GLYPHS = ["x²", "√", "a/b", "10ⁿ", "−(a+b)", "÷"].slice(0, 6);
function Art() {
  const [k, setK] = useState(0);
  const hold = useRef(false);
  useEffect(() => {
    const t = setInterval(() => {
      if (!hold.current) setK((v) => (v + 1) % ARTS.length);
    }, 4800);
    return () => clearInterval(t);
  }, []);
  return (
    <div
      className="art"
      onMouseEnter={() => (hold.current = true)}
      onMouseLeave={() => (hold.current = false)}
    >
      {ARTS.map((src, i) => (
        <img key={i} src={src} alt="" className={i === k ? "on" : ""} draggable={false} />
      ))}
      <div className="glyphs" aria-hidden="true">
        {GLYPHS.map((g, i) => (
          <span key={i} style={{ animationDelay: `${i * -1.3}s` }} dir="ltr">
            {g}
          </span>
        ))}
      </div>
      <div className="dots">
        {ARTS.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`صورة ${i + 1}`}
            className={i === k ? "on" : ""}
            onClick={() => setK(i)}
          />
        ))}
      </div>
    </div>
  );
}

interface Draft {
  name: string;
  answers: Answers;
}

export default function App() {
  const [draft, setDraft] = useState<Draft | null>(() => load<Draft | null>("draft", null));
  const [list, setList] = useState<Attempt[]>(() => load<Attempt[]>("attempts", []));
  const [result, setResult] = useState<Attempt | null>(() => load<Attempt | null>("result", null));
  const [page, setPage] = useState<string>(() =>
    load("draft", null) ? "exam" : load("result", null) ? "result" : "home",
  );
  const [qi, setQi] = useState<number>(() => Math.min(19, Math.max(0, load<number>("index", 0))));
  const [mute, setMute] = useState<boolean>(() => load("mute", false));
  const [err, setErr] = useState(false);

  const exam = page === "exam" && !!draft;
  const home = page === "home";
  const login = page === "login";
  const teacher = page === "teacher";

  function go(p: string) {
    setPage(p);
    setErr(false);
    window.scrollTo(0, 0);
  }
  function move(i: number) {
    setQi(i);
    save("index", i);
    window.scrollTo(0, 0);
  }
  function store(d: Draft) {
    setDraft(d);
    save("draft", d);
  }
  function setAns(id: string, v: string[]) {
    if (!draft) return;
    store({ ...draft, answers: { ...draft.answers, [id]: v } });
  }
  function submit() {
    if (!draft) return;
    const att: Attempt = { name: draft.name, answers: draft.answers };
    const next = [att, ...list];
    save("attempts", next);
    setList(next);
    save("result", att);
    setResult(att);
    localStorage.removeItem("draft");
    localStorage.removeItem("index");
    setDraft(null);
    if (!mute) sound(true);
    go("result");
  }
  function backFromAdmin() {
    go(draft ? "exam" : result ? "result" : "home");
  }
  function newExam() {
    localStorage.removeItem("result");
    setResult(null);
    go("home");
  }

  const answeredCount = draft ? branches.filter((b) => isAnswered(b, draft.answers[b.id])).length : 0;
  const q = questions[qi];

  return (
    <>
      <header className="noprint">
        <div className="between">
          <div className="brand">
            <span>
              <Calculator size={27} />
            </span>
            الجبر
            <i />
            <small>الصف الثامن</small>
          </div>
          <div className="row">
            <button
              className="audio"
              title={mute ? "تشغيل الصوت" : "كتم الصوت"}
              aria-label={mute ? "تشغيل الصوت" : "كتم الصوت"}
              onClick={() => {
                save("mute", !mute);
                setMute(!mute);
              }}
            >
              {mute ? <VolumeX /> : <Volume2 />}
            </button>
            {teacher || login ? (
              <button onClick={backFromAdmin}>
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
              key={page}
              onSubmit={(e) => {
                e.preventDefault();
                const v = String(new FormData(e.currentTarget).get("entry") || "").trim();
                if (!v) return setErr(true);
                if (login) {
                  if (v !== "somer173") return setErr(true);
                  go("teacher");
                } else {
                  store({ name: v, answers: {} });
                  move(0);
                  if (!mute) sound(false);
                  go("exam");
                }
              }}
            >
              <div className="badge">
                <GraduationCap />
                {login ? "دخول خاص" : "الصف الثامن"}
              </div>
              <h1>{login ? "منطقة المعلّم" : "اختبار الجبر"}</h1>
              {home && (
                <div className="facts">
                  <span>
                    <ClipboardList />
                    20 سؤالاً
                  </span>
                  <i />
                  <span>
                    <Award />
                    100 درجة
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
                    autoComplete={login ? "current-password" : "off"}
                    type={login ? "password" : "text"}
                    placeholder={login ? "أدخل كلمة المرور" : "أدخل اسمك الكامل"}
                    onChange={() => setErr(false)}
                  />
                </div>
              </label>
              {err && (
                <small role="alert" className="alert">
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
            <Art />
          </section>
        </main>
      ) : (
        <main className="content">
          {exam && draft ? (
            <>
              <section className="box nav">
                <div className="between">
                  <strong>
                    <UserRound />
                    {draft.name}
                  </strong>
                  <small>الفروع المُجابة: {answeredCount} من 60</small>
                  <button className="primary" onClick={submit}>
                    تسليم الاختبار
                  </button>
                </div>
                <div className="numbers">
                  {questions.map((x, i) => {
                    const all = x.branches.every((b) => isComplete(b, draft.answers[b.id]));
                    const some = x.branches.some((b) => isAnswered(b, draft.answers[b.id]));
                    return (
                      <button
                        key={x.n}
                        aria-label={`${qTitle(x.n)}`}
                        className={i === qi ? "selected" : all ? "done" : some ? "part" : ""}
                        onClick={() => move(i)}
                      >
                        {x.n}
                      </button>
                    );
                  })}
                </div>
                <small>كل الأسئلة والفروع إلزامية • الأخضر مكتمل، والأزرق الفاتح جزئي</small>
              </section>
              <section className="box qbox">
                <div className="between">
                  <h2>
                    {qTitle(q.n)} <small>({num(qTotal(q))} درجات)</small>
                  </h2>
                </div>
                <h3 className="stem">
                  <Lines s={q.stem} />
                </h3>
                {q.branches.map((b, i) => (
                  <article className="branch" key={b.id}>
                    <div className="between bhead">
                      <span className="bl">({LABELS[i]})</span>
                      <small>
                        {num(b.marks)} {b.marks === 1 ? "درجة" : "درجات"}
                      </small>
                    </div>
                    <h3>
                      <Text s={b.prompt} />
                    </h3>
                    <AnswerArea
                      b={b}
                      a={draft.answers[b.id] || []}
                      set={(v) => setAns(b.id, v)}
                    />
                  </article>
                ))}
                <div className="between bottom">
                  <button disabled={!qi} onClick={() => move(qi - 1)}>
                    <ArrowRight />
                    السابق
                  </button>
                  <small>
                    <CloudCheck />
                    تم الحفظ
                  </small>
                  {qi === 19 ? (
                    <button className="primary" onClick={submit}>
                      تسليم الاختبار
                    </button>
                  ) : (
                    <button className="primary" onClick={() => move(qi + 1)}>
                      التالي
                      <ArrowLeft />
                    </button>
                  )}
                </div>
              </section>
            </>
          ) : teacher ? (
            <TeacherArea
              list={list}
              setList={(l) => {
                setList(l);
                save("attempts", l);
              }}
            />
          ) : page === "result" && result ? (
            <>
              <Result a={result} />
              <div className="row center noprint" style={{ marginBottom: 20 }}>
                <button onClick={newExam}>
                  <RotateCcw />
                  اختبار جديد
                </button>
              </div>
            </>
          ) : (
            <section className="box summary">
              <h2>لا توجد بيانات لعرضها</h2>
              <button className="primary" onClick={() => go("home")}>
                الصفحة الرئيسية
              </button>
            </section>
          )}
        </main>
      )}
      <Contact />
    </>
  );
}
