import { FigSpec, P, Seg, Mark, Chk, T3, fit, rot, mid, lerp, inter, add, sub, mul, unit, sym } from './engine';

const W = 460, H = 340;
const CAP = 'رسم تعليمي أنشأته المنصة بإحداثيات دقيقة (ليس نسخة من رسم الكتاب)';

interface O {
  segs: Seg[]; marks?: Mark[]; checks: Chk[]; given: string[];
  extra?: string[]; hid?: string[]; lab?: Record<string, P>; fills?: string[][];
  w?: number; h?: number; margin?: [number, number, number, number]; caption?: string;
}
function mk(id: string, raw: Record<string, P>, deg: number, o: O): FigSpec {
  const w = o.w ?? W, h = o.h ?? H;
  const rr: Record<string, P> = {};
  for (const k of Object.keys(raw)) rr[k] = deg ? rot(raw[k], deg) : raw[k];
  const { pts, s } = fit(rr, w, h, o.margin);
  const extra: Record<string, P> = {};
  for (const n of o.extra ?? []) { extra[n] = pts[n]; delete pts[n]; }
  return { id, w, h, pts, extra, hid: o.hid, segs: o.segs, fills: o.fills, marks: o.marks ?? [], lab: o.lab, unitPx: s, checks: o.checks, given: o.given, caption: o.caption ?? CAP };
}
const tri = (a: string, b: string, c: string): Seg[] => [[a, b], [b, c], [c, a]];

/* ===== q1: المبرهنة الأولى في المنتصفات ===== */
const r1 = T3('A', 'B', 'C', 9, 11, 13);
r1.M = mid(r1.A, r1.B); r1.N = mid(r1.A, r1.C);
const q1 = mk('q1', r1, 28, {
  segs: [...tri('A', 'B', 'C'), ['M', 'N', 'h']],
  marks: [
    { k: 'eq', a: 'A', b: 'M', n: 1 }, { k: 'eq', a: 'M', b: 'B', n: 1 }, { k: 'eq', a: 'A', b: 'N', n: 2 }, { k: 'eq', a: 'N', b: 'C', n: 2 },
    { k: 'len', a: 'B', b: 'C', txt: '13 cm' }, { k: 'len', a: 'A', b: 'B', txt: '9 cm', off: 26 }, { k: 'len', a: 'A', b: 'C', txt: '11 cm', off: 28 },
  ],
  lab: { M: [12, 24], N: [-17, 9] },
  checks: [['mid', 'M', 'A', 'B'], ['mid', 'N', 'A', 'C'], ['par', 'M', 'N', 'B', 'C'], ['ratio', 'M', 'N', 'B', 'C', 0.5], ['len', 'A', 'B', 9], ['len', 'A', 'C', 11], ['len', 'B', 'C', 13], ['neq', 'A', 'B', 'A', 'C']],
  given: ['$AB=9,\\ AC=11,\\ BC=13\\ (\\mathrm{cm})$', '$M$ منتصف $[AB]$ (علامة تساوٍ واحدة)', '$N$ منتصف $[AC]$ (علامتا تساوٍ)', 'لم تُوضع علامة توازٍ على $(MN)$ لأنه من النتائج المطلوبة'],
});

/* ===== q2: متوازي أضلاع وقطراه ===== */
const cA = 66 / 126, sA = Math.sqrt(1 - cA * cA);
const r2: Record<string, P> = { A: [0, 0], B: [7, 0], D: [9 * cA, -9 * sA] };
r2.C = add(r2.B, r2.D); r2.O = mid(r2.A, r2.C);
const q2 = mk('q2', r2, 8, {
  segs: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['A', 'C', 't'], ['B', 'D', 't']],
  marks: [{ k: 'len', a: 'A', b: 'B', txt: '7 cm' }, { k: 'len', a: 'A', b: 'D', txt: '9 cm' }],
  checks: [['par', 'A', 'B', 'D', 'C'], ['par', 'A', 'D', 'B', 'C'], ['mid', 'O', 'A', 'C'], ['mid', 'O', 'B', 'D'], ['len', 'A', 'B', 7], ['len', 'A', 'D', 9], ['len', 'A', 'C', 14], ['len', 'B', 'D', 8], ['nperp', 'A', 'C', 'B', 'D']],
  given: ['$ABCD$ متوازي أضلاع مركزه $O$', '$AB=7,\\ AD=9,\\ AC=14,\\ BD=8\\ (\\mathrm{cm})$ — الأطوال متسقة (مجموع مربعي القطرين = ضعف مجموع مربعي ضلعين متجاورين)', 'لا علامات تساوٍ على القطرين لأنها جزء من المطلوب'],
});

/* ===== q3: المبرهنة الثانية ===== */
const r3 = T3('B', 'A', 'C', 8.4, 9, 10);
r3.E = mid(r3.A, r3.C);
r3.F = inter(r3.E, add(r3.E, sub(r3.B, r3.A)), r3.B, r3.C);
const q3 = mk('q3', r3, 205, {
  segs: [...tri('A', 'B', 'C'), ['E', 'F', 'h']],
  marks: [{ k: 'eq', a: 'A', b: 'E', n: 1 }, { k: 'eq', a: 'E', b: 'C', n: 1 }, { k: 'par', a: 'E', b: 'F', n: 1 }, { k: 'par', a: 'A', b: 'B', n: 1 }],
  checks: [['mid', 'E', 'A', 'C'], ['par', 'E', 'F', 'A', 'B'], ['on', 'F', 'B', 'C'], ['len', 'A', 'B', 8.4], ['len', 'B', 'C', 9], ['len', 'A', 'C', 10], ['len', 'E', 'F', 4.2]],
  given: ['$E$ منتصف $[AC]$ (علامتا تساوٍ)', '$(EF)\\parallel(AB)$ (سهما توازٍ)', '$F\\in[BC]$ بلا علامة منتصف — لأن كونها منتصفاً هو المطلوب إثباته'],
});

/* ===== q4: اختيار المثلث الجزئي ===== */
const r4: Record<string, P> = { A: [0, 170], B: [280, 40], C: [300, 290] };
r4.D = lerp(r4.B, r4.C, 0.3); r4.E = mid(r4.A, r4.D);
const dBC = sub(r4.C, r4.B);
r4.S = inter(r4.E, add(r4.E, dBC), r4.A, r4.B);
r4.T = inter(r4.E, add(r4.E, dBC), r4.A, r4.C);
const q4 = mk('q4', r4, 0, {
  segs: [...tri('A', 'B', 'C'), ['A', 'D'], ['S', 'T', 'h']],
  marks: [{ k: 'eq', a: 'A', b: 'E', n: 1 }, { k: 'eq', a: 'E', b: 'D', n: 1 }, { k: 'par', a: 'S', b: 'T', n: 1 }, { k: 'par', a: 'B', b: 'C', n: 1 }],
  checks: [['mid', 'E', 'A', 'D'], ['par', 'S', 'T', 'B', 'C'], ['on', 'D', 'B', 'C'], ['on', 'S', 'A', 'B'], ['on', 'T', 'A', 'C'], ['ratio', 'B', 'D', 'D', 'C', 3 / 7], ['col', 'S', 'E', 'T']],
  given: ['$D\\in[BC]$ مع $BD:DC=3:7$', '$E$ منتصف $[AD]$', '$(ST)\\parallel(BC)$ و$(ST)$ يمر بـ $E$', 'لا علامة منتصف على $S$ و$T$ (مطلوب إثباتهما)'],
});

/* ===== q5: الانسحاب على شبكة ===== */
const gx = (x: number, y: number): P => [240 + 36 * x, 200 - 36 * y];
const q5: FigSpec = {
  id: 'q5', w: 480, h: 340,
  pts: { A: gx(-3, 1), B: gx(-4, -2), C: gx(-1, -1), "A'": gx(1, 3) },
  extra: { "B'": gx(0, 0), "C'": gx(3, 1) },
  segs: tri('A', 'B', 'C'),
  marks: [{ k: 'arrow', a: 'A', b: "A'" }],
  grid: { s: 36, ox: 240, oy: 200, x0: -6, x1: 6, y0: -3, y1: 5 },
  checks: [['gpt', 'A', -3, 1], ['gpt', 'B', -4, -2], ['gpt', 'C', -1, -1], ['gpt', "A'", 1, 3], ['gpt', "B'", 0, 0], ['gpt', "C'", 3, 1], ['vecg', 'A', "A'", 4, 2], ['vecg', 'B', "B'", 4, 2], ['vecg', 'C', "C'", 4, 2]],
  given: ['$A(-3,1)$، $B(-4,-2)$، $C(-1,-1)$ و$A\'(1,3)$', 'الانسحاب $t$: $(4,2)$ (يظهر سهم من $A$ إلى $A\'$ فقط)', 'نقطتا الحل $B\'(0,0)$ و$C\'(3,1)$ غير مرسومتين'],
  caption: 'معلم متجانس — الإحداثيات جزء من فكرة السؤال',
};

/* ===== q6: التعامد والتوازي ===== */
const r6: Record<string, P> = { B: [0, 0], C: [6, 0], A: [0, -8] };
r6.M = mid(r6.A, r6.B); r6.N = inter(r6.M, add(r6.M, [1, 0]), r6.A, r6.C);
const q6 = mk('q6', r6, 35, {
  segs: [...tri('A', 'B', 'C'), ['M', 'N', 'h']],
  marks: [{ k: 'eq', a: 'A', b: 'M', n: 1 }, { k: 'eq', a: 'M', b: 'B', n: 1 }, { k: 'rt', v: 'B', a: 'A', b: 'C' }, { k: 'rt', v: 'M', a: 'A', b: 'N' },
    { k: 'len', a: 'A', b: 'B', txt: '8 cm', t: 0.78 }, { k: 'len', a: 'B', b: 'C', txt: '6 cm' }, { k: 'len', a: 'A', b: 'C', txt: '10 cm' }],
  checks: [['perp', 'A', 'B', 'B', 'C'], ['perp', 'A', 'B', 'M', 'N'], ['mid', 'M', 'A', 'B'], ['on', 'N', 'A', 'C'], ['len', 'A', 'B', 8], ['len', 'B', 'C', 6], ['len', 'A', 'C', 10]],
  given: ['$\\widehat{B}=90^\\circ$ (علامة تعامد)', '$M$ منتصف $[AB]$', '$(MN)\\perp(AB)$ (علامة تعامد)', '$AB=8,\\ BC=6,\\ AC=10$', 'لا علامة منتصف على $N$ ولا توازٍ على $(MN)$'],
});

/* ===== q7: شكل رباعي ومنتصفات أضلاعه ===== */
const r7: Record<string, P> = { A: [0, 0], C: [10, 0], B: [2.4, -4.8] };
r7.D = add(r7.B, mul(unit([2.6, 7.8]), 8));
r7.E = mid(r7.A, r7.B); r7.F = mid(r7.B, r7.C); r7.G = mid(r7.C, r7.D); r7.H = mid(r7.D, r7.A);
const q7 = mk('q7', r7, -12, {
  segs: [...tri('A', 'B', 'C'), ['C', 'D'], ['D', 'A'], ['A', 'C', 'd'], ['B', 'D', 'd'], ['E', 'F', 'h'], ['F', 'G', 'h'], ['G', 'H', 'h'], ['H', 'E', 'h']],
  marks: [
    { k: 'eq', a: 'A', b: 'E', n: 1 }, { k: 'eq', a: 'E', b: 'B', n: 1 }, { k: 'eq', a: 'B', b: 'F', n: 2 }, { k: 'eq', a: 'F', b: 'C', n: 2 },
    { k: 'eq', a: 'C', b: 'G', n: 3 }, { k: 'eq', a: 'G', b: 'D', n: 3 }, { k: 'eq', a: 'D', b: 'H', n: 1 }, { k: 'eq', a: 'H', b: 'A', n: 1 },
    { k: 'len', a: 'A', b: 'C', txt: '10 cm', t: 0.52 }, { k: 'len', a: 'B', b: 'D', txt: '8 cm', t: 0.5, side: -1 },
  ],
  checks: [['mid', 'E', 'A', 'B'], ['mid', 'F', 'B', 'C'], ['mid', 'G', 'C', 'D'], ['mid', 'H', 'D', 'A'], ['len', 'A', 'C', 10], ['len', 'B', 'D', 8], ['nperp', 'A', 'C', 'B', 'D'], ['neq', 'A', 'C', 'B', 'D'], ['neq', 'A', 'B', 'C', 'D']],
  given: ['$E,F,G,H$ منتصفات $[AB],[BC],[CD],[DA]$', '$AC=10,\\ BD=8$ (القطران منقطان)', 'العلامات: أربعة أزواج من علامات المنتصفات فقط؛ لا توازٍ على $EFGH$', 'القطران غير متعامدين وغير متساويين في الرسم حتى لا يُوحى بحالة خاصة'],
});
// ملاحظة: علامات (D,H) و(H,A) و(A,E)/(E,B) تستعمل n=1 لكن بأطوال مختلفة بين المجموعتين — يُصحَّح أدناه
q7.marks = [
  { k: 'eq', a: 'A', b: 'E', n: 1 }, { k: 'eq', a: 'E', b: 'B', n: 1 }, { k: 'eq', a: 'B', b: 'F', n: 2 }, { k: 'eq', a: 'F', b: 'C', n: 2 },
  { k: 'eq', a: 'C', b: 'G', n: 3 }, { k: 'eq', a: 'G', b: 'D', n: 3 }, { k: 'eq', a: 'D', b: 'H', n: 4 }, { k: 'eq', a: 'H', b: 'A', n: 4 },
  { k: 'len', a: 'A', b: 'C', txt: '10 cm', t: 0.52 }, { k: 'len', a: 'B', b: 'D', txt: '8 cm', t: 0.5, side: -1 },
];

/* ===== q8: مستقيمان متوازيان وقاطعان (امتدادان) ===== */
const r8 = T3('A', 'B', 'C', 6, 7.5, 9);
r8.M = lerp(r8.A, r8.B, -2 / 3); r8.N = lerp(r8.A, r8.C, -2 / 3);
const q8 = mk('q8', r8, 20, {
  segs: [['M', 'B'], ['N', 'C'], ['B', 'C'], ['M', 'N']],
  marks: [{ k: 'par', a: 'M', b: 'N', n: 1 }, { k: 'par', a: 'B', b: 'C', n: 1 },
    { k: 'len', a: 'A', b: 'B', txt: '6 cm', t: 0.5 }, { k: 'len', a: 'A', b: 'M', txt: '4 cm', t: 0.5 }, { k: 'len', a: 'A', b: 'C', txt: '7.5 cm', t: 0.5 }, { k: 'len', a: 'B', b: 'C', txt: '9 cm' }],
  checks: [['par', 'M', 'N', 'B', 'C'], ['col', 'M', 'A', 'B'], ['col', 'N', 'A', 'C'], ['len', 'A', 'B', 6], ['len', 'A', 'M', 4], ['len', 'A', 'C', 7.5], ['len', 'B', 'C', 9], ['len', 'A', 'N', 5], ['len', 'M', 'N', 6]],
  given: ['$(MN)\\parallel(BC)$', '$A$ بين $B$ و$M$، وبين $C$ و$N$ (المستقيم يقطع امتدادي الضلعين)', '$AB=6,\\ AM=4,\\ AC=7.5,\\ BC=9$', '$AN$ و$MN$ غير مكتوبين (مطلوبان)'],
});

/* ===== q9: المعين ===== */
const r9: Record<string, P> = { O: [0, 0], A: [-4, 0], C: [4, 0], B: [0, -3], D: [0, 3] };
const q9 = mk('q9', r9, -25, {
  segs: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['A', 'C', 't'], ['B', 'D', 't']],
  marks: [{ k: 'eq', a: 'A', b: 'B', n: 1 }, { k: 'eq', a: 'B', b: 'C', n: 1 }, { k: 'eq', a: 'C', b: 'D', n: 1 }, { k: 'eq', a: 'D', b: 'A', n: 1 }],
  checks: [['eq', 'A', 'B', 'B', 'C'], ['eq', 'B', 'C', 'C', 'D'], ['eq', 'C', 'D', 'D', 'A'], ['par', 'A', 'B', 'D', 'C'], ['mid', 'O', 'A', 'C'], ['mid', 'O', 'B', 'D'], ['len', 'A', 'B', 5]],
  given: ['$ABCD$ معين: أضلاعه الأربعة متساوية (علامة تساوٍ واحدة)', '$O$ تقاطع القطرين', 'لا علامة تعامد ولا علامة منتصف على القطرين (مطلوبان)'],
});

/* ===== q10: ثلاث حالات لمبرهنة النسب الثلاث ===== */
const sm = { w: 360, h: 290 };
const r10a = T3('A', 'B', 'C', 5, 7.5, 9);
r10a.D = lerp(r10a.A, r10a.B, 0.4); r10a.E = lerp(r10a.A, r10a.C, 0.4);
const q10a = mk('q10a', r10a, -8, {
  ...sm,
  segs: [...tri('A', 'B', 'C'), ['D', 'E', 'h']],
  marks: [{ k: 'par', a: 'D', b: 'E', n: 1 }, { k: 'par', a: 'B', b: 'C', n: 1 }, { k: 'len', a: 'A', b: 'D', txt: '2 cm' }, { k: 'len', a: 'D', b: 'B', txt: '3 cm' }, { k: 'len', a: 'A', b: 'C', txt: '7.5 cm', t: 0.78 }, { k: 'len', a: 'B', b: 'C', txt: '9 cm' }],
  checks: [['par', 'D', 'E', 'B', 'C'], ['len', 'A', 'D', 2], ['len', 'D', 'B', 3], ['len', 'A', 'C', 7.5], ['len', 'B', 'C', 9], ['len', 'A', 'E', 3], ['len', 'D', 'E', 3.6]],
  given: ['$(DE)\\parallel(BC)$ (سهما توازٍ)', '$AD=2,\\ DB=3,\\ AC=7.5,\\ BC=9$'],
});
const r10b = T3('A', 'B', 'C', 5, 6, 7);
r10b.D = lerp(r10b.A, r10b.B, 0.4); r10b.E = lerp(r10b.A, r10b.C, 0.75);
const q10b = mk('q10b', r10b, 12, {
  ...sm,
  segs: [...tri('A', 'B', 'C'), ['D', 'E', 'h']],
  marks: [{ k: 'len', a: 'A', b: 'D', txt: '2 cm' }, { k: 'len', a: 'D', b: 'B', txt: '3 cm' }, { k: 'len', a: 'A', b: 'E', txt: '4.5 cm' }, { k: 'len', a: 'E', b: 'C', txt: '1.5 cm' }],
  checks: [['npar', 'D', 'E', 'B', 'C'], ['len', 'A', 'D', 2], ['len', 'D', 'B', 3], ['len', 'A', 'E', 4.5], ['len', 'E', 'C', 1.5]],
  given: ['لا علامة توازٍ (ولا توازٍ هندسي في الرسم)', '$AD=2,\\ DB=3,\\ AE=4.5,\\ EC=1.5$'],
});
const r10c = T3('A', 'B', 'C', 3, 4.5, 5);
r10c.D = lerp(r10c.A, r10c.B, 5 / 3); r10c.E = lerp(r10c.A, r10c.C, 5 / 3);
const q10c = mk('q10c', r10c, 20, {
  ...sm,
  segs: [['A', 'D'], ['A', 'E'], ['D', 'E', 'h'], ['B', 'C']],
  marks: [{ k: 'par', a: 'D', b: 'E', n: 1 }, { k: 'par', a: 'B', b: 'C', n: 1 }, { k: 'len', a: 'A', b: 'B', txt: '3 cm' }, { k: 'len', a: 'B', b: 'D', txt: '2 cm' }, { k: 'len', a: 'A', b: 'C', txt: '4.5 cm' }, { k: 'len', a: 'C', b: 'E', txt: '3 cm' }],
  checks: [['par', 'D', 'E', 'B', 'C'], ['on', 'B', 'A', 'D'], ['on', 'C', 'A', 'E'], ['len', 'A', 'B', 3], ['len', 'B', 'D', 2], ['len', 'A', 'C', 4.5], ['len', 'C', 'E', 3]],
  given: ['$(DE)\\parallel(BC)$ (سهما توازٍ)', '$B\\in[AD]$ و$C\\in[AE]$ (الحالة التي يقطع فيها المستقيم امتدادي الضلعين)', '$AB=3,\\ BD=2,\\ AC=4.5,\\ CE=3$'],
});

/* ===== q11: برهان خاطئ (المبرهنة العكسية) ===== */
const k11 = 6 / Math.hypot(1.8, 7.2);
const r11: Record<string, P> = { A: [0, 0], C: [9 * k11, 0], B: [7.2 * k11, -7.2 * k11], N: [2.7 * k11, 0] };
r11.M = mid(r11.A, r11.B);
const q11 = mk('q11', r11, -35, {
  segs: [...tri('A', 'B', 'C'), ['M', 'N', 'h']],
  marks: [{ k: 'eq', a: 'A', b: 'M', n: 1 }, { k: 'eq', a: 'M', b: 'B', n: 1 }, { k: 'len', a: 'B', b: 'C', txt: '6 cm' }, { k: 'len', a: 'M', b: 'N', txt: '3 cm' }],
  checks: [['mid', 'M', 'A', 'B'], ['on', 'N', 'A', 'C'], ['len', 'M', 'N', 3], ['len', 'B', 'C', 6], ['ratio', 'M', 'N', 'B', 'C', 0.5], ['npar', 'M', 'N', 'B', 'C'], ['nmid', 'N', 'A', 'C']],
  given: ['$M$ منتصف $[AB]$', '$N\\in[AC]$ بحيث $MN=3,\\ BC=6$ — حالة ممكنة فعلاً (يتحقق الشرطان)', 'في هذه الحالة $N$ ليست منتصف $[AC]$ و$(MN)$ لا يوازي $(BC)$ — مثال مضاد هندسي'],
  caption: 'رسم تعليمي: إحدى الحالات الممكنة لمعطيات النص (مثال مضاد)',
});

/* ===== q12: التناظر المركزي — إنشاء ===== */
const r12: Record<string, P> = { A: [0.6, -6], B: [-5, 0.2], C: [5.4, 0.8] };
r12.I = mid(r12.A, r12.B); r12.J = mid(r12.A, r12.C); r12.K = sym(r12.I, r12.J);
const q12 = mk('q12', r12, 0, {
  extra: ['K'],
  segs: [...tri('A', 'B', 'C'), ['I', 'J', 'h']],
  marks: [{ k: 'eq', a: 'A', b: 'I', n: 1 }, { k: 'eq', a: 'I', b: 'B', n: 1 }, { k: 'eq', a: 'A', b: 'J', n: 2 }, { k: 'eq', a: 'J', b: 'C', n: 2 }],
  checks: [['mid', 'I', 'A', 'B'], ['mid', 'J', 'A', 'C'], ['mid', 'J', 'I', 'K'], ['mid', 'J', 'A', 'C'], ['par', 'C', 'K', 'A', 'I'], ['eq', 'C', 'K', 'A', 'I'], ['par', 'I', 'K', 'B', 'C']],
  given: ['$I$ منتصف $[AB]$ و$J$ منتصف $[AC]$', 'النقطة $K$ (نظيرة $I$ بالنسبة إلى $J$) غير مرسومة — يعيّنها الطالب؛ موضعها الصحيح محفوظ للتصحيح الآلي'],
});

/* ===== q13: الانسحاب ومتوازي الأضلاع ===== */
const r13: Record<string, P> = { R: [0, 0], S: [4.5, 0], P: [1.4, -Math.sqrt(9 - 1.96)] };
r13.Q = add(r13.P, [4.5, 0]);
const q13 = mk('q13', r13, 10, {
  segs: [['R', 'S'], ['P', 'Q']],
  marks: [{ k: 'len', a: 'R', b: 'S', txt: '4.5 cm' }],
  checks: [['par', 'R', 'S', 'P', 'Q'], ['eq', 'R', 'S', 'P', 'Q'], ['par', 'R', 'P', 'S', 'Q'], ['eq', 'R', 'P', 'S', 'Q'], ['len', 'R', 'S', 4.5], ['len', 'R', 'P', 3], ['ncol', 'R', 'S', 'P']],
  given: ['$Q$ صورة $P$ وفق الانسحاب الذي ينقل $R$ إلى $S$', '$RS=4.5,\\ RP=3$', 'لم تُرسم $[RP]$ ولا $[SQ]$ كي لا يظهر الرباعي المطلوب تسميته'],
});

/* ===== q14: متوازي أضلاع ومنتصف ضلع ===== */
const cB = Math.cos((65 * Math.PI) / 180), sB = Math.sin((65 * Math.PI) / 180);
const r14: Record<string, P> = { A: [0, 0], B: [10, 0], D: [7 * cB, -7 * sB] };
r14.C = add(r14.B, r14.D); r14.O = mid(r14.A, r14.C); r14.E = mid(r14.A, r14.B);
r14.F = inter(r14.E, r14.O, r14.C, r14.D);
const q14 = mk('q14', r14, -8, {
  segs: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['A', 'C', 't'], ['B', 'D', 't'], ['E', 'F', 'h']],
  marks: [{ k: 'eq', a: 'A', b: 'E', n: 1 }, { k: 'eq', a: 'E', b: 'B', n: 1 }, { k: 'len', a: 'A', b: 'B', txt: '10 cm' }, { k: 'len', a: 'B', b: 'C', txt: '7 cm' }],
  checks: [['par', 'A', 'B', 'D', 'C'], ['par', 'A', 'D', 'B', 'C'], ['mid', 'O', 'A', 'C'], ['mid', 'O', 'B', 'D'], ['mid', 'E', 'A', 'B'], ['col', 'E', 'O', 'F'], ['on', 'F', 'D', 'C'], ['len', 'A', 'B', 10], ['len', 'B', 'C', 7], ['len', 'E', 'F', 7]],
  given: ['$ABCD$ متوازي أضلاع مركزه $O$', '$AB=10,\\ BC=7$', '$E$ منتصف $[AB]$ (علامتا تساوٍ)', '$F=(EO)\\cap(CD)$ بلا علامة منتصف'],
});

/* ===== q15: ثلاثة مستقيمات متوازية ===== */
const r15 = T3('A', 'B', 'C', 12, 9, 12);
r15.M = lerp(r15.A, r15.B, 1 / 3); r15.P = lerp(r15.A, r15.B, 2 / 3);
const dd = sub(r15.C, r15.B);
r15.N = inter(r15.M, add(r15.M, dd), r15.A, r15.C);
r15.Q = inter(r15.P, add(r15.P, dd), r15.A, r15.C);
const q15 = mk('q15', r15, -15, {
  segs: [...tri('A', 'B', 'C'), ['M', 'N', 'h'], ['P', 'Q', 'h']],
  marks: [{ k: 'eq', a: 'A', b: 'M', n: 1 }, { k: 'eq', a: 'M', b: 'P', n: 1 }, { k: 'eq', a: 'P', b: 'B', n: 1 }, { k: 'par', a: 'M', b: 'N', n: 1 }, { k: 'par', a: 'P', b: 'Q', n: 1 }, { k: 'par', a: 'B', b: 'C', n: 1 },
    { k: 'len', a: 'A', b: 'B', txt: '12 cm' }, { k: 'len', a: 'A', b: 'C', txt: '9 cm' }, { k: 'len', a: 'B', b: 'C', txt: '12 cm' }],
  checks: [['ratio', 'A', 'M', 'M', 'P', 1], ['ratio', 'M', 'P', 'P', 'B', 1], ['par', 'M', 'N', 'B', 'C'], ['par', 'P', 'Q', 'B', 'C'], ['on', 'N', 'A', 'C'], ['on', 'Q', 'A', 'C'], ['len', 'A', 'B', 12], ['len', 'A', 'C', 9], ['len', 'B', 'C', 12], ['len', 'M', 'N', 4], ['len', 'P', 'Q', 8], ['ratio', 'A', 'N', 'N', 'Q', 1], ['ratio', 'N', 'Q', 'Q', 'C', 1]],
  given: ['$AM=MP=PB=4$ (علامة تساوٍ واحدة على كل قطعة)', '$(MN)\\parallel(PQ)\\parallel(BC)$ (سهام توازٍ)', '$AB=12,\\ AC=9,\\ BC=12$', 'لا علامات على $AN,NQ,QC$ (مطلوب إثبات تساويها)'],
});

export const FIGS: Record<string, FigSpec> = { q1, q2, q3, q4, q5, q6, q7, q8, q9, q10a, q10b, q10c, q11, q12, q13, q14, q15 };

/* ===== رسوم الحلول (للمعلم فقط): الشكل نفسه + النتائج المطلوبة ===== */
const SOL: Record<string, { marks?: Mark[]; segs?: Seg[]; note: string }> = {
  q1: { marks: [{ k: 'par', a: 'M', b: 'N', n: 1 }, { k: 'par', a: 'B', b: 'C', n: 1 }], note: 'النتيجة: (MN) ∥ (BC) و MN = ½BC' },
  q2: { marks: [{ k: 'eq', a: 'O', b: 'A', n: 1 }, { k: 'eq', a: 'O', b: 'C', n: 1 }, { k: 'eq', a: 'O', b: 'B', n: 2 }, { k: 'eq', a: 'O', b: 'D', n: 2 }], note: 'تناصف القطرين: OA = OC و OB = OD' },
  q3: { marks: [{ k: 'eq', a: 'B', b: 'F', n: 2 }, { k: 'eq', a: 'F', b: 'C', n: 2 }], note: 'النتيجة: F منتصف [BC]' },
  q4: { marks: [{ k: 'eq', a: 'A', b: 'S', n: 3 }, { k: 'eq', a: 'S', b: 'B', n: 3 }, { k: 'eq', a: 'A', b: 'T', n: 4 }, { k: 'eq', a: 'T', b: 'C', n: 4 }], note: 'النتيجة: S منتصف [AB] و T منتصف [AC]' },
  q5: { segs: [["A'", "B'", 'h'], ["B'", "C'", 'h'], ["C'", "A'", 'h']], note: "المثلث A'B'C' بعد إضافة B'(0,0) و C'(3,1)" },
  q6: { marks: [{ k: 'eq', a: 'A', b: 'N', n: 2 }, { k: 'eq', a: 'N', b: 'C', n: 2 }, { k: 'par', a: 'M', b: 'N', n: 2 }, { k: 'par', a: 'B', b: 'C', n: 2 }], note: 'النتيجة: (MN) ∥ (BC) و N منتصف [AC]' },
  q7: { marks: [{ k: 'par', a: 'E', b: 'F', n: 1 }, { k: 'par', a: 'H', b: 'G', n: 1 }, { k: 'par', a: 'A', b: 'C', n: 1 }, { k: 'par', a: 'E', b: 'H', n: 2 }, { k: 'par', a: 'F', b: 'G', n: 2 }, { k: 'par', a: 'B', b: 'D', n: 2 }], note: 'EF ∥ HG ∥ AC و EH ∥ FG ∥ BD ⇒ EFGH متوازي أضلاع' },
  q8: { note: 'AN = 5 cm و MN = 6 cm (نسبة التناسب 2/3)' },
  q9: { marks: [{ k: 'rt', v: 'O', a: 'A', b: 'B' }], note: 'قطرا المعين متعامدان' },
  q11: { note: 'الشكل نفسه مثال مضاد: N ليست منتصف [AC] و(MN) غير موازٍ لـ(BC)' },
  q12: { segs: [['A', 'K', 'h'], ['C', 'K', 'h'], ['I', 'K', 'd']], note: 'K نظيرة I بالنسبة إلى J: AICK و IBCK متوازيا أضلاع' },
  q13: { segs: [['R', 'P'], ['S', 'Q']], marks: [{ k: 'par', a: 'R', b: 'P', n: 1 }, { k: 'par', a: 'S', b: 'Q', n: 1 }, { k: 'par', a: 'R', b: 'S', n: 2 }, { k: 'par', a: 'P', b: 'Q', n: 2 }], note: 'RSQP متوازي أضلاع' },
  q14: { marks: [{ k: 'eq', a: 'C', b: 'F', n: 2 }, { k: 'eq', a: 'F', b: 'D', n: 2 }], note: 'F منتصف [CD]' },
  q15: { marks: [{ k: 'eq', a: 'A', b: 'N', n: 2 }, { k: 'eq', a: 'N', b: 'Q', n: 2 }, { k: 'eq', a: 'Q', b: 'C', n: 2 }], note: 'AN = NQ = QC = 3 cm' },
};
export function solutionSpec(key: string): { spec: FigSpec; note: string } | null {
  const s = SOL[key];
  const b = FIGS[key];
  if (!s || !b) return null;
  const spec: FigSpec = { ...b, id: key + '-sol', pts: { ...b.pts, ...(b.extra ?? {}) }, extra: {}, segs: [...b.segs, ...(s.segs ?? [])], marks: [...b.marks, ...(s.marks ?? [])], caption: 'رسم الحل — للمعلم فقط (لا يظهر للطالب أثناء الاختبار)' };
  return { spec, note: s.note };
}
