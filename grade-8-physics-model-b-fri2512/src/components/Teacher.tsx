import { useEffect, useState } from "react";
import { EXAM, FLAT, TOTAL_MARKS } from "../data/exam";
import { LESSONS } from "../data/types";
import { Rich } from "../lib/rich";
import { verifyTeacherPassword } from "../lib/auth";
import { downloadReport } from "../lib/report";
import type { Attempt } from "../lib/store";
import {
  applyOverride,
  answeredCount,
  fmt,
  gradeAll,
  isAnswered,
  loadAttempts,
  loadSession,
  saveAttempts,
  setTeacherAuthed,
  teacherAuthed,
  totalsOf,
} from "../lib/store";
import { Figure, Mark } from "./Common";
import { BranchReview, SourceBox } from "./Review";
import { ResultView } from "./Student";

type Tab = "key" | "marks" | "students";
type Print = null | { mode: "exam" | "key" | "results" | "student"; id?: string };

/* ───────────── مفتاح الاختبار الكامل ───────────── */
function KeyView() {
  return (
    <>
      {EXAM.map((q, qi) => (
        <section className="t-card qblock" key={q.id}>
          <h3 style={{ margin: "0 0 6px", display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <span className="qnum" style={{ width: 38, height: 38, fontSize: "1.1rem", borderRadius: 12 }}>
              {qi + 1}
            </span>
            السؤال {qi + 1}
            <span className="pill partial">{q.section === "problem" ? "القسم الأول: مسألة فيزيائية" : "القسم الثاني: أسئلة نظرية MCQ"}</span>
            <span className="score-pill">{fmt(q.branches.reduce((s, b) => s + b.marks, 0))} درجة</span>
          </h3>
          <div className="qstem">
            <Rich text={q.stem} />
          </div>
          <Figure id={q.diagram} solution />
          {q.branches.map((b, bi) => (
            <div className="rb" key={b.id} style={{ margin: "12px 0 0" }}>
              <h4>
                <span>الفرع {bi + 1}</span>
                <span className="score-pill">{fmt(b.marks)} درجة</span>
                <span className="pill blank">{b.kind === "mcq" ? "MCQ" : "حل كتابي"}</span>
              </h4>
              <div className="bprompt">
                <Rich text={b.prompt} />
              </div>
              {b.diagram && <Figure id={b.diagram} />}
              {b.kind === "mcq" && (
                <div className="kv">
                  {b.options!.map((o, i) => (
                    <div key={i} className={`opt-line ${i === b.correct ? "is-key" : ""}`}>
                      <b dir="ltr">{"ABCD"[i]})</b>
                      <Rich text={o} />
                      {i === b.correct && <span className="pill full">الإجابة الصحيحة</span>}
                    </div>
                  ))}
                </div>
              )}
              <div className="kv key">
                <div className="k">مفتاح الإجابة</div>
                <div className="v">
                  <Rich text={b.model} />
                </div>
              </div>
              <div className="kv">
                <div className="k">الشرح والحل النموذجي</div>
                <div className="v">
                  <Rich text={b.explain} wrap />
                </div>
              </div>
              {b.kind === "calc" && (
                <div className="kv">
                  <div className="k">معايير التصحيح والعلامات الجزئية (المجموع {fmt(b.marks)})</div>
                  <table className="items">
                    <tbody>
                      {b.rubric!.map((r, i) => (
                        <tr key={i}>
                          <td>
                            {r.label}
                            {r.kind === "final" && <span style={{ color: "var(--muted)" }}> — (تُخفَّض إلى 40% إن غابت خطوات الحل)</span>}
                          </td>
                          <td>{fmt(r.marks)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div style={{ fontSize: ".85rem", color: "var(--muted)", marginTop: 4 }}>تُقبل الطرق المكافئة والصحيحة علمياً؛ يمكن للمعلم تعديل العلامة من تبويب «الطلاب».</div>
                </div>
              )}
              <SourceBox b={b} />
            </div>
          ))}
        </section>
      ))}
    </>
  );
}

/* ───────────── جدول العلامات ───────────── */
function MarksView() {
  const perLesson: Record<number, number> = { 1: 0, 2: 0, 3: 0 };
  FLAT.forEach((f) => (perLesson[f.b.src.lesson] += f.b.marks));
  const probMarks = FLAT.filter((f) => f.q.section === "problem").reduce((s, f) => s + f.b.marks, 0);
  return (
    <>
      <div className="t-card">
        <h3 style={{ marginTop: 0 }}>ملخص توزيع الدرجات</h3>
        <p style={{ margin: 0 }}>
          المجموع: <b>{TOTAL_MARKS}</b> درجة — القسم الأول (8 مسائل × 4 فروع = 32 فرعاً): <b>{fmt(probMarks)}</b> — القسم الثاني (4 أسئلة نظرية × 4 فروع MCQ = 16 فرعاً، كل فرع 1.5): <b>{fmt(TOTAL_MARKS - probMarks)}</b>.
        </p>
        <p style={{ margin: "6px 0 0", color: "var(--muted)" }}>
          الفروع المرتبطة بكل درس (بحسب المصدر الرئيس لكل فرع): {Object.entries(LESSONS).map(([k, L]) => `${L.title} = ${fmt(perLesson[Number(k)])}`).join(" | ")}
        </p>
      </div>
      <div className="t-card table-wrap">
        <table className="t">
          <thead>
            <tr>
              <th>السؤال</th>
              <th>الفرع</th>
              <th>النوع</th>
              <th>الدرس والصفحات</th>
              <th>الدرجة</th>
            </tr>
          </thead>
          <tbody>
            {FLAT.map((f) => (
              <tr key={f.b.id}>
                <td className="num">{f.qi + 1}</td>
                <td className="num">{f.bi + 1}</td>
                <td>{f.b.kind === "mcq" ? "MCQ" : "حل كتابي"}</td>
                <td>
                  {LESSONS[f.b.src.lesson].unit} – {LESSONS[f.b.src.lesson].title} (ص {f.b.src.pages.join("، ")})
                </td>
                <td className="num">{fmt(f.b.marks)}</td>
              </tr>
            ))}
            <tr>
              <th colSpan={4}>المجموع</th>
              <th className="num">{TOTAL_MARKS}</th>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
}

/* ───────────── الطلاب والمحاولات ───────────── */
function OverrideBox({ attempt, id, onSave }: { attempt: Attempt; id: string; onSave: (id: string, v: number | undefined) => void }) {
  const g = attempt.grades[id];
  const [val, setVal] = useState(g.override !== undefined ? String(g.override) : "");
  return (
    <div className="no-print" style={{ marginTop: 10, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
      <label htmlFor={`ov-${id}`} style={{ fontWeight: 700, fontSize: ".9rem" }}>
        تعديل العلامة (0 – {fmt(g.possible)}):
      </label>
      <input id={`ov-${id}`} className="mark-input" type="number" min={0} max={g.possible} step={0.25} value={val} onChange={(e) => setVal(e.target.value)} placeholder={fmt(g.auto)} />
      <button
        type="button"
        className="btn sm primary"
        onClick={() => {
          const n = parseFloat(val);
          if (isNaN(n)) return;
          onSave(id, Math.max(0, Math.min(g.possible, n)));
        }}
      >
        حفظ العلامة
      </button>
      {g.override !== undefined && (
        <button
          type="button"
          className="btn sm"
          onClick={() => {
            setVal("");
            onSave(id, undefined);
          }}
        >
          إلغاء التعديل (الآلي {fmt(g.auto)})
        </button>
      )}
    </div>
  );
}

function StudentsView({ onPrint }: { onPrint: (p: Print) => void }) {
  const [attempts, setAttempts] = useState<Attempt[]>(() => loadAttempts());
  const [sel, setSel] = useState<string | null>(null);
  const session = loadSession();
  const live = session && !session.submitted ? session : null;
  const [showLive, setShowLive] = useState(false);

  const persist = (a: Attempt[]) => {
    setAttempts(a);
    saveAttempts(a);
  };
  const saveOverride = (attemptId: string, bid: string, v: number | undefined) => {
    persist(
      attempts.map((a) => {
        if (a.id !== attemptId) return a;
        const g = { ...a.grades[bid] };
        if (v === undefined) delete g.override;
        else g.override = v;
        return { ...a, grades: { ...a.grades, [bid]: applyOverride(g, isAnswered(a.answers[bid])) } };
      })
    );
  };

  const current = attempts.find((a) => a.id === sel) || null;

  if (showLive && live) {
    const grades = gradeAll(live.answers);
    const prev: Attempt = { id: "live", no: 0, name: live.name + " (جلسة جارية — لم تُسلَّم بعد)", answers: live.answers, grades };
    return (
      <>
        <button className="btn sm no-print" onClick={() => setShowLive(false)} style={{ marginBottom: 10 }}>
          ‹ رجوع
        </button>
        <div className="t-card">
          <b>{prev.name}</b>
          <p style={{ margin: "4px 0 0", color: "var(--muted)" }}>هذه معاينة للتصحيح الآلي لإجابات لم تُسلَّم بعد؛ لا تُحفظ ضمن المحاولات.</p>
        </div>
        {EXAM.map((q, qi) => (
          <section className="t-card" key={q.id}>
            <h3 style={{ marginTop: 0 }}>السؤال {qi + 1}</h3>
            {q.branches.map((b, bi) => (
              <BranchReview key={b.id} q={q} b={b} bi={bi} value={live.answers[b.id]} grade={grades[b.id]} />
            ))}
          </section>
        ))}
      </>
    );
  }

  if (current) {
    const grades = Object.fromEntries(Object.entries(current.grades).map(([k, g]) => [k, applyOverride(g, isAnswered(current.answers[k]))]));
    const t = totalsOf(grades);
    return (
      <>
        <div className="no-print" style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
          <button className="btn sm" onClick={() => setSel(null)}>
            ‹ قائمة الطلاب
          </button>
          <button className="btn sm" onClick={() => onPrint({ mode: "student", id: current.id })}>
            طباعة نتيجة الطالب
          </button>
          <button className="btn sm" onClick={() => downloadReport(current)}>
            تنزيل تقرير TXT
          </button>
        </div>
        <div className="t-card">
          <h3 style={{ margin: 0 }}>
            {current.name} — المحاولة {current.no}
          </h3>
          <p style={{ margin: "4px 0 0" }}>
            العلامة: <b>{fmt(t.score)}</b> من {TOTAL_MARKS} ({t.percent}%) — صحيحة {t.full} · جزئية {t.partial} · خاطئة {t.wrong} · غير مجابة {t.blank}
          </p>
        </div>
        {EXAM.map((q, qi) => (
          <section className="t-card" key={q.id}>
            <h3 style={{ marginTop: 0 }}>السؤال {qi + 1}</h3>
            <div className="qstem">
              <Rich text={q.stem} />
            </div>
            {q.branches.map((b, bi) => (
              <BranchReview
                key={b.id}
                q={q}
                b={b}
                bi={bi}
                value={current.answers[b.id]}
                grade={grades[b.id]}
                extra={<OverrideBox key={`${b.id}-${current.grades[b.id].override}`} attempt={current} id={b.id} onSave={(id, v) => saveOverride(current.id, id, v)} />}
              />
            ))}
          </section>
        ))}
      </>
    );
  }

  return (
    <>
      <div className="no-print" style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
        <button className="btn sm" onClick={() => onPrint({ mode: "results" })} disabled={!attempts.length}>
          طباعة جدول النتائج
        </button>
        <button
          className="btn sm"
          disabled={!attempts.length}
          onClick={() => {
            if (window.confirm("سيتم حذف جميع المحاولات المحفوظة على هذا الجهاز نهائياً. هل أنت متأكد؟")) persist([]);
          }}
        >
          حذف جميع المحاولات
        </button>
      </div>
      <div className="t-card" style={{ color: "var(--muted)", fontSize: ".9rem" }}>
        تُحفظ محاولات الطلاب في ذاكرة المتصفح (localStorage) على الجهاز الذي أُجري عليه الاختبار؛ افتح منطقة المعلم من الجهاز نفسه لرؤيتها.
      </div>
      {live && (
        <div className="t-card" style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <span>
            جلسة جارية: <b>{live.name}</b> — أُجيب {answeredCount(live.answers)} من 48 فرعاً
          </span>
          <button className="btn sm" style={{ marginInlineStart: "auto" }} onClick={() => setShowLive(true)}>
            عرض الإجابات
          </button>
        </div>
      )}
      <div className="t-card table-wrap">
        {attempts.length === 0 ? (
          <p style={{ margin: 0 }}>لا توجد محاولات مسلَّمة بعد.</p>
        ) : (
          <table className="t">
            <thead>
              <tr>
                <th>#</th>
                <th>اسم الطالب</th>
                <th>العلامة / 100</th>
                <th>النسبة</th>
                <th>صحيحة</th>
                <th>جزئية</th>
                <th>خاطئة</th>
                <th>غير مجابة</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {attempts.map((a) => {
                const g = Object.fromEntries(Object.entries(a.grades).map(([k, x]) => [k, applyOverride(x, isAnswered(a.answers[k]))]));
                const t = totalsOf(g);
                return (
                  <tr key={a.id}>
                    <td className="num">{a.no}</td>
                    <td>{a.name}</td>
                    <td className="num">
                      <b>{fmt(t.score)}</b>
                    </td>
                    <td className="num">{t.percent}%</td>
                    <td className="num">{t.full}</td>
                    <td className="num">{t.partial}</td>
                    <td className="num">{t.wrong}</td>
                    <td className="num">{t.blank}</td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      <button className="btn sm primary" onClick={() => setSel(a.id)}>
                        مراجعة
                      </button>{" "}
                      <button
                        className="btn sm"
                        onClick={() => {
                          if (window.confirm(`حذف محاولة ${a.name}؟`)) persist(attempts.filter((x) => x.id !== a.id));
                        }}
                      >
                        حذف
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}

/* ───────────── مستند الطباعة ───────────── */
function PrintDoc({ p }: { p: NonNullable<Print> }) {
  if (p.mode === "key") return <KeyView />;
  if (p.mode === "student") {
    const a = loadAttempts().find((x) => x.id === p.id);
    return a ? <ResultView attempt={a} teacher forceOpen /> : null;
  }
  if (p.mode === "results") {
    const attempts = loadAttempts();
    return (
      <div className="t-card table-wrap">
        <h2 style={{ marginTop: 0 }}>نتائج الطلاب — الفيزياء – الصف الثامن</h2>
        <table className="t">
          <thead>
            <tr>
              <th>#</th>
              <th>اسم الطالب</th>
              <th>العلامة / 100</th>
              <th>النسبة</th>
              <th>صحيحة</th>
              <th>جزئية</th>
              <th>خاطئة</th>
              <th>غير مجابة</th>
            </tr>
          </thead>
          <tbody>
            {attempts.map((a) => {
              const g = Object.fromEntries(Object.entries(a.grades).map(([k, x]) => [k, applyOverride(x, isAnswered(a.answers[k]))]));
              const t = totalsOf(g);
              return (
                <tr key={a.id}>
                  <td className="num">{a.no}</td>
                  <td>{a.name}</td>
                  <td className="num">{fmt(t.score)}</td>
                  <td className="num">{t.percent}%</td>
                  <td className="num">{t.full}</td>
                  <td className="num">{t.partial}</td>
                  <td className="num">{t.wrong}</td>
                  <td className="num">{t.blank}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }
  // نسخة الطالب للطباعة بدون مفاتيح
  return (
    <div className="print-doc">
      <h1 style={{ marginTop: 0 }}>الفيزياء – الصف الثامن</h1>
      <p>اسم الطالب: ______________________ &nbsp;&nbsp; العلامة: ______ / {TOTAL_MARKS}</p>
      {EXAM.map((q, qi) => (
        <section className="qblock" key={q.id}>
          <h3>السؤال {qi + 1}</h3>
          <div className="qstem">
            <Rich text={q.stem} />
          </div>
          <Figure id={q.diagram} />
          {q.branches.map((b, bi) => (
            <div key={b.id} style={{ margin: "10px 0" }}>
              <b>{bi + 1}.</b> <Rich text={b.prompt} /> <small>({fmt(b.marks)} درجة)</small>
              {b.diagram && <Figure id={b.diagram} />}
              {b.kind === "mcq" ? (
                <div>
                  {b.options!.map((o, i) => (
                    <div key={i} className="opt-line">
                      <b dir="ltr">{"ABCD"[i]})</b> <Rich text={o} />
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ height: 130, border: "1px dashed #aab", borderRadius: 8, marginTop: 6 }} />
              )}
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}

/* ───────────── التطبيق ───────────── */
export function TeacherApp() {
  const [authed, setAuthed] = useState(teacherAuthed());
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [tab, setTab] = useState<Tab>("key");
  const [print, setPrint] = useState<Print>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [tab, print]);

  if (!authed) {
    return (
      <div className="t-shell">
        <div className="login">
          <div className="t-card" style={{ padding: 22 }}>
            <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 12 }}>
              <div style={{ background: "var(--dark)", borderRadius: 12, padding: 6 }}>
                <Mark />
              </div>
              <div>
                <h2 style={{ margin: 0, fontSize: "1.25rem" }}>منطقة المعلم</h2>
                <small style={{ color: "var(--muted)" }}>الفيزياء – الصف الثامن</small>
              </div>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (verifyTeacherPassword(pw)) {
                  setTeacherAuthed(true);
                  setAuthed(true);
                  setErr("");
                } else setErr("كلمة المرور غير صحيحة.");
              }}
            >
              <label htmlFor="tpw" style={{ fontWeight: 700 }}>
                كلمة المرور
              </label>
              <input id="tpw" className="text-input" type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" dir="ltr" style={{ marginTop: 6 }} />
              {err && <p className="err">{err}</p>}
              <button className="btn primary" style={{ width: "100%", marginTop: 12 }} type="submit">
                دخول
              </button>
            </form>
            <p style={{ marginBottom: 0 }}>
              <a href="#/">‹ العودة إلى واجهة الطالب</a>
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (print) {
    return (
      <div className="t-shell">
        <div className="print-bar">
          <b>معاينة الطباعة — {print.mode === "exam" ? "نسخة الاختبار" : print.mode === "key" ? "الاختبار مع المفتاح والشرح" : print.mode === "results" ? "جدول النتائج" : "نتيجة طالب"}</b>
          <span style={{ display: "flex", gap: 8 }}>
            <button className="btn amber sm" onClick={() => window.print()}>
              طباعة
            </button>
            <button className="btn sm" onClick={() => setPrint(null)}>
              رجوع
            </button>
          </span>
        </div>
        <div className="t-body">
          <PrintDoc p={print} />
        </div>
      </div>
    );
  }

  return (
    <div className="t-shell">
      <header className="t-top">
        <div className="t-top-in">
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <Mark />
            <div>
              <strong>منطقة المعلم — الفيزياء – الصف الثامن</strong>
              <div style={{ color: "#a9b6e0", fontSize: ".85rem", lineHeight: 1.3 }}>المفاتيح والشروحات ومعايير التصحيح ونتائج الطلاب</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <a className="btn sm" href="#/" style={{ textDecoration: "none" }}>
              واجهة الطالب
            </a>
            <button
              className="btn sm"
              onClick={() => {
                setTeacherAuthed(false);
                setAuthed(false);
                setPw("");
              }}
            >
              تسجيل الخروج
            </button>
          </div>
        </div>
      </header>
      <div className="t-tabs" role="tablist">
        {(
          [
            ["key", "الاختبار والمفاتيح"],
            ["marks", "توزيع العلامات"],
            ["students", "الطلاب والنتائج"],
          ] as [Tab, string][]
        ).map(([id, name]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={`t-tab ${tab === id ? "on" : ""}`} onClick={() => setTab(id)}>
            {name}
          </button>
        ))}
        <span style={{ marginInlineStart: "auto", display: "flex", gap: 6, flexWrap: "wrap" }}>
          <button className="btn sm" onClick={() => setPrint({ mode: "exam" })}>
            طباعة الاختبار
          </button>
          <button className="btn sm" onClick={() => setPrint({ mode: "key" })}>
            طباعة الاختبار مع المفتاح
          </button>
        </span>
      </div>
      <div className="t-body">
        {tab === "key" && <KeyView />}
        {tab === "marks" && <MarksView />}
        {tab === "students" && <StudentsView onPrint={setPrint} />}
      </div>
    </div>
  );
}
