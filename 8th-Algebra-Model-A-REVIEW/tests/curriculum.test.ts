import assert from 'node:assert/strict';
import test from 'node:test';
import katex from 'katex';
import { branchMarks, branches, questions } from '../src/data/exam';
import { coverage, resolveSource } from '../src/data/sources';
import { branchComplete, equivalent, gradeAttempt, gradeBranch } from '../src/grading';
import { makeReport } from '../src/report';
import type { Attempt } from '../src/types';

export const perfect: Attempt = { id: 1, name: 'طالب التدقيق', answers: Object.fromEntries(branches.map(b => [b.id, Object.fromEntries(b.criteria.map(c => [c.field, c.expected]))])), current: 0, submitted: true };

test('exact question, branch and score counts', () => {
  assert.equal(questions.length, 20);
  assert.ok(questions.every(q => q.branches.length === 3));
  assert.equal(branches.length, 60);
  assert.equal(new Set(branches.map(b => b.id)).size, 60);
  assert.equal(branches.reduce((s, b) => s + branchMarks(b), 0), 100);
  assert.ok(questions.every(q => q.branches.reduce((s, b) => s + branchMarks(b), 0) === 5));
});
test('balanced coverage and exact in-scope source references', () => {
  assert.equal(coverage.length, 12);
  assert.ok(coverage.every(row => row.count === 5));
  for (const b of branches) {
    assert.ok(b.solution.length > 0);
    assert.ok(b.answer.length > 0);
    assert.ok(b.fields.length > 0);
    for (const c of b.criteria) {
      assert.ok(c.points > 0);
      assert.ok(b.fields.some(f => f.id === c.field));
      assert.ok(c.description.length > 5);
    }
    for (const ref of b.sources) {
      const source = resolveSource(ref);
      assert.ok(source.title);
      assert.ok(source.line > 0);
      assert.ok(source.unit < 4);
      assert.ok(source.unit !== 3 || source.lesson <= 3);
      assert.ok(source.page > 0 || (source.unit === 2 && source.lesson === 5));
    }
  }
  assert.ok(questions.every(q => new Set(q.branches.map(b => b.sources[0].code)).size === 3));
});
test('all mathematical text renders strictly with KaTeX', () => {
  let count = 0;
  for (const b of branches) {
    const strings = [b.prompt, b.answer, ...b.solution, ...b.fields.flatMap(f => [f.label, ...(f.options ?? [])]), ...(b.legend ?? []), ...b.criteria.map(c => c.description)];
    for (const string of strings) for (const [i, part] of string.split('|').entries()) if (i % 2) {
      katex.renderToString(part, { throwOnError: true, strict: 'ignore' });
      assert.ok(!/[\u0660-\u0669\u06f0-\u06f9]/.test(part));
      count++;
    }
    assert.ok(!b.prompt.includes('$'));
  }
  assert.ok(count > 400);
});
test('all 60 answer keys receive exactly full credit', () => {
  const r = gradeAttempt(perfect);
  const failed = r.scores.filter(s => !s.full);
  assert.deepEqual(failed.map(s => ({ id: s.id, score: s.earned, breakdown: s.breakdown })), []);
  assert.equal(r.total, 100);
  assert.equal(r.correct, 60);
  assert.equal(r.unanswered, 0);
});
test('empty response never receives automatic credit', () => {
  assert.ok(branches.every(b => gradeBranch(b).earned === 0 && !gradeBranch(b).used));
  const written = branches.find(b => b.id === '1b')!;
  assert.equal(branchComplete(written, { first: '\\frac{\\placeholder{}}{2}', final: '1' }), false);
});
test('exact fractions, signs, roots and symbolic equivalence', () => {
  for (const [a, b] of [['-22/72', '-11/36'], ['0.875', '\\frac78'], ['3x+2x-6', '5x-6'], ['12-8x', '-4(2x-3)'], ['6\\sqrt2', '\\sqrt{72}'], ['7/2', '3.5'], ['\\frac12a^2+\\frac12a-7', '(a^2+a)/2-7'], ['(10^{-4})^3','10^{-12}']]) assert.ok(equivalent(a, b), `${a} = ${b}`);
  for (const [a,b] of [['-3^2','9'], ['0.3333333333','1/3'], ['1/0','0'], ['x/x','1'], ['x+1','x+2'], ['0.000001','0'], ['10^{-12}','0'], ['x+10^{-12}','x'], ['9x-6y','9x+6y']]) assert.ok(!equivalent(a,b), `${a} != ${b}`);
});
test('partial credit is field-based, not keyword-based', () => {
  const b = branches.find(b => b.id === '1b')!;
  assert.equal(gradeBranch(b, { first: '\\frac{-21+10}{36}' }).earned, 1);
  assert.equal(gradeBranch(b, { final: '-11/36' }).earned, 1);
  assert.equal(gradeBranch(b, { first: '-11/36', final: '-11/36' }).earned, 1.5);
  assert.equal(gradeBranch(b, { _notes: 'توحيد المقامات' }).earned, 0);
  assert.equal(gradeBranch(b, { first: '-11/36+0', final: '-11/36' }).earned, 1.5);
  assert.equal(gradeBranch(b, { first: '(-42+20)/72', final: '-11/36' }).earned, 2);
  assert.equal(gradeBranch(b, { first: '-21/36+10/36', final: '-11/36' }).earned, 2);
  assert.equal(gradeBranch(b, { first: '-7/12+5/18=(-21+10)/36=-11/36', final: '-11/36' }).earned, 2);
  assert.equal(gradeBranch(b, { first: 'A=-7/12+5/18=(-21+10)/36=-11/36', final: '-11/36' }).earned, 2);
  const sci = branches.find(b => b.id === '6c')!;
  assert.equal(gradeBranch(sci, { first: '4', final: '40' }).earned, 1.5);
  const reduced = branches.find(b => b.id === '2c')!;
  assert.equal(gradeBranch(reduced, { first: '3', final: '3(x)^2+5(x)+(-6)' }).earned, 2);
});
test('construction accepts many valid answers and checks the actual opposite', () => {
  const b = branches.find(b => b.id === '7b')!;
  assert.equal(gradeBranch(b, { p: '13x+7', negative: '-13x-7' }).earned, 2);
  assert.equal(gradeBranch(b, { p: '7+x', negative: '-7-x' }).earned, 2);
  assert.equal(gradeBranch(b, { p: 'P=13x+7', negative: 'N=-13x-7' }).earned, 2);
  assert.equal(gradeBranch(b, { p: '9007199254740993x+7', negative: '-9007199254740993x-7' }).earned, 2);
  assert.equal(gradeBranch(b, { p: '-2x+7', negative: '2x-7' }).earned, 1);
  assert.equal(gradeBranch(b, { p: '2x+8', negative: '-2x-8' }).earned, 1);
  assert.equal(gradeBranch(b, { p: 'x^2+7', negative: '-x^2-7' }).earned, 1);
  assert.equal(gradeBranch(b, { p: '2x+7', negative: '-2x+7' }).earned, 1);
});
test('matching and ordering preserve independent partial credit', () => {
  const match = branches.find(b => b.id === '8c')!;
  assert.equal(gradeBranch(match, { match0: '3', match1: '1', match2: '1' }).earned, 1);
  const order = branches.find(b => b.id === '8b')!;
  assert.equal(gradeBranch(order, { order: ['2', '3'] }).earned, 1);
});
test('TXT contains all questions, branches, explanations and UTF-8 name', () => {
  const report = makeReport(perfect);
  assert.ok(report.startsWith('\ufeff'));
  assert.ok(report.includes('طالب التدقيق'));
  assert.equal((report.match(/الفرع \(/g) ?? []).length, 60);
  assert.equal((report.match(/الحل والتفسير:/g) ?? []).length, 60);
  assert.ok(report.includes('100 / 100'));
  assert.ok(!/\\(?:frac|sqrt|times)|\$/.test(report));
});