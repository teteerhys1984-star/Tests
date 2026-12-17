import { useEffect, useMemo, useRef, useState } from "react";
import { QUESTIONS, TITLE, TOTAL_PARTS } from "../data";
import type { Answers } from "../lib/types";
import { answerText, gradeAll, isAnswered } from "../lib/grading";
import { addAttempt, emptyState, loadMute, loadState, saveMute, saveState } from "../lib/store";
import type { ExamState } from "../lib/store";
import { buildReport } from "../lib/report";
import {
  buildPayload,
  newAttemptId,
  retryPending,
  sendWithRetry,
  type SendStatus,
  type SubmissionPayload,
} from "../lib/submit";
import { play } from "../lib/sound";
import { ContactBar, Page, SpeakerIcon } from "./Shell";
import { LETTERS, PartInput, PartPrompt, fmtM } from "./PartViews";
import { ResultsView } from "./Results";
import { Rich } from "./Tex";

export default function Student() {
  const [st, setSt] = useState<ExamState>(loadState);
  const [muted, setMuted] = useState(loadMute);
  /** شاشة مراجعة الإجابات قبل التسليم. */
  const [reviewing, setReviewing] = useState(false);
  /** حالة إرسال النتيجة إلى المعلّم (Google Sheets). */
  const [send, setSend] = useState<SendStatus>("idle");
  /** حمولة المحاولة المعروضة حالياً (يُعاد إرسالها بنفس attemptId عبر زر إعادة الإرسال). */
  const outbox = useRef<SubmissionPayload | null>(null);
  const sending = useRef<SubmissionPayload | null>(null);

  useEffect(() => {
    saveState(st);
  }, [st]);
  useEffect(() => {
    saveMute(muted);
  }, [muted]);
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [st.qi, st.phase, reviewing]);
  /* ---------- عند فتح الاختبار: إعادة إرسال النتائج المعلّقة مسبقاً، بصمت ---------- */
  useEffect(() => {
    void retryPending();
  }, []);

  const setAns = (id: string, v: unknown) => setSt((s) => ({ ...s, answers: { ...s.answers, [id]: v as Answers[string] } }));
  const tot = useMemo(() => (st.phase === "result" ? gradeAll(QUESTIONS, st.answers) : null), [st.phase, st.answers]);

  const answeredCount = QUESTIONS.reduce((n, q) => n + q.parts.filter((p) => isAnswered(p, st.answers[p.id])).length, 0);

  /* ---------- إرسال النتيجة إلى المعلّم في الخلفية (لا ينتظره شيء في الواجهة) ---------- */
  const sendResult = (payload: SubmissionPayload) => {
    if (sending.current === payload) return;
    sending.current = payload;
    setSend("sending");
    void sendWithRetry(payload).then((ok) => {
      if (sending.current === payload) sending.current = null;
      if (outbox.current === payload) setSend(ok ? "success" : "failed");
    });
  };
  const handleResend = () => {
    if (outbox.current) sendResult(outbox.current);
  };

  const start = () => {
    if (!st.name.trim()) return;
    play("start", muted);
    setSt((s) => ({
      ...s,
      name: s.name.trim(),
      phase: "exam",
      startAt: s.startAt ?? new Date().toISOString(),
      attemptId: s.attemptId ?? newAttemptId(),
    }));
  };

  const submit = () => {
    const now = new Date();
    const startAt = st.startAt ?? now.toISOString();
    const submitAt = now.toISOString();
    const elapsedSec = Math.max(0, Math.floor((now.getTime() - new Date(startAt).getTime()) / 1000));
    const attemptId = st.attemptId ?? newAttemptId();
    const t = gradeAll(QUESTIONS, st.answers);
    addAttempt({ name: st.name, answers: st.answers, total: t.total });
    play("submit", muted);
    setSt((s) => ({ ...s, phase: "result", startAt, attemptId, submitAt, elapsedSec }));
    setReviewing(false);
    // إرسال النتيجة إلى المعلّم: يبدأ بعد عرض النتيجة ولا ينتظره أي شيء
    try {
      const report = buildReport(st.name, QUESTIONS, st.answers, t);
      const payload = buildPayload({
        attemptId,
        studentName: st.name,
        startAt,
        submitAt,
        elapsedSec,
        answers: st.answers,
        reportText: report,
      });
      outbox.current = payload;
      sendResult(payload);
    } catch {
      outbox.current = null;
      setSend("failed");
    }
  };
  const fresh = () => {
    outbox.current = null;
    setSend("idle");
    setReviewing(false);
    setSt(emptyState());
  };

  /* ===================== شاشة البداية ===================== */
  if (st.phase === "start") {
    const hasName = st.name.trim().length > 0;
    return (
      <div className="min-h-screen flex flex-col">
        <Page>
          <div className="pt-8 sm:pt-14">
            <div className="card" style={{ padding: "1.5rem" }}>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-2xl bg-violet-soft grid place-items-center" aria-hidden>
                  <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#6a4cc9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 20 9 5l6 15M6 15h6M18 6v6M15 9h6" />
                  </svg>
                </div>
                <h1 className="m-0 text-xl sm:text-2xl font-bold leading-snug">{TITLE}</h1>
              </div>
              <p className="text-ink-soft mt-0">اقرئي كل سؤال بتمهّل. لكل سؤال ثلاثة فروع مستقلة، ويمكنك التنقل بينها والعودة إلى إجاباتك. تُحفظ إجاباتك تلقائيًا على هذا الجهاز.</p>
              <label htmlFor="nm" className="block font-semibold mb-1">اسم الطالبة</label>
              <input id="nm" className="field name" value={st.name} onChange={(e) => setSt((s) => ({ ...s, name: e.target.value }))} onKeyDown={(e) => e.key === "Enter" && start()} placeholder="اكتبي اسمك هنا" autoComplete="off" />
              <div className="mt-4 flex items-center gap-3 flex-wrap">
                <button className="btn" disabled={!hasName} onClick={start}>ابدأ الاختبار</button>
                <button className="btn-ghost" onClick={() => setMuted((m) => !m)} aria-pressed={muted}>
                  <span className="inline-flex items-center gap-2"><SpeakerIcon off={muted} />{muted ? "الصوت مكتوم" : "الصوت مفعّل"}</span>
                </button>
              </div>
            </div>
          </div>
        </Page>
        <div className="flex-1" />
        <ContactBar />
      </div>
    );
  }

  /* ===================== شاشة النتيجة ===================== */
  if (st.phase === "result" && tot) {
    return (
      <div className="min-h-screen flex flex-col">
        <header className="app-head bg-white border-b border-line">
          <Page>
            <div className="py-3 font-bold">{TITLE}</div>
          </Page>
        </header>
        <Page>
          <div className="pt-4">
            <ResultsView name={st.name} answers={st.answers} tot={tot} onNew={fresh} sendStatus={send} onResend={handleResend} />
          </div>
        </Page>
        <div className="flex-1" />
        <ContactBar />
      </div>
    );
  }

  /* ===================== شاشة مراجعة الإجابات قبل التسليم ===================== */
  if (reviewing && st.phase === "exam") {
    return (
      <div className="min-h-screen flex flex-col">
        <header className="app-head sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-line">
          <Page>
            <div className="py-2 flex items-center gap-2 justify-between">
              <div className="min-w-0">
                <div className="text-[13px] sm:text-base font-bold leading-tight">مراجعة الإجابات قبل التسليم</div>
                <div className="text-xs text-ink-soft">راجعي إجاباتك، ويمكنك الرجوع لتعديل أي سؤال قبل التأكيد.</div>
              </div>
            </div>
          </Page>
        </header>
        <Page>
          <nav className="card qnav-card mt-3" aria-label="التنقل بين الأسئلة">
            <div className="qnav">
              {QUESTIONS.map((qq, i) => (
                <button key={qq.id} className={`qchip ${i === st.qi ? "on" : ""}`} onClick={() => { setSt((s) => ({ ...s, qi: i })); setReviewing(false); }} aria-label={`السؤال ${i + 1}`}>
                  <span dir="ltr">{i + 1}</span>
                  <span className="dots" aria-hidden>
                    {qq.parts.map((p) => (
                      <i key={p.id} className={isAnswered(p, st.answers[p.id]) ? "f" : ""} />
                    ))}
                  </span>
                </button>
              ))}
            </div>
            <p className="m-0 mt-2 text-xs text-ink-soft">اضغطي رقم السؤال للرجوع إليه وتعديله.</p>
          </nav>

          <main className="mt-4">
            {QUESTIONS.map((q, qi) => {
              const qm = q.parts.reduce((s, p) => s + p.marks, 0);
              const done = q.parts.filter((p) => isAnswered(p, st.answers[p.id])).length;
              return (
                <section key={q.id} className="card mt-4">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h2 className="m-0 text-xl font-bold">السؤال {qi + 1}</h2>
                    <span className="badge" dir="rtl">أُجيب على {done} من {q.parts.length} فروع — {fmtM(qm)} علامة</span>
                  </div>
                  <p className="mt-2 mb-0 leading-loose"><Rich text={q.intro} /></p>
                  {q.parts.map((p, pi) => {
                    const v = st.answers[p.id];
                    const doneP = isAnswered(p, v);
                    return (
                      <article key={p.id} className="part-card">
                        <div className="part-head">
                          <span className="part-letter">{LETTERS[pi]}</span>
                          <span className="badge">{fmtM(p.marks)} علامات</span>
                          <span className={`badge ${doneP ? "done" : "warn"}`}>{doneP ? "مُجاب" : "غير مُجاب"}</span>
                        </div>
                        <p className="m-0 text-sm leading-loose text-ink-soft"><Rich text={p.prompt} /></p>
                        {doneP ? (
                          <div className="mt-1 text-sm leading-loose">
                            <b>إجابتك: </b>
                            {answerText(p, v)
                              .split("\n")
                              .map((line, i) => (
                                <span key={i} className="block">{line}</span>
                              ))}
                          </div>
                        ) : (
                          <p className="m-0 mt-1 text-sm font-semibold text-ink-soft">لم تُجب عن هذا الفرع.</p>
                        )}
                        <button className="btn-sm mt-2" onClick={() => { setSt((s) => ({ ...s, qi })); setReviewing(false); }}>الرجوع لتعديل هذا السؤال</button>
                      </article>
                    );
                  })}
                </section>
              );
            })}
          </main>

          <div className="flex items-center justify-between gap-2 mt-5">
            <button className="btn soft" onClick={() => setReviewing(false)}>→ رجوع للاختبار</button>
            <span className="text-sm text-ink-soft" dir="ltr">{answeredCount} / {TOTAL_PARTS}</span>
            <button className="btn pink" onClick={submit}>تأكيد التسليم</button>
          </div>
        </Page>
        <div className="flex-1" />
        <ContactBar />
      </div>
    );
  }

  /* ===================== شاشة الاختبار ===================== */
  const q = QUESTIONS[st.qi];
  const goto = (i: number) => setSt((s) => ({ ...s, qi: Math.max(0, Math.min(QUESTIONS.length - 1, i)) }));
  const qMarks = q.parts.reduce((s, p) => s + p.marks, 0);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="app-head sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-line">
        <Page>
          <div className="py-2 flex items-center gap-2 justify-between">
            <div className="min-w-0">
              <div className="text-[13px] sm:text-base font-bold leading-tight">{TITLE}</div>
              <div className="text-xs text-ink-soft">
                {st.name} — تمت الإجابة على <span dir="ltr">{answeredCount}</span> من <span dir="ltr">{TOTAL_PARTS}</span> فرعًا
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button className="x-btn" style={{ width: "2.4rem", height: "2.4rem" }} onClick={() => setMuted((m) => !m)} aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"} title={muted ? "تشغيل الصوت" : "كتم الصوت"}>
                <SpeakerIcon off={muted} />
              </button>
              <button className="btn pink" style={{ padding: "0.5rem 0.9rem", fontSize: "0.95rem" }} onClick={() => setReviewing(true)}>مراجعة الإجابات والتسليم</button>
            </div>
          </div>
        </Page>
      </header>

      <Page>
        <nav className="card qnav-card mt-3" aria-label="التنقل بين الأسئلة">
          <div className="qnav">
            {QUESTIONS.map((qq, i) => (
              <button key={qq.id} className={`qchip ${i === st.qi ? "on" : ""}`} onClick={() => goto(i)} aria-label={`السؤال ${i + 1}`} aria-current={i === st.qi}>
                <span dir="ltr">{i + 1}</span>
                <span className="dots" aria-hidden>
                  {qq.parts.map((p) => (
                    <i key={p.id} className={isAnswered(p, st.answers[p.id]) ? "f" : ""} />
                  ))}
                </span>
              </button>
            ))}
          </div>
          <p className="m-0 mt-2 text-xs text-ink-soft">النقاط تحت كل سؤال: الممتلئة = فرع تمت الإجابة عليه، الفارغة = لم تتم الإجابة بعد.</p>
        </nav>

        <main className="mt-4" key={q.id}>
          <section className="card">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="m-0 text-xl font-bold">السؤال {st.qi + 1}</h2>
              <span className="badge" dir="rtl">{fmtM(qMarks)} علامة</span>
            </div>
            <p className="mt-2 mb-0 leading-loose"><Rich text={q.intro} /></p>
            {q.parts.map((p, pi) => {
              const done = isAnswered(p, st.answers[p.id]);
              return (
                <article key={p.id} className="part-card" aria-label={`الفرع ${LETTERS[pi]}`}>
                  <div className="part-head">
                    <span className="part-letter">{LETTERS[pi]}</span>
                    <span className="badge">{fmtM(p.marks)} {p.marks <= 2 && p.marks >= 1 && Number.isInteger(p.marks) ? "علامتان" : "علامات"}</span>
                    <span className={`badge ${done ? "done" : "warn"}`}>{done ? "تمت الإجابة" : "لم تتم الإجابة"}</span>
                  </div>
                  <PartPrompt part={p} />
                  <PartInput part={p} value={st.answers[p.id]} onChange={(v) => setAns(p.id, v)} />
                </article>
              );
            })}
          </section>
        </main>

        <div className="flex items-center justify-between gap-2 mt-5">
          <button className="btn soft" disabled={st.qi === 0} onClick={() => goto(st.qi - 1)}>→ السؤال السابق</button>
          <span className="text-sm text-ink-soft" dir="ltr">{st.qi + 1} / {QUESTIONS.length}</span>
          {st.qi < QUESTIONS.length - 1 ? (
            <button className="btn" onClick={() => goto(st.qi + 1)}>السؤال التالي ←</button>
          ) : (
            <button className="btn pink" onClick={() => setReviewing(true)}>مراجعة الإجابات والتسليم</button>
          )}
        </div>
      </Page>
      <div className="flex-1" />
      <ContactBar />
    </div>
  );
}
