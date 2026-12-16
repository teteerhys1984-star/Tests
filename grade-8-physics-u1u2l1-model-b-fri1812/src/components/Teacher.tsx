import { useMemo, useState } from "react";
import { QUESTIONS, TOTAL_MARKS } from "@/data/exam";
import { KEYS, SOURCES } from "@/data/keys";
import { gradeExam } from "@/lib/grade";
import { Rich } from "@/lib/rich";
import { clearAttempts, deleteAttempt, loadAttempts, setTeacherOk, teacherOk, type Attempt } from "@/lib/storage";
import { BR, Logo } from "./common";
import { Figure } from "./diagrams";
import { ResultDetails } from "./Student";

const PASSWORD = "somer173";
const KIND_AR: Record<string, string> = { calc: "حسابي مع ورقة حل", mcq: "اختيار من متعدد", cloze: "إكمال فراغات", tf: "صح/غلط مع تصحيح", order: "ترتيب خطوات", point: "رسم على شبكة + قيمة" };

export function Teacher() {
  const [ok, setOk] = useState(teacherOk());
  const [pw, setPw] = useState("");
  const [bad, setBad] = useState(false);
  const [tab, setTab] = useState<"sum" | "q" | "att">("sum");

  if (!ok) {
    return (
      <div className="page teacher-gate">
        <form className="gate-card" onSubmit={(e) => { e.preventDefault(); if (pw === PASSWORD) { setTeacherOk(true); setOk(true); } else setBad(true); }}>
          <Logo size={52} />
          <h1>منطقة المعلم</h1>
          <label htmlFor="tpw">كلمة المرور</label>
          <input id="tpw" type="password" dir="ltr" className="name-input" value={pw} onChange={(e) => { setPw(e.target.value); setBad(false); }} autoComplete="off" />
          {bad && <div className="err" role="alert">كلمة المرور غير صحيحة.</div>}
          <button className="btn primary big" type="submit">دخول</button>
          <p className="note warn">تنبيه: هذا الموقع ثابت ولا يملك خادماً، لذلك فكلمة المرور <b>حاجز واجهة فقط</b> ولا توفّر حماية أو تشفيراً حقيقياً؛ بيانات الأسئلة والمفتاح موجودة في ملفات الصفحة نفسها.</p>
          <a className="teacher-link" href="#/">العودة إلى واجهة الطالب</a>
        </form>
      </div>
    );
  }

  return (
    <div className="page teacher">
      <header className="topbar simple no-print">
        <div className="topbar-row">
          <div className="brand"><Logo size={34} /><div className="brand-t"><strong>منطقة المعلم</strong><span className="who">اختبار الفيزياء – الصف الثامن</span></div></div>
          <div className="topbar-actions">
            <button type="button" className="btn ghost small" onClick={() => window.print()}>طباعة</button>
            <button type="button" className="btn ghost small" onClick={() => { setTeacherOk(false); setOk(false); setPw(""); }}>خروج</button>
            <a className="btn ghost small" href="#/">واجهة الطالب</a>
          </div>
        </div>
        <nav className="ttabs">
          {([["sum", "ملخص والتحقق"], ["q", "الأسئلة والمفتاح والمصادر"], ["att", "محاولات الطلاب"]] as const).map(([k, l]) => (
            <button key={k} type="button" className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}</button>
          ))}
        </nav>
      </header>
      <main className="tmain">
        {tab === "sum" && <Summary />}
        {tab === "q" && <QuestionsKey />}
        {tab === "att" && <Attempts />}
        <section className="print-only">
          <p>طُبعت من منطقة المعلم — اختبار الفيزياء – الصف الثامن.</p>
        </section>
      </main>
    </div>
  );
}

function Summary() {
  const byDomain = { C: 0, P: 0, E: 0 } as Record<string, number>;
  QUESTIONS.forEach((q) => { byDomain[SOURCES[q.id].domain]++; });
  const kinds: Record<string, number> = {};
  QUESTIONS.forEach((q) => q.branches.forEach((b) => { kinds[b.kind] = (kinds[b.kind] ?? 0) + 1; }));
  const checks = [
    ["عدد الأسئلة الرئيسية", `${QUESTIONS.length}`, QUESTIONS.length === 10],
    ["عدد الفروع لكل سؤال", QUESTIONS.map((q) => q.branches.length).join("، "), QUESTIONS.every((q) => q.branches.length === 3)],
    ["مجموع الفروع", `${QUESTIONS.reduce((a, q) => a + q.branches.length, 0)}`, QUESTIONS.reduce((a, q) => a + q.branches.length, 0) === 30],
    ["القوى المتلاقية (الوحدة 1، الدرس 1)", `${byDomain.C}`, byDomain.C === 4],
    ["القوى المتوازية (الوحدة 1، الدرس 2)", `${byDomain.P}`, byDomain.P === 3],
    ["الكهرباء الساكنة (الوحدة 2، الدرس 1)", `${byDomain.E}`, byDomain.E === 3],
    ["مجموع العلامات", `${TOTAL_MARKS}`, TOTAL_MARKS === 100],
  ] as const;
  return (
    <div className="tsec">
      <h2>ملخص بنية الاختبار</h2>
      <div className="tbl-wrap">
        <table className="score-table t-left">
          <thead><tr><th>البند</th><th>القيمة</th><th>مطابق للمطلوب</th></tr></thead>
          <tbody>{checks.map(([a, b, c]) => <tr key={a}><td>{a}</td><td dir="ltr">{b}</td><td>{c ? "نعم" : "لا"}</td></tr>)}</tbody>
        </table>
      </div>
      <h3>ترتيب الأسئلة (مختلط عمداً) وعلاماتها</h3>
      <div className="tbl-wrap">
        <table className="score-table t-left">
          <thead><tr><th>السؤال</th><th>المحور</th><th>أ</th><th>ب</th><th>ج</th><th>المجموع</th></tr></thead>
          <tbody>
            {QUESTIONS.map((q) => (
              <tr key={q.id}>
                <td dir="ltr">{q.n}</td>
                <td>{SOURCES[q.id].domainName}</td>
                {q.branches.map((b) => <td key={b.id} dir="ltr">{b.marks}</td>)}
                <td dir="ltr"><b>{q.branches.reduce((a, b) => a + b.marks, 0)}</b></td>
              </tr>
            ))}
          </tbody>
          <tfoot><tr><td colSpan={5}>المجموع</td><td dir="ltr"><b>{TOTAL_MARKS}</b></td></tr></tfoot>
        </table>
      </div>
      <h3>تنويع أنماط الفروع</h3>
      <ul className="kinds">{Object.entries(kinds).map(([k, n]) => <li key={k}>{KIND_AR[k]}: <b dir="ltr">{n}</b></li>)}</ul>
      <div className="callout">
        <h3>ملاحظات التصحيح والإعداد</h3>
        <ul>
          <li>الفروع الحسابية تُصحَّح آلياً بعلامات جزئية: القانون (يُقارن رقمياً بالعلاقة المرجعية فيُقبل أي ترتيب مكافئ)، والتعويض (يُقيَّم عددياً)، والنتيجة (بقبول تسامح 1%) والوحدة (ربع علامة النتيجة).</li>
          <li>لا تُخصم علامة النتيجة كاملة عند خطأ حسابي بسيط إذا كان التعويض صحيحاً؛ وتُقبل النتيجة «بدلالة» نتيجة الطالب السابقة حيث يلزم (مثل طول السهم من شدة المحصلة).</li>
          <li>الأسئلة النظرية (فسّر/علّل/اشرح) حُوّلت إلى فراغات بقوائم كلمات ليكون التصحيح عادلاً ولا يعتمد على الصياغة.</li>
          <li>كلمة المرور حاجز واجهة فقط لأن المشروع ثابت بلا خادم؛ والمفتاح موجود داخل ملفات الصفحة.</li>
          <li>محاولات الطلاب تُحفظ في متصفح الجهاز نفسه (localStorage) فلا تظهر هنا إلا محاولات هذا الجهاز؛ ولا تُخزَّن أي بيانات وقت.</li>
        </ul>
      </div>
    </div>
  );
}

function QuestionsKey() {
  return (
    <div className="tsec">
      {QUESTIONS.map((q) => {
        const s = SOURCES[q.id];
        return (
          <article className="tq" key={q.id}>
            <div className="tq-head">
              <h2>السؤال <span dir="ltr">{q.n}</span></h2>
              <span className="tag">{s.domainName}</span>
              <span className="tag soft" dir="ltr">{q.branches.reduce((a, b) => a + b.marks, 0)} / 100</span>
            </div>
            <div className="qtext"><Rich text={q.text} /></div>
            {q.figure && <Figure id={q.figure} />}

            <div className="src">
              <h3>المصدر</h3>
              <dl>
                <dt>الوحدة</dt><dd>{s.unit}</dd>
                <dt>رقم الدرس</dt><dd>{s.lessonNo}</dd>
                <dt>عنوان الدرس</dt><dd>{s.lessonTitle}</dd>
                <dt>الموضوع</dt><dd>{s.topic}</dd>
                <dt>الصفحات</dt><dd>{s.pages}</dd>
                <dt>الملف المرجعي</dt><dd dir="ltr" className="mono">{s.files}</dd>
              </dl>
              <p className="lab book">منقول من الكتاب (كما ورد في المستودع)</p>
              <ul>{s.fromBook.map((x, i) => <li key={i}>{x}</li>)}</ul>
              <p className="lab new">مسألة جديدة صيغت للتقييم</p>
              <p>{s.newProblem}</p>
              <p className="lab fig">رسم أعادت المنصة إنشاءه</p>
              <p>{s.diagrams}</p>
            </div>

            {q.branches.map((b, i) => {
              const k = KEYS[b.id];
              return (
                <div className="tb" key={b.id}>
                  <div className="tb-head">
                    <span className="bletter">{BR[i]}</span>
                    <span className="tag soft">{KIND_AR[b.kind]}</span>
                    <span className="tag" dir="ltr">{b.marks}</span>
                  </div>
                  <p className="bprompt"><Rich text={b.prompt} /></p>
                  <p className="skill"><b>المهارة المستهدفة:</b> {s.skills[i]}</p>
                  <div className="kgrid">
                    <div><h4>الإجابة النهائية</h4><p><Rich text={k.answer} /></p></div>
                    <div><h4>القانون / المبدأ</h4><p><Rich text={k.law} /></p></div>
                    <div><h4>الوحدات الصحيحة</h4><p><Rich text={k.units} /></p></div>
                  </div>
                  <h4>خطوات الحل</h4>
                  <ol>{k.steps.map((x, n) => <li key={n}><Rich text={x} /></li>)}</ol>
                  {k.kind === "mcq" && <ul className="why">{Object.entries(k.why).map(([a, v]) => <li key={a}><b dir="ltr">{a})</b> <Rich text={v} /></li>)}</ul>}
                  <div className="kgrid two">
                    <div><h4>الأخطاء الشائعة</h4><ul>{k.common.map((x, n) => <li key={n}><Rich text={x} /></li>)}</ul></div>
                    <div><h4>معايير العلامات الجزئية</h4><ul>{k.partial.map((x, n) => <li key={n}><Rich text={x} /></li>)}</ul></div>
                  </div>
                  {k.alternatives.length > 0 && <div><h4>الإجابات البديلة المقبولة</h4><ul>{k.alternatives.map((x, n) => <li key={n}><Rich text={x} /></li>)}</ul></div>}
                </div>
              );
            })}
          </article>
        );
      })}
    </div>
  );
}

function Attempts() {
  const [list, setList] = useState<Attempt[]>(loadAttempts());
  const [sel, setSel] = useState<number | null>(null);
  const cur = list.find((a) => a.id === sel);
  const grade = useMemo(() => (cur ? gradeExam(cur.answers) : null), [cur]);
  return (
    <div className="tsec">
      <h2>محاولات الطلاب ونتائجهم</h2>
      <p className="note">تُعرض هنا المحاولات المسلَّمة على هذا الجهاز فقط (التخزين المحلي للمتصفح). لا يوجد خادم لجمع المحاولات من أجهزة أخرى.</p>
      {list.length === 0 ? <p className="empty">لا توجد محاولات مسلَّمة بعد.</p> : (
        <div className="tbl-wrap">
          <table className="score-table t-left">
            <thead><tr><th>رقم المحاولة</th><th>اسم الطالب</th><th>العلامة</th><th>النسبة</th><th>كاملة</th><th>جزئية</th><th>خاطئة</th><th>غير مجابة</th><th className="no-print">إجراءات</th></tr></thead>
            <tbody>
              {list.map((a) => (
                <tr key={a.id} className={sel === a.id ? "sel" : ""}>
                  <td dir="ltr">{a.id}</td>
                  <td>{a.name}</td>
                  <td dir="ltr"><b>{a.total}</b>/{a.max}</td>
                  <td dir="ltr">{((a.total / a.max) * 100).toFixed(1)}%</td>
                  <td dir="ltr">{a.counts.full}</td><td dir="ltr">{a.counts.partial}</td><td dir="ltr">{a.counts.wrong}</td><td dir="ltr">{a.counts.blank}</td>
                  <td className="no-print">
                    <button type="button" className="mini-btn" onClick={() => setSel(sel === a.id ? null : a.id)}>{sel === a.id ? "إخفاء" : "عرض التفصيل"}</button>
                    <button type="button" className="mini-btn danger" onClick={() => { deleteAttempt(a.id); setList(loadAttempts()); if (sel === a.id) setSel(null); }}>حذف</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {list.length > 0 && <button type="button" className="btn ghost small no-print" onClick={() => { clearAttempts(); setList([]); setSel(null); }}>حذف جميع المحاولات</button>}
      {cur && grade && (
        <div className="att-detail">
          <h3>تفصيل محاولة: {cur.name}</h3>
          <ResultDetails answers={cur.answers} grade={grade} />
        </div>
      )}
    </div>
  );
}
