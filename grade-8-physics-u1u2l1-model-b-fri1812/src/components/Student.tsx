import { useMemo, useState } from "react";
import { QUESTIONS } from "@/data/exam";
import { KEYS } from "@/data/keys";
import type { AnswerMap, Branch, BranchAnswer } from "@/data/types";
import { describeAnswer, describeCorrect, itemLabel } from "@/lib/describe";
import { gradeExam, isAnswered, type ExamGrade } from "@/lib/grade";
import { Rich } from "@/lib/rich";
import { gradeLabel } from "@/lib/submit";
import { buildReport, downloadReport } from "@/lib/report";
import { BR, ContactBar, Logo, SHORT_TITLE, SoundToggle, TITLE } from "./common";
import { Figure } from "./diagrams";
import { BranchEditor } from "./inputs";

/* ======================= الترحيب ======================= */
export function Welcome({ name, setName, onStart, hasProgress }: { name: string; setName: (n: string) => void; onStart: () => void; hasProgress: boolean }) {
  const ok = name.trim().length >= 2;
  return (
    <div className="page">
      <div className="welcome-top"><SoundToggle /></div>
      <main className="welcome">
        <div className="welcome-card">
          <div className="welcome-logo"><Logo size={64} /></div>
          <h1>{TITLE}</h1>
          <ul className="facts">
            <li><b>10</b> أسئلة رئيسية</li>
            <li><b>3</b> فروع لكل سؤال</li>
            <li>العلامة من <b dir="ltr">100</b></li>
          </ul>
          <form
            className="name-form"
            onSubmit={(e) => { e.preventDefault(); if (ok) onStart(); }}
          >
            <label htmlFor="student-name">اسم الطالب <span className="req">(إلزامي)</span></label>
            <input id="student-name" className="name-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="اكتب اسمك الكامل" autoComplete="name" maxLength={60} />
            <button className="btn primary big" type="submit" disabled={!ok}>{hasProgress ? "متابعة الاختبار" : "ابدأ الاختبار"}</button>
          </form>
          <p className="note">تُحفظ إجاباتك تلقائياً على هذا الجهاز، ويمكنك التنقل بين الأسئلة والعودة إلى أي إجابة قبل التسليم.</p>
        </div>
      </main>
      <div className="teacher-link-wrap"><a className="teacher-link" href="#/teacher">منطقة المعلم</a></div>
      <ContactBar />
    </div>
  );
}

/* ======================= الاختبار ======================= */
export function TestView({ name, answers, setAnswer, q, setQ, onSubmit }: { name: string; answers: AnswerMap; setAnswer: (id: string, a: BranchAnswer) => void; q: number; setQ: (i: number) => void; onSubmit: () => void }) {
  const question = QUESTIONS[q];
  const total = useMemo(() => QUESTIONS.reduce((a, x) => a + x.branches.filter((b) => isAnswered(b, answers[b.id])).length, 0), [answers]);
  const go = (i: number) => { setQ(i); window.scrollTo({ top: 0, behavior: "smooth" }); };
  return (
    <div className="page test-page">
      <header className="topbar">
        <div className="topbar-row">
          <div className="brand"><Logo size={34} /><div className="brand-t"><strong>{SHORT_TITLE}</strong><span className="who">{name}</span></div></div>
          <div className="topbar-actions">
            <span className="progress-pill" aria-live="polite">أُجيب عن <b dir="ltr">{total}</b> من <b dir="ltr">30</b></span>
            <SoundToggle />
          </div>
        </div>
        <nav className="qnav" aria-label="التنقل بين الأسئلة">
          {QUESTIONS.map((x, i) => {
            const n = x.branches.filter((b) => isAnswered(b, answers[b.id])).length;
            return (
              <button key={x.id} type="button" className={"qchip" + (i === q ? " cur" : "") + (n === 3 ? " done" : "")} onClick={() => go(i)} aria-current={i === q ? "step" : undefined} aria-label={`السؤال ${x.n}: أُجيب عن ${n} من 3 فروع`}>
                <span className="qn" dir="ltr">{x.n}</span>
                <span className="dots" aria-hidden="true">{x.branches.map((b) => <i key={b.id} className={isAnswered(b, answers[b.id]) ? "on" : ""} />)}</span>
              </button>
            );
          })}
        </nav>
      </header>

      <main className="qwrap" key={question.id}>
        <article className="qcard">
          <div className="qhead">
            <span className="qbadge">السؤال <b dir="ltr">{question.n}</b> من <b dir="ltr">10</b></span>
          </div>
          <div className="qtext"><Rich text={question.text} /></div>
          {question.figure && <Figure id={question.figure} />}
        </article>

        {question.branches.map((b, i) => (
          <BranchCard key={b.id} b={b} idx={i} ans={answers[b.id] ?? {}} onChange={(a) => setAnswer(b.id, a)} />
        ))}
      </main>

      <ContactBar />

      <div className="bottombar">
        <button type="button" className="btn ghost" onClick={() => go(q - 1)} disabled={q === 0}>
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          السابق
        </button>
        <button type="button" className="btn submit" onClick={onSubmit}>تسليم الاختبار</button>
        <button type="button" className="btn ghost" onClick={() => go(q + 1)} disabled={q === QUESTIONS.length - 1}>
          التالي
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      </div>
    </div>
  );
}

function BranchCard({ b, idx, ans, onChange }: { b: Branch; idx: number; ans: BranchAnswer; onChange: (a: BranchAnswer) => void }) {
  const done = isAnswered(b, ans);
  return (
    <section className={"bcard" + (done ? " answered" : "")} id={b.id}>
      <div className="bhead">
        <span className="bletter" aria-label={`الفرع ${BR[idx]}`}>{BR[idx]}</span>
        <span className="bmarks">{b.marks} {b.marks === 1 ? "علامة" : "علامات"}</span>
        <span className={"bstate" + (done ? " on" : "")}>{done ? (<><svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true" style={{ display: "inline", verticalAlign: "-2px", marginInlineEnd: 4 }}><path d="M5 13l4 4L19 7" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" /></svg>مجاب</>) : "غير مجاب"}</span>
      </div>
      <p className="bprompt"><Rich text={b.prompt} /></p>
      {b.info && (
        <table className="info-table">
          <thead><tr>{b.info.headers.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
          <tbody>{b.info.rows.map((r, i) => <tr key={i}>{r.map((c, k) => <td key={k}><Rich text={c} /></td>)}</tr>)}</tbody>
        </table>
      )}
      <BranchEditor b={b} ans={ans} onChange={onChange} />
    </section>
  );
}

/* ======================= النتائج ======================= */
const STATUS_AR: Record<string, string> = { full: "صحيح كاملاً", partial: "صحيح جزئياً", wrong: "خاطئ", blank: "غير مجاب" };

export function ResultDetails({ answers, grade }: { answers: AnswerMap; grade: ExamGrade }) {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const allOpen = QUESTIONS.every((q) => open[q.id]);
  return (
    <section className="res-details">
      <div className="res-tools">
        <h2>تفصيل العلامات والحلول</h2>
        <button type="button" className="btn ghost small" onClick={() => setOpen(Object.fromEntries(QUESTIONS.map((q) => [q.id, !allOpen])))}>{allOpen ? "طيّ الكل" : "فتح الكل"}</button>
      </div>
      {QUESTIONS.map((q) => {
        const pq = grade.perQuestion[q.id];
        const isOpen = !!open[q.id];
        return (
          <article className="rq" key={q.id}>
            <button type="button" className="rq-head" aria-expanded={isOpen} onClick={() => setOpen({ ...open, [q.id]: !isOpen })}>
              <span className="rq-title">السؤال <b dir="ltr">{q.n}</b></span>
              <span className="rq-branches">
                {q.branches.map((b, i) => (
                  <span key={b.id} className={"mini " + grade.branches[b.id].status}>{BR[i]}: <bdi dir="ltr">{grade.branches[b.id].earned}/{b.marks}</bdi></span>
                ))}
              </span>
              <span className="rq-score" dir="ltr">{pq.earned} / {pq.max}</span>
              <svg className={"chev" + (isOpen ? " up" : "")} width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            {isOpen && (
              <div className="rq-body">
                <div className="qtext small"><Rich text={q.text} /></div>
                {q.figure && <Figure id={q.figure} />}
                {q.branches.map((b, i) => {
                  const g = grade.branches[b.id];
                  const key = KEYS[b.id];
                  return (
                    <div className={"rb " + g.status} key={b.id}>
                      <div className="rb-head">
                        <span className="bletter">{BR[i]}</span>
                        <span className="rb-status">{STATUS_AR[g.status]}</span>
                        <span className="rb-score" dir="ltr">{g.earned} / {g.max}</span>
                      </div>
                      <p className="bprompt"><Rich text={b.prompt} /></p>
                      <div className="rb-grid">
                        <div className="rb-col mine">
                          <h4>إجابتك</h4>
                          {describeAnswer(b, answers[b.id]).map((l, k) => <p key={k}><Rich text={l} /></p>)}
                        </div>
                        <div className="rb-col right">
                          <h4>الإجابة الصحيحة</h4>
                          {describeCorrect(b, key).map((l, k) => <p key={k}><Rich text={l} /></p>)}
                        </div>
                      </div>
                      <div className="rb-sol">
                        <h4>خطوات الحل والتفسير</h4>
                        <ol>{key.steps.map((s, k) => <li key={k}><Rich text={s} /></li>)}</ol>
                        <p className="law"><b>القانون / المبدأ:</b> <Rich text={key.law} /></p>
                        {key.kind === "mcq" && (
                          <ul className="why">{Object.entries(key.why).map(([k, v]) => <li key={k}><b dir="ltr">{k})</b> <Rich text={v} /></li>)}</ul>
                        )}
                      </div>
                      {g.items.length > 0 && (
                        <div className="rb-items">
                          <h4>العلامات الجزئية</h4>
                          <ul>
                            {g.items.map((it, k) => (
                              <li key={k} className={it.earned >= it.max - 1e-9 ? "ok" : it.earned > 0 ? "part" : "no"}>
                                <span><Rich text={itemLabel(b, it.label)} />{it.note ? <em> — {it.note}</em> : null}</span>
                                <span dir="ltr">{it.earned} / {it.max}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </article>
        );
      })}
    </section>
  );
}

export function Results({ name, answers, onRestart, onResend, sendStatus }: { name: string; answers: AnswerMap; onRestart: () => void; onResend: () => void; sendStatus: string }) {
  const g = useMemo(() => gradeExam(answers), [answers]);
  const pct = (g.total / g.max) * 100;
  return (
    <div className="page results-page">
      <header className="topbar simple">
        <div className="topbar-row">
          <div className="brand"><Logo size={34} /><div className="brand-t"><strong>{SHORT_TITLE}</strong><span className="who">نتيجة الطالب</span></div></div>
          <SoundToggle />
        </div>
      </header>
      <main className="res-main">
        <section className="score-card">
          <div className="score-name"><span>اسم الطالب</span><strong>{name}</strong></div>
          <div className="score-big" dir="ltr"><span className="num">{g.total}</span><span className="of">/ {g.max}</span></div>
          <div className="pct" dir="ltr">{pct.toFixed(1)}% — {gradeLabel(pct)}</div>
          <div className="bar" aria-hidden="true"><i style={{ width: `${Math.min(100, pct)}%` }} /></div>
          <ul className="counts">
            <li className="c-full"><b dir="ltr">{g.counts.full}</b><span>صحيحة كاملة</span></li>
            <li className="c-part"><b dir="ltr">{g.counts.partial}</b><span>صحيحة جزئياً</span></li>
            <li className="c-wrong"><b dir="ltr">{g.counts.wrong}</b><span>خاطئة</span></li>
            <li className="c-blank"><b dir="ltr">{g.counts.blank}</b><span>غير مجابة</span></li>
          </ul>
          <p className="counts-note">عدد الفروع الكلي 30. الإجابة الصحيحة جزئياً تنال جزءاً من علامة الفرع.</p>
          <div className="res-actions">
            <button type="button" className="btn primary" onClick={() => downloadReport(name, buildReport(name, answers, g))}>
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v10m0 0l-4-4m4 4l4-4M5 19h14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              تنزيل التقرير (TXT)
            </button>
            <button type="button" className="btn ghost" onClick={onResend}>إعادة إرسال النتيجة</button>
            <span role="status">{sendStatus}</span>
            <button type="button" className="btn ghost" onClick={onRestart}>محاولة جديدة</button>
          </div>
        </section>

        <section className="table-card">
          <h2>علامة كل سؤال وكل فرع</h2>
          <div className="tbl-wrap">
            <table className="score-table">
              <thead><tr><th>السؤال</th><th>أ</th><th>ب</th><th>ج</th><th>المجموع</th></tr></thead>
              <tbody>
                {QUESTIONS.map((q) => (
                  <tr key={q.id}>
                    <th scope="row" dir="ltr">{q.n}</th>
                    {q.branches.map((b) => (
                      <td key={b.id} className={"st-" + g.branches[b.id].status} dir="ltr">{g.branches[b.id].earned}<small>/{b.marks}</small></td>
                    ))}
                    <td dir="ltr"><b>{g.perQuestion[q.id].earned}</b><small>/{g.perQuestion[q.id].max}</small></td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr><th scope="row">الكل</th><td colSpan={3} /><td dir="ltr"><b>{g.total}</b><small>/{g.max}</small></td></tr></tfoot>
            </table>
          </div>
        </section>

        <ResultDetails answers={answers} grade={g} />
      </main>
      <ContactBar />
    </div>
  );
}
