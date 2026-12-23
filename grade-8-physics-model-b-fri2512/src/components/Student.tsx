import { useEffect, useMemo, useState } from "react";
import { BRANCH_COUNT, EXAM, QUESTION_COUNT, TOTAL_MARKS } from "../data/exam";
import { Rich } from "../lib/rich";
import { AnswerEditor } from "./AnswerEditor";
import { ContactBar, Figure, Mark, SoundButton } from "./Common";
import { BranchReview, QuestionStemReview, STATUS_LABEL } from "./Review";
import { playStart, playSubmit } from "../lib/sound";
import { downloadReport } from "../lib/report";
import { buildPayload, newAttemptId, retryPending, sendSubmission, type SendStatus } from "../lib/submit";
import type { Attempt, Session } from "../lib/store";
import {
  answeredCount,
  applyOverride,
  clearSession,
  createAttempt,
  fmt,
  isAnswered,
  loadAttempts,
  loadSession,
  saveSession,
  totalsOf,
} from "../lib/store";

/* ───────────────────────── شاشة البداية ───────────────────────── */
function FieldArt() {
  // خطوط مجال كهربائي لثنائي قطب (شحنة موجبة وسالبة) — زينة للشاشة فقط
  const paths = [
    "M150 170 C 230 60, 430 60, 510 170",
    "M150 170 C 220 95, 440 95, 510 170",
    "M150 170 C 210 130, 450 130, 510 170",
    "M150 170 L 510 170",
    "M150 170 C 210 210, 450 210, 510 170",
    "M150 170 C 220 245, 440 245, 510 170",
    "M150 170 C 230 280, 430 280, 510 170",
  ];
  return (
    <svg className="hero-field" viewBox="0 0 660 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {[40, 70, 100].map((r) => (
        <circle key={r} cx="150" cy="170" r={r} fill="none" stroke="#ffffff" strokeOpacity="0.06" />
      ))}
      {[40, 70, 100].map((r) => (
        <circle key={r} cx="510" cy="170" r={r} fill="none" stroke="#ffffff" strokeOpacity="0.06" />
      ))}
      {paths.map((d, i) => (
        <path key={i} d={d} fill="none" stroke="#19c8e6" strokeOpacity="0.45" strokeWidth="1.6" className="flow" />
      ))}
      <circle cx="150" cy="170" r="20" fill="#ffb020" />
      <path d="M140 170h20M150 160v20" stroke="#231600" strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="510" cy="170" r="20" fill="#5b7cff" />
      <path d="M500 170h20" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" />
    </svg>
  );
}

function Start({ onStart }: { onStart: (name: string) => void }) {
  const [name, setName] = useState("");
  const [err, setErr] = useState("");
  const go = () => {
    const n = name.trim().replace(/\s+/g, " ");
    if (n.length < 2) {
      setErr("اكتب اسمك الكامل للبدء (حرفان على الأقل).");
      return;
    }
    onStart(n);
  };
  return (
    <>
      <section className="hero">
        <FieldArt />
        <div className="hero-inner">
          <div className="brand-row">
            <div className="brand">
              <Mark />
              <span>اختبار تفاعلي</span>
            </div>
            <SoundButton />
          </div>
          <h1>
            الفيزياء <span>–</span> الصف الثامن
          </h1>
          <p className="lead">اختبار تفاعلي: قوى وشحنات ومسائل تحتاج إلى تفكير. اقرأ كل سؤال بهدوء، وارسم في ذهنك قبل أن تحسب.</p>
          <div className="stat-chips">
            <span className="chip">
              <b>{QUESTION_COUNT}</b>
              <small>سؤالاً</small>
            </span>
            <span className="chip">
              <b>{BRANCH_COUNT}</b>
              <small>فرعاً</small>
            </span>
            <span className="chip">
              <b>{TOTAL_MARKS}</b>
              <small>درجة</small>
            </span>
          </div>
        </div>
      </section>
      <div className="start-wrap">
        <form
          className="start-card"
          onSubmit={(e) => {
            e.preventDefault();
            go();
          }}
        >
          <label htmlFor="student-name">اسم الطالب</label>
          <input
            id="student-name"
            className="text-input"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setErr("");
            }}
            placeholder="اكتب اسمك هنا"
            autoComplete="name"
            maxLength={60}
          />
          {err && <p className="err">{err}</p>}
          <button type="submit" className="btn primary" style={{ width: "100%", marginTop: 14, minHeight: 54, fontSize: "1.1rem" }}>
            ابدأ الاختبار
          </button>
        </form>
      </div>
    </>
  );
}

/* ───────────────────────── الاختبار ───────────────────────── */
function Exam({ session, setSession, onSubmit }: { session: Session; setSession: (s: Session) => void; onSubmit: () => void }) {
  const { answers, qi } = session;
  const q = EXAM[qi];
  const done = answeredCount(answers);
  const completeQ = EXAM.filter((x) => x.branches.every((b) => isAnswered(answers[b.id]))).length;

  const setAnswer = (id: string, v: string) => {
    const next = { ...answers };
    if (v === "" || v === undefined) delete next[id];
    else next[id] = v;
    setSession({ ...session, answers: next });
  };
  const goto = (i: number) => setSession({ ...session, qi: Math.max(0, Math.min(QUESTION_COUNT - 1, i)) });

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [qi]);

  return (
    <>
      <header className="topbar">
        <div className="topbar-in">
          <div className="top-row">
            <div className="top-title">
              <Mark />
              <div style={{ minWidth: 0 }}>
                <strong>الفيزياء – الصف الثامن</strong>
                <small>{session.name}</small>
              </div>
            </div>
            <div className="top-actions">
              <SoundButton />
              <button type="button" className="submit-btn" onClick={onSubmit}>
                مراجعة الإجابات
              </button>
            </div>
          </div>
          <div className="progress-row" aria-live="polite">
            <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={BRANCH_COUNT} aria-valuenow={done} aria-label="تقدّم الإجابة">
              <i style={{ width: `${(done / BRANCH_COUNT) * 100}%` }} />
            </div>
            <span className="counts">
              مجاب <b>{done}</b> · غير مجاب <b>{BRANCH_COUNT - done}</b> من <b>{BRANCH_COUNT}</b> فرعاً
            </span>
          </div>
        </div>
      </header>

      <main className="page">
        <nav className="navigator" aria-label="التنقل بين الأسئلة">
          {EXAM.map((x, i) => {
            const n = x.branches.filter((b) => isAnswered(answers[b.id])).length;
            return (
              <button
                key={x.id}
                type="button"
                className={`nav-chip ${i === qi ? "active" : ""} ${n === 4 ? "done" : ""}`}
                onClick={() => goto(i)}
                aria-current={i === qi ? "step" : undefined}
                aria-label={`السؤال ${i + 1}: أُجيب ${n} من 4 فروع`}
              >
                <div className="n">{i + 1}</div>
                <div className="segs" aria-hidden="true">
                  {x.branches.map((b) => (
                    <i key={b.id} className={isAnswered(answers[b.id]) ? "on" : ""} />
                  ))}
                </div>
              </button>
            );
          })}
        </nav>

        <article className="qcard" key={q.id}>
          <div className="qhead">
            <div className="qtag">
              <div className="qnum">{qi + 1}</div>
              <div>
                <h2>السؤال {qi + 1}</h2>
                <small>
                  أسئلة مكتملة {completeQ} من {QUESTION_COUNT} · أُجيب في هذا السؤال {q.branches.filter((b) => isAnswered(answers[b.id])).length} من 4
                </small>
              </div>
            </div>
            <div className="qstem">
              <Rich text={q.stem} />
            </div>
            <Figure id={q.diagram} />
          </div>
          <div className="branches">
            {q.branches.map((b, bi) => {
              const v = answers[b.id];
              const answered = isAnswered(v);
              return (
                <section key={b.id} className={`branch ${answered ? "answered" : ""}`} aria-labelledby={`bp-${b.id}`}>
                  <div className="bhead">
                    <span className="bnum" aria-hidden="true">
                      {bi + 1}
                    </span>
                    <div className="bprompt" id={`bp-${b.id}`}>
                      <Rich text={b.prompt} />
                    </div>
                    <span className="marks">{fmt(b.marks)} درجة</span>
                  </div>
                  {b.diagram && <Figure id={b.diagram} />}
                  {b.kind === "mcq" ? (
                    <div className="options" role="radiogroup" aria-labelledby={`bp-${b.id}`}>
                      {b.options!.map((o, i) => (
                        <button
                          key={i}
                          type="button"
                          role="radio"
                          aria-checked={v === String(i)}
                          className={`opt ${v === String(i) ? "sel" : ""}`}
                          onClick={() => setAnswer(b.id, String(i))}
                        >
                          <span className="let">{"ABCD"[i]}</span>
                          <span className="txt">
                            <Rich text={o} />
                          </span>
                        </button>
                      ))}
                      {answered && (
                        <button type="button" className="clear-choice" onClick={() => setAnswer(b.id, "")}>
                          إلغاء اختياري
                        </button>
                      )}
                    </div>
                  ) : (
                    <AnswerEditor id={`ans-${b.id}`} value={v || ""} onChange={(val) => setAnswer(b.id, val)} />
                  )}
                </section>
              );
            })}
          </div>
        </article>

        <div className="bottom-nav">
          <button type="button" className="btn" disabled={qi === 0} onClick={() => goto(qi - 1)}>
            ‹ السابق
          </button>
          <span className="pos">
            <bdi dir="ltr">
              {qi + 1} / {QUESTION_COUNT}
            </bdi>
          </span>
          {qi < QUESTION_COUNT - 1 ? (
            <button type="button" className="btn primary" onClick={() => goto(qi + 1)}>
              التالي ›
            </button>
          ) : (
            <button type="button" className="submit-btn" onClick={onSubmit}>
              مراجعة الإجابات
            </button>
          )}
        </div>
      </main>
    </>
  );
}


/* ───────────────────────── مراجعة الإجابات قبل التسليم ───────────────────────── */
function PreSubmit({ session, onBack, onConfirm }: { session: Session; onBack: () => void; onConfirm: () => void }) {
  const done = answeredCount(session.answers);
  return (
    <main className="page">
      <article className="qcard">
        <div className="qhead">
          <div className="qtag">
            <div>
              <h2>مراجعة الإجابات قبل التسليم</h2>
              <small>
                أُجيب <b>{done}</b> من <b>{BRANCH_COUNT}</b> فرعاً · {session.name}
              </small>
            </div>
          </div>
        </div>
        <div className="pre-review-list">
          {EXAM.map((q, i) => {
            const n = q.branches.filter((b) => isAnswered(session.answers[b.id])).length;
            return (
              <div key={q.id} className="pre-review-item">
                <span className="qnum" style={{ width: 38, height: 38, fontSize: "1.1rem", borderRadius: 12 }}>
                  {i + 1}
                </span>
                <span>السؤال {i + 1}</span>
                <span className="score-pill">
                  {n} / 4
                </span>
                <span className={n === 4 ? "pre-ok" : "pre-missing"}>{n === 4 ? "مكتمل" : "ناقص"}</span>
              </div>
            );
          })}
        </div>
        <div className="bottom-nav" style={{ position: "static", marginTop: 18 }}>
          <button type="button" className="btn" onClick={onBack}>
            ‹ العودة إلى الأسئلة
          </button>
          <button type="button" className="submit-btn" onClick={onConfirm}>
            تسليم الاختبار
          </button>
        </div>
      </article>
    </main>
  );
}

/* ───────────────────────── النتائج ───────────────────────── */
export function ResultView({ attempt, onNew, teacher = false, forceOpen = false, sendStatus, onResend }: { attempt: Attempt; onNew?: () => void; teacher?: boolean; forceOpen?: boolean; sendStatus?: SendStatus | null; onResend?: () => void }) {
  const grades = useMemo(
    () => Object.fromEntries(Object.entries(attempt.grades).map(([k, g]) => [k, applyOverride(g, isAnswered(attempt.answers[k]))])),
    [attempt]
  );
  const t = totalsOf(grades);
  const [openAll, setOpenAll] = useState(forceOpen);
  const R = 62;
  const C = 2 * Math.PI * R;
  return (
    <>
      <section className="res-hero">
        <div className="res-in">
          <div className="brand-row">
            <div className="brand">
              <Mark />
              <span>الفيزياء – الصف الثامن · النتيجة</span>
            </div>
            {!teacher && <SoundButton />}
          </div>
          <div className="res-main">
            <div className="score-ring" role="img" aria-label={`العلامة ${fmt(t.score)} من ${TOTAL_MARKS}`}>
              <svg viewBox="0 0 150 150">
                <circle cx="75" cy="75" r={R} fill="none" stroke="rgba(255,255,255,.14)" strokeWidth="12" />
                <circle cx="75" cy="75" r={R} fill="none" stroke="#ffb020" strokeWidth="12" strokeLinecap="round" strokeDasharray={`${(C * t.percent) / 100} ${C}`} />
              </svg>
              <div className="num">
                <b>{fmt(t.score)}</b>
                <small>من {TOTAL_MARKS}</small>
              </div>
            </div>
            <div>
              <div className="res-sub">اسم الطالب</div>
              <div className="res-name">{attempt.name}</div>
              <div className="res-sub" style={{ marginTop: 6 }}>
                النسبة المئوية: <b style={{ color: "#fff", fontSize: "1.3rem" }}>{t.percent}%</b>
              </div>
            </div>
          </div>
          <div className="tiles">
            <div className="tile t-full">
              <b>{t.full}</b>
              <span>فروع صحيحة</span>
            </div>
            <div className="tile t-partial">
              <b>{t.partial}</b>
              <span>علامة جزئية</span>
            </div>
            <div className="tile t-wrong">
              <b>{t.wrong}</b>
              <span>فروع خاطئة</span>
            </div>
            <div className="tile">
              <b>{t.blank}</b>
              <span>غير مجابة</span>
            </div>
          </div>
          <div className="res-actions no-print">
            <button type="button" className="btn amber" onClick={() => downloadReport(attempt)}>
              ⬇ تنزيل تقرير TXT
            </button>
            <button type="button" className="btn ghost" style={{ color: "#fff", borderColor: "rgba(255,255,255,.3)" }} onClick={() => setOpenAll((o) => !o)}>
              {openAll ? "طيّ جميع الأسئلة" : "فتح جميع الأسئلة"}
            </button>
            {onNew && (
              <button type="button" className="btn ghost" style={{ color: "#fff", borderColor: "rgba(255,255,255,.3)" }} onClick={onNew}>
                بدء اختبار جديد
              </button>
            )}
            {sendStatus === "failed" && onResend && (
              <button type="button" className="btn ghost" style={{ color: "#fff", borderColor: "rgba(255,255,255,.3)" }} onClick={onResend}>
                إعادة إرسال النتيجة
              </button>
            )}
          </div>
          {sendStatus && sendStatus !== "idle" && (
            <p className={`send-status send-${sendStatus}`} role="status">
              {sendStatus === "sending" && "جارٍ إرسال النتيجة إلى المعلّم…"}
              {sendStatus === "success" && "تم إرسال النتيجة إلى المعلّم بنجاح."}
              {sendStatus === "failed" && "تعذّر إرسال النتيجة؛ حُفظت على هذا الجهاز وستُعاد محاولتها عند فتح الاختبار، أو اضغط «إعادة إرسال النتيجة»."}
            </p>
          )}
        </div>
      </section>
      <main className="page">
        <p style={{ color: "var(--muted)", fontSize: ".92rem", margin: "6px 2px" }}>
          التصحيح الآلي للحلول الكتابية يعتمد على صحة القانون والتعويض والحساب والنتيجة مع الوحدة، وللمعلم مراجعة إجابتك وتعديل العلامة عند الحاجة.
        </p>
        {EXAM.map((q, qi) => {
          const e = q.branches.reduce((s, b) => s + grades[b.id].earned, 0);
          const p = q.branches.reduce((s, b) => s + b.marks, 0);
          return (
            <details className="rq" key={`${q.id}-${openAll}`} open={openAll}>
              <summary>
                <span className="qnum" style={{ width: 38, height: 38, fontSize: "1.1rem", borderRadius: 12 }}>
                  {qi + 1}
                </span>
                <span>السؤال {qi + 1}</span>
                <span className="score-pill">
                  {fmt(Math.round(e * 100) / 100)} / {fmt(p)}
                </span>
                <span className="dots" aria-hidden="true">
                  {q.branches.map((b) => (
                    <i key={b.id} className={`dot ${grades[b.id].status}`} title={STATUS_LABEL[grades[b.id].status]} />
                  ))}
                </span>
                <span className="chev">▾</span>
              </summary>
              <QuestionStemReview q={q} />
              {q.branches.map((b, bi) => (
                <BranchReview key={b.id} q={q} b={b} bi={bi} value={attempt.answers[b.id]} grade={grades[b.id]} />
              ))}
            </details>
          );
        })}
      </main>
    </>
  );
}

/* ───────────────────────── التطبيق الأساسي للطالب ───────────────────────── */
export function StudentApp() {
  const [session, setSessionState] = useState<Session | null>(() => loadSession());
  const [showReview, setShowReview] = useState(false);
  const [sendStatus, setSendStatus] = useState<SendStatus | null>(null);

  // إعادة إرسال أي نتيجة معلّقة من محاولة سابقة عند فتح الاختبار
  useEffect(() => {
    void retryPending();
  }, []);
  const [attempt, setAttempt] = useState<Attempt | null>(() => {
    const s = loadSession();
    if (s?.submitted && s.attemptId) return loadAttempts().find((a) => a.id === s.attemptId) || null;
    return null;
  });

  const setSession = (s: Session) => {
    setSessionState(s);
    saveSession(s); // حفظ تلقائي عند كل تعديل
  };

  const start = (name: string) => {
    playStart();
    setAttempt(null);
    setShowReview(false);
    setSendStatus(null);
    setSession({ name, answers: {}, qi: 0, submitted: false, startedAt: Date.now() });
  };

  const submit = () => {
    if (!session) return;
    const submitMs = Date.now();
    const startMs = session.startedAt ?? submitMs;
    const a = createAttempt(session.name, session.answers, {
      attemptId: newAttemptId(),
      startAt: new Date(startMs).toISOString(),
      submitAt: new Date(submitMs).toISOString(),
      elapsedSec: Math.max(0, Math.floor((submitMs - startMs) / 1000)),
    });
    setAttempt(a);
    setShowReview(false);
    setSession({ ...session, submitted: true, attemptId: a.id });
    playSubmit();
    window.scrollTo({ top: 0 });
    setSendStatus("sending");
    void sendSubmission(buildPayload(a)).then((st) => setSendStatus(st));
  };

  const resend = () => {
    if (!attempt?.meta?.attemptId) return;
    setSendStatus("sending");
    void sendSubmission(buildPayload(attempt)).then((st) => setSendStatus(st));
  };

  const fresh = () => {
    clearSession();
    setAttempt(null);
    setShowReview(false);
    setSendStatus(null);
    setSessionState(null);
    window.scrollTo({ top: 0 });
  };

  let view;
  if (!session) view = <Start onStart={start} />;
  else if (session.submitted && attempt) view = <ResultView attempt={attempt} onNew={fresh} sendStatus={sendStatus} onResend={resend} />;
  else if (session.submitted) view = <Start onStart={start} />;
  else if (showReview) view = <PreSubmit session={session} onBack={() => setShowReview(false)} onConfirm={submit} />;
  else view = <Exam session={session} setSession={setSession} onSubmit={() => setShowReview(true)} />;

  return (
    <div className="app">
      {view}
      <ContactBar teacherLink />
    </div>
  );
}
