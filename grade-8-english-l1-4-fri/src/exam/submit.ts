import { PENDING_PREFIX, SHEETS_TOKEN, SHEETS_URL } from "../config";

export type SheetsPayload = Record<string, unknown> & { attemptId: string; token?: string };
export type SheetsFetch = (url: string, init: RequestInit) => Promise<Pick<Response, "text">>;
export type StorageLike = Pick<Storage, "length" | "key" | "getItem" | "setItem" | "removeItem">;
export interface SubmitOptions {
  fetchImpl?: SheetsFetch;
  storage?: StorageLike | null;
  sleep?: (ms: number) => Promise<void>;
  timeoutMs?: number;
}
export const RETRY_DELAYS_MS = [2000, 5000] as const;
export const ATTEMPT_TIMEOUT_MS = 30_000;
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
function getStorage(opts: SubmitOptions): StorageLike | null {
  if (opts.storage !== undefined) return opts.storage;
  try { return typeof window === "undefined" ? null : window.localStorage; } catch { return null; }
}
function keyFor(attemptId: string) { return `${PENDING_PREFIX}${attemptId}`; }
function isConfirmed(value: unknown) {
  return typeof value === "object" && value !== null && ((value as {ok?: unknown}).ok === true || (value as {duplicate?: unknown}).duplicate === true);
}
async function once(body: string, opts: SubmitOptions): Promise<boolean> {
  const abort = typeof AbortController === "function" ? new AbortController() : null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const fetcher = opts.fetchImpl ?? ((url, init) => fetch(url, init));
    const request = fetcher(SHEETS_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body, redirect: "follow", ...(abort ? { signal: abort.signal } : {}) }).then(r => r.text());
    request.catch(() => {});
    const timeout = new Promise<never>((_, reject) => { timer = setTimeout(() => { abort?.abort(); reject(new Error("timeout")); }, opts.timeoutMs ?? ATTEMPT_TIMEOUT_MS); });
    return isConfirmed(JSON.parse(await Promise.race([request, timeout])));
  } catch { return false; } finally { if (timer) clearTimeout(timer); }
}
async function deliver(body: string, opts: SubmitOptions) {
  for (let i = 0; i < 3; i++) {
    if (i) await (opts.sleep ?? sleep)(RETRY_DELAYS_MS[i - 1]);
    if (await once(body, opts)) return true;
  }
  return false;
}
/** Sends exactly the given attempt; a failure is persisted under pending:<EXAM_ID>:<attemptId>. */
export async function sendWithRetry(payload: SheetsPayload, opts: SubmitOptions = {}): Promise<boolean> {
  const storage = getStorage(opts); const key = keyFor(payload.attemptId); const body = JSON.stringify(payload);
  const ok = await deliver(body, opts);
  try { if (ok) storage?.removeItem(key); else storage?.setItem(key, body); } catch { /* unavailable/full storage */ }
  return ok;
}
/** Resends this exam's pending attempts when the app opens; attempt IDs remain unchanged. */
export async function retryPending(opts: SubmitOptions = {}): Promise<number> {
  const storage = getStorage(opts); if (!storage) return 0;
  const keys: string[] = [];
  try { for (let i = 0; i < storage.length; i++) { const key = storage.key(i); if (key?.startsWith(PENDING_PREFIX)) keys.push(key); } } catch { return 0; }
  let sent = 0;
  for (const key of keys) {
    try {
      const saved = storage.getItem(key); if (!saved) continue;
      const payload = JSON.parse(saved) as SheetsPayload;
      if (!payload || typeof payload !== "object" || typeof payload.attemptId !== "string") continue;
      if (await sendWithRetry({ ...payload, token: SHEETS_TOKEN }, opts)) sent++;
    } catch { /* retain malformed/unreachable items for later inspection */ }
  }
  return sent;
}
