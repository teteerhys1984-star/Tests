import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const root = new URL('../src/', import.meta.url);
test('stable exam identity and isolated storage namespace', () => {
  const exam = fs.readFileSync(new URL('data/exam.ts', root), 'utf8');
  const storage = fs.readFileSync(new URL('lib/storage.ts', root), 'utf8');
  assert.match(exam, /Grade 8 English-L1L6-Model-A-FRI1812/);
  assert.match(storage, /grade-8-english-l1l6-model-a-fri1812:v1:/);
});
test('source contains 15 main questions and 45 scored branches; no hint field', () => {
  const exam = fs.readFileSync(new URL('data/exam.ts', root), 'utf8');
  assert.match(exam, /export const TOTAL_MARKS = ALL_BRANCHES\.length \* MARKS_PER_BRANCH/);
  assert.match(exam, /const ORDERED: Question\[\] = \[/);
  assert.equal((exam.match(/^  Q_[A-Z0-9_]+,/gm) ?? []).length, 15);
  assert.doesNotMatch(exam, /\bhints?\s*:/i);
});
