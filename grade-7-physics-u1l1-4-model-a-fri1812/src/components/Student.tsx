import { useMemo, useState } from "react";
import { QUESTIONS, PART_LETTERS, EXAM_DISPLAY_TITLE } from "../data/exam";
import { completion, gradeExam } from "../lib/grade";
import { PartInput } from "./Inputs";
import { Rich } from "./Rich";
import { Figure } from "./Figures";
import { AtomIcon, ContactBar, SoundIcon } from "./Common";
import { ResultsBody, ScoreSummary } from "./Results";
import { buildReport, downloadTxt } from "../lib/report";
import { addAttempt, clearState, type StudentState } from "../lib/store";
import { buildPayload, isSubmissionPending, newAttemptId, type SendStatus, type SubmissionPayload } from "../lib/submit";
import { describeAnswer } from "../lib/answers";
import { playStart, playSubmit } from "../lib/sound";

interface Props {
  state: StudentState;
  setState: (update: (state: StudentState) => StudentState) => void;
  muted: boolean;
  setMuted: (muted: boolean) => void;
  sendStatus: SendStatus;
  sendResult: (payload: SubmissionPayload) => void;
}

function Header({ muted, setMuted, onSubmit, name }: { muted: boolean; setMuted: (m: boolean) => void; onSubmit?: () => void; name?: string }) {
  return (
    <header className="topbar">
      <div className="topbar-in">
        <div className="brand">
          <AtomIcon />
          <div className="brand-t">
            <h1>{EXAM_DISPLAY_TITLE}</h1>
            {name && <span className="brand-n">الطالب: {name}</span>}
          </div>
        </div>
        <div className="top-actions">
          <button type="button" className={`icon-btn ${muted ? "off" : ""}`} onClick={() => setMuted(!muted)} aria-pressed={muted} aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"} title={muted ? "تشغيل الصوت" : "كتم الصوت"}>
            <SoundIcon muted={muted} />
          </button>
          {onSubmit && <button type="button" className="btn submit" onClick={onSubmit}>مراجعة قبل التسليم</button>}
        </div>
      </div>
    </header>
  );
}

/* ───────── البداية ───────── */
function Start({ state, setState, muted, setMuted }: Props) {
  const [name, setName] = useState(state.name);
  const [touched, setTouched] = useState(false);
  const valid = name.trim().length >= 2;
  const go = () => {
    setTouched(true);
    if (!valid) return;
    playStart(muted);
    const startedAt = new Date().toISOString();
    const attemptId = newAttemptId();
    setState((s) => ({
      ...s,
      name: name.trim(),
      phase: "quiz",
      q: 0,
      attemptId,
      startedAt,
      submittedAt: undefined,
      elapsedSec: undefined,
    }));
  };
  return (
    <>
      <Header muted={muted} setMuted={setMuted} />
      <main className="page start-page">
        <section className="start-card">
          <div className="start-art" aria-hidden>
            <svg viewBox="0 0 220 120" width="100%" height="100%">
              <rect x="0" y="0" width="220" height="120" rx="16" fill="#eef2ff" />
              <path d="M12 96h196" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
              <path d="M18 92 C60 20, 120 20, 150 70 S190 92 206 40" fill="none" stroke="#4338ca" strokeWidth="3.5" strokeDasharray="7 6" strokeLinecap="round" />
              <circle cx="150" cy="70" r="8" fill="#f59e0b" />
              <path d="M36 70h40" stroke="#0d9488" strokeWidth="4" strokeLinecap="round" />
              <polygon points="84,70 72,63 72,77" fill="#0d9488" />
              <circle cx="40" cy="104" r="0" />
            </svg>
          </div>
          <h2>مرحباً بك</h2>
          <ul className="rules">
            <li>10 أسئلة، ولكل سؤال 3 فروع (المجموع 30 فرعاً) والعلامة الكاملة 100.</li>
            <li>يمكنك التنقل بين الأسئلة والفروع والعودة إلى إجاباتك في أي وقت.</li>
            <li>تُحفظ إجاباتك تلقائياً على هذا الجهاز، وتستطيع مراجعتها قبل التسليم النهائي.</li>
          </ul>
          <label className="field">
            <span>اسم الطالب</span>
            <input
              value={name}
              onChange={(e) => {
                const value = e.target.value;
                setName(value);
                setState((s) => ({ ...s, name: value }));
              }}
              onBlur={() => setTouched(true)}
              onKeyDown={(e) => { if (e.key === "Enter") go(); }}
              placeholder="اكتب اسمك الكامل" autoComplete="off" required aria-required="true" aria-invalid={touched && !valid}
              className={touched && !valid ? "bad" : ""}
            />
            {touched && !valid && <em className="err">اسم الطالب مطلوب قبل البدء.</em>}
          </label>
          <button type="button" className="btn primary big" onClick={go}>ابدأ الاختبار</button>
        </section>
      </main>
      <ContactBar />
    </>
  );
}

/* ───────── الاختبار ───────── */
function Quiz({ state, setState, muted, setMuted }: Props) {
  const q = QUESTIONS[state.q] ?? QUESTIONS[0];
  const setAnswer = (id: string, value: unknown) =>
    setState((s) => ({ ...s, answers: { ...s.answers, [id]: value as never } }));
  const goto = (index: number) => {
    setState((s) => ({ ...s, q: Math.max(0, Math.min(QUESTIONS.length - 1, index)) }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const openReview = () => {
    setState((s) => ({ ...s, phase: "review" }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const dots = useMemo(
    () => QUESTIONS.map((question) => question.parts.map((part) => completion(part, state.answers[part.id]))),
    [state.answers]
  );

  return (
    <>
      <Header muted={muted} setMuted={setMuted} onSubmit={openReview} name={state.name} />
      <nav className="qnav" aria-label="التنقل بين الأسئلة">
        <div className="qnav-in">
          {QUESTIONS.map((question, i) => (
            <button key={question.no} type="button" className={`qn ${i === state.q ? "cur" : ""}`} onClick={() => goto(i)} aria-current={i === state.q ? "true" : undefined} aria-label={`السؤال ${question.no}`}>
              <span className="qn-no">{question.no}</span>
              <span className="qn-dots" aria-hidden>
                {dots[i].map((dot, k) => <i key={k} className={`dot d${dot}`} />)}
              </span>
            </button>
          ))}
        </div>
        <div className="legend" aria-hidden><i className="dot d0" /> لم يُجَب <i className="dot d1" /> جزئي <i className="dot d2" /> تمت الإجابة</div>
      </nav>

      <main className="page quiz-page">
        <article className="qcard" key={q.no}>
          <div className="q-head">
            <span className="q-no">السؤال {q.no}</span>
            <span className="q-of">من {QUESTIONS.length}</span>
          </div>
          <div className="intro"><Rich text={q.intro} /></div>
          {q.fig && <div className="fig-box"><Figure id={q.fig} /></div>}

          <div className="parts">
            {q.parts.map((p, i) => {
              const status = dots[state.q][i];
              return (
                <section key={p.id} className="part" aria-label={`الفرع ${PART_LETTERS[i]}`}>
                  <div className="part-h">
                    <span className="part-letter">{PART_LETTERS[i]}</span>
                    <span className="part-marks">{p.marks} علامات</span>
                    <span className={`part-st st${status}`}>{status === 0 ? "لم يُجَب" : status === 1 ? "جزئي" : "تمت الإجابة"}</span>
                  </div>
                  <div className="part-prompt"><Rich text={p.prompt} /></div>
                  <PartInput part={p} value={state.answers[p.id]} onChange={(value) => setAnswer(p.id, value)} />
                </section>
              );
            })}
          </div>
        </article>
      </main>

      <div className="bottom-nav">
        <div className="bottom-in">
          <button type="button" className="btn ghost" onClick={() => goto(state.q - 1)} disabled={state.q === 0}>← السابق</button>
          <span className="pos" dir="ltr">{state.q + 1} / {QUESTIONS.length}</span>
          {state.q < QUESTIONS.length - 1 ? (
            <button type="button" className="btn primary" onClick={() => goto(state.q + 1)}>التالي →</button>
          ) : (
            <button type="button" className="btn submit" onClick={openReview}>مراجعة الإجابات</button>
          )}
        </div>
      </div>
      <ContactBar />
    </>
  );
}

/* ───────── مراجعة قبل التسليم ───────── */
function Review({ state, setState, muted, setMuted, sendResult }: Props) {
  const coverage = QUESTIONS.flatMap((question) => question.parts.map((part) => completion(part, state.answers[part.id])));
  const unanswered = coverage.filter((value) => value === 0).length;
  const partial = coverage.filter((value) => value === 1).length;
  const complete = coverage.filter((value) => value === 2).length;
  const editQuestion = (index: number) => {
    setState((s) => ({ ...s, phase: "quiz", q: index }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const submitFinal = () => {
    if (!state.name.trim()) return;
    const submittedAt = new Date().toISOString();
    const startedAt = state.startedAt ?? submittedAt;
    const startMs = Date.parse(startedAt);
    const elapsedSec = Number.isFinite(startMs) ? Math.max(0, Math.floor((Date.parse(submittedAt) - startMs) / 1000)) : 0;
    const attemptId = state.attemptId ?? newAttemptId();
    const finalState: StudentState = { ...state, attemptId, startedAt, submittedAt, elapsedSec, phase: "results" };
    const result = gradeExam(QUESTIONS, state.answers);
    const timing = { startAt: startedAt, submitAt: submittedAt, elapsedSec };
    const reportText = buildReport(state.name, state.answers, result, timing);
    const payload = buildPayload({
      attemptId,
      studentName: state.name,
      startAt: startedAt,
      submitAt: submittedAt,
      elapsedSec,
      answers: state.answers,
      reportText,
    });
    addAttempt({ id: attemptId, name: state.name, answers: state.answers, startedAt, submittedAt, elapsedSec });
    playSubmit(muted);
    setState(() => finalState);
    sendResult(payload);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  return (
    <>
      <Header muted={muted} setMuted={setMuted} name={state.name} />
      <main className="page review-page">
        <section className="qcard">
          <div className="q-head">
            <span className="q-no">مراجعة الإجابات</span>
            <span className="q-of">قبل التسليم النهائي</span>
          </div>
          <p className="review-intro">راجع إجاباتك لكل سؤال. يمكنك تعديل أي سؤال، ولن تظهر الإجابات الصحيحة أو العلامة قبل التسليم النهائي.</p>
          <div className="review-counts" aria-label="حالة الإجابات">
            <span className="review-count">تمت الإجابة: {complete} فرعاً</span>
            <span className="review-count">إجابة جزئية: {partial} فرعاً</span>
            <span className="review-count pending">بلا إجابة: {unanswered} فرعاً</span>
          </div>
          {QUESTIONS.map((question, index) => {
            const states = question.parts.map((part) => completion(part, state.answers[part.id]));
            const answeredCount = states.filter((value) => value > 0).length;
            const status = answeredCount === 0 ? "لا توجد إجابات" : answeredCount === states.length ? "اكتملت الإجابات" : "تحتاج إلى مراجعة";
            return (
              <details key={question.no} className="res-q">
                <summary>
                  <span className="res-q-no">السؤال {question.no}</span>
                  <span className="muted">{question.source.lessonTitle}</span>
                  <span className="res-q-score">{status}</span>
                </summary>
                <div className="res-q-body">
                  <div className="intro"><Rich text={question.intro} /></div>
                  {question.fig && <div className="fig-box"><Figure id={question.fig} /></div>}
                  {question.parts.map((part, partIndex) => {
                    const done = states[partIndex] > 0;
                    return (
                      <section className="part" key={part.id}>
                        <div className="part-h">
                          <span className="part-letter">{PART_LETTERS[partIndex]}</span>
                          <span className="part-marks">{part.marks} علامات</span>
                          <span className={`part-st st${states[partIndex]}`}>{done ? "تمت الإجابة" : "لم يُجَب"}</span>
                        </div>
                        <div className="part-prompt"><Rich text={part.prompt} /></div>
                        <div className="review-answer">
                          <div className="lbl">إجابتك الحالية</div>
                          {describeAnswer(part, state.answers[part.id]).map((line, lineIndex) =>
                            line.raw
                              ? <code key={lineIndex} className="raw-line" dir="ltr">{line.t}</code>
                              : <div key={lineIndex}><Rich text={line.t} /></div>
                          )}
                        </div>
                      </section>
                    );
                  })}
                  <button type="button" className="mini review-question-edit" onClick={() => editQuestion(index)}>تعديل إجابات السؤال {question.no}</button>
                </div>
              </details>
            );
          })}
          <div className="review-actions">
            <button type="button" className="btn ghost" onClick={() => editQuestion(state.q)}>العودة للاختبار</button>
            <button type="button" className="btn submit" onClick={submitFinal}>تسليم نهائي</button>
          </div>
        </section>
      </main>
      <ContactBar />
    </>
  );
}

/* ───────── النتائج ───────── */
function Results({ state, setState, muted, setMuted, sendStatus, sendResult }: Props) {
  const result = useMemo(() => gradeExam(QUESTIONS, state.answers), [state.answers]);
  const [confirmNew, setConfirmNew] = useState(false);
  const startedAt = state.startedAt ?? state.submittedAt ?? new Date(0).toISOString();
  const submittedAt = state.submittedAt ?? startedAt;
  const elapsedSec = state.elapsedSec ?? Math.max(0, Math.floor((Date.parse(submittedAt) - Date.parse(startedAt)) / 1000));
  const timing = { startAt: startedAt, submitAt: submittedAt, elapsedSec };
  const reportText = useMemo(
    () => buildReport(state.name, state.answers, result, timing),
    [state.name, state.answers, result, startedAt, submittedAt, elapsedSec]
  );
  const payload = useMemo(() => state.attemptId ? buildPayload({
    attemptId: state.attemptId,
    studentName: state.name,
    startAt: startedAt,
    submitAt: submittedAt,
    elapsedSec,
    answers: state.answers,
    reportText,
  }) : null, [state.attemptId, state.name, state.answers, startedAt, submittedAt, elapsedSec, reportText]);
  const pending = state.attemptId ? isSubmissionPending(state.attemptId) : false;

  return (
    <>
      <Header muted={muted} setMuted={setMuted} name={state.name} />
      <main className="page results-page">
        <ScoreSummary name={state.name} res={result} />
        <div className="res-actions">
          <button type="button" className="btn primary" onClick={() => downloadTxt(state.name, reportText)}>
            تنزيل التقرير (TXT)
          </button>
          <button type="button" className="btn ghost" onClick={() => window.print()}>طباعة</button>
          <button
            type="button"
            className="btn ghost"
            disabled={!payload || sendStatus === "sending"}
            onClick={() => { if (payload) sendResult(payload); }}
          >
            {sendStatus === "sending" ? "جارٍ الإرسال…" : "إعادة الإرسال بنفس رقم المحاولة"}
          </button>
          {!confirmNew ? (
            <button type="button" className="btn ghost" onClick={() => setConfirmNew(true)}>اختبار جديد</button>
          ) : (
            <span className="confirm-new">
              ستبدأ محاولة جديدة؛ ستبقى التقارير السابقة في سجل هذا الجهاز.
              <button type="button" className="btn danger" onClick={() => { clearState(); setState(() => ({ name: "", answers: {}, phase: "start", q: 0 })); window.scrollTo({ top: 0 }); }}>متابعة</button>
              <button type="button" className="btn ghost" onClick={() => setConfirmNew(false)}>إلغاء</button>
            </span>
          )}
        </div>
        {sendStatus === "sending" && <p className="send-status sending" role="status">جارٍ إرسال النتيجة إلى Google Sheets وانتظار تأكيد الاستلام.</p>}
        {sendStatus === "success" && <p className="send-status success" role="status">أكد الخادم استلام النتيجة. إعادة الإرسال تستخدم رقم المحاولة نفسه.</p>}
        {(sendStatus === "failed" || pending) && <p className="send-status failed" role="status">لم يصل تأكيد الاستلام؛ حُفظت الحمولة محلياً لإعادة المحاولة تلقائياً عند فتح الاختبار مجدداً.</p>}
        <h2 className="sec-h">التفاصيل والتصحيح</h2>
        <ResultsBody answers={state.answers} res={result} />
      </main>
      <ContactBar />
    </>
  );
}

export function Student(props: Props) {
  const { phase } = props.state;
  if (phase === "results" && props.state.name) return <Results {...props} />;
  if (phase === "review" && props.state.name) return <Review {...props} />;
  if (phase === "quiz" && props.state.name) return <Quiz {...props} />;
  return <Start {...props} />;
}
