import { describe, expect, it, vi } from 'vitest';
import { EXAM, ALL_PARTS, TOTAL_MARKS } from '../src/data/exam';
import { emptyState, evaluate, gradeLabel, modelSub } from '../src/lib/store';
import { lessonTotals } from '../src/lib/lessons';
import { buildPayload, pendingKey, retryPending, sendWithRetry, type StorageLike } from '../src/lib/submit';
import { buildReport } from '../src/lib/store';

class MemoryStorage implements StorageLike {
  values = new Map<string, string>();
  get length() { return this.values.size; }
  key(i: number) { return [...this.values.keys()][i] ?? null; }
  getItem(k: string) { return this.values.get(k) ?? null; }
  setItem(k: string, v: string) { this.values.set(k, v); }
  removeItem(k: string) { this.values.delete(k); }
}

describe('exam content and marking', () => {
  it('preserves all 15 questions, 45 parts, 100 marks and complete model grading', () => {
    expect(EXAM).toHaveLength(15);
    expect(ALL_PARTS).toHaveLength(45);
    expect(TOTAL_MARKS).toBe(100);
    expect(evaluate({ ...modelSub(), name: 'Test' }).total).toBe(TOTAL_MARKS);
    expect(evaluate({ ...emptyState(), override: {} }).total).toBe(0);
    expect(lessonTotals({ ...modelSub(), override: {} }).reduce((s, x) => s + x.max, 0)).toBe(TOTAL_MARKS);
  });
  it('uses all six required threshold boundaries', () => {
    expect([49.99,50,65,75,85,95].map(gradeLabel)).toEqual(['Needs Support — يحتاج إلى دعم','Weak — ضعيف','Acceptable — مقبول','Good — جيد','Very Good — جيد جداً','Excellent — ممتاز']);
  });
});

describe('Sheets contract and retry persistence', () => {
  const meta = { attemptId:'stable-attempt', name:'Mock Student', startAt:1000, submitAt:2000, elapsedSec:1 };
  it('contains the required payload schema and details per part', () => {
    const sub = { ...modelSub(), name:meta.name };
    const payload = buildPayload(sub,meta,buildReport(sub));
    expect(Object.keys(payload)).toEqual(expect.arrayContaining(['token','attemptId','examId','examTitle','studentName','startAt','submitAt','elapsedSec','summary','lessons','details','reportText']));
    expect(Object.keys(payload.summary)).toEqual(expect.arrayContaining(['total','max','percentage','gradeLabel','fullQuestions','partialQuestions','wrongQuestions','correctSubparts','partialSubparts','wrongSubparts','unansweredSubparts']));
    expect(payload.details).toHaveLength(45);
    expect(payload.attemptId).toBe('stable-attempt');
  });
  it('uses Mock Fetch only, text/plain, and stores failed sends under the exam-scoped attempt key', async () => {
    const storage = new MemoryStorage();
    const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
      expect(init.headers).toEqual({ 'Content-Type':'text/plain;charset=utf-8' });
      return { text: async () => JSON.stringify({ ok:false }) };
    });
    const sleep = vi.fn(async () => {});
    const sub = { ...modelSub(), name:meta.name };
    const payload = buildPayload(sub,meta,buildReport(sub));
    expect(await sendWithRetry(payload,{fetchImpl:fetchMock,storage,sleep,timeoutMs:10})).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(sleep.mock.calls.map(x => x[0])).toEqual([2000,5000]);
    expect(storage.getItem(pendingKey(meta.attemptId))).not.toBeNull();
  });
  it('automatically flushes a stored pending payload with the same attemptId', async () => {
    const storage = new MemoryStorage();
    const sub = { ...modelSub(), name:meta.name };
    const payload = buildPayload(sub,meta,buildReport(sub));
    storage.setItem(pendingKey(meta.attemptId),JSON.stringify(payload));
    const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
      const sent = JSON.parse(String(init.body));
      expect(sent.attemptId).toBe(meta.attemptId);
      return { text: async () => JSON.stringify({ ok:true }) };
    });
    expect(await retryPending({fetchImpl:fetchMock,storage,timeoutMs:10})).toBe(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(storage.getItem(pendingKey(meta.attemptId))).toBeNull();
  });

});
