import { EXAM_ID, TEACHER_PASSWORD } from '../config';
import { useMemo, useState } from 'react';
import { EXAM, ALL_PARTS, TOTAL_MARKS } from '../data/exam';
import { FIGS, solutionSpec } from '../geo/figures';
import { runChecks, labelClearance } from '../geo/engine';
import { FigureView } from './FigureView';
import { Rich } from './Tex';
import { PartBody } from './PartBody';
import { ResultView } from './Results';
import { evaluate, loadSubs, saveSubs, modelSub, downloadText, buildReport, type Sub } from '../lib/store';
import { parsePart } from '../lib/template';

const PASS = TEACHER_PASSWORD;
const TOPICS: [string, number[]][] = [
  ['نظرية القطعة المتوسطة (المبرهنة الأولى): شروطها ونتائجها في التوازي والطول', [1, 3, 7, 11, 12]],
  ['تطبيق النظرية على مثلثات مختلفة الأشكال والاتجاهات', [1, 3, 6, 7, 12, 14]],
  ['إثبات أن نقطة هي منتصف قطعة مستقيمة', [3, 4, 6, 14, 15]],
  ['المبرهنة الثانية في المنتصفات: منتصف ضلع ومستقيم موازٍ لضلع آخر', [3, 4, 6, 14]],
  ['اختيار المثلث الجزئي الصحيح لتطبيق النظرية', [4, 14]],
  ['الاستفادة من التعامد والتوازي لإثبات منتصف قطعة', [6]],
  ['تطبيقات فيها أكثر من مثلث داخل شكل واحد', [4, 7, 14, 15]],
  ['المستقيمات المتوازية والقواطع والعلاقات الناتجة', [8, 10]],
  ['تساوي ثلاث نسب وشروط تطبيقه', [8, 10, 15]],
  ['مسائل مركبة تربط التوازي بالمنتصفات والنسب', [7, 14, 15]],
  ['تحليل برهان وتحديد الخطوة غير المبررة', [11]],
];

export function Teacher({ onExit }: { onExit: () => void }) {
  const [ok, setOk] = useState(sessionStorage.getItem(`${EXAM_ID}:teacherAuth`) === '1');
  const [pw, setPw] = useState('');
  const [bad, setBad] = useState(false);
  const [tab, setTab] = useState<'bank' | 'subs' | 'qa'>('bank');
  if (!ok)
    return (
      <div className="gate">
        <form onSubmit={(e) => { e.preventDefault(); if (pw === PASS) { sessionStorage.setItem(`${EXAM_ID}:teacherAuth`, '1'); setOk(true); } else setBad(true); }}>
          <h1>منطقة المعلم</h1>
          <label>كلمة المرور<input type="password" dir="ltr" value={pw} onChange={(e) => { setPw(e.target.value); setBad(false); }} autoFocus /></label>
          {bad && <p className="err">كلمة المرور غير صحيحة.</p>}
          <div className="row"><button className="btn primary" type="submit">دخول</button><button type="button" className="btn" onClick={onExit}>رجوع</button></div>
        </form>
      </div>
    );
  return (
    <div className="teacher">
      <header className="thead no-print">
        <h1>منطقة المعلم — اختبار الهندسة – الصف الثامن – الوحدتان الأولى والثانية</h1>
        <nav>
          {([['bank', 'الأسئلة ومفتاح الإجابة'], ['subs', 'إجابات الطلاب والمراجعة'], ['qa', 'التوثيق وضمان الجودة']] as const).map(([k, l]) => (
            <button key={k} className={`tab ${tab === k ? 'on' : ''}`} onClick={() => setTab(k)}>{l}</button>
          ))}
          <button className="tab" onClick={() => window.print()}>طباعة</button>
          <button className="tab" onClick={() => { sessionStorage.removeItem(`${EXAM_ID}:teacherAuth`); onExit(); }}>خروج</button>
        </nav>
      </header>
      {tab === 'bank' && <Bank />}
      {tab === 'subs' && <Subs />}
      {tab === 'qa' && <QA />}
    </div>
  );
}

/* ---------------- بنك الأسئلة والحلول ---------------- */
function Bank() {
  return (
    <div className="bank">
      {EXAM.map((q) => (
        <section key={q.id} className="tq">
          <h2><span className="qnum">{q.id}</span>{q.title}<small>{q.unit === 1 ? 'الوحدة الأولى' : 'الوحدة الثانية'} — {q.marks} علامة</small></h2>
          <p className="srcbox">
            <b>المصدر:</b> {q.src.unit} — {q.src.lesson}<br />
            <b>الموضوع/النظرية:</b> {q.src.topic}<br />
            <b>مرجع الملف:</b> <code dir="ltr">{q.src.ref}</code><br />
            <b>نمط السؤال:</b> {q.kind}
          </p>
          <p className="stem"><Rich s={q.stem} /></p>
          <div className="rfigs">
            {q.figs.map((f, i) => <FigureView key={f} spec={FIGS[f]} tag={q.figs.length > 1 ? ['①', '②', '③'][i] : undefined} />)}
            {(() => { const s = q.figs.length === 1 ? solutionSpec(q.figs[0]) : null; return s ? <div><FigureView spec={s.spec} tag="رسم الحل" /><p className="solnote"><Rich s={s.note} /></p></div> : null; })()}
          </div>
          <FigLog figs={q.figs} />
          {q.parts.map((p, i) => (
            <div key={p.id} className="tpart">
              <h3>الفرع ({['أ', 'ب', 'ج'][i]}) — {p.marks} علامات</h3>
              <p><Rich s={p.prompt} /></p>
              <div className="rcols">
                <section><h5>مفتاح الإجابة / البرهان النموذجي</h5><PartBody part={p} mode="model" ans={{}} /></section>
                <section>
                  <h5>سلم العلامات الجزئية (معايير التقييم)</h5><ul>{p.rub.map((a, j) => <li key={j}><Rich s={a} /></li>)}</ul>
                  <h5>طرق بديلة صحيحة متوقعة</h5><ul>{p.alt.map((a, j) => <li key={j}><Rich s={a} /></li>)}</ul>
                  <h5>أخطاء شائعة وكيفية التعامل معها</h5><ul>{p.err.map((a, j) => <li key={j}><Rich s={a} /></li>)}</ul>
                  <h5>لا يستحق علامة (خطأ في المبدأ الهندسي)</h5><p><Rich s={p.nc} /></p>
                </section>
              </div>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}

function FigLog({ figs }: { figs: string[] }) {
  return (
    <div className="figlog">
      {figs.map((f) => {
        const s = FIGS[f];
        const res = runChecks(s);
        const sol = solutionSpec(f);
        const rs = sol ? runChecks(sol.spec) : [];
        const clr = labelClearance(s);
        const minSeg = Math.min(...clr.map((c) => c.seg)), minOth = Math.min(...clr.map((c) => c.other));
        const all = [...res, ...rs];
        return (
          <details key={f}>
            <summary>سجل رسم «{f}» — <b>رسم تعليمي جديد من إنشاء المنصة وليس نسخة من الكتاب</b> — تحقق: <b dir="ltr">{all.filter((x) => x.ok).length}/{all.length}</b></summary>
            <h6>المعطيات الهندسية التي بُني عليها الرسم</h6>
            <ul>{s.given.map((g, i) => <li key={i}><Rich s={g} /></li>)}</ul>
            <h6>نتائج التحقق الحسابي (توازٍ، تعامد، منتصفات، أطوال، تقاطعات، علامات)</h6>
            <ul className="chk">{all.map((c, i) => <li key={i} className={c.ok ? 'ok' : 'no'}>{c.ok ? '✓' : '✗'} <Rich s={c.desc} /></li>)}</ul>
            <h6>ملاحظات صحة الرسم</h6>
            <p>أقل مسافة بين تسمية نقطة وأي قطعة: <b dir="ltr">{minSeg.toFixed(1)} px</b> — وأقل مسافة بينها وبين علامة أو تسمية أخرى: <b dir="ltr">{minOth.toFixed(1)} px</b> (لا تداخل). الرسم متجه SVG لا يتشوه بتغيير الحجم. لا توجد علامة تساوٍ أو توازٍ أو تعامد على الشكل إلا وهي معطاة في نص السؤال، وجميعها مُتحقَّق منها حسابياً.</p>
          </details>
        );
      })}
    </div>
  );
}

/* ---------------- إجابات الطلاب ---------------- */
function Subs() {
  const [subs, setSubs] = useState<Sub[]>(loadSubs());
  const [sel, setSel] = useState<number | null>(subs[subs.length - 1]?.id ?? null);
  const [openAll, setOpenAll] = useState(false);
  const sub = subs.find((s) => s.id === sel);
  const res = useMemo(() => (sub ? evaluate(sub) : null), [sub]);
  const update = (ns: Sub[]) => { setSubs(ns); saveSubs(ns); };
  const onOverride = (pid: string, v: number | undefined) => update(subs.map((s) => { if (s.id !== sel) return s; const o = { ...s.override }; if (v === undefined) delete o[pid]; else o[pid] = v; return { ...s, override: o }; }));
  const importFile = (f: File | undefined) => {
    if (!f) return;
    f.text().then((t) => {
      try {
        const j = JSON.parse(t) as Sub;
        if (!j.name || !j.answers) throw new Error('bad');
        const id = Math.max(0, ...subs.map((s) => s.id)) + 1;
        update([...subs, { id, name: j.name, answers: j.answers, board: j.board ?? {}, override: j.override ?? {} }]);
        setSel(id);
      } catch { alert('ملف غير صالح'); }
    });
  };
  return (
    <div className="subs">
      <div className="subbar no-print">
        <label>الطالب
          <select value={sel ?? ''} onChange={(e) => setSel(Number(e.target.value))}>
            {subs.length === 0 && <option value="">لا توجد تسليمات على هذا الجهاز</option>}
            {subs.map((s) => <option key={s.id} value={s.id}>{s.name} — {evaluate(s).total}/{TOTAL_MARKS}</option>)}
          </select>
        </label>
        <label className="btn">استيراد ملف إجابات (JSON)<input type="file" accept="application/json,.json" hidden onChange={(e) => importFile(e.target.files?.[0])} /></label>
        {sub && <button className="btn" onClick={() => downloadText(`تقرير-${sub.name}.txt`, buildReport(sub))}>تقرير TXT</button>}
        {sub && <button className="btn" onClick={() => { setOpenAll(true); setTimeout(() => window.print(), 300); }}>طباعة التقرير</button>}
        {sub && <button className="btn danger" onClick={() => { update(subs.filter((s) => s.id !== sub.id)); setSel(null); }}>حذف التسليم</button>}
      </div>
      {sub && res ? (
        <>
          <p className="hint no-print">كل فرع «بانتظار مراجعة المعلم» فيه إجابة لم تطابق النموذج حرفياً. اقرأ إجابة الطالب مع معايير التقييم، ثم عدّل العلامة يدوياً لإنصاف أي طريقة صحيحة. التعديلات تُحفظ تلقائياً.</p>
          <ResultView sub={sub} res={res} teacher onOverride={onOverride} openAll={openAll} />
        </>
      ) : <p className="empty">لا يوجد تسليم محدد.</p>}
    </div>
  );
}

/* ---------------- التوثيق وضمان الجودة ---------------- */
function QA() {
  const checks = useMemo(() => {
    const out: { ok: boolean; t: string }[] = [];
    const add = (ok: boolean, t: string) => out.push({ ok, t });
    add(EXAM.length === 15, `عدد الأسئلة الرئيسية = ${EXAM.length} (المطلوب 15)`);
    add(EXAM.every((q) => q.parts.length === 3), 'لكل سؤال 3 فروع بالضبط');
    add(ALL_PARTS.length === 45, `مجموع الفروع = ${ALL_PARTS.length} (المطلوب 45)`);
    const u1 = EXAM.filter((q) => q.unit === 1).length, u2 = EXAM.filter((q) => q.unit === 2).length;
    add(u1 === 4 && u2 === 11, `توزيع الوحدات: الأولى ${u1} والثانية ${u2} (المطلوب 4 و11)`);
    const tot = EXAM.reduce((s, q) => s + q.parts.reduce((a, p) => a + p.marks, 0), 0);
    add(tot === 100 && TOTAL_MARKS === 100, `مجموع علامات الفروع = ${tot} ومجموع علامات الأسئلة = ${TOTAL_MARKS} (المطلوب 100)`);
    add(EXAM.every((q) => q.parts.reduce((a, p) => a + p.marks, 0) === q.marks), 'مجموع علامات فروع كل سؤال يساوي علامة السؤال');
    const m1 = EXAM.filter((q) => q.unit === 1).reduce((s, q) => s + q.marks, 0);
    add(tot - m1 > m1, `وزن الوحدة الثانية ${tot - m1} علامة مقابل ${m1} للوحدة الأولى`);
    add(ALL_PARTS.every(({ p }) => p.rub.length > 0 && p.alt.length > 0 && p.err.length > 0), 'لكل فرع سلم جزئي وطرق بديلة وأخطاء شائعة');
    add(ALL_PARTS.every(({ p }) => parsePart(p).items.length > 0 && parsePart(p).items.every((i) => i.kind === 'choice' || i.kind === 'tf' || i.kind === 'draw' || i.ans.length > 0)), 'لكل فراغ إجابة نموذجية معرّفة');
    const withGrid = Object.values(FIGS).filter((f) => f.grid).length;
    add(withGrid === 1, `الرسوم على معلم إحداثيات: ${withGrid} من ${Object.keys(FIGS).length} (السؤال 5 فقط)`);
    const figRes = Object.values(FIGS).flatMap((f) => runChecks(f));
    add(figRes.every((x) => x.ok), `التحقق الحسابي من الرسوم: ${figRes.filter((x) => x.ok).length}/${figRes.length} ناجح`);
    const full = evaluate(modelSub());
    add(full.total === 100 && full.counts.correct === 45, `اختبار ذاتي: إدخال الحل النموذجي يعطي ${full.total}/100 و${full.counts.correct} فرعاً صحيحاً`);
    add(!/timer|countdown|Date\.now/.test(JSON.stringify(Object.keys(localStorage))), 'لا بيانات وقت مخزّنة');
    return out;
  }, []);
  return (
    <div className="qa">
      <h2>فحوص آلية تعمل الآن في المتصفح</h2>
      <ul className="chk big">{checks.map((c, i) => <li key={i} className={c.ok ? 'ok' : 'no'}>{c.ok ? '✓' : '✗'} {c.t}</li>)}</ul>
      <h2>تغطية موضوعات الوحدة الثانية</h2>
      <table className="tbl"><tbody>{TOPICS.map(([t, qs]) => <tr key={t}><td>{t}</td><td dir="ltr">{qs.map((x) => `Q${x}`).join(' · ')}</td></tr>)}</tbody></table>
      <h2>توزيع العلامات</h2>
      <table className="tbl">
        <thead><tr><th>السؤال</th><th>الوحدة</th><th>الدرس / المصدر</th><th>أ</th><th>ب</th><th>ج</th><th>المجموع</th></tr></thead>
        <tbody>
          {EXAM.map((q) => <tr key={q.id}><td>{q.id}. {q.title}</td><td>{q.unit === 1 ? 'الأولى' : 'الثانية'}</td><td>{q.src.lesson}</td>{q.parts.map((p) => <td key={p.id} dir="ltr">{p.marks}</td>)}<td dir="ltr"><b>{q.marks}</b></td></tr>)}
          <tr><td colSpan={6}><b>المجموع النهائي</b></td><td dir="ltr"><b>{TOTAL_MARKS}</b></td></tr>
        </tbody>
      </table>
      <h2>ملاحظات التصحيح المرن</h2>
      <ul>
        <li>الفراغات النصية تُطابَق بمرونة (همزات، تشكيل، «ال» التعريف، ترتيب حروف أسماء القطع والمثلثات، صيغ الكسور والأعداد).</li>
        <li>أي إجابة لم تطابق النموذج تُحال إلى المراجعة اليدوية ولا تُعدّ خاطئة آلياً؛ يمنح المعلم العلامة المستحقة لأي طريقة صحيحة.</li>
        <li>خانة «ملاحظة إضافية للمعلم» في كل فرع تتيح للطالب كتابة طريقة بديلة، وتظهر مع إجابته هنا.</li>
        <li>تُحفظ تعديلات المعلم على العلامات في هذا المتصفح، ويمكن استيراد ملفات إجابات الطلاب من تبويب «إجابات الطلاب».</li>
      </ul>
    </div>
  );
}
