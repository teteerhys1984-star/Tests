/**
 * اختبارات التصحيح والجداء الرياضي (src/exam):
 *   · العدد والبنية: 20 سؤالاً، 3 فروع لكل سؤال، 60 فرعاً، المجموع 100.
 *   · كل سؤال 5 درجات، كل فرع له درجة موجبة، تعيينات الأسئلة/الفروع فريدة ومتسلسلة.
 *   · مفتاح الإجابة (الإجابات النموذجية) ينال الدرجة الكاملة لكل فرع، والإجابات الفارغة تنال صفراً.
 *   · الدرجات الجزئية: الفرع يُقرَّب إلى أقرب ربع، والحكم مع التعليل يُقسَّم 0.4 / 0.6.
 *   · فحص الصيغ (form): الكسر المختزل، الجذر المبسّط، الصيغة المعيارية، قوة واحدة، العبارة المختزلة، التحليل.
 *   · كل عبارة |math| تُحوَّل إلى LaTeX وتُعرَّض بـ KaTeX دون خطأ.
 *
 * التشغيل (من مجلد الاختبار): npx tsx --test tests/grading.test.ts
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import katex from 'katex';
import { branches, questions, TOTAL, qTotal } from '../src/exam';
import { checkField, gradeBranch, gradeAll, num } from '../src/exam/grade';
import { tryParse, toTex } from '../src/exam/mathparse';
import { LESSONS, lessonOf } from '../src/exam/lessons';
import type { Branch, Question } from '../src/exam/types';

function modelAnswer(b: Branch): string[] {
  const s = b.spec;
  switch (s.k) {
    case 'mcq':
      return [String(s.ans)];
    case 'multi':
      return [s.ans.join(',')];
    case 'tfs':
      return s.items.map((i) => (i.ans ? 'T' : 'F'));
    case 'tfj':
      return [s.ans ? 'T' : 'F', String(s.why)];
    case 'blanks':
      return s.fields.map((f) => f.ans);
    case 'match':
      return s.ans.map(String);
    case 'order':
      return s.ans.map(String);
  }
}

test('البنية: 20 سؤالاً و3 فروع لكل سؤال و60 فرعاً والمجموع 100', () => {
  assert.equal(questions.length, 20);
  assert.equal(branches.length, 60);
  questions.forEach((q) => assert.equal(q.branches.length, 3));
  assert.equal(Math.round(TOTAL), 100);
  questions.forEach((q) => {
    const t = q.branches.reduce((x, b) => x + b.marks, 0);
    assert.equal(t, 5, `السؤال ${q.n} يجب أن يكون 5 درجات`);
  });
  branches.forEach((b) => assert.ok(b.marks > 0, `الفرع ${b.id} له درجة موجبة`));
});

test('تعيينات الأسئلة والفروع فريدة ومتسلسلة', () => {
  assert.equal(new Set(branches.map((b) => b.id)).size, 60);
  questions.forEach((q) =>
    q.branches.forEach((b, i) => assert.equal(b.id, `q${q.n}${'abc'[i]}`)),
  );
});

test('الإجابات النموذجية تنال الدرجة الكاملة والإجابات الفارغة تنال صفراً', () => {
  branches.forEach((b) => {
    const r = gradeBranch(b, modelAnswer(b));
    assert.ok(Math.abs(r.score - b.marks) < 1e-9, `الإجابة النموذجية للفروع ${b.id} ينال الدرجة الكاملة`);
    const e = gradeBranch(b, []);
    assert.equal(e.score, 0);
    assert.equal(e.status, 'none');
  });
});

test('الدرجات الجزئية: التقريب إلى ربع والنسب الثابتة', () => {
  const q7b = branches.find((b) => b.id === 'q7b')!;
  // فرع واحد صحيح من اثنين (كل منهما نصف الدرجة) → 1 من 2
  assert.equal(gradeBranch(q7b, ['3^3', '3^5']).score, 1);

  const q3c = branches.find((b) => b.id === 'q3c')!;
  // اختيار صحيح وواحد خاطئ من ثلاث → (1 - 1)/3 = 0 → 0 من 1.5
  assert.equal(gradeBranch(q3c, ['0,1,3']).score, 0.5);

  const q12b = branches.find((b) => b.id === 'q12b')!;
  // حكم صحيح (0.4×2=0.8) وسبب خاطئ → 0.8 من 2، يُقرَّب إلى 0.75
  assert.equal(gradeBranch(q12b, ['T', '1']).score, 0.75);
});

test('فحص الصيغ (form): الكسر المختزل والجذر والصيغة المعيارية والقوة والعبارة والتحليل', () => {
  const field = (id: string, i: number) => (branches.find((x) => x.id === id)!.spec as any).fields[i];
  const credit = (id: string, i: number, ans: string) => checkField(field(id, i), ans).credit;

  // poly: عبارة مختزلة
  assert.equal(credit('q1b', 0, '2a-3'), 1);
  assert.equal(credit('q1b', 0, '−3+2a'), 1); // ترتيب الحدود مكافئ
  assert.equal(credit('q1b', 0, '4a-3b+2-2a+3b-5'), 0.5); // قيمة صحيحة بغير الصيغة المختزلة
  assert.equal(credit('q1b', 0, '2a+3'), 0);

  // reduced: كسر مختزل
  assert.equal(credit('q3a', 0, '−2/3'), 1);
  assert.equal(credit('q3a', 0, '-4/6'), 0.5); // غير مختزل
  assert.equal(credit('q3a', 0, '2/3'), 0);

  // sqfree: جذر مبسّط
  assert.equal(credit('q4a', 0, '6√2'), 1);
  assert.equal(credit('q4a', 0, '√72'), 0.5); // غير مبسّط
  assert.equal(credit('q4a', 0, '3√8'), 0.5);

  // std: صيغة معيارية
  assert.equal(credit('q2a', 0, '8×10^-5'), 1);
  assert.equal(credit('q2a', 0, '0.00008'), 0.5); // قيمة صحيحة بغير الصيغة المعيارية
  assert.equal(credit('q2a', 0, '8×10^5'), 0);

  // pow10: قوة واحدة للعدد 10
  assert.equal(credit('q2b', 1, '10^3'), 1);
  assert.equal(credit('q2b', 1, '1000'), 0.5);

  // power: قوة واحدة بأس صحيح
  assert.equal(credit('q7b', 0, '3^3'), 1);
  assert.equal(credit('q7b', 0, '27'), 0.5);

  // factored: تحليل كامل
  assert.equal(credit('q9b', 0, '6(x+3)'), 1);
  assert.equal(credit('q9b', 0, '3(2x+6)'), 0.5); // تحليل ناقص
  assert.equal(credit('q9b', 0, '6x+18'), 0.5); // قيمة صحيحة بغير التحليل
  assert.equal(credit('q9b', 0, '6(x+2)'), 0);
});

test('equivalent: صيغ مكافئة رياضياً تُقبل', () => {
  const field = (id: string, i: number) => (branches.find((x) => x.id === id)!.spec as any).fields[i];
  // a/2 و 0.5a و 1/2a مكافئة لـ 1/2 a
  assert.equal(checkField(field('q6c', 1), 'a/2').credit, 1);
  assert.equal(checkField(field('q6c', 1), '0.5a').credit, 1);
  assert.equal(checkField(field('q6c', 1), '1/2a').credit, 1);
  // −6ab و −6ba متماثلان
  assert.equal(checkField(field('q6b', 0), '-6ba').credit, 1);
  // −27/8 و 27/−8
  assert.equal(checkField(field('q13b', 1), '27/-8').credit, 1);
});

test('تغطية المنهج: كل درس من الدروس الـ12 له فرع أساسي', () => {
  const primary = new Set(branches.map((b) => b.src[0].l));
  LESSONS.forEach((l) => {
    assert.ok(primary.has(l.id), `الدرس ${l.id} له فرع أساسي`);
    assert.ok(!(l.unit === 3 && l.num > 3), `لا تُقيَّم الوحدة 3 الدروس 4-6`);
    assert.ok(l.unit <= 3, `لا تُقيَّم وحدات فوق الثالثة`);
  });
  // كل صفحات المصدر موجودة في تعاريف الدروس
  branches.forEach((b) =>
    b.src.forEach((s) => {
      const L = lessonOf(s.l);
      s.pg.forEach((p) => assert.ok(L.pages.includes(p), `الصفحة ${p} في ${s.l} (${b.id}) صحيحة`));
    }),
  );
});

test('كل عبارات |math| تُحوَّل إلى LaTeX وتُعرَّض بـ KaTeX دون خطأ', () => {
  const chunks: [string, string][] = [];
  questions.forEach((q) => {
    chunks.push(['stem' + q.n, q.stem]);
    q.branches.forEach((b) => {
      chunks.push([b.id + '.prompt', b.prompt]);
      chunks.push([b.id + '.sol', b.sol]);
      const s = b.spec;
      if (s.k === 'mcq' || s.k === 'multi') s.opts.forEach((o, i) => chunks.push([`${b.id}.o${i}`, o]));
      if (s.k === 'tfs') s.items.forEach((o, i) => chunks.push([`${b.id}.t${i}`, o.t]));
      if (s.k === 'tfj') {
        chunks.push([`${b.id}.t`, s.t]);
        s.reasons.forEach((o, i) => chunks.push([`${b.id}.r${i}`, o]));
      }
      if (s.k === 'blanks') s.fields.forEach((f, i) => chunks.push([`${b.id}.f${i}`, f.label]));
      if (s.k === 'match') [...s.left, ...s.right].forEach((o, i) => chunks.push([`${b.id}.m${i}`, o]));
      if (s.k === 'order') s.items.forEach((o, i) => chunks.push([`${b.id}.or${i}`, o]));
    });
  });
  let count = 0;
  for (const [id, t] of chunks) {
    t.split('|').filter((_, i) => i % 2).forEach((c) => {
      count++;
      const n = tryParse(c, false);
      assert.ok(n, `عبارة غير قابلة للتحليل [${id}] ${c}`);
      const tex = toTex(n);
      katex.renderToString(tex, { throwOnError: true, strict: 'ignore' });
    });
  }
  assert.ok(count > 400, `عدد العبارات الرياضية المحلّاة (${count}) كبير بما يكفي`);
});

test('مفتاح الإجابة لكل حقل قابل للتحليل', () => {
  branches.forEach((b) => {
    if (b.spec.k === 'blanks')
      b.spec.fields.forEach((f) => assert.ok(tryParse(f.ans), `مفتاح ${b.id} ${f.ans} قابل للتحليل`));
  });
});

test('gradeAll يحسب المجموع من بيانات الأسئلة دون افتراض مسبق', () => {
  const answers = Object.fromEntries(branches.map((b) => [b.id, modelAnswer(b)]));
  const results = gradeAll(branches, answers);
  const total = results.reduce((t, r) => t + r.score, 0);
  assert.equal(Math.round(total), 100);
  assert.equal(Math.round(num(total)), 100);
});
