"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Calculator,
  Check,
  ClipboardList,
  Download,
  GraduationCap,
  House,
  Info,
  Layers,
  LockKeyhole,
  Phone,
  Printer,
  Save,
  UserRound,
  Volume2,
  VolumeX,
} from "lucide-react";
import { PART_COUNT, SECTIONS, questionMarks, questions, sectionTotals, type Answers, type Result } from "@/lib/exam";
import type { PublicKey } from "@/lib/publicKeys";
import { Figure } from "./figures";
import { PartInput, Text } from "./math";
import { ReviewQuestion, download, isAnswered, letters, markWord, qLabel, reportText } from "./review";

const STORE = "math8-exam-v2";
const blank = (): Answers => ({});

function Footer() {
  return (
    <footer>
      <strong>المهندس سومر شاهين</strong>
      <i />
      <a href="tel:0930215022">
        <Phone size={17} />
        0930215022
      </a>
      <a aria-label="واتساب" href="https://wa.me/963930215022" target="_blank" rel="noreferrer">
        <svg width="25" height="25" viewBox="0 0 24 24" fill="#19af64" aria-hidden="true">
          <path
            fillRule="evenodd"
            d="M12 1a11 11 0 0 0-9.5 16.54L1 23l5.64-1.48A11 11 0 1 0 12 1Zm0 2a9 9 0 1 1-4.95 16.52l-3.27.86.87-3.2A9 9 0 0 1 12 3Zm-3.5 4c-.45 0-1.8 1.1-1.8 2.8 0 2 2.9 6.1 6.65 7.2 2.45.86 3.96-.55 4.1-1.52.15-.85.08-1.06-.28-1.23l-2.28-1.09c-.39-.18-.57-.13-.8.2l-.98 1.14c-.28.31-.63.17-.98 0a8 8 0 0 1-3.09-2.83c-.2-.36-.07-.5.1-.68l.78-1c.14-.26.07-.49-.01-.7L9.09 7.3C8.96 7 8.75 7 8.5 7Z"
          />
        </svg>
      </a>
    </footer>
  );
}

function CoverArt() {
  return (
    <div className="art" aria-hidden="true">
      <svg viewBox="0 0 400 420" preserveAspectRatio="xMidYMid meet">
        <g fill="none" stroke="#152e46" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" opacity=".85">
          <path d="M70 300H250L160 130Z" />
          <path d="M115 215H205" stroke="#bf7421" />
          <path d="M240 330 330 200 340 330Z" opacity=".5" />
          <circle cx="300" cy="105" r="46" opacity=".45" />
          <circle cx="300" cy="105" r="22" opacity=".45" />
          <path d="M70 300v-18h18" strokeWidth="1.8" />
        </g>
        <g fill="#152e46" fontFamily="KaTeX_Math, serif" fontStyle="italic" fontSize="26" opacity=".8">
          <text x="150" y="118">A</text>
          <text x="46" y="325">B</text>
          <text x="256" y="325">C</text>
          <text x="40" y="70" fontSize="40">√x</text>
          <text x="262" y="394" fontSize="34">x²</text>
          <text x="60" y="390" fontSize="34">a⁄b</text>
        </g>
      </svg>
    </div>
  );
}

export default function Page() {
  const [view, setView] = useState<"home" | "exam" | "result">("home");
  const [name, setName] = useState("");
  const [muted, setMuted] = useState(false);
  const [answers, setAnswers] = useState<Answers>(blank);
  const [idx, setIdx] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [openPad, setOpenPad] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [keys, setKeys] = useState<Record<string, PublicKey>>({});
  const [ready, setReady] = useState(false);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    setMuted(localStorage.getItem("math8-mute") === "1");
    try {
      const raw = localStorage.getItem(STORE);
      if (raw) {
        const d = JSON.parse(raw);
        if (d && typeof d.name === "string" && d.answers && typeof d.answers === "object") {
          setAnswers(d.answers);
          setName(d.name);
          setIdx(Math.min(Math.max(Number(d.idx) || 0, 0), questions.length - 1));
          setView("exam");
        }
      }
    } catch {
      localStorage.removeItem(STORE);
    }
    setReady(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (ready && view === "exam") localStorage.setItem(STORE, JSON.stringify({ answers, name, idx }));
  }, [answers, name, idx, view, ready]);

  const sound = (end = false) => {
    if (muted) return;
    try {
      const c = new AudioContext();
      (end ? [523, 659, 784] : [440, 659]).forEach((f, j) => {
        const o = c.createOscillator();
        const g = c.createGain();
        const t = c.currentTime + j * 0.13;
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
    setView("home");
    setName("");
    setAnswers(blank());
    setIdx(0);
    setResult(null);
    setError("");
    setOpenPad(null);
    window.scrollTo(0, 0);
  }
  async function submit() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/exam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, answers }),
      });
      if (!res.ok) {
        setError("تعذّر التسليم، حاول مجدداً");
        return;
      }
      const data = await res.json();
      setKeys(Object.fromEntries((data.keys as PublicKey[]).map((k) => [k.id, k])));
      setResult(data.result);
      localStorage.removeItem(STORE);
      setView("result");
      sound(true);
      window.scrollTo(0, 0);
    } catch {
      setError("تعذّر الاتصال بالخادم، حاول مجدداً");
    } finally {
      setBusy(false);
    }
  }

  const go = (i: number) => {
    setIdx(i);
    setOpenPad(null);
    window.scrollTo(0, 0);
  };
  const q = questions[idx];
  const qDone = questions.map((x) => x.parts.every((p) => isAnswered(p, answers[p.id])));
  const answered = questions.reduce((s, x) => s + x.parts.filter((p) => isAnswered(p, answers[p.id])).length, 0);

  const exam = view === "exam";
  const home_ = view === "home";

  let summary: React.ReactNode = null;
  if (result) {
    const parts = questions.flatMap((x) => x.parts);
    const correct = parts.filter((p) => (result.scores[p.id] ?? 0) === p.marks).length;
    const empty = parts.filter((p) => !isAnswered(p, result.answers[p.id])).length;
    summary = (
      <div className="paper">
        <h1>نتيجة الاختبار</h1>
        <h2>{result.name}</h2>
        <h2 dir="ltr">
          {result.total} / 100 · {result.total}%
        </h2>
        <div className="result-grid">
          <div>
            <small>{SECTIONS[0]}</small>
            <b dir="ltr">
              {result.geo} / {sectionTotals[0]}
            </b>
          </div>
          <div>
            <small>{SECTIONS[1]}</small>
            <b dir="ltr">
              {result.alg} / {sectionTotals[1]}
            </b>
          </div>
          <div>
            <small>الفروع الصحيحة</small>
            <b>{correct}</b>
          </div>
          <div>
            <small>الفروع الخاطئة أو الجزئية</small>
            <b>{PART_COUNT - empty - correct}</b>
          </div>
          <div>
            <small>الفروع غير المجابة</small>
            <b>{empty}</b>
          </div>
        </div>
        <small>التصحيح آلي. يمكن للمعلم مراجعة الحلول الكتابية وتعديل درجاتها.</small>
        <div className="tools" style={{ marginTop: 14 }}>
          <button onClick={() => download(result.name, reportText(result, keys, sectionTotals))}>
            <Download />
            تنزيل التقرير TXT
          </button>
          <button onClick={() => window.print()}>
            <Printer />
            طباعة
          </button>
        </div>
      </div>
    );
  }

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
            {home_ ? (
              <Link href="/teacher">
                <LockKeyhole size={18} />
                منطقة المعلم
              </Link>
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
                localStorage.setItem("math8-mute", muted ? "0" : "1");
                setMuted(!muted);
              }}
            >
              {muted ? <VolumeX /> : <Volume2 />}
            </button>
          </div>
        </div>
      </header>

      {home_ ? (
        <main className="landing">
          <div className="cover">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!name.trim()) {
                  setError("أدخل اسم الطالب");
                  return;
                }
                setName(name.trim());
                sound();
                setView("exam");
                setError("");
                window.scrollTo(0, 0);
              }}
            >
              <div className="badge">
                <GraduationCap size={21} />
                الصف الثامن
              </div>
              <h1>
                اختبار <em>الرياضيات</em>
              </h1>
              <div className="facts">
                <span>
                  <ClipboardList />
                  {questions.length} سؤالاً رئيسياً
                </span>
                <i />
                <span>
                  <Layers />
                  {PART_COUNT} فرعًا
                </span>
                <i />
                <span>
                  <Award />
                  100 درجة
                </span>
              </div>
              <label htmlFor="name">اسم الطالب</label>
              <div className="input">
                <UserRound />
                <input id="name" required maxLength={90} type="text" placeholder="أدخل اسمك الكامل" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <button className="primary">
                ابدأ الاختبار
                <ArrowLeft />
              </button>
              <p className="hint">
                <Info size={17} />
                جميع الأسئلة والفروع إلزامية
              </p>
              {error && <p role="alert">{error}</p>}
            </form>
            <CoverArt />
          </div>
        </main>
      ) : (
        <main className="workspace">
          {exam && (
            <div className="paper navigation">
              <div className="line">
                <strong>{name}</strong>
                <span>
                  <Save size={14} style={{ verticalAlign: "-2px" }} /> حفظ تلقائي · تمت الإجابة عن {answered} من {PART_COUNT} فرعًا
                </span>
              </div>
              <nav>
                {SECTIONS.map((s, j) => (
                  <button key={s} aria-pressed={q.section === j} onClick={() => go(questions.findIndex((x) => x.section === j))}>
                    {s} · {sectionTotals[j]} درجة
                  </button>
                ))}
              </nav>
              <div className="numbers">
                {questions.map(
                  (x, i) =>
                    x.section === q.section && (
                      <button key={x.id} className={qDone[i] ? "done" : ""} aria-pressed={idx === i} aria-label={`${qLabel(x)}${qDone[i] ? " — مكتمل" : ""}`} onClick={() => go(i)}>
                        {qDone[i] && <Check size={13} />}
                        {qLabel(x).split(" · ")[1]}
                      </button>
                    ),
                )}
              </div>
            </div>
          )}

          {summary}

          {exam && (
            <article className="paper" key={q.id}>
              <div className="line">
                <b>{qLabel(q)}</b>
                <span>
                  {questionMarks(q)} {markWord(questionMarks(q))} · {qDone[idx] ? "مجاب" : "غير مكتمل"}
                </span>
              </div>
              <div className="intro">
                <div>
                  <Text s={q.intro} />
                </div>
                {q.fig && <Figure id={q.fig} />}
              </div>
              {q.parts.map((p, i) => (
                <section key={p.id} className="part">
                  <div className="part-head">
                    <div>
                      <b className="lt">{letters[i]}</b>
                      <span>
                        <Text s={p.prompt} />
                      </span>
                    </div>
                    <small>
                      {p.marks} {markWord(p.marks)}
                    </small>
                  </div>
                  <PartInput
                    part={p}
                    value={answers[p.id] ?? ""}
                    onChange={(v) => setAnswers((a) => ({ ...a, [p.id]: v }))}
                    openPad={openPad}
                    setOpenPad={setOpenPad}
                  />
                </section>
              ))}
            </article>
          )}

          {result &&
            questions.map((x, i) => (
              <div key={x.id}>
                {(i === 0 || questions[i - 1].section !== x.section) && (
                  <div className="paper">
                    <h2>
                      {SECTIONS[x.section]} · {questions.filter((y) => y.section === x.section).reduce((s, y) => s + y.parts.reduce((t, p) => t + (result.scores[p.id] ?? 0), 0), 0)} من {sectionTotals[x.section]} درجة
                    </h2>
                  </div>
                )}
                <ReviewQuestion q={x} answers={result.answers} scores={result.scores} keys={keys} />
              </div>
            ))}

          {exam && (
            <div className="actions">
              <button disabled={!idx || busy} onClick={() => go(idx - 1)}>
                <ArrowRight />
                السابق
              </button>
              {idx < questions.length - 1 && (
                <button className="primary" disabled={busy} onClick={() => go(idx + 1)}>
                  التالي
                  <ArrowLeft />
                </button>
              )}
              <button disabled={busy} className="dark" onClick={submit}>
                تسليم الاختبار
              </button>
            </div>
          )}
          {error && <p role="alert">{error}</p>}
        </main>
      )}
      <Footer />
    </>
  );
}
