import { useMemo, useState } from "react";
import { QUESTIONS, PART_LETTERS, EXAM_TITLE } from "../data/exam";
import { completion, gradeExam } from "../lib/grade";
import { PartInput } from "./Inputs";
import { Rich } from "./Rich";
import { Figure } from "./Figures";
import { AtomIcon, ContactBar, SoundIcon } from "./Common";
import { ResultsBody, ScoreSummary } from "./Results";
import { buildReport, downloadTxt } from "../lib/report";
import { addAttempt, clearState, type StudentState } from "../lib/store";
import { playStart, playSubmit } from "../lib/sound";

interface Props {
  state: StudentState;
  setState: (u: (s: StudentState) => StudentState) => void;
  muted: boolean;
  setMuted: (m: boolean) => void;
}

function Header({ muted, setMuted, onSubmit, name }: { muted: boolean; setMuted: (m: boolean) => void; onSubmit?: () => void; name?: string }) {
  return (
    <header className="topbar">
      <div className="topbar-in">
        <div className="brand">
          <AtomIcon />
          <div className="brand-t">
            <h1>{EXAM_TITLE}</h1>
            {name && <span className="brand-n">الطالب: {name}</span>}
          </div>
        </div>
        <div className="top-actions">
          <button type="button" className={`icon-btn ${muted ? "off" : ""}`} onClick={() => setMuted(!muted)} aria-pressed={muted} aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"} title={muted ? "تشغيل الصوت" : "كتم الصوت"}>
            <SoundIcon muted={muted} />
          </button>
          {onSubmit && <button type="button" className="btn submit" onClick={onSubmit}>تسليم الاختبار</button>}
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
    setState((s) => ({ ...s, name: name.trim(), phase: "quiz", q: 0 }));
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
            <li>تُحفظ إجاباتك تلقائياً على هذا الجهاز، ولا تظهر النتيجة أو الإجابات الصحيحة إلا بعد تسليم الاختبار.</li>
          </ul>
          <label className="field">
            <span>اسم الطالب</span>
            <input
              value={name} onChange={(e) => setName(e.target.value)} onBlur={() => setTouched(true)}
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
  const q = QUESTIONS[state.q];
  const setAnswer = (id: string, v: unknown) =>
    setState((s) => ({ ...s, answers: { ...s.answers, [id]: v as never } }));
  const goto = (i: number) => {
    setState((s) => ({ ...s, q: Math.max(0, Math.min(QUESTIONS.length - 1, i)) }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const submit = () => {
    const res = gradeExam(QUESTIONS, state.answers);
    void res;
    const at = addAttempt(state.name, state.answers);
    playSubmit(muted);
    setState((s) => ({ ...s, phase: "results", attemptId: at.id }));
    window.scrollTo({ top: 0 });
  };
  const dots = useMemo(
    () => QUESTIONS.map((qq) => qq.parts.map((p) => completion(p, state.answers[p.id]))),
    [state.answers]
  );

  return (
    <>
      <Header muted={muted} setMuted={setMuted} onSubmit={submit} name={state.name} />
      <nav className="qnav" aria-label="التنقل بين الأسئلة">
        <div className="qnav-in">
          {QUESTIONS.map((qq, i) => (
            <button key={qq.no} type="button" className={`qn ${i === state.q ? "cur" : ""}`} onClick={() => goto(i)} aria-current={i === state.q ? "true" : undefined} aria-label={`السؤال ${qq.no}`}>
              <span className="qn-no">{qq.no}</span>
              <span className="qn-dots" aria-hidden>
                {dots[i].map((d, k) => <i key={k} className={`dot d${d}`} />)}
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
              const c = dots[state.q][i];
              return (
                <section key={p.id} className="part" aria-label={`الفرع ${PART_LETTERS[i]}`}>
                  <div className="part-h">
                    <span className="part-letter">{PART_LETTERS[i]}</span>
                    <span className="part-marks">{p.marks} علامات</span>
                    <span className={`part-st st${c}`}>{c === 0 ? "لم يُجَب" : c === 1 ? "جزئي" : "تمت الإجابة"}</span>
                  </div>
                  <div className="part-prompt"><Rich text={p.prompt} /></div>
                  <PartInput part={p} value={state.answers[p.id]} onChange={(v) => setAnswer(p.id, v)} />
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
            <button type="button" className="btn submit" onClick={submit}>تسليم الاختبار</button>
          )}
        </div>
      </div>
      <ContactBar />
    </>
  );
}

/* ───────── النتائج ───────── */
function Results({ state, setState, muted, setMuted }: Props) {
  const res = useMemo(() => gradeExam(QUESTIONS, state.answers), [state.answers]);
  const [confirmNew, setConfirmNew] = useState(false);
  return (
    <>
      <Header muted={muted} setMuted={setMuted} name={state.name} />
      <main className="page results-page">
        <ScoreSummary name={state.name} res={res} />
        <div className="res-actions">
          <button type="button" className="btn primary" onClick={() => downloadTxt(state.name, buildReport(state.name, state.answers, res))}>
            تنزيل التقرير (TXT)
          </button>
          <button type="button" className="btn ghost" onClick={() => window.print()}>طباعة</button>
          {!confirmNew ? (
            <button type="button" className="btn ghost" onClick={() => setConfirmNew(true)}>اختبار جديد</button>
          ) : (
            <span className="confirm-new">
              سيُمسح هذا الاختبار من الجهاز (التقرير يبقى لدى المعلم).
              <button type="button" className="btn danger" onClick={() => { clearState(); setState(() => ({ name: "", answers: {}, phase: "start", q: 0 })); window.scrollTo({ top: 0 }); }}>متابعة</button>
              <button type="button" className="btn ghost" onClick={() => setConfirmNew(false)}>إلغاء</button>
            </span>
          )}
        </div>
        <h2 className="sec-h">التفاصيل والحلول</h2>
        <ResultsBody answers={state.answers} res={res} />
      </main>
      <ContactBar />
    </>
  );
}

export function Student(props: Props) {
  const { phase } = props.state;
  if (phase === "results") return <Results {...props} />;
  if (phase === "quiz" && props.state.name) return <Quiz {...props} />;
  return <Start {...props} />;
}
