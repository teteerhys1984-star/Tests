import { EXAM, ALL_PARTS, TOTAL_MARKS } from '../src/data/exam';
import { FIGS, solutionSpec } from '../src/geo/figures';
import { runChecks, labelClearance } from '../src/geo/engine';
import { evaluate, modelSub } from '../src/lib/store';
import { parsePart, matchItem, gradePart } from '../src/lib/template';

let fail = 0;
const ok = (c: boolean, m: string) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };

ok(EXAM.length === 15, '15 questions');
ok(EXAM.every((q) => q.parts.length === 3), '3 parts each');
ok(ALL_PARTS.length === 45, '45 parts');
ok(EXAM.filter((q) => q.unit === 1).length === 4 && EXAM.filter((q) => q.unit === 2).length === 11, 'units 4/11');
const sum = ALL_PARTS.reduce((s, x) => s + x.p.marks, 0);
ok(sum === 100 && TOTAL_MARKS === 100, `marks sum ${sum}`);
ok(EXAM.every((q) => q.parts.reduce((s, p) => s + p.marks, 0) === q.marks), 'question marks = sum of parts');
console.log('U1 marks', EXAM.filter((q) => q.unit === 1).reduce((s, q) => s + q.marks, 0));

// figures
let figOk = true;
const specs = [...Object.entries(FIGS).map(([k, f]) => [k, f] as const), ...Object.keys(FIGS).map((k) => solutionSpec(k)).filter(Boolean).map((s) => [s!.spec.id, s!.spec] as const)];
for (const [k, f] of specs) {
  const r = runChecks(f);
  const bad = r.filter((x) => !x.ok);
  const cl = labelClearance(f).filter((c) => c.seg < 9 || c.other < 12);
  if (bad.length || cl.length) { figOk = false; console.log('  fig', k, bad.map((b) => b.desc), cl); }
}
ok(figOk, `all ${specs.length} figures: geometry checks + label clearance`);

// model solution
const full = evaluate(modelSub());
ok(full.total === 100 && full.counts.correct === 45, `model solution scores ${full.total}, correct parts ${full.counts.correct}`);
const empty = evaluate({ answers: {}, board: {}, override: {} });
ok(empty.total === 0 && empty.counts.empty === 45, 'empty submission scores 0');

// every blank accepts all its listed alternatives, rejects an unrelated word
let altOk = true;
for (const { p } of ALL_PARTS) for (const it of parsePart(p).items) {
  if (['n', 's', 't', 'k'].includes(it.kind)) {
    for (const a of it.ans) {
      const probe = it.kind === 'k' ? a.split('+').join(' ') : a;
      if (!matchItem(it, probe)) { altOk = false; console.log('  alt rejected', p.id, it.kind, a); }
    }
    if (matchItem(it, 'xyz999 بلابلا')) { altOk = false; console.log('  junk accepted', p.id, it.ans); }
  }
}
ok(altOk, 'blank alternatives accepted / junk rejected');

// flexibility tests
const M = (k: any, ans: string[], v: string) => matchItem({ id: 'x', kind: k, ans, w: 1 }, v);
ok(M('s', ['MN'], '(NM)') && M('s', ['ABC'], 'c b a') && !M('s', ['MN'], 'MB'), 'segment/triangle names order-free');
ok(M('n', ['4.5'], '4,5 cm') && M('n', ['2/3'], '0.67') && M('n', ['0.5'], '½') && M('n', ['7'], '٧'), 'numbers: units, fractions, arabic digits');
ok(M('t', ['متوازي أضلاع'], 'متوازي الأضلاع') && M('t', ['منتصف'], 'المنتصف') , 'text: ال + hamza');
ok(M('k', ['اول'], 'المبرهنة الأولى في المنتصفات') && !M('k', ['اول'], 'المبرهنة الثانية') && M('k', ['ثاني'], 'المبرهنة الثانية للمنتصفات') && !M('k', ['ثاني'], 'الأولى'), 'first vs second theorem distinguished');
ok(M('t', ['1/2;½'.split(';')[0]], '1/2'), 'half');

// group swap (Q6b ordering 1<->3)
const p6b = ALL_PARTS.find((x) => x.p.id === '6b')!.p;
const its = parsePart(p6b).items;
const swapped: Record<string, string> = {};
its.forEach((i) => { swapped[i.id] = i.group ? (i.ans[0] === '3' ? '1' : '3') : i.ans[0]; });
ok(gradePart(p6b, swapped, [], undefined).allOk, 'ordering: steps 1 and 3 may be swapped');
const dup: Record<string, string> = { ...swapped };
its.filter((i) => i.group).forEach((i) => (dup[i.id] = '3'));
ok(!gradePart(p6b, dup, [], undefined).allOk, 'ordering: duplicate position rejected');

// partial credit
const p1a = ALL_PARTS.find((x) => x.p.id === '1a')!.p;
const i1 = parsePart(p1a).items;
const half: Record<string, string> = {};
i1.forEach((i, n) => { half[i.id] = n % 2 === 0 ? i.ans[0] : 'خطأ'; });
const g = gradePart(p1a, half, [], undefined);
ok(g.auto > 0 && g.auto < p1a.marks && g.answered && !g.allOk, `partial credit works (${g.auto}/${p1a.marks})`);
console.log(fail ? `\n${fail} FAILURES` : '\nALL PASSED');
process.exit(fail ? 1 : 0);
