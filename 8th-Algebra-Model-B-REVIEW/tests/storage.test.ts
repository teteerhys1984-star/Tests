/**
 * اختبارات التخزين المحلي المعزول (src/storage.ts):
 *   · كل المفاتيح تحمل بادئة EXAM_ID (grade-8-algebra-model-b-review:) فلا تتداخل اختبارات المنصة.
 *   · read/write/remove تعمل مع قيم صحيحة وقيم معطلة دون أن تُلقي خطأً.
 *   · تحميل draft/attempts/result يفلتر القيم غير السليمة.
 *
 * التشغيل (من مجلد الاختبار): npx tsx --test tests/storage.test.ts
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { EXAM_ID } from '../src/config';
import { KEYS, isAttempt, loadAttempts, loadDraft, loadResult, storage } from '../src/storage';
import type { Attempt } from '../src/Results';

class FakeLocalStorage {
  private values = new Map<string, string>();
  get length(): number {
    return this.values.size;
  }
  key(index: number): string | null {
    return [...this.values.keys()][index] ?? null;
  }
  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }
  removeItem(key: string): void {
    this.values.delete(key);
  }
  clear(): void {
    this.values.clear();
  }
}

const PREFIX = EXAM_ID + ':';

test('كل المفاتيح معزولة ببادئة EXAM_ID', () => {
  const ls = new FakeLocalStorage();
  (globalThis as { localStorage?: unknown }).localStorage = ls;

  storage.write(KEYS.draft, { name: 'أ', answers: {} });
  storage.write(KEYS.attempts, []);
  storage.write(KEYS.index, 3);
  const keys = [...Array(ls.length).keys()].map((i) => ls.key(i)!);
  assert.ok(keys.length > 0);
  assert.ok(keys.every((k) => k.startsWith(PREFIX)), `كل المفاتيح تبدأ بـ ${PREFIX}`);
});

test('read/write/remove تُرجع القيم الصحيحة', () => {
  const ls = new FakeLocalStorage();
  (globalThis as { localStorage?: unknown }).localStorage = ls;

  storage.write(KEYS.mute, true);
  assert.equal(storage.read(KEYS.mute, false), true);
  assert.equal(storage.read(KEYS.missing, 'fallback'), 'fallback');

  storage.write(KEYS.index, 7);
  assert.equal(storage.read<number>(KEYS.index, 0), 7);
  storage.remove(KEYS.index);
  assert.equal(storage.read<number>(KEYS.index, 0), 0);
});

test('read تُرجع القيمة الاحتياطية عند تعطّل JSON', () => {
  const ls = new FakeLocalStorage();
  (globalThis as { localStorage?: unknown }).localStorage = ls;
  ls.setItem(PREFIX + KEYS.mute, '{not valid json');
  assert.equal(storage.read(KEYS.mute, false), false);
});

test('write لا تُلقي خطأً عند عدم توفر التخزين', () => {
  (globalThis as { localStorage?: unknown }).localStorage = undefined;
  assert.equal(storage.write(KEYS.draft, { name: 'أ', answers: {} }), false);
  assert.equal(storage.read(KEYS.draft, null), null);
});

test('isAttempt و loadDraft/loadAttempts/loadResult تفلتر القيم غير السليمة', () => {
  const ls = new FakeLocalStorage();
  (globalThis as { localStorage?: unknown }).localStorage = ls;

  assert.equal(isAttempt(null), false);
  assert.equal(isAttempt('x'), false);
  assert.equal(isAttempt({ name: '  ', answers: {} }), false);
  assert.equal(isAttempt({ name: 'أ', answers: [] }), false);
  assert.equal(isAttempt({ name: 'أ', answers: {} }), true);

  const good: Attempt = { name: 'أ', answers: {} };
  ls.setItem(PREFIX + KEYS.draft, JSON.stringify(good));
  ls.setItem(PREFIX + KEYS.result, 'broken');
  ls.setItem(PREFIX + KEYS.attempts, JSON.stringify([good, { name: '', answers: {} }, 5]));

  assert.deepEqual(loadDraft(), good);
  assert.equal(loadResult(), null);
  assert.deepEqual(loadAttempts(), [good]);
});
