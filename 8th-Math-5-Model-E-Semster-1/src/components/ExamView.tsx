import { useEffect, useMemo } from "react";
import { Fig } from "./Fig";
import { AnswerBox } from "./AnswerBox";
import { Sheet, PaperHeader } from "./Sheet";
import { Tx } from "../lib/tx";
import { usePersist, loadResults, saveResults } from "../lib/store";
import { grade, hasText, report } from "../lib/grade";
import { COVERS, EXAMS, EX_SUB, MCQ_LETTERS, ORD, ORD_F, RULES, blankAnswers } from "../data";
import type { Answers } from "../data";
import { THEMES } from "../lib/themes";

type Stage = "cover" | "exam" | "review" | "result" | "sheet";
interface Saved {
  name: string;
  stage: Stage;
  idx: number;
  ans: Answers | null;
  submittedAt: string | null;
}
type Kind = "mcq" | "fill" | "ex" | "pb";
interface Item { k: Kind; i: number }

const SEC: Record<Kind, { title: string; sub: string; n: number; pick: number }> = {
  mcq: { title: "أولاً · السؤال الأول", sub: "اختر الإجابة الصحيحة لخمسة فقط من الأسئلة الستة", n: 6, pick: 5 },
  fill: { title: "أولاً · السؤال الثاني", sub: "اختر ثلاثة فقط ثم أكمل الفراغات بما يناسبها", n: 4, pick: 3 },
  ex: { title: "ثانياً · التمارين", sub: "حُلّ أربعة فقط من التمارين الخمسة (75 درجة لكل تمرين)", n: 5, pick: 4 },
  pb: { title: "ثالثاً · المسائل", sub: "حُلّ مسألتين فقط من المسائل الثلاث (100 درجة لكل مسألة)", n: 3, pick: 2 },
};
const KINDS: Kind[] = ["mcq", "fill", "ex", "pb"];
const KLAB: Record<Kind, string> = { mcq: "س١", fill: "س٢", ex: "تمرين", pb: "مسألة" };

const I = {
  user: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></svg>
  ),
  clock: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
  ),
  trophy: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M9 21h6M10 17h4" /></svg>
  ),
  doc: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6" /></svg>
  ),
};

export default function ExamView({ id }: { id: string }) {
  const exam = EXAMS[id];
  const theme = THEMES.find((t) => t.id === id)!;
  const [s, setS] = usePersist<Saved>(`m8:${id}`, () => ({ name: "", stage: "cover", idx: 0, ans: null, submittedAt: null }));
  const ans = s.ans ?? blankAnswers(exam);

  const items: Item[] = useMemo(
    () => [
      ...exam.mcq.map((_, i) => ({ k: "mcq" as Kind, i })),
      ...exam.fill.map((_, i) => ({ k: "fill" as Kind, i })),
      ...exam.ex.map((_, i) => ({ k: "ex" as Kind, i })),
      ...exam.pb.map((_, i) => ({ k: "pb" as Kind, i })),
    ],
    [exam]
  );
  const partsCount = exam.fill.length + exam.mcq.length + exam.ex.reduce((a, x) => a + x.parts.length, 0) + exam.pb.reduce((a, x) => a + x.parts.length, 0);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [s.stage, s.idx]);

  const set = (p: Partial<Saved>) => setS((o) => ({ ...o, ...p }));
  const setAns = (fn: (a: Answers) => Answers) => setS((o) => ({ ...o, ans: fn(o.ans ?? blankAnswers(exam)) }));

  const done = (it: Item) => {
    if (it.k === "mcq") return ans.mcq[it.i] !== null;
    if (it.k === "fill") return hasText(ans.fill[it.i]);
    if (it.k === "ex") return ans.ex[it.i].some(hasText);
    return ans.pb[it.i].some(hasText);
  };
  const countDone = (k: Kind) => items.filter((x) => x.k === k && done(x)).length;

  const start = () => set({ stage: "exam", idx: 0, ans: s.ans ?? blankAnswers(exam) });
  const reset = () => {
    if (confirm("سيتم مسح إجاباتك في هذا النموذج. هل أنت متأكد؟")) set({ stage: "cover", idx: 0, ans: null, submittedAt: null });
  };
  const submit = () => {
    const g = grade(exam, ans);
    const at = new Date().toISOString();
    const text = report(id, s.name, exam, ans, g);
    const list = loadResults();
    list.unshift({ id, name: s.name || "—", at, mcq: g.mcqCount, mcqScore: g.mcqScore, answered: `${g.answered.mcq}/${g.answered.fill}/${g.answered.ex}/${g.answered.pb}`, text });
    saveResults(list.slice(0, 60));
    set({ stage: "result", submittedAt: at });
  };

  /* ---------------- COVER ---------------- */
  if (s.stage === "cover") {
    const started = s.ans !== null && s.ans && (s.ans.mcq.some((x) => x !== null) || s.ans.fill.some(hasText));
    return (
      <main className="landing">
        <div className="cover">
          <div className="cform">
            <div className="badge">
              <span aria-hidden="true">✦</span> النموذج <b dir="ltr" style={{ fontFamily: "KaTeX_Main,serif" }}>{id}</b> · الفصل الأول
            </div>
            <h1>
              اختبار الرياضيات <span className="hl">للصف الثامن</span>
            </h1>
            <div className="facts">
              <span>{I.clock} ساعة ونصف</span>
              <i />
              <span>{I.trophy} {RULES.grand} درجة</span>
              <i />
              <span>{I.doc} {partsCount} فرعاً</span>
            </div>
            <div className="structure">
              <div><b>70 + 30</b>اختيار من متعدد + إكمال فراغات</div>
              <div><b>4 من 5</b>تمارين (جبر وهندسة)</div>
              <div><b>2 من 3</b>مسائل هندسية (100 درجة)</div>
              <div><b>600</b>الدرجة الكاملة</div>
            </div>
            <label htmlFor={`nm-${id}`}>اسم الطالب</label>
            <div className="input">
              {I.user}
              <input id={`nm-${id}`} value={s.name} onChange={(e) => set({ name: e.target.value })} placeholder="اكتب اسمك الثلاثي" autoComplete="off" />
            </div>
            <button className="btn primary" onClick={start} disabled={!s.name.trim()}>
              {started ? "متابعة الاختبار" : "ابدأ الاختبار"} ←
            </button>
            <div className="row2">
              <button className="btn" onClick={() => set({ stage: "sheet" })}>🖨 عرض الورقة / طباعة</button>
              {started && <button className="btn" onClick={reset}>↺ مسح الإجابات</button>}
            </div>
            <p className="hint">إجاباتك تُحفظ تلقائياً على جهازك · الحلول في «منطقة المعلم» فقط</p>
          </div>
          <div className="art" style={{ backgroundImage: `url(${COVERS[id]})` }} role="img" aria-label={`غلاف النموذج ${id} — ${theme.name}`}>
            <span className="art-chip" dir="ltr">Model {id}</span>
            <div className="art-cap">
              <b dir="ltr" style={{ textAlign: "right" }}>{theme.name}</b>
              <div className="swatches">{theme.swatch.map((c) => <i key={c} style={{ background: c }} />)}</div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  /* ---------------- SHEET ---------------- */
  if (s.stage === "sheet") {
    return (
      <div className="workspace">
        <div className="paper noprint">
          <div className="line">
            <h2>ورقة الاختبار — النموذج {id}</h2>
            <div className="actions" style={{ marginTop: 0 }}>
              <button className="btn" onClick={() => set({ stage: s.ans ? "exam" : "cover" })}>→ رجوع</button>
              <button className="btn primary" onClick={() => window.print()}>🖨 طباعة</button>
            </div>
          </div>
          <span style={{ color: "var(--muted)", fontSize: 14 }}>نسخة مطابقة للورقة الامتحانية — جاهزة للطباعة (A4).</span>
        </div>
        <Sheet id={id} exam={exam} name={s.name} />
      </div>
    );
  }

  /* ---------------- REVIEW ---------------- */
  if (s.stage === "review") {
    const rows = KINDS.map((k) => ({ k, d: countDone(k), ...SEC[k] }));
    const over = rows.filter((r) => r.d > r.pick);
    const none = rows.every((r) => r.d === 0);
    return (
      <div className="workspace">
        <section className="paper">
          <div className="line"><h2>مراجعة الإجابات قبل التسليم</h2><span>الطالب: <b>{s.name}</b></span></div>
          <table className="rv-table">
            <thead><tr><th>القسم</th><th>أجبتَ عن</th><th>المطلوب</th><th>الحالة</th><th /></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.k}>
                  <td>{r.title}</td>
                  <td dir="ltr" style={{ textAlign: "right" }}>{r.d} / {r.n}</td>
                  <td>{r.pick} فقط</td>
                  <td>
                    {r.d > r.pick ? <span className="tag no">زيادة عن المطلوب</span> : r.d === r.pick ? <span className="tag ok">مكتمل</span> : <span className="tag wait">ناقص {r.pick - r.d}</span>}
                  </td>
                  <td><button className="btn" onClick={() => set({ stage: "exam", idx: items.findIndex((x) => x.k === r.k) })}>تعديل</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {over.length > 0 && <div className="warn">⚠ تجاوزتَ عدد الأسئلة المطلوب في بعض الأقسام — سيُحسب المعلّم الأفضل بحسب العدد المطلوب فقط.</div>}
          {none && <div className="warn">لم تُجب عن أي سؤال بعد.</div>}
          <div className="actions">
            <button className="btn" onClick={() => set({ stage: "exam", idx: items.length - 1 })}>→ العودة للتعديل</button>
            <button className="btn primary grow" onClick={submit} disabled={none}>✔ تسليم الإجابات</button>
          </div>
        </section>
      </div>
    );
  }

  /* ---------------- RESULT ---------------- */
  if (s.stage === "result") {
    const g = grade(exam, ans);
    const pct = Math.round((g.mcqScore / RULES.mcq.total) * 100);
    const text = report(id, s.name, exam, ans, g);
    const dl = () => {
      const blob = new Blob(["\ufeff" + text], { type: "text/plain;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `نتيجة-النموذج-${id}-${s.name || "طالب"}.txt`;
      a.click();
    };
    return (
      <div className="workspace">
        <section className="paper">
          <div className="score-big">
            <div className="ring" style={{ ["--p" as string]: pct }}>
              <small>اختيار من متعدد</small>
              <b dir="ltr">{g.mcqScore}/{RULES.mcq.total}</b>
            </div>
            <div>
              <h2>تم تسليم الاختبار 🎉</h2>
              <p>الطالب: <b>{s.name}</b> · النموذج <b dir="ltr">{id}</b></p>
              <p style={{ color: "var(--muted)" }}>صحّحت المنصة تلقائياً السؤال الأول (اختيار من متعدد) وما أمكن من الفراغات الرقمية. أما التمارين والمسائل فيصحّحها المعلّم بحسب سلّم العلامات.</p>
            </div>
          </div>
        </section>
        <section className="paper">
          <h2>تفاصيل التصحيح الآلي</h2>
          <table className="rv-table">
            <thead><tr><th>البند</th><th>إجابتك</th><th>النتيجة</th></tr></thead>
            <tbody>
              {exam.mcq.map((q, i) => (
                <tr key={`m${i}`}>
                  <td>س١ — {i + 1}</td>
                  <td>{ans.mcq[i] === null ? "—" : MCQ_LETTERS[ans.mcq[i] as number]}</td>
                  <td>{ans.mcq[i] === null ? <span className="tag wait">لم تُجب</span> : g.mcqCorrect[i] ? <span className="tag ok">صحيحة</span> : <span className="tag no">غير صحيحة</span>}</td>
                  <td hidden>{q.a}</td>
                </tr>
              ))}
              {exam.fill.map((_f, i) => (
                <tr key={`f${i}`}>
                  <td>س٢ — {i + 1}</td>
                  <td dir="ltr" style={{ textAlign: "right" }}>{ans.fill[i] || "—"}</td>
                  <td>
                    {!hasText(ans.fill[i]) ? <span className="tag wait">لم تُجب</span> : g.fillAuto[i] === null ? <span className="tag wait">بانتظار المعلّم</span> : g.fillAuto[i] ? <span className="tag ok">صحيحة</span> : <span className="tag no">غير صحيحة</span>}
                  </td>
                </tr>
              ))}
              <tr><td>التمارين</td><td>{g.answered.ex} من 5</td><td><span className="tag wait">بانتظار المعلّم</span></td></tr>
              <tr><td>المسائل</td><td>{g.answered.pb} من 3</td><td><span className="tag wait">بانتظار المعلّم</span></td></tr>
            </tbody>
          </table>
          <div className="callout"><span className="ci">🔒</span><div>الحلول النموذجية وسلّم التصحيح متاحان للمعلم فقط في «منطقة المعلم».</div></div>
          <div className="actions">
            <button className="btn" onClick={() => set({ stage: "exam", idx: 0 })}>→ مراجعة إجاباتي</button>
            <button className="btn" onClick={dl}>⬇ تنزيل التقرير (TXT)</button>
            <button className="btn dark grow" onClick={reset}>↺ محاولة جديدة</button>
          </div>
        </section>
      </div>
    );
  }

  /* ---------------- EXAM ---------------- */
  const cur = items[s.idx];
  const sec = SEC[cur.k];
  const q = cur.i;
  const last = s.idx === items.length - 1;

  const body = (() => {
    if (cur.k === "mcq") {
      const m = exam.mcq[q];
      return (
        <>
          <h3>{q + 1}) <Tx s={m.q} /></h3>
          <div className="choices" role="group" aria-label="الخيارات">
            {m.o.map((o, j) => (
              <button key={j} className="btn" aria-pressed={ans.mcq[q] === j} onClick={() => setAns((a) => ({ ...a, mcq: a.mcq.map((v, i) => (i === q ? (v === j ? null : j) : v)) }))}>
                <b>{MCQ_LETTERS[j]}</b>
                <Tx s={o} />
              </button>
            ))}
          </div>
        </>
      );
    }
    if (cur.k === "fill") {
      return (
        <>
          <h3>{q + 1}) <Tx s={exam.fill[q].q} /></h3>
          <div className="fields"><div className="fld"><div className="fmain">
            <AnswerBox rows={2} value={ans.fill[q]} placeholder="اكتب الإجابة هنا…" onChange={(v) => setAns((a) => ({ ...a, fill: a.fill.map((x, i) => (i === q ? v : x)) }))} />
          </div></div></div>
        </>
      );
    }
    const isEx = cur.k === "ex";
    const data = isEx ? exam.ex[q] : exam.pb[q];
    const store = isEx ? ans.ex[q] : ans.pb[q];
    const setPart = (j: number, v: string) =>
      setAns((a) => {
        const key = isEx ? "ex" : "pb";
        const copy = a[key].map((r) => r.slice());
        copy[q][j] = v;
        return { ...a, [key]: copy };
      });
    return (
      <>
        <h2 style={{ fontSize: 21 }}>{isEx ? `التمرين ${ORD[q]}` : `المسألة ${ORD_F[q]}`}</h2>
        {isEx && !data.intro && EX_SUB[q] && <p style={{ fontWeight: 600 }}>{EX_SUB[q]}</p>}
        {(data.intro || data.fig) && (
          <div className="intro">
            {data.fig && <Fig spec={data.fig} />}
            {data.intro && <div><Tx s={data.intro} /></div>}
          </div>
        )}
        <div className="fields">
          {data.parts.map((p, j) => (
            <div className="fld" key={j}>
              <div className="fmain">
                <div className="flabel"><strong>{j + 1}) <Tx s={p.q} /></strong></div>
                <AnswerBox value={store[j]} onChange={(v) => setPart(j, v)} rows={isEx ? 3 : 4} />
              </div>
            </div>
          ))}
        </div>
      </>
    );
  })();

  return (
    <div className="workspace">
      <section className="paper noprint" style={{ paddingBottom: 18 }}>
        <PaperHeader id={id} name={s.name} />
        <div className="numbers" role="navigation" aria-label="التنقل بين الأسئلة">
          {KINDS.map((k) => (
            <div className="grp" key={k}>
              <em>{KLAB[k]}</em>
              {items.map((it, n) => it.k === k && (
                <button key={n} className={"btn" + (done(it) ? " done" : "")} aria-pressed={n === s.idx} onClick={() => set({ idx: n })} aria-label={`${KLAB[k]} ${it.i + 1}`}>
                  {it.i + 1}
                </button>
              ))}
            </div>
          ))}
        </div>
      </section>

      <section className="paper">
        <div className="line">
          <div>
            <div className="sec-title">{sec.title} <span className="pill">أجِب عن {sec.pick} من {sec.n}</span></div>
            <span>{sec.sub}</span>
          </div>
          <b dir="ltr">{s.idx + 1} / {items.length}</b>
        </div>
        <div style={{ marginTop: 10 }}>{body}</div>
        <div className="actions">
          <span style={{ color: "var(--muted)", fontSize: 13.5 }}>✓ أجبتَ عن {countDone(cur.k)} من {sec.n} في هذا القسم</span>
          <button className="btn grow" onClick={() => set({ stage: "sheet" })}>🖨 الورقة</button>
        </div>
      </section>

      <div className="qnav noprint">
        <button className="btn" disabled={s.idx === 0} onClick={() => set({ idx: s.idx - 1 })}>→ السابق</button>
        {last ? (
          <button className="btn primary" onClick={() => set({ stage: "review" })}>مراجعة وتسليم ✔</button>
        ) : (
          <button className="btn dark" onClick={() => set({ idx: s.idx + 1 })}>التالي ←</button>
        )}
        <button className="btn" onClick={() => set({ stage: "review" })}>مراجعة الكل</button>
      </div>
    </div>
  );
}
