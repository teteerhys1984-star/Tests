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
  Send,
} from "lucide-react";
import { Editor, Lines, Preview, Text, answered } from "./math";
import { Figure } from "./figures";
import { SEP, titles, type PubField, type PubQ, type QKey, type Result } from "@/lib/types";
import { bank, keyBank, publicBank, qmarks } from "@/server/bank";
import { gradeAll } from "@/server/grade";
import { TEACHER_PASSWORD } from "@/config";
import { buildReportText, downloadText, isAnswered, safeFileName, sum } from "@/lib/report";
import { sound } from "@/lib/sound";
import {
  clearState,
  emptyState,
  isMuted,
  loadAttempts,
  loadState,
  saveState,
  setMuted,
  upsertAttempt,
  type Attempt,
  type ExamState,
} from "@/lib/storage";
import {
  buildPayload,
  newAttemptId,
  pendingPayloads,
  resendPending,
  retryPending,
  sendWithRetry,
  type SendStatus,
  type SubmissionPayload,
} from "@/lib/submit";

const qs: PubQ[] = publicBank();
const keyPublic: QKey[] = keyBank(false);
const keyTeacher: QKey[] = keyBank(true);
const TOTAL = sum(qmarks);
const blank = () => qs.map((q) => q.fields.map(() => ""));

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

function Summary({ r }: { r: Result }) {
  const c = counts(r);
  return (
    <>
      <h1>نتيجة الاختبار</h1>
      <h2>{r.name}</h2>
      <h2>
        <bdi dir="ltr">
          {r.total} / {TOTAL} · {Math.round((r.total / TOTAL) * 100)}%
        </bdi>
      </h2>
      <p>
        فروع صحيحة: {c.ok}　 خاطئة أو جزئية: {c.bad}　 دون إجابة: {c.empty}
      </p>
      <p>
        {titles[0]}: {secScore(r, 0)} من {secMax(0)}　 {titles[1]}:{" "}
        {secScore(r, 1)} من {secMax(1)}
      </p>
      <small>
        التصحيح آلي. يمكن للمعلم مراجعة الحلول الكتابية وتعديل درجاتها.
      </small>
    </>
  );
}

function counts(r: Result) {
  let ok = 0,
    bad = 0,
    empty = 0;
  qs.forEach((q, i) =>
    q.fields.forEach((f, j) => {
      if (!isAnswered(f, r.answers[i]?.[j] ?? "")) empty++;
      else if (r.scores[i][j] === keyPublic[i].keys[j].w) ok++;
      else bad++;
    }),
  );
  return { ok, bad, empty };
}
const secScore = (r: Result, s: number) => sum(r.scores.filter((_, i) => qs[i].sec === s).flat());
const secMax = (s: number) => sum(qmarks.filter((_, i) => qs[i].sec === s));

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
              <Given f={f} v={ans[j] ?? ""} />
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

export default function Page() {
  const [view, V] = useState("home");
  const [name, N] = useState("");
  const [muted, M] = useState(false);
  const [answers, A] = useState<string[][]>(blank);
  const [idx, I] = useState(0);
  const [pass, P] = useState("");
  const [error, E] = useState("");
  const [busy, B] = useState(false);
  const [rows, R] = useState<Attempt[]>([]);
  const [result, S] = useState<Result | null>(null);
  const [id, D] = useState("");
  const [tab, T] = useState("list");
  const [startAt, setStartAt] = useState("");
  const [sendStatus, setSendStatus] = useState<SendStatus>("idle");
  const [pending, setPending] = useState<SubmissionPayload[]>(() =>
    pendingPayloads().map((p) => p.payload),
  );
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);
  const [savedReview, setSavedReview] = useState(false);

  useEffect(() => {
    M(isMuted());
    const st = loadState();
    const attempts = loadAttempts();
    R(attempts);
    setPending(pendingPayloads().map((p) => p.payload));
    void retryPending().then(() => setPending(pendingPayloads().map((p) => p.payload)));
    N(st.name);
    A(st.answers);
    I(st.idx);
    setStartAt(st.startAt);
    if (st.lastAttemptId) {
      const a = attempts.find((x) => x.id === st.lastAttemptId);
      if (a) {
        D(a.id);
        S({ name: a.name, answers: a.answers, scores: a.scores, total: a.total });
        if (!st.answers.flat().some((v) => v.trim())) {
          V("result");
          return;
        }
      }
    }
    if (st.name) V("exam");
  }, []);

  useEffect(() => {
    if (view === "exam" || view === "review") {
      const next: ExamState = { name, answers, idx, startAt, lastAttemptId: id || undefined };
      saveState(next);
    }
  }, [answers, name, idx, view, startAt, id]);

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
    V("exam");
    window.scrollTo(0, 0);
  };

  function home() {
    clearState();
    V("home");
    P("");
    S(null);
    D("");
    T("list");
    N("");
    I(0);
    A(blank());
    setStartAt("");
    E("");
    setSendStatus("idle");
    setPending(pendingPayloads().map((p) => p.payload));
    window.scrollTo(0, 0);
  }

  function start() {
    if (!name.trim()) {
      E("أدخل اسم الطالب");
      return;
    }
    const clean = name.trim();
    N(clean);
    D("");
    const now = new Date().toISOString();
    setStartAt((prev) => prev || now);
    sound(muted);
    V("exam");
    E("");
    window.scrollTo(0, 0);
  }

  async function submit() {
    if (busy) return;
    B(true);
    E("");
    try {
      const scores = gradeAll(answers);
      const total = sum(scores.flat());
      const submitDate = new Date();
      const attempt: Attempt = {
        id: newAttemptId(),
        name: name.trim(),
        answers,
        scores,
        total,
        startAt: startAt || submitDate.toISOString(),
        submitAt: submitDate.toISOString(),
      };
      const list = upsertAttempt(attempt);
      R(list);
      D(attempt.id);
      S({ name: attempt.name, answers, scores, total });
      setSavedReview(false);
      clearState();
      setStartAt("");
      V("result");
      sound(muted, true);
      window.scrollTo(0, 0);

      const reportText = buildReportText({
        name: attempt.name,
        answers,
        scores,
        qs,
        keys: keyPublic,
        qmarks,
        startAt: attempt.startAt,
        submitAt: attempt.submitAt,
      });
      const payload = buildPayload({
        attemptId: attempt.id,
        studentName: attempt.name,
        startAt: new Date(attempt.startAt),
        submitAt: submitDate,
        answers,
        scores,
        qs,
        keys: keyPublic,
        qmarks,
        reportText,
      });
      setSendStatus("sending");
      const ok = await sendWithRetry(payload);
      setSendStatus(ok ? "success" : "failed");
      setPending(pendingPayloads().map((p) => p.payload));
    } catch {
      E("تعذّر حفظ النتيجة، حاول مجدداً");
    } finally {
      B(false);
    }
  }

  function teacherLogin() {
    if (pass !== TEACHER_PASSWORD) {
      E("كلمة المرور غير صحيحة");
      return;
    }
    E("");
    R(loadAttempts());
    V("teacher");
    T("list");
    S(null);
    window.scrollTo(0, 0);
  }

  function saveTeacher() {
    if (!result) return;
    const a = rows.find((x) => x.id === id);
    if (!a) return;
    const updated: Attempt = { ...a, name: result.name, scores: result.scores, total: result.total };
    R(upsertAttempt(updated));
    setSavedReview(true);
  }

  async function resend() {
    setResending(true);
    setResent(false);
    let ok = true;
    for (const { payload } of pendingPayloads()) {
      ok = (await resendPending(payload)) && ok;
    }
    setPending(pendingPayloads().map((p) => p.payload));
    setResending(false);
    setResent(ok);
    setSendStatus(ok ? "success" : "failed");
  }

  const login = view === "login",
    teacher = view === "teacher",
    exam = view === "exam",
    review = view === "review";
  const cur = qs[idx];
  const curResult = result ?? (id ? (() => {
    const a = rows.find((x) => x.id === id);
    return a ? { name: a.name, answers: a.answers, scores: a.scores, total: a.total } : null;
  })() : null);

  const report = () => {
    if (!curResult) return;
    downloadText(
      `نتيجة-${safeFileName(curResult.name)}.txt`,
      buildReportText({
        name: curResult.name,
        answers: curResult.answers,
        scores: curResult.scores,
        qs,
        keys: keyPublic,
        qmarks,
      }),
    );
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
              <button onClick={() => V("login")}>
                <LockKeyhole size={18} />
                منطقة المعلم
              </button>
            ) : (
              !exam &&
              !review && (
                <button onClick={home}>
                  <House size={18} />
                  الرئيسية
                </button>
              )
            )}
            <button
              aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
              onClick={() => {
                setMuted(!muted);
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
                start();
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
                    {qs.length} سؤالًا
                  </span>
                  <i />
                  <span>
                    <Layers />
                    {totalBranches} فرعًا
                  </span>
                  <i />
                  <span>
                    <Award />
                    {TOTAL} درجة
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
              {pending.length > 0 && (
                <div className="tools sync">
                  <button
                    type="button"
                    disabled={resending || busy}
                    onClick={() => void resend()}
                  >
                    <Send size={16} />
                    {resending ? "جارٍ إعادة الإرسال…" : "إعادة إرسال المحاولة المعلّقة"}
                  </button>
                  {resent && <small>تم الإرسال بنجاح</small>}
                </div>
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
                    {s} · {secMax(j)} درجة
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
                            S({
                              name: row.name,
                              answers: row.answers,
                              scores: row.scores,
                              total: row.total,
                            });
                            D(row.id);
                            T("review");
                          }}
                        >
                          {row.name}
                          <b dir="ltr">{row.total} / {TOTAL}</b>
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
          {review && (
            <div className="paper">
              <div className="line">
                <b>مراجعة الإجابات قبل التسليم</b>
                <span>
                  أُجيب عن {doneBranches} من {totalBranches} فرعًا
                </span>
              </div>
              <p>
                راجع إجاباتك، ثم اضغط «تسليم الاختبار». يمكنك الضغط على رقم السؤال
                للعودة إليه وتعديل إجابتك.
              </p>
              <div className="numbers">
                {qs.map((q, i) => (
                  <button
                    key={i}
                    className={done[i] ? "done" : ""}
                    onClick={() => go(i)}
                    aria-label={`${label(i)}${done[i] ? " (مجاب)" : " (غير مكتمل)"}`}
                  >
                    {done[i] && <Check size={13} />}
                    {num(i)}
                  </button>
                ))}
              </div>
              <div className="tools">
                <button onClick={() => V("exam")}>
                  <ArrowRight />
                  العودة إلى الاختبار
                </button>
                <button className="dark" disabled={busy} onClick={() => void submit()}>
                  تسليم الاختبار
                </button>
              </div>
            </div>
          )}
          {(teacher && (tab !== "list" || result)) || (result && !exam && !review) ? (
            <>
              {result && (view === "result" || (teacher && tab === "review")) && (
                <div className="paper">
                  <Summary r={result} />
                  <div className="tools">
                    <button onClick={report}>
                      <Download />
                      تنزيل التقرير TXT
                    </button>
                    <button onClick={() => window.print()}>
                      <Printer />
                      طباعة
                    </button>
                    {view === "result" && sendStatus === "sending" && (
                      <small>جارٍ إرسال النتيجة…</small>
                    )}
                    {view === "result" && sendStatus === "success" && (
                      <small>تم إرسال النتيجة بنجاح</small>
                    )}
                    {view === "result" && sendStatus === "failed" && pending.length > 0 && (
                      <button disabled={resending || busy} onClick={() => void resend()}>
                        <Send size={16} />
                        {resending ? "جارٍ إعادة الإرسال…" : "إعادة إرسال المحاولة"}
                      </button>
                    )}
                  </div>
                  {view === "result" && resent && <small>تم الإرسال بنجاح</small>}
                </div>
              )}
              {qs.map((q, i) => {
                const firstOfSec = i === first(q.sec);
                return (
                  <article key={i} className="paper">
                    {firstOfSec && (
                      <h2>
                        {titles[q.sec]} ·{" "}
                        {result && `${secScore(result, q.sec)} من `}
                        {secMax(q.sec)} درجة
                      </h2>
                    )}
                    <Review
                      q={q}
                      i={i}
                      k={teacher ? keyTeacher[i] : keyPublic[i]}
                      label={label(i)}
                      source={teacher}
                      ans={result?.answers[i]}
                      sc={result?.scores[i]}
                      edit={
                        teacher && result && tab === "review"
                          ? (j, v) => {
                              const scores = structuredClone(result.scores);
                              scores[i][j] = v;
                              S({ ...result, scores, total: sum(scores.flat()) });
                              setSavedReview(false);
                            }
                          : undefined
                      }
                    />
                  </article>
                );
              })}
            </>
          ) : null}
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
          {exam && (
            <div className="actions">
              <button disabled={!idx || busy} onClick={() => go(idx - 1)}>
                <ArrowRight />
                السابق
              </button>
              {idx < qs.length - 1 && (
                <button className="primary" disabled={busy} onClick={() => go(idx + 1)}>
                  التالي
                  <ArrowLeft />
                </button>
              )}
              <button disabled={busy} onClick={() => { V("review"); window.scrollTo(0, 0); }}>
                مراجعة الإجابات
              </button>
              <button disabled={busy} className="dark" onClick={() => void submit()}>
                تسليم الاختبار
              </button>
            </div>
          )}
          {teacher && result && tab === "review" && (
            <button className="primary" disabled={busy} onClick={saveTeacher}>
              <Save />
              حفظ المراجعة
            </button>
          )}
          {teacher && savedReview && <small>تم حفظ تعديلات المراجعة</small>}
          {error && <p role="alert">{error}</p>}
        </main>
      )}
      <Footer />
    </>
  );
}
