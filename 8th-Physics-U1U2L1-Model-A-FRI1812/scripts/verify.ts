import katex from 'katex';
import { QUESTIONS, KEYS, TOTAL_MARKS, TOTAL_PARTS } from '../src/data/exam';
import { gradeAll, parseNumber } from '../src/lib/grade';
import { parseMarkup, toPlain } from '../src/lib/math';
import type { Answers } from '../src/data/types';

let fails = 0;
const ok = (c: boolean, m: string) => { if (!c) { fails++; console.log('FAIL:', m); } else console.log('ok  :', m); };

// ---- البنية ----
ok(QUESTIONS.length === 10, '10 أسئلة رئيسية');
ok(QUESTIONS.every((q) => q.parts.length === 3), '3 فروع لكل سؤال');
ok(TOTAL_PARTS === 30, '30 فرعاً');
ok(Math.abs(TOTAL_MARKS - 100) < 1e-9, `المجموع ${TOTAL_MARKS}`);
const tr = (t: string) => QUESTIONS.filter((q) => q.track === t).length;
ok(tr('concurrent') === 4 && tr('parallel') === 3 && tr('static') === 3, `توزيع 4+3+3 = ${tr('concurrent')}+${tr('parallel')}+${tr('static')}`);
console.log('علامات الأسئلة:', QUESTIONS.map((q) => q.marks).join(','));
console.log('علامات الفروع:', QUESTIONS.flatMap((q) => q.parts.map((p) => p.marks)).join(','));
console.log('المسارات بالترتيب:', QUESTIONS.map((q) => q.track[0]).join(''));

// ---- كل النصوص: KaTeX ----
const strings: string[] = [];
const walk = (o: any) => {
  if (typeof o === 'string') strings.push(o);
  else if (Array.isArray(o)) o.forEach(walk);
  else if (o && typeof o === 'object') Object.entries(o).forEach(([k, v]) => { if (k !== 'unit') walk(v); });
};
walk(QUESTIONS);
Object.values(KEYS).forEach((k) => { const { source, solution, law, units, errors, partial, alts } = k; walk([source, solution, law, units, errors, partial, alts]); Object.values(k.fields).forEach((f: any) => { if (f.type === 'num') strings.push(f.shown, ...(f.partials ?? []).map((p: any) => p.note)); if (f.type === 'text') strings.push(f.model, ...f.criteria.map((c: any) => c.label)); }); });
let bad = 0, maths = 0;
for (const s of strings) {
  const without = s.replace(/\$\$/g, '');
  if ((without.match(/\$/g) || []).length % 2 !== 0) { bad++; console.log('  $ غير متوازن:', s.slice(0, 90)); continue; }
  for (const seg of parseMarkup(s)) {
    if (seg.k === 't') continue;
    maths++;
    try { katex.renderToString(seg.v, { throwOnError: true, displayMode: seg.k === 'd', strict: 'ignore' }); } catch (e: any) { bad++; console.log('  KaTeX:', seg.v, e.message); }
  }
  const p = toPlain(s);
  if (/[\\$]/.test(p)) { bad++; console.log('  بقايا LaTeX في النص العادي:', p.slice(0, 100)); }
}
ok(bad === 0, `${strings.length} نصاً، ${maths} تعبيراً رياضياً، بلا أخطاء KaTeX/ $`);

// ---- مفتاح الإجابة يعطي 100 ----
const correct: Answers = {};
for (const q of QUESTIONS) for (const p of q.parts) for (const f of p.fields) {
  const k = KEYS[p.id].fields[f.id] as any;
  if (f.type === 'choice') correct[f.id] = k.answer;
  if (f.type === 'num') { const u = f.units?.[0]; correct[f.id] = { v: String(+(k.answer / (u?.f ?? 1)).toPrecision(8)), u: u?.u ?? '' }; }
  if (f.type === 'text') correct[f.id] = k.model;
  if (f.type === 'order') correct[f.id] = k.correct;
}
let g = gradeAll(correct);
ok(Math.abs(g.total - 100) < 1e-9 && g.counts.correct === 30, `الإجابات النموذجية = ${g.total} / 100 ، فروع صحيحة ${g.counts.correct}`);
g = gradeAll({});
ok(g.total === 0 && g.counts.blank === 30, 'اختبار فارغ = 0 و30 فرعاً غير مجاب');

// ---- إعادة حساب الفيزياء بشكل مستقل ----
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b));
const ans = (id: string) => (KEYS[id.split('.')[0]].fields[id] as any).answer as number;
const k = 9e9;
ok(near(ans('q2a.2'), Math.hypot(9, 12)), 'Q2أ: 15 N');
ok(near(ans('q2b.1'), Math.sqrt(26 ** 2 - 10 ** 2)), 'Q2ب: 24 N');
ok(near(ans('q2c.1'), Math.hypot(9, 40)), 'Q2ج: 41 N');
ok(near(ans('q3a.1'), 150 + 250), 'Q3أ: 400 N');
{ const F = 400, d = 1.2; const d2 = (150 * d) / F, d1 = (250 * d) / F; ok(near(ans('q3b.1'), d1) && near(ans('q3b.2'), d2) && near(150 * d1, 250 * d2), `Q3ب: d1=${d1}, d2=${d2}`); }
ok(near(ans('q3c.1'), 800), 'Q3ج: 800 N');
{ const F = k * 4e-6 * 5e-6 / 0.09; ok(Math.abs(F - 2) < 1e-9 && near(ans('q4a.2'), 2), `Q4أ: F=${F}`); const wrong = k * 4e-6 * 5e-6 / 0.3; ok(Math.abs(wrong - 0.6) < 1e-9, `Q4أ: حل الطالب الخاطئ ${wrong}`); }
ok(near(ans('q4b.1'), 1.2 / 4) && near(ans('q4b.2'), 1.2 * 6) && near(ans('q4b.3'), 1.2 * 9), 'Q4ب: 0.3 / 7.2 / 10.8');
ok(near(16 * 0.1 ** 2, 4 * 0.2 ** 2) && near(ans('q4c.2'), 0.16 / 0.16) && near(ans('q4c.3'), Math.sqrt(0.16 / 64)), 'Q4ج: الجدول 16/4/1 و d=0.05');
{ const M = [9 + 3, 5]; ok(ans('q5a.1') === M[0] && ans('q5a.2') === M[1] && near(ans('q5b.1'), 2 * Math.hypot(M[0], M[1])) && ans('q5c.1') === 26, 'Q5: M=(12,5) F=26 N'); }
{ const F = 100 - 60, d = 0.4; const d2 = (60 * d) / F, d1 = (100 * d) / F; ok(ans('q6a.1') === 40 && near(ans('q6b.1'), d2) && near(d1 - d2, d) && near(60 * d1, 100 * d2) && near(ans('q6b.3'), 60), `Q6ب: d2=${d2} d1=${d1}`); const d2p = (60 * 0.8) / F; ok(near(ans('q6c.3'), d2p), `Q6ج: d2'=${d2p}`); }
ok(near(ans('q7a.1'), Math.sqrt(50 ** 2 - 30 ** 2)) && near(ans('q7c.2'), Math.hypot(12, 16)), 'Q7: 40 N و20 N');
{ const FAB = k * 3e-6 * 2e-6 / 0.09, FCB = k * 4e-6 * 2e-6 / 0.04; ok(near(ans('q8a.3'), FAB) && near(ans('q8b.1'), FCB) && near(ans('q8b.2'), FCB - FAB) && near(ans('q8c.2'), FCB + FAB), `Q8: ${FAB}, ${FCB}, ${FCB - FAB}, ${FCB + FAB}`); }
ok(near(ans('q9a.1'), Math.hypot(6, 8)) && near(ans('q9c.4'), Math.hypot(8, 12)), 'Q9: 10 N و14.42 N');
{ const F = 500, d = 1.5; const d1 = (200 * d) / F, d2 = (300 * d) / F; ok(near(ans('q10a.1'), 500) && near(ans('q10b.1'), d1) && near(ans('q10b.2'), d2) && near(300 * d1, 200 * d2), `Q10ب: d1=${d1}, d2=${d2}`); ok(near(ans('q10c.2'), 0.75) && near(ans('q10c.3'), 187.5), 'Q10ج'); }

// ---- سلوك التصحيح: علامات جزئية وECF وتكافؤ الصيغ ----
const base = { ...correct };
const t = (m: string, a: Answers, id: string, expect: number) => { const r = gradeAll(a).fieldMap[id]; ok(Math.abs(r.earned - expect) < 1e-9, `${m}: ${id} → ${r.earned} (المتوقع ${expect})`); };
t('Q2أ: 225 بلا جذر', { ...base, 'q2a.2': { v: '225', u: '' } }, 'q2a.2', 1);
t('Q2ب: جمع المربعين', { ...base, 'q2b.1': { v: '27.9', u: '' } }, 'q2b.1', 1);
t('Q3ب: d1/d2 متبادلان', { ...base, 'q3b.1': { v: '0.45', u: 'm' } }, 'q3b.1', 1);
t('Q3ب: سنتيمتر', { ...base, 'q3b.1': { v: '75', u: 'cm' } }, 'q3b.1', 2);
t('Q3ب: أرقام عربية', { ...base, 'q3b.1': { v: '٠٫٧٥', u: 'm' } }, 'q3b.1', 2);
t('Q4أ: -2', { ...base, 'q4a.2': { v: '-2', u: '' } }, 'q4a.2', 2);
t('Q4ب: 3×10^-1', { ...base, 'q4b.1': { v: '3×10^-1', u: '' } }, 'q4b.1', 1);
t('Q5ب: نسي المقياس', { ...base, 'q5b.1': { v: '13', u: '' } }, 'q5b.1', 2);
t('Q5ب: ECF', { ...base, 'q5a.1': { v: '12', u: '' }, 'q5a.2': { v: '6', u: '' }, 'q5b.1': { v: String(2 * Math.hypot(12, 6)), u: '' } }, 'q5b.1', 4);
t('Q8ب: ECF', { ...base, 'q8b.1': { v: '2', u: '' }, 'q8b.2': { v: String(2 - 0.6), u: '' } }, 'q8b.2', 1);
t('Q8ب: جمع بدل طرح', { ...base, 'q8b.2': { v: '2.4', u: '' } }, 'q8b.2', 0);
t('Q6ب: جداء بـ N·cm', { ...base, 'q6b.3': { v: '6000', u: 'N·cm' } }, 'q6b.3', 1);
t('Q10ب: ECF d2', { ...base, 'q10b.1': { v: '0.9', u: 'm' }, 'q10b.2': { v: '0.6', u: 'm' } }, 'q10b.2', 1);
t('ترتيب: 2 من 4', { ...base, 'q1a.1': ['k2', 'k1', 'k3', 'k4'] }, 'q1a.1', 1.5);
t('ترتيب: 3 من 4', { ...base, 'q1a.1': ['k1', 'k2', 'k4', 'k3'] }, 'q1a.1', 1.5);
t('تفسير: معيار واحد', { ...base, 'q1c.2': 'انتقلت الشحنات إلى الكاشف' }, 'q1c.2', 1);
t('تفسير: كلا المعيارين', { ...base, 'q1c.2': 'لأن الإلكترونات انتقلت فصارت الورقتان موجبتين فتتنافران' }, 'q1c.2', 2);
t('تفسير: لا شيء', { ...base, 'q1c.2': 'لا أعرف' }, 'q1c.2', 0);
t('تفسير: تشكيل وهمزات', { ...base, 'q1c.2': 'انتقال الشَّحنات من الجسم الى الكاشف، والورقتان بنفس النوع فتتدافعان' }, 'q1c.2', 2);
// عدم احتواء المفاتيح على إجابات ظاهرة في بيانات الطالب
const studentJson = JSON.stringify(QUESTIONS);
ok(!/"answer"|"correct"|"solution"/.test(studentJson), 'بيانات الطالب لا تحوي حقول إجابة');
// توزيع مواقع الإجابات الصحيحة في أسئلة الاختيار
const dist: Record<string, number> = {};
for (const q of QUESTIONS) for (const p of q.parts) for (const f of p.fields) if (f.type === 'choice') { const a = (KEYS[p.id].fields[f.id] as any).answer; const idx = f.options.findIndex((o) => o.k === a); dist[idx] = (dist[idx] || 0) + 1; }
console.log('توزيع موضع الإجابة الصحيحة (فهرس الخيار):', JSON.stringify(dist));
console.log(fails ? `\n${fails} اختباراً فشل` : '\nكل الاختبارات نجحت');
process.exit(fails ? 1 : 0);
