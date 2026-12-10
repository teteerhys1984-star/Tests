import { describe, expect, it, vi } from "vitest";
import { EXAM_ID, PENDING_PREFIX, SHEETS_URL } from "../src/config";
import { retryPending, sendWithRetry, type StorageLike } from "../src/exam/submit";

function memoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return { get length() { return map.size; }, key: i => [...map.keys()][i] ?? null, getItem: k => map.get(k) ?? null, setItem: (k, v) => { map.set(k, v); }, removeItem: k => { map.delete(k); } };
}
const reply = (text: string) => ({ text: async () => text });
const p = { attemptId: "attempt-42", examId: EXAM_ID, token: "test", summary: {}, lessons: [], details: [], reportText: "report" };

describe("Google Sheets delivery contract (Mock Fetch only)", () => {
  it("uses text/plain and retries after two then five seconds; confirms only an accepted receipt", async () => {
    const delays: number[] = []; const headers: unknown[] = []; let calls = 0;
    const fetchImpl = vi.fn(async (url: string, init: RequestInit) => { expect(url).toBe(SHEETS_URL); headers.push(init.headers); calls++; return reply(calls === 1 ? "{}" : '{"ok":true}'); });
    const ok = await sendWithRetry(p, { fetchImpl, storage: memoryStorage(), sleep: async ms => { delays.push(ms); } });
    expect(ok).toBe(true); expect(calls).toBe(2); expect(delays).toEqual([2000]);
    expect(headers[0]).toEqual({ "Content-Type": "text/plain;charset=utf-8" });
  });

  it("stores after three unconfirmed responses, then automatically retries with the same attempt ID", async () => {
    const storage = memoryStorage(); const payloads: string[] = []; const delays: number[] = []; const noReceipt = vi.fn(async (_url: string, init: RequestInit) => { payloads.push(String(init.body)); return reply("{}") as never; });
    const failed = await sendWithRetry(p, { fetchImpl: noReceipt, storage, sleep: async ms => { delays.push(ms); } });
    const key = `${PENDING_PREFIX}${p.attemptId}`;
    expect(failed).toBe(false); expect(noReceipt).toHaveBeenCalledTimes(3); expect(delays).toEqual([2000, 5000]); expect(storage.getItem(key)).toBe(payloads[0]);
    const retryBodies: string[] = [];
    const resent = await retryPending({ storage, fetchImpl: async (_url, init) => { retryBodies.push(String(init.body)); return reply('{"duplicate":true}') as never; }, sleep: async () => {} });
    expect(resent).toBe(1); expect(JSON.parse(retryBodies[0]).attemptId).toBe(p.attemptId); expect(storage.getItem(key)).toBeNull();
  });
});
