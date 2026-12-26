import { useState } from 'react';
import { ArrowRight, BookOpen, ChevronLeft, ClipboardList, FileCheck2, LayoutList, Printer, ShieldCheck } from 'lucide-react';
import { branchLetters, branches } from './data/exam';
import { coverage, curriculumRevision, curriculumUrl, sourceDecisions } from './data/sources';
import { gradeAttempt, hasResponse } from './grading';
import { Results } from './Results';
import { MathText } from './MathText';
import type { Attempt } from './types';

function Coverage() {
  return <section className="box blueprint">
    <h2><BookOpen size={23} />خريطة التغطية والمنهج</h2>
    <p>توزيع وُضع قبل كتابة الأسئلة: 5 فروع أساسية لكل درس مختار. ترتيب الأسئلة مختلط، ولا يشمل الدروس المستبعدة.</p>
    <div className="blueprint-overview"><MathText s="20\times3=60" /> فرعاً <span /> <MathText s="20\times(1+2+2)=100" /> درجة</div>
    <div className="table-scroll"><table><thead><tr><th>الوحدة / الدرس</th><th>المحتوى الفعلي</th><th>الصفحات</th><th>الفروع</th><th>الدرجات</th></tr></thead><tbody>{coverage.map(row => <tr key={row.code}><td><bdi dir="ltr">{row.unit} / {row.lesson}</bdi></td><td>{row.title}</td><td>{row.pages.length ? row.pages.join('، ') : 'غير مرقّمة؛ تُذكر أرقام التمارين'}</td><td className="coverage-branches">{row.branches.map(id => `${parseInt(id)}(${'أبج'[id.charCodeAt(id.length - 1) - 97]})`).join('، ')}</td><td>{row.marks}</td></tr>)}</tbody><tfoot><tr><th colSpan={3}>المجموع · 12 درساً، لكل درس 5 فروع</th><th>60</th><th>100</th></tr></tfoot></table></div>
    <h3>حدود الاختبار وقرارات التوثيق</h3>
    <ul className="audit-notes">{sourceDecisions.map((text, i) => <li key={i}>{text}</li>)}</ul>
    <h3>التصحيح والمراجعة</h3>
    <p>تُصحّح الكسور والعبارات المكافئة رياضياً. تُقيَّم الصيغة المطلوبة مستقلة عن القيمة، وتُمنح أنصاف الدرجات عند استيفاء القيمة دون الصيغة. للبناء الرياضي حلول متعددة تُفحص بشروطها. الملاحظات الحرة محفوظة للمعلّم ولا تمنح درجات آلية لمجرد وجود كلمات مفتاحية.</p>
    <p>كل فرع في سلم التصحيح يحمل مفتاحه وحلّه وخطواته ومعاييره ورابط المصدر الدقيق. يستطيع المعلّم تعديل الدرجة وإضافة تعليق في المحاولات المسلّمة.</p>
    <div className="repository-note"><a href={curriculumUrl} target="_blank" rel="noreferrer">مستودع المنهج المعتمد<ChevronLeft size={15} /></a><span>المراجعة المرجعية: <bdi dir="ltr">{curriculumRevision.slice(0, 12)}</bdi></span><span>المرجع البصري: 7th-Math-Model-A-FRI2512؛ التغيير البصري هو الصورة ولوحة الألوان الدافئة.</span></div>
  </section>;
}

export default function Teacher({ attempts, draft, onUpdate }: { attempts: Attempt[]; draft: Attempt | null; onUpdate: (attempt: Attempt) => void }) {
  const [tab, setTab] = useState('keys');
  const [selectedId, setSelected] = useState<number | null>(null);
  const selected = selectedId === draft?.id && !draft.submitted ? draft : attempts.find(a => a.id === selectedId);
  const tabs = [{ id: 'keys', label: 'سلم التصحيح', icon: FileCheck2 }, { id: 'coverage', label: 'خريطة التغطية', icon: BookOpen }, { id: 'attempts', label: 'محاولات الطلاب', icon: LayoutList }, { id: 'paper', label: 'نسخة للطباعة', icon: Printer }];
  return <>
    <section className="box teacher-toolbar">
      <div className="between"><h2><ShieldCheck size={25} />منطقة المعلّم</h2><span className="teacher-private"><ShieldCheck size={14} />مساحة خاصة</span></div>
      <div className="teacher-tabs" role="tablist" aria-label="أقسام منطقة المعلّم">{tabs.map(({ id, label, icon: Icon }) => <button role="tab" aria-selected={tab === id} key={id} className={tab === id ? 'primary' : ''} onClick={() => { setTab(id); setSelected(null); }}><Icon size={17} />{label}{id === 'attempts' && <span className="tab-count">{attempts.length}</span>}</button>)}</div>
      <p>المحاولات محفوظة في هذا المتصفح فقط. لا تُرسل أسماء الطلاب أو إجاباتهم إلى أي خدمة خارجية.</p>
    </section>
    {tab === 'coverage' ? <Coverage /> : tab === 'attempts' ? selected ? <>
      <button className="back-to-attempts" onClick={() => setSelected(null)}><ArrowRight size={17} />العودة إلى المحاولات</button>
      <Results key={selected.id} attempt={selected} teacher onUpdate={onUpdate} />
    </> : <section className="box attempts-area">
      <h2>محاولات الطلاب</h2>
      {!attempts.length && !draft && <div className="empty-state"><ClipboardList size={42} /><h3>لا توجد محاولات بعد</h3><p>ستظهر هنا إجابات الطلاب ونتائجهم عند استخدام الاختبار على هذا المتصفح.</p></div>}
      {draft && !draft.submitted && <button className="attempt-row draft-attempt" onClick={() => setSelected(draft.id)}><div><strong>{draft.name}</strong><span>مسوّدة غير مسلّمة · {branches.filter(b => hasResponse(draft.answers[b.id])).length} من 60 فرعاً</span></div><span>استعراض الإجابات<ChevronLeft size={18} /></span></button>}
      {attempts.map((attempt, i) => { const result = gradeAttempt(attempt); return <button className="attempt-row" key={attempt.id} onClick={() => setSelected(attempt.id)}><div className="attempt-student"><span className="attempt-index">{i + 1}</span><div><strong>{attempt.name}</strong><span>محاولة مسلّمة · {result.correct} فرعاً صحيحاً</span></div></div><div className="attempt-result"><b dir="ltr">{result.total} / 100</b><span>عرض النتيجة<ChevronLeft size={17} /></span></div></button>; })}
      {!!attempts.length && <p className="muted">اختر محاولة للاطّلاع على فروعها الستين، مراجعة الدرجة، طباعة النتيجة أو تنزيل التقرير الكامل.</p>}
    </section> : <Results key={tab} teacher paper={tab === 'paper'} />}
    <div className="teacher-bottom-note">جميع الفروع ({branchLetters.map(l => `(${l})`).join('، ')}) مستقلة، ولا تُحسب حقول الحل الداخلية فروعاً إضافية.</div>
  </>;
}