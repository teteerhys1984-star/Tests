import assert from 'node:assert/strict';
import test from 'node:test';
import { createAttempt, isAttempt, loadAttempts, loadDraft, storage } from '../src/storage';

function memoryStorage() {
  const values = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (k: string) => values.get(k) ?? null, setItem: (k: string, v: string) => values.set(k, v), removeItem: (k: string) => values.delete(k) } });
  return values;
}
test('every independent answer and progress restores without timing data', () => {
  const values = memoryStorage();
  const a = { ...createAttempt('  اسم الطالب  '), current: 17, answers: { '1a': { answer: '1' }, '1b': { first: '(-21+10)/36', final: '-11/36', _notes: 'تعليل' }, '8b': { order: ['2', '3'] }, '8c': { match0: '3', match1: '0' } } };
  assert.ok(storage.write('draft', a));
  assert.deepEqual(loadDraft(), a);
  assert.equal(a.name, 'اسم الطالب');
  assert.ok(!/"(?:class|section|studentId|startedAt|endedAt|timestamp|time|elapsed|duration)"/.test([...values.values()].join('')));
  assert.deepEqual(Object.keys(a).sort(), ['answers', 'current', 'id', 'name', 'submitted']);
});
test('malformed or wrong-shape stored data cannot crash startup', () => {
  const values = memoryStorage();
  values.set('grade8-algebra-v1:draft', '{broken');
  values.set('grade8-algebra-v1:attempts', '{}');
  values.set('grade8-algebra-v1:sequence', '"not-a-number"');
  assert.equal(loadDraft(), null);
  assert.deepEqual(loadAttempts(), []);
  assert.equal(createAttempt('طالب').id, 1);
  assert.equal(isAttempt({ id: 1, name: 'طالب', answers: { '1a': { answer: 123 } }, current: 0, submitted: false }), false);
  assert.equal(isAttempt({ id: 1, name: 'طالب', answers: {}, current: 60, submitted: false }), false);
});
test('storage denial is reported and never prevents continuing', () => {
  memoryStorage();
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw new Error('Storage denied'); } });
  assert.equal(storage.read('draft', null), null);
  assert.equal(storage.write('draft', {}), false);
  assert.doesNotThrow(() => createAttempt('طالب'));
  memoryStorage();
});