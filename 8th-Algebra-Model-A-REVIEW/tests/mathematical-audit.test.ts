import assert from 'node:assert/strict';
import test from 'node:test';
import { branches } from '../src/data/exam';
import { equivalent } from '../src/grading';

const r = String.raw;
// Recomputed from the new prompts, not generated from their answer keys.
const calculations: Record<string, string> = {
  '1b.first': '-7/12+5/18', '1b.final': '-7/12+5/18',
  '2b.first': '(-2)^{-3}', '2b.final': '(-2)^{-3}+(-2)^0',
  '2c.first': '4-1', '2c.final': '4x^2+3x-(x^2-2x+6)',
  '3b.first': '72', '3b.final': r`\sqrt{72}`,
  '3c.first': '1800+400-250', '3c.final': '1800+400-250',
  '4a.answer': '6-(-2)', '4b.first': '60-(2/5)*60', '4b.final': '(1/3)*(60-(2/5)*60)',
  '4c.final': '6*10^4+2*10^3',
  '5b.first': '4800000/10^6', '5b.final': '4800000/10^8',
  '5c.first': '(-4)*(-3)', '5c.final': '-4(2x-3)',
  '6b.first': '1-1/4', '6b.final': '(3/5)/(1-1/4)',
  '6c.first': '(3*8)/6', '6c.final': '(3*10^{-4}*8*10^7)/(6*10^2)',
  '7c.first': '1-15/100', '7c.final': '80*(1-15/100)',
  '8a.answer': '92*10^5/10^8',
  '9b.first': '9x-6y', '9b.final': '9*12-6*5',
  '10b.first': '(2.4-7)+(5-1.4)-(3-8)', '10b.final': '(2.4-7)+(5-1.4)-(3-8)',
  '10c.final': '(-5/8)/(15/4)', '11a.answer': '-(38-71+9)',
  '11b.first': String(Math.floor(Math.log10(0.0076))), '11b.final': String(Math.floor(Math.log10(0.0076)) + 1),
  '11c.first': '98/8', '11c.final': r`\sqrt{98}/\sqrt{8}`,
  '12c.first': '7x-21', '12c.final': '7*5-21',
  '13a.answer': '10^{-1}/10', '13b.first': '1/3+1/4', '13b.final': '(1/3+1/4)/(1/12)',
  '13c.first': '(a+2b)-c', '13c.final': '(2+2*5)-3',
  '14b.first': '(-2)^3', '14b.final': '3*(-2)^3-2*(-2)^2+5',
  '14c.first': '-(x-4)', '14c.final': '-(x-4)-9',
  '15b.first': 'x(-2x+5)-2(x^2+x)', '15b.final': 'x(-2x+5)-2(x^2+x)',
  '15c.final': '2/9+5/6',
  '16b.first': String(Math.floor(Math.sqrt(65))), '16b.final': String(Math.ceil(Math.sqrt(65))),
  '17b.first': '(3/4)*4', '17b.final': '(2/3)*((3/4)*4)',
  '17c.first': '0.00000046', '17c.final': '0.00000046/10^{-9}',
  '18b.first': '7/12+5/8', '18b.final': '5/2-(7/12+5/8)',
  '18c.first': '(430*10^{-7})/10^{-5}', '18c.final': '2.8*10^{-5}+430*10^{-7}',
  '19b.final': '(2/3)/(1/4+1/2)', '19c.first': '5/6-1/3', '19c.final': '(5/6)a^2+(3/4)a-2-((1/3)a^2+(1/4)a+5)',
  '20b.first': '1-3/8', '20b.final': '25/(1-3/8)', '20c.first': '2+(-5)', '20c.final': '(-2)^3',
};

test('every numerical and algebraic key agrees with an independent prompt calculation', () => {
  const keys = branches.flatMap(b => b.criteria.filter(c => c.mode === 'math').map(c => ({ id: `${b.id}.${c.field}`, key: String(c.expected) })));
  assert.deepEqual(new Set(keys.map(k => k.id)), new Set(Object.keys(calculations)));
  for (const { id, key } of keys) assert.ok(equivalent(key, calculations[id]), `${id}: ${key} does not equal recomputation ${calculations[id]}`);
});

test('all fully numeric equality chains in worked explanations are true', () => {
  let checked = 0;
  for (const branch of branches) for (const line of branch.solution) for (const [i, math] of line.split('|').entries()) {
    if (i % 2 === 0 || !math.includes('=') || /[<>]|\\(?:ne|neq|le|ge|approx)/.test(math)) continue;
    const parts = math.split('=');
    const prose = math.replace(/\\[a-zA-Z]+/g, '');
    if (/[a-zA-Z\u0600-\u06ff]/.test(prose)) continue;
    for (let n = 1; n < parts.length; n++) {
      assert.ok(equivalent(parts[0], parts[n]), `${branch.id}: ${math}`);
      checked++;
    }
  }
  assert.ok(checked >= 65, `Only ${checked} numeric equalities checked`);
});

test('new reciprocal and power-of-root choices have independently recomputed values', () => {
  const reciprocal = branches.find(b => b.id === '15a')!;
  const rootPower = branches.find(b => b.id === '20a')!;
  assert.ok(equivalent(reciprocal.fields[0].options![Number(reciprocal.criteria[0].expected)].replace(/\|/g, ''), '1/((10^{-4})^3)'));
  assert.ok(equivalent(rootPower.fields[0].options![Number(rootPower.criteria[0].expected)].replace(/\|/g, ''), r`(\sqrt{7})^4`));
});