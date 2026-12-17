import { useMemo, useState } from "react";
import { QUESTIONS, PART_LETTERS, EXAM_DISPLAY_TITLE } from "../data/exam";
import { EXAM_ID, TEACHER_PASSWORD } from "../config";
import type { Part, Question } from "../lib/types";
import { gradeExam } from "../lib/grade";
import { Rich } from "./Rich";
import { Figure } from "./Figures";
import { AtomIcon } from "./Common";
import { ResultsBody, ScoreSummary } from "./Results";
import { loadAttempts, saveAttempts, type Attempt } from "../lib/store";
import { buildReport, downloadTxt } from "../lib/report";

const PASS = TEACHER_PASSWORD;
const TEACHER_SESSION_KEY = `${EXAM_ID}:teacher:ok`;
const KIND_NAME: Record<Part["kind"], string> = {
  mcq: "اختيار من متعدد", cloze: "إكمال فراغات", tf: "صح/خطأ مع تصحيح", match: "مطابقة", calc: "حل رياضي (ورقة حل)", arrow: "رسم سهم قوة",
};
const num = (n: number) => String(Math.round(n * 100) / 100);

function rubric(p: Part): string[] {
  switch (p.kind) {
    case "mcq": return [`الاختيار الصحيح: ${num(p.marks)} (كل أو لا شيء)`];
    case "cloze": {
      const n = p.parts.filter((x) => typeof x !== "string").length;
      return [`${n} فراغات × ${num(p.marks / n)} علامة لكل فراغ صحيح`];
    }
    case "match": return [`${p.rows.length} بنود × ${num(p.marks / p.rows.length)} علامة لكل بند صحيح`];
    case "tf": return p.items.map((it, i) => `العبارة ${i + 1}: ${num(it.marks)} للحكم الصحيح${it.fix ? ` + ${num(it.fix.marks)} للتصحيح الصحيح` : ""}`);
    case "arrow": return [`الجهة/الحامل: ${num(p.marksDir)}`, `الطول (الشدة) وفق مقياس الرسم: ${num(p.marksLen)}`];
    case "calc": {
      const out: string[] = [];
      p.steps.forEach((s, i) => {
        const tag = p.steps.length > 1 ? `الخطوة ${i + 1}: ` : "";
        const parts: string[] = [];
        if (p.sheet && s.marks.law) parts.push(`القانون ${num(s.marks.law)}`);
        if (p.sheet && s.marks.sub) parts.push(`التعويض ${num(s.marks.sub)}`);
        parts.push(`القيمة العددية ${num(s.marks.val)}`);
        parts.push(`الوحدة ${num(s.marks.unit)}`);
        out.push(tag + parts.join(" — "));
        out.push(`   القيمة المقبولة: ${s.res.map((r) => `${r.value} ${r.units[0]}`).join(" أو ")} (تسامح ${(s.res[0].tol ?? 0.005) * 100}%)${s.ecf ? " + نقل الخطأ من الخطوة السابقة" : ""}`);
      });
      if (p.dir) out.push(`الجهة: ${num(p.dir.marks)}`);
      out.push("لا تُخصم العلامة كاملة بسبب خطأ حسابي بسيط: يبقى القانون والتعويض محتسبين عند صحة الطريقة.");
      return out;
    }
  }
}

function correctOptions(p: Part): string[] | null {
  switch (p.kind) {
    case "mcq": return p.options.map((o, i) => `${"ABCD"[i]}) ${o}${i === p.correct ? "  ✔ (الصحيح)" : ""}`);
    case "cloze": {
      const bl = p.parts.filter((x) => typeof x !== "string") as { opts: string[]; correct: number }[];
      return bl.map((b, i) => `الفراغ ${i + 1}: ${b.opts.map((o, j) => (j === b.correct ? `[✔ ${o}]` : o)).join("  |  ")}`);
    }
    case "match": return p.rows.map((r) => `${r.text} ← ${p.opts[r.correct]}`);
    case "tf": return p.items.map((it, i) => `${i + 1}. ${it.text} ← ${it.truth ? "صح" : "خطأ"}${it.fix ? ` (التصحيح: ${it.fix.opts[it.fix.correct]})` : ""}`);
    case "arrow": return [`الجهة: ${{ L: "يسار", R: "يمين", U: "أعلى", D: "أسفل" }[p.correct.dir]} — الطول: ${p.correct.len} cm — المقياس: ${p.scaleText}`];
    case "calc": {
      const out = p.steps.map((s, i) => `نتيجة ${i + 1}: ${s.res.map((r) => `${r.value} ${r.units[0]}`).join(" أو ")}`);
      if (p.dir) out.push(`الجهة: ${p.dir.opts[p.dir.correct]}`);
      return out;
    }
  }
}

function QuestionKey({ q }: { q: Question }) {
  const s = q.source;
  return (
    <details open className="tq">
      <summary>
        <span className="res-q-no">السؤال {q.no}</span>
        <span className="muted">الدرس {s.lessonNo}: {s.lessonTitle}</span>
        <span className="res-q-score" dir="ltr">{q.parts.reduce((a, p) => a + p.marks, 0)} marks</span>
      </summary>
      <div className="tq-body">
        <div className="src-box">
          <div className="src-grid">
            <div><span className="lbl">الوحدة</span>{s.unit}</div>
            <div><span className="lbl">الدرس</span>الدرس {s.lessonNo} — {s.lessonTitle}</div>
            <div><span className="lbl">صفحات الكتاب</span>{s.pages}</div>
            <div><span className="lbl">الملف المرجعي</span><code dir="ltr">{s.file}</code></div>
            <div className="wide"><span className="lbl">الموضوع / المهارة المستهدفة</span>{s.topic}</div>
          </div>
          <div className="src-sets">
            <div className="src-col book">
              <span className="lbl">منقول من الكتاب (معلومات/قوانين/قيم)</span>
              <ul>{s.fromBook.map((x, i) => (<li key={i}><Rich text={x} /></li>))}</ul>
            </div>
            <div className="src-col new">
              <span className="lbl">مسألة جديدة صيغت للتقييم</span>
              <p>{s.authored}</p>
            </div>
            {s.figure && (
              <div className="src-col fig">
                <span className="lbl">رسم أعاد المنصة إنشاءه</span>
                <p>{s.figure}</p>
              </div>
            )}
          </div>
        </div>
        <div className="intro"><Rich text={q.intro} /></div>
        {q.fig && <div className="fig-box"><Figure id={q.fig} /></div>}
        {q.parts.map((p, i) => (
          <div key={p.id} className="tpart">
            <div className="res-part-h">
              <span className="part-letter">{PART_LETTERS[i]}</span>
              <span className="pill">{KIND_NAME[p.kind]}</span>
              <span className="res-mark" dir="ltr">{num(p.marks)} marks</span>
            </div>
            <div className="res-block"><Rich text={p.prompt} /></div>
            <div className="res-block good">
              <div className="lbl">الإجابة النهائية</div>
              <Rich text={p.key.answer} />
              <ul className="opt-list">{correctOptions(p)?.map((o, k) => (<li key={k}><Rich text={o} /></li>))}</ul>
            </div>
            <div className="res-block">
              <div className="lbl">الحل المفصل</div>
              <ol className="steps">{p.key.solution.map((x, k) => (<li key={k}><Rich text={x} /></li>))}</ol>
            </div>
            <div className="kv">
              <div><span className="lbl">القانون أو المبدأ</span><Rich text={p.key.law} /></div>
              <div><span className="lbl">الوحدات الصحيحة</span><Rich text={p.key.units} /></div>
            </div>
            <div className="res-block">
              <div className="lbl">معايير العلامات الجزئية</div>
              <ul className="detail plain">{rubric(p).map((x, k) => (<li key={k}>{x}</li>))}</ul>
            </div>
            <div className="res-block">
              <div className="lbl">أخطاء شائعة</div>
              <ul className="bul">{p.key.errors.map((x, k) => (<li key={k}><Rich text={x} /></li>))}</ul>
            </div>
            <div className="res-block">
              <div className="lbl">إجابات بديلة مقبولة</div>
              <ul className="bul">{p.key.alts.map((x, k) => (<li key={k}><Rich text={x} /></li>))}</ul>
            </div>
          </div>
        ))}
      </div>
    </details>
  );
}

function Overview() {
  const total = QUESTIONS.reduce((s, q) => s + q.parts.reduce((a, p) => a + p.marks, 0), 0);
  const nParts = QUESTIONS.reduce((s, q) => s + q.parts.length, 0);
  const dist = [1, 2, 3, 4].map((n) => QUESTIONS.filter((q) => q.source.lessonNo === n).length);
  const checks = [
    { ok: QUESTIONS.length === 10, t: `عدد الأسئلة الرئيسية = ${QUESTIONS.length}` },
    { ok: QUESTIONS.every((q) => q.parts.length === 3), t: "لكل سؤال 3 فروع بالضبط" },
    { ok: nParts === 30, t: `مجموع الفروع = ${nParts}` },
    { ok: dist.join() === "3,3,2,2", t: `التوزيع (الدرس 1 ← 4) = ${dist.join(" + ")}` },
    { ok: Math.abs(total - 100) < 1e-9, t: `مجموع العلامات = ${num(total)}` },
    { ok: QUESTIONS.map((q) => q.source.lessonNo).join() !== [...QUESTIONS.map((q) => q.source.lessonNo)].sort().join(), t: "ترتيب الدروس غير متسلسل" },
  ];
  return (
    <section>
      <div className="checks">
        {checks.map((c, i) => (<div key={i} className={`check ${c.ok ? "ok" : "bad"}`}><b>{c.ok ? "✔" : "✘"}</b> {c.t}</div>))}
      </div>
      <div className="table-wrap">
        <table className="ttable">
          <thead><tr><th>السؤال</th><th>الدرس</th><th>الصفحات</th><th>الفروع (النوع — العلامة)</th><th>المجموع</th></tr></thead>
          <tbody>
            {QUESTIONS.map((q) => (
              <tr key={q.no}>
                <td>{q.no}</td>
                <td>الدرس {q.source.lessonNo}: {q.source.lessonTitle}</td>
                <td>{q.source.pages}</td>
                <td>{q.parts.map((p, i) => `${PART_LETTERS[i]}: ${KIND_NAME[p.kind]} (${num(p.marks)})`).join(" — ")}</td>
                <td dir="ltr">{q.parts.reduce((a, p) => a + p.marks, 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="note-box">
        <b>مراجع المحتوى المعتمدة:</b>
        <ul className="bul" dir="ltr">
          <li>src/content/lessons/unit1/motion-and-rest.ts</li>
          <li>src/content/lessons/unit1/force-and-motion.ts</li>
          <li>src/content/lessons/unit1/force-on-one-support.ts</li>
          <li>src/content/lessons/unit1/work-and-power.ts</li>
        </ul>
        <p className="small muted">المستودع: calesteer-create/Physics_Chemistry_7th. لم تُدخَل الآلات البسيطة. الصفحات المذكورة مأخوذة من حقول المصادر والعناوين داخل الملفات المرجعية.</p>
      </div>
    </section>
  );
}

function Attempts() {
  const [list, setList] = useState<Attempt[]>(loadAttempts());
  const [sel, setSel] = useState<string | null>(null);
  const rows = useMemo(() => list.map((a) => ({ a, res: gradeExam(QUESTIONS, a.answers) })), [list]);
  const cur = rows.find((r) => r.a.id === sel);
  const del = (id: string) => { const n = list.filter((x) => x.id !== id); saveAttempts(n); setList(n); if (sel === id) setSel(null); };
  return (
    <section>
      <p className="note-box small">السجلّ المحلي محفوظ في متصفح هذا الجهاز. يُرسل التطبيق النتيجة إلى Google Sheets عند التسليم، ولا يُعدّ الإرسال ناجحاً إلا بعد تأكيد الخادم؛ وتبقى الإرسالات غير المؤكدة في التخزين المحلي لإعادة المحاولة.</p>
      {rows.length === 0 ? (
        <p className="empty">لا توجد محاولات مسلَّمة على هذا الجهاز بعد.</p>
      ) : (
        <div className="table-wrap">
          <table className="ttable">
            <thead><tr><th>#</th><th>اسم الطالب</th><th>العلامة / 100</th><th>النسبة</th><th>كلياً</th><th>جزئياً</th><th>خاطئة</th><th>غير مجابة</th><th></th></tr></thead>
            <tbody>
              {rows.map(({ a, res }) => (
                <tr key={a.id} className={sel === a.id ? "sel" : ""}>
                  <td>{a.id}</td><td>{a.name}</td><td dir="ltr">{res.total}</td><td dir="ltr">{Math.round((res.total / res.max) * 1000) / 10}%</td>
                  <td>{res.correct}</td><td>{res.partial}</td><td>{res.wrong}</td><td>{res.none}</td>
                  <td className="acts">
                    <button className="mini" onClick={() => setSel(sel === a.id ? null : a.id)}>{sel === a.id ? "إخفاء" : "عرض"}</button>
                    <button className="mini" onClick={() => downloadTxt(a.name, buildReport(a.name, a.answers, res, { startAt: a.startedAt, submitAt: a.submittedAt, elapsedSec: a.elapsedSec }))}>TXT</button>
                    <button className="mini danger" onClick={() => del(a.id)}>حذف</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {cur && (
        <div className="attempt-view">
          <ScoreSummary name={cur.a.name} res={cur.res} />
          <ResultsBody answers={cur.a.answers} res={cur.res} />
        </div>
      )}
    </section>
  );
}

export function Teacher() {
  const [ok, setOk] = useState(() => sessionStorage.getItem(TEACHER_SESSION_KEY) === "1");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState(false);
  const [tab, setTab] = useState<"overview" | "key" | "attempts">("overview");

  if (!ok) {
    return (
      <main className="page login-page">
        <form className="start-card" onSubmit={(e) => { e.preventDefault(); if (pw === PASS) { sessionStorage.setItem(TEACHER_SESSION_KEY, "1"); setOk(true); } else setErr(true); }}>
          <div className="login-ic"><AtomIcon size={40} /></div>
          <h2>منطقة المعلم</h2>
          <label className="field">
            <span>كلمة المرور</span>
            <input type="password" value={pw} onChange={(e) => { setPw(e.target.value); setErr(false); }} autoComplete="off" dir="ltr" />
            {err && <em className="err">كلمة المرور غير صحيحة.</em>}
          </label>
          <button type="submit" className="btn primary big">دخول</button>
          <p className="warn-box small">تنبيه تقني: هذا الموقع ثابت بلا خادم، وكلمة المرور حاجز واجهة فقط وليست حماية حقيقية ولا تشفيراً؛ مفتاح الإجابة موجود في ملفات الصفحة نفسها ويمكن لمطّلع تقنياً الوصول إليه.</p>
          <a className="back-link" href="#/">العودة إلى الاختبار</a>
        </form>
      </main>
    );
  }

  return (
    <div className="teacher">
      <header className="topbar t-top">
        <div className="topbar-in">
          <div className="brand"><AtomIcon /><div className="brand-t"><h1>منطقة المعلم</h1><span className="brand-n">{EXAM_DISPLAY_TITLE}</span></div></div>
          <div className="top-actions">
            <button className="btn ghost light" onClick={() => window.print()}>طباعة</button>
            <button className="btn ghost light" onClick={() => { sessionStorage.removeItem(TEACHER_SESSION_KEY); setOk(false); }}>خروج</button>
            <a className="btn ghost light" href="#/">واجهة الطالب</a>
          </div>
        </div>
      </header>
      <div className="tabs no-print" role="tablist">
        {([["overview", "نظرة عامة والمصادر"], ["key", "الأسئلة ومفتاح الإجابة"], ["attempts", "محاولات الطلاب"]] as const).map(([k, n]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={`ptab big ${tab === k ? "on" : ""}`} onClick={() => setTab(k)}>{n}</button>
        ))}
      </div>
      <main className="page teacher-page">
        <div className="warn-box small no-print">كلمة المرور حاجز واجهة فقط (موقع ثابت بلا خادم) وليست حماية أو تشفيراً حقيقياً.</div>
        {tab === "overview" && <Overview />}
        {tab === "key" && QUESTIONS.map((q) => <QuestionKey key={q.no} q={q} />)}
        {tab === "attempts" && <Attempts />}
      </main>
    </div>
  );
}
