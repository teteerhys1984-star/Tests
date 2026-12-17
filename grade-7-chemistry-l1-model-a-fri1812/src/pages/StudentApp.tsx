import { useEffect, useMemo, useRef, useState } from "react";
import { ALL_BRANCHES, QUESTIONS, TOTAL_MARKS } from "@/exam/data";
import { LETTERS, type Branch } from "@/exam/types";
import { ContactBar, QuestionHead, ReviewBranch, TopBar, TITLE } from "@/components/Shared";
import { Ltr, Rich } from "@/components/Rich";
import { ArrowLeft, ArrowRight, Check, Download, Flask, Refresh } from "@/components/Icons";
import { AtomFigure, Figure } from "@/components/Figures";
import { computeScore } from "@/lib/scoring";
import { downloadReport } from "@/lib/report";
import { buildPayload, newAttemptId, retryPending, sendWithRetry, type SendStatus } from "@/lib/submit";
import { playStart, playSubmit } from "@/lib/sound";
import {
  clearSession,
  emptySession,
  loadAttempts,
  loadSession,
  saveAttempts,
  saveSession,
  type Session,
} from "@/lib/storage";

interface Props {
  muted: boolean;
  onToggleMute: () => void;
}

export default function StudentApp({ muted, onToggleMute }: Props) {
  const [session, setSession] = useState<Session>(() => loadSession());
  const [sendStatus, setSendStatus] = useState<SendStatus>("idle");

  // إعادة إرسال أي محاولة معلّقة لهذا الاختبار عند فتحه (بنفس attemptId)
  useEffect(() => {
    void retryPending();
  }, []);

  useEffect(() => {
    saveSession(session);
  }, [session]);

  const start = (name: string) => {
    playStart(muted);
    setSession({ ...emptySession(), name, started: true, attemptId: newAttemptId(), startAt: new Date().toISOString() });
  };

  const deliverSession = (s: Session) => {
    const attemptId = s.attemptId ?? newAttemptId();
    const submitAt = s.submitAt ?? new Date().toISOString();
    const startMs = s.startAt ? Date.parse(s.startAt) : NaN;
    const elapsedSec = typeof s.elapsedSec === "number" ? s.elapsedSec : Number.isFinite(startMs) ? Math.max(0, Math.floor((Date.parse(submitAt) - startMs) / 1000)) : 0;
    const payload = buildPayload({ attemptId, studentName: s.name, startAt: s.startAt ?? submitAt, submitAt, elapsedSec, answers: s.answers });
    setSendStatus("sending");
    void sendWithRetry(payload).then((ok) => setSendStatus(ok ? "success" : "failed"));
    return { attemptId, submitAt, elapsedSec };
  };

  const resend = () => {
    const meta = deliverSession(session);
    if (!session.attemptId || !session.submitAt) setSession({ ...session, ...meta });
  };

  const submit = () => {
    const sc = computeScore(session.answers);
    const attempts = loadAttempts();
    const id = attempts.reduce((m, a) => Math.max(m, a.id), 0) + 1;
    attempts.push({
      id,
      name: session.name,
      score: sc.total,
      max: sc.max,
      percent: sc.percent,
      correct: sc.correct,
      wrong: sc.wrong,
      unanswered: sc.unanswered,
      answers: session.answers,
    });
    saveAttempts(attempts);
    playSubmit(muted);
    const submitAt = new Date().toISOString();
    const startMs = session.startAt ? Date.parse(session.startAt) : NaN;
    const elapsedSec = Number.isFinite(startMs) ? Math.max(0, Math.floor((Date.parse(submitAt) - startMs) / 1000)) : 0;
    const next: Session = { ...session, submitted: true, attemptId: session.attemptId ?? newAttemptId(), startAt: session.startAt ?? submitAt, submitAt, elapsedSec };
    setSession(next);
    deliverSession(next);
    window.scrollTo({ top: 0 });
  };

  const again = () => {
    clearSession();
    setSession({ ...emptySession(), name: session.name });
    window.scrollTo({ top: 0 });
  };

  if (!session.started) return <StartScreen initialName={session.name} muted={muted} onToggleMute={onToggleMute} onStart={start} />;
  if (session.submitted) return <ResultsScreen session={session} muted={muted} onToggleMute={onToggleMute} onAgain={again} sendStatus={sendStatus} onResend={resend} />;
  return <ExamScreen session={session} setSession={setSession} muted={muted} onToggleMute={onToggleMute} onSubmit={submit} />;
}

/* ═════════════════════ شاشة البدء ═════════════════════ */
function StartScreen({
  initialName,
  muted,
  onToggleMute,
  onStart,
}: {
  initialName: string;
  muted: boolean;
  onToggleMute: () => void;
  onStart: (name: string) => void;
}) {
  const [name, setName] = useState(initialName);
  const ok = name.trim().length >= 2;
  return (
    <div className="min-h-screen">
      <TopBar muted={muted} onToggleMute={onToggleMute} compact />
      <main className="mx-auto max-w-3xl px-4 pb-10 pt-6">
        <section className="relative overflow-hidden rounded-[28px] border border-slate-200 bg-white p-5 sm:p-8">
          <div className="pointer-events-none absolute -start-16 -top-16 h-56 w-56 rounded-full bg-indigo-100/70" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-20 -end-10 h-52 w-52 rounded-full bg-cyan-100/70" aria-hidden="true" />
          <div className="relative grid items-center gap-6 sm:grid-cols-[1fr_230px]">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-[13px] font-bold text-indigo-700">
                <Flask width={16} height={16} />
                اختبار إلكتروني تفاعلي
              </div>
              <h1 className="text-[24px] font-extrabold leading-[1.6] text-slate-900 sm:text-[28px]">{TITLE}</h1>
              <div className="mt-4 flex flex-wrap gap-2 text-[14px] font-semibold">
                <span className="rounded-xl bg-slate-100 px-3 py-1.5 text-slate-800">
                  <Ltr>12</Ltr> سؤالاً
                </span>
                <span className="rounded-xl bg-slate-100 px-3 py-1.5 text-slate-800">
                  <Ltr>36</Ltr> فرعاً
                </span>
                <span className="rounded-xl bg-slate-100 px-3 py-1.5 text-slate-800">
                  <Ltr>100</Ltr> علامة
                </span>
              </div>
              <p className="mt-3 text-[15px] leading-7 text-slate-600">
                كل فرع اختيار من متعدد بأربعة خيارات <Ltr>A, B, C, D</Ltr> وإجابة صحيحة واحدة فقط. تُحفظ إجاباتك تلقائياً على هذا الجهاز.
              </p>
            </div>
            <div className="hidden sm:block">
              <div className="float-soft">
                <AtomFigure p={2} n={2} eOut={2} />
              </div>
            </div>
          </div>
        </section>

        <form
          className="mt-5 rounded-[24px] border border-slate-200 bg-white p-5 sm:p-6"
          onSubmit={(e) => {
            e.preventDefault();
            if (ok) onStart(name.trim());
          }}
        >
          <label htmlFor="student-name" className="mb-2 block text-[16px] font-bold text-slate-900">
            اسم الطالب
          </label>
          <input
            id="student-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="off"
            maxLength={60}
            placeholder="اكتب اسمك هنا"
            className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-4 py-3 text-[17px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white"
            required
          />
          <button
            type="submit"
            disabled={!ok}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3.5 text-[17px] font-bold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            ابدأ الاختبار
            <ArrowLeft />
          </button>
        </form>

        <ContactBar />
        <p className="no-print mt-4 text-center text-[13px] text-slate-400">
          <a href="#/teacher" className="underline decoration-dotted underline-offset-4 hover:text-slate-600">
            منطقة المعلم
          </a>
        </p>
      </main>
    </div>
  );
}

/* ═════════════════════ شاشة الاختبار ═════════════════════ */
function ExamScreen({
  session,
  setSession,
  muted,
  onToggleMute,
  onSubmit,
}: {
  session: Session;
  setSession: (s: Session) => void;
  muted: boolean;
  onToggleMute: () => void;
  onSubmit: () => void;
}) {
  const [reviewing, setReviewing] = useState(false);
  const cur = session.current;
  const q = QUESTIONS[cur];
  const answered = ALL_BRANCHES.filter((b) => typeof session.answers[b.id] === "number").length;
  const topRef = useRef<HTMLDivElement>(null);

  const go = (i: number) => {
    const n = Math.min(Math.max(i, 0), QUESTIONS.length - 1);
    setSession({ ...session, current: n });
  };

  useEffect(() => {
    topRef.current?.scrollIntoView({ block: "start" });
    window.scrollTo({ top: 0 });
  }, [cur]);

  const choose = (b: Branch, i: number) => {
    const answers = { ...session.answers };
    if (answers[b.id] === i) delete answers[b.id];
    else answers[b.id] = i;
    setSession({ ...session, answers });
  };

  if (reviewing) {
    return (
      <div className="min-h-screen pb-28">
        <TopBar muted={muted} onToggleMute={onToggleMute} compact />
        <main className="mx-auto max-w-3xl px-4 pt-4">
          <section className="rounded-[24px] border border-slate-200 bg-white p-4 sm:p-6">
            <h2 className="text-[20px] font-extrabold text-slate-900">مراجعة الإجابات قبل التسليم</h2>
            <p className="mt-1 text-[14px] font-semibold text-slate-600">راجع إجاباتك، ويمكنك الرجوع لتعديل أي سؤال قبل التأكيد.</p>
          </section>
          <div className="mt-4 space-y-4">
            {QUESTIONS.map((qq) => (
              <article key={qq.id} className="rounded-[24px] border border-slate-200 bg-white p-4 sm:p-5">
                <QuestionHead q={qq} />
                <div className="mt-3 space-y-2.5">
                  {qq.branches.map((b) => {
                    const chosen = session.answers[b.id];
                    const done = typeof chosen === "number";
                    return (
                      <div key={b.id} className="rounded-2xl border border-slate-200 bg-slate-50/50 p-3">
                        <div className="mb-1 flex items-center gap-2">
                          <span className="rounded-lg bg-slate-900 px-2 py-0.5 text-[13px] font-bold text-white"><Ltr>{b.q}.{b.b}</Ltr></span>
                          <span className={"rounded-lg px-2 py-0.5 text-[12.5px] font-bold " + (done ? "bg-indigo-100 text-indigo-800" : "bg-slate-200/70 text-slate-600")}>{done ? "مُجاب" : "غير مُجاب"}</span>
                        </div>
                        <div className="text-[15px] font-semibold leading-7 text-slate-900"><Rich text={b.prompt} /></div>
                        <div className="mt-1 text-[15px] leading-7 text-slate-800">
                          {done ? <><b>إجابتك: </b><Ltr>{LETTERS[chosen]}</Ltr>) <Rich text={b.options[chosen].text} /></> : <span className="font-semibold text-slate-500">لم تُجب عن هذا الفرع</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <button type="button" onClick={() => { setReviewing(false); go(QUESTIONS.findIndex((x) => x.id === qq.id)); }} className="mt-3 rounded-xl border-2 border-slate-200 bg-white px-3.5 py-2 text-[14px] font-bold text-slate-800 transition hover:bg-slate-50">الرجوع لتعديل هذا السؤال</button>
              </article>
            ))}
          </div>
          <ContactBar />
        </main>
        <div className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-3xl items-center gap-2 px-3 py-2.5">
            <button type="button" onClick={() => setReviewing(false)} className="flex h-12 items-center gap-1.5 rounded-2xl border-2 border-slate-200 bg-white px-3.5 text-[15px] font-bold text-slate-800 transition hover:bg-slate-50">
              <ArrowRight width={18} height={18} /> رجوع
            </button>
            <button type="button" onClick={onSubmit} className="h-12 flex-1 rounded-2xl bg-indigo-600 px-4 text-[16px] font-extrabold text-white transition hover:bg-indigo-700">تأكيد التسليم</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-28">
      <TopBar muted={muted} onToggleMute={onToggleMute} compact />
      <main className="mx-auto max-w-3xl px-4 pt-4">
        <div ref={topRef} />
        {/* التقدّم العام */}
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
          <div className="mb-2 flex items-center justify-between gap-3 text-[14px]">
            <span className="min-w-0 truncate font-bold text-slate-900">{session.name}</span>
            <span className="shrink-0 font-semibold text-slate-600">
              تمت الإجابة عن <Ltr>{answered}</Ltr> من <Ltr>{ALL_BRANCHES.length}</Ltr>
            </span>
          </div>
          <div
            className="h-2.5 overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={ALL_BRANCHES.length}
            aria-valuenow={answered}
          >
            <div className="h-full rounded-full bg-indigo-500 transition-all duration-500" style={{ width: `${(answered / ALL_BRANCHES.length) * 100}%` }} />
          </div>
          {/* التنقل بين الأسئلة */}
          <nav className="mt-3 grid grid-cols-6 gap-1.5 sm:grid-cols-12" aria-label="التنقل بين الأسئلة">
            {QUESTIONS.map((qq, i) => {
              const n = qq.branches.filter((b) => typeof session.answers[b.id] === "number").length;
              const active = i === cur;
              return (
                <button
                  key={qq.id}
                  type="button"
                  onClick={() => go(i)}
                  aria-current={active ? "step" : undefined}
                  aria-label={`السؤال ${qq.id}: أُجيب عن ${n} من 3 فروع`}
                  className={
                    "flex flex-col items-center gap-1 rounded-xl border-2 py-1.5 text-[14px] font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 " +
                    (active
                      ? "border-indigo-600 bg-indigo-600 text-white"
                      : n === 3
                        ? "border-indigo-200 bg-indigo-50 text-indigo-800"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300")
                  }
                >
                  <Ltr>{qq.id}</Ltr>
                  <span className="flex gap-0.5" aria-hidden="true">
                    {qq.branches.map((b) => {
                      const done = typeof session.answers[b.id] === "number";
                      return (
                        <span
                          key={b.id}
                          className={
                            "h-1.5 w-1.5 rounded-full " +
                            (active ? (done ? "bg-white" : "bg-white/35") : done ? "bg-indigo-500" : "bg-slate-300")
                          }
                        />
                      );
                    })}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* السؤال */}
        <article key={q.id} className="fade-in mt-4 rounded-[24px] border border-slate-200 bg-white p-4 sm:p-6">
          <QuestionHead q={q} />
          <div className="mt-5 space-y-5">
            {q.branches.map((b) => {
              const chosen = session.answers[b.id];
              const done = typeof chosen === "number";
              return (
                <section key={b.id} className="rounded-2xl border border-slate-200 bg-slate-50/50 p-3.5 sm:p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <span className="rounded-lg bg-slate-900 px-2 py-0.5 text-[13px] font-bold text-white">
                      <Ltr>
                        {b.q}.{b.b}
                      </Ltr>
                    </span>
                    <span
                      className={
                        "inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[12.5px] font-bold " +
                        (done ? "bg-indigo-100 text-indigo-800" : "bg-slate-200/70 text-slate-600")
                      }
                    >
                      {done ? (
                        <>
                          <Check width={14} height={14} /> مُجاب
                        </>
                      ) : (
                        "غير مُجاب"
                      )}
                    </span>
                  </div>
                  <div id={`p-${b.id}`} className="text-[16.5px] font-semibold leading-8 text-slate-900">
                    <Rich text={b.prompt} />
                  </div>
                  {b.fig && (
                    <div className="my-3 rounded-2xl border border-slate-200 bg-white p-3">
                      <Figure fig={b.fig} />
                    </div>
                  )}
                  <div role="radiogroup" aria-labelledby={`p-${b.id}`} className="mt-3 grid gap-2">
                    {b.options.map((o, i) => {
                      const sel = chosen === i;
                      return (
                        <button
                          key={i}
                          type="button"
                          role="radio"
                          aria-checked={sel}
                          onClick={() => choose(b, i)}
                          className={
                            "flex w-full items-start gap-3 rounded-2xl border-2 px-3 py-2.5 text-start transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 " +
                            (sel
                              ? "border-indigo-600 bg-indigo-50"
                              : "border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/40")
                          }
                        >
                          <span
                            className={
                              "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[15px] font-extrabold " +
                              (sel ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700")
                            }
                          >
                            <Ltr>{LETTERS[i]}</Ltr>
                          </span>
                          <span className="min-w-0 flex-1 text-[15.5px] leading-7 text-slate-900">
                            <Rich text={o.text} />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        </article>

        <ContactBar />
      </main>

      {/* شريط التنقل والتسليم */}
      <div className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-2 px-3 py-2.5">
          <button
            type="button"
            onClick={() => go(cur - 1)}
            disabled={cur === 0}
            className="flex h-12 items-center gap-1.5 rounded-2xl border-2 border-slate-200 bg-white px-3.5 text-[15px] font-bold text-slate-800 transition hover:bg-slate-50 disabled:opacity-40"
          >
            <ArrowRight width={18} height={18} />
            السابق
          </button>
          <button
            type="button"
            onClick={() => go(cur + 1)}
            disabled={cur === QUESTIONS.length - 1}
            className="flex h-12 items-center gap-1.5 rounded-2xl border-2 border-slate-200 bg-white px-3.5 text-[15px] font-bold text-slate-800 transition hover:bg-slate-50 disabled:opacity-40"
          >
            التالي
            <ArrowLeft width={18} height={18} />
          </button>
          <button
            type="button"
            onClick={() => setReviewing(true)}
            className="h-12 flex-1 rounded-2xl bg-indigo-600 px-4 text-[16px] font-extrabold text-white transition hover:bg-indigo-700"
          >
            مراجعة الإجابات والتسليم
          </button>
        </div>
      </div>
    </div>
  );
}


/* ═════════════════════ شاشة النتائج ═════════════════════ */
function Ring({ percent }: { percent: number }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 120 120" className="h-32 w-32 shrink-0" role="img" aria-label={`النسبة المئوية ${percent}%`}>
      <circle cx="60" cy="60" r={r} fill="none" stroke="#e8ecf5" strokeWidth="10" />
      <circle
        cx="60"
        cy="60"
        r={r}
        fill="none"
        stroke="#5b4bff"
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - percent / 100)}
        transform="rotate(-90 60 60)"
      />
      <text x="60" y="68" textAnchor="middle" fontSize="24" fontWeight="800" fill="#0f172a" fontFamily="sans-serif">
        {Math.round(percent)}%
      </text>
    </svg>
  );
}

function ResultsScreen({
  session,
  muted,
  onToggleMute,
  onAgain,
  sendStatus,
  onResend,
}: {
  session: Session;
  muted: boolean;
  onToggleMute: () => void;
  onAgain: () => void;
  sendStatus: SendStatus;
  onResend: () => void;
}) {
  const sc = useMemo(() => computeScore(session.answers), [session.answers]);
  return (
    <div className="min-h-screen">
      <TopBar muted={muted} onToggleMute={onToggleMute} compact />
      <main className="mx-auto max-w-3xl px-4 pb-10 pt-5">
        <section className="fade-in rounded-[28px] border border-slate-200 bg-white p-5 sm:p-7">
          <div className="flex flex-col items-center gap-5 sm:flex-row">
            <Ring percent={sc.percent} />
            <div className="min-w-0 flex-1 text-center sm:text-start">
              <div className="text-[14px] font-semibold text-slate-500">اسم الطالب</div>
              <div className="break-words text-[24px] font-extrabold text-slate-900">{session.name}</div>
              <div className="mt-2 text-[16px] font-bold text-slate-800">
                العلامة: <span className="text-[28px] text-indigo-700"><Ltr>{sc.total}</Ltr></span> من <Ltr>{TOTAL_MARKS}</Ltr>
              </div>
              <div className="text-[15px] font-semibold text-slate-600">
                النسبة المئوية: <Ltr>{sc.percent}%</Ltr>
              </div>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-2xl bg-emerald-50 p-3">
              <div className="text-[26px] font-extrabold text-emerald-700"><Ltr>{sc.correct}</Ltr></div>
              <div className="text-[13.5px] font-bold text-emerald-900">إجابات صحيحة</div>
            </div>
            <div className="rounded-2xl bg-rose-50 p-3">
              <div className="text-[26px] font-extrabold text-rose-700"><Ltr>{sc.wrong}</Ltr></div>
              <div className="text-[13.5px] font-bold text-rose-900">إجابات خاطئة</div>
            </div>
            <div className="rounded-2xl bg-slate-100 p-3">
              <div className="text-[26px] font-extrabold text-slate-700"><Ltr>{sc.unanswered}</Ltr></div>
              <div className="text-[13.5px] font-bold text-slate-800">غير مجابة</div>
            </div>
          </div>
          {sendStatus !== "idle" && (
            <p className={"mt-4 rounded-2xl p-3 text-center text-[14px] font-bold " + (sendStatus === "success" ? "bg-emerald-50 text-emerald-800" : sendStatus === "failed" ? "bg-rose-50 text-rose-800" : "bg-indigo-50 text-indigo-800")}>
              {sendStatus === "sending" ? "جارٍ إرسال النتيجة…" : sendStatus === "success" ? "تم إرسال النتيجة بنجاح." : "تعذّر إرسال النتيجة؛ حُفظت المحاولة على هذا الجهاز ويمكن إعادة إرسالها بالزر أدناه."}
            </p>
          )}
          <div className="no-print mt-5 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => downloadReport(session.name, session.answers)}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3 text-[16px] font-bold text-white transition hover:bg-indigo-700"
            >
              <Download /> تنزيل تقرير TXT
            </button>
            {sendStatus === "failed" && (
              <button type="button" onClick={onResend} className="flex flex-1 items-center justify-center gap-2 rounded-2xl border-2 border-indigo-600 bg-white px-4 py-3 text-[16px] font-bold text-indigo-700 transition hover:bg-indigo-50">
                إعادة إرسال النتيجة
              </button>
            )}
            <button
              type="button"
              onClick={onAgain}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-[16px] font-bold text-slate-800 transition hover:bg-slate-50"
            >
              <Refresh /> محاولة جديدة
            </button>
          </div>
        </section>

        <div className="mt-6 space-y-6">
          {QUESTIONS.map((q) => (
            <article key={q.id} className="rounded-[24px] border border-slate-200 bg-slate-50/60 p-3.5 sm:p-5">
              <QuestionHead q={q} />
              <div className="mt-4 space-y-3.5">
                {q.branches.map((b) => (
                  <ReviewBranch key={b.id} branch={b} chosen={session.answers[b.id] ?? null} mode="student" />
                ))}
              </div>
            </article>
          ))}
        </div>

        <ContactBar />
      </main>
    </div>
  );
}

