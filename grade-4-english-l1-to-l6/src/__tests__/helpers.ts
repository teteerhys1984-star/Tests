/* Shared jsdom harness for the Grade 4 English L1-6 exam (public/exam.html).
 *
 * Every test runs the real standalone document inside jsdom with local stubs
 * (AudioContext, print, object URLs) and a Mock Fetch — no test ever opens a
 * network connection. Ported from the source folder's functional acceptance
 * suite (4th-Eng-L1-6/scripts/test-exam.mjs) and extended for the platform
 * features added in this app.
 */
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

export const EXAM_HTML = readFileSync(
  new URL("../../public/exam.html", import.meta.url),
  "utf8",
);
export const EXAM_ID = "grade-4-english-l1-to-l6";
export const STATE_KEY = `${EXAM_ID}:state`;
export const ATTEMPTS_KEY = `${EXAM_ID}:attempts`;
export const SOUND_KEY = `${EXAM_ID}:sound`;
export const PENDING_PREFIX = `pending:${EXAM_ID}:`;
export const SHEETS_URL =
  "https://script.google.com/macros/s/AKfycbwqv4hE1AFy73L7MhyhFwXx0nl4QF5-Nme5jvP-ank-BY_LQr91xA8A_IiQqMuTdh8B/exec";
export const SHEETS_TOKEN = "7U25pymFzsSqmt8ejzPOTPTFJmSvj9Rm";

export type FetchCall = { url: string; init: any };
export type FetchImpl = (url: string, init: any) => Promise<{ text(): Promise<string> }>;

/** Default Mock Fetch: instant {"ok":true} acceptance (never touches the network). */
export const okFetch: FetchImpl = () =>
  Promise.resolve({ text: () => Promise.resolve('{"ok":true}') });

export interface DomOptions {
  /** localStorage seed copied into the fresh document before scripts run. */
  seed?: Record<string, string>;
  /** Mock fetch implementation (defaults to instant success). */
  fetchImpl?: FetchImpl;
  /** Overrides for window.__sheetsOverride; `false` leaves production defaults. */
  sheets?: false | { retryDelays?: number[]; timeoutMs?: number };
}

const openWindows: JSDOM[] = [];

/** Close every jsdom opened by makeDom — call from afterEach. */
export function closeAll(): void {
  while (openWindows.length > 0) {
    try {
      openWindows.pop()!.window.close();
    } catch {
      /* already closed */
    }
  }
}

export function makeDom(opts: DomOptions = {}): JSDOM {
  const { seed = {}, fetchImpl = okFetch, sheets } = opts;
  const dom = new JSDOM(EXAM_HTML, {
    url: "http://localhost/",
    runScripts: "dangerously",
    pretendToBeVisual: true,
    beforeParse(window: any) {
      window.__tones = 0;
      window.__printed = 0;
      window.__blobs = [];
      window.scrollTo = () => {};
      window.print = () => {
        window.__printed++;
      };
      window.confirm = () => {
        throw new Error("confirm() must never be called");
      };
      window.alert = () => {
        throw new Error("alert() must never be called");
      };
      window.IntersectionObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
      };
      window.matchMedia =
        window.matchMedia ||
        (() => ({
          matches: false,
          addListener() {},
          removeListener() {},
          addEventListener() {},
          removeEventListener() {},
        }));
      window.AudioContext = class {
        state = "running";
        currentTime = 0;
        destination = {};
        createOscillator() {
          const w = window;
          return {
            type: "",
            frequency: { value: 0 },
            connect() {},
            start() {
              w.__tones++;
            },
            stop() {},
          };
        }
        createGain() {
          return {
            gain: {
              setValueAtTime() {},
              linearRampToValueAtTime() {},
              exponentialRampToValueAtTime() {},
            },
            connect() {},
          };
        }
        resume() {
          return Promise.resolve();
        }
      };
      let n = 0;
      window.URL.createObjectURL = (b: Blob) => {
        window.__blobs.push(b);
        return "blob:mock-" + ++n;
      };
      window.URL.revokeObjectURL = () => {};
      /* Mock Fetch — the ONLY fetch this document ever sees in tests. */
      window.fetch = fetchImpl;
      if (sheets !== false) {
        window.__sheetsOverride = {
          retryDelays: sheets?.retryDelays ?? [0, 0],
          timeoutMs: sheets?.timeoutMs ?? 5000,
        };
      }
      for (const [k, v] of Object.entries(seed)) window.localStorage.setItem(k, v);
    },
  });
  openWindows.push(dom);
  return dom;
}

export const $ = (d: JSDOM, s: string) => d.window.document.querySelector(s);
export const $$ = (d: JSDOM, s: string) => [
  ...d.window.document.querySelectorAll(s),
] as HTMLElement[];
export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function click(d: JSDOM, s: string): HTMLElement {
  const el = $(d, s);
  if (!el) throw new Error(`element missing: ${s}`);
  el.click();
  return el as HTMLElement;
}
export function setInput(d: JSDOM, s: string, v: string): void {
  const el = $(d, s) as HTMLInputElement | null;
  if (!el) throw new Error(`input missing: ${s}`);
  el.value = v;
  el.dispatchEvent(new d.window.Event("input", { bubbles: true }));
}
export function setSelect(d: JSDOM, s: string, v: string): void {
  const el = $(d, s) as HTMLSelectElement | null;
  if (!el) throw new Error(`select missing: ${s}`);
  el.value = v;
  el.dispatchEvent(new d.window.Event("change", { bubbles: true }));
}
export function start(d: JSDOM, name: string): void {
  setInput(d, "#student-name", name);
  click(d, "#start-btn");
}
export function opt(d: JSDOM, q: number, i: string, o: number): void {
  click(d, `[data-action="opt"][data-q="${q}"][data-i="${i}"][data-o="${o}"]`);
}
export function nav(d: JSDOM, q: number): void {
  click(d, `[data-action="nav"][data-q="${q - 1}"]`);
}

/** Poll until `fn` returns truthy or the timeout expires. */
export async function until<T>(
  fn: () => T | null | undefined | false,
  timeoutMs = 5000,
  label = "condition",
): Promise<T> {
  const t0 = Date.now();
  for (;;) {
    const v = fn();
    if (v) return v;
    if (Date.now() - t0 > timeoutMs) throw new Error(`timeout waiting for ${label}`);
    await sleep(10);
  }
}

export function visibleText(d: JSDOM): string {
  const doc = d.window.document;
  const w = doc.createTreeWalker(doc.body, d.window.NodeFilter.SHOW_TEXT);
  let out = "";
  while (w.nextNode()) {
    const t = w.currentNode as Text;
    const p = t.parentElement;
    if (p && (p.tagName === "SCRIPT" || p.tagName === "STYLE")) continue;
    out += t.nodeValue + " ";
  }
  return out;
}

/** Every Arabic text node must sit inside an explicitly marked RTL span. */
export function arabicAudit(d: JSDOM): { count: number; bad: string[] } {
  const doc = d.window.document;
  const w = doc.createTreeWalker(doc.body, d.window.NodeFilter.SHOW_TEXT);
  let count = 0;
  const bad: string[] = [];
  while (w.nextNode()) {
    const t = w.currentNode as Text;
    const p = t.parentElement;
    if (p && (p.tagName === "SCRIPT" || p.tagName === "STYLE")) continue;
    const text = t.nodeValue ?? "";
    if (/[\u0600-\u06FF]/.test(text)) {
      count++;
      if (!p || !p.closest(".arword,[lang='ar']")) bad.push(text.slice(0, 50));
    }
  }
  return { count, bad };
}

/* ---------- correct answer keys (verified against the source data) ---------- */
export const MC: Record<number, Record<string, number>> = {
  1: { a: 0, b: 1, c: 2, d: 1 },
  3: { e: 1, f: 0, g: 3 },
  4: { a: 1, b: 0, c: 3, d: 2 },
  6: { a: 1, b: 0, c: 2, d: 0 },
  7: { a: 0, b: 1, c: 0, d: 1 },
  9: { a: 1, b: 0, c: 0, d: 1 },
  10: { a: 1, b: 1, c: 2, d: 1, e: 2, f: 1 },
};
export const MATCH: Record<number, Record<string, string>> = {
  2: { a: "bedroom", b: "bedroom", c: "kitchen", d: "living room", e: "bathroom" },
  3: { a: "grandfather", b: "sister", c: "brother", d: "daughter" },
};
export const VOCAB: Record<string, string> = {
  v1: "doctor",
  v2: "country",
  v3: "grandmother",
  v4: "blond",
  v5: "brush",
  v6: "quarter past",
  v7: "garden",
  v8: "refrigerator",
  v9: "science",
  v10: "fun",
  v11: "village",
  v12: "river",
};

function solveOrder(d: JSDOM): void {
  const target = [0, 1, 2, 3, 4];
  for (let pos = 0; pos < 5; pos++) {
    for (let guard = 0; guard < 12; guard++) {
      const cards = $$(d, "#orderlist .ocard");
      const texts = cards.map((c) => c.querySelector(".otext")!.textContent);
      const want = (d.window as any).__exam.QS[7].order.activities.find(
        (a: any) => a.id === target[pos],
      ).text;
      const idx = texts.indexOf(want);
      if (idx === pos) break;
      if (idx < pos) throw new Error("order solver could not progress");
      click(d, `#orderlist .ocard[data-idx="${idx}"] [data-action="ord-up"]`);
    }
  }
}

export interface AnswerAllOptions {
  skipQ1d?: boolean;
  skipOrder?: boolean;
  overrides?: { q2e?: string; vocab?: Record<string, string> };
}

/** Answer the whole exam correctly (unless options say otherwise). */
export function answerAll(d: JSDOM, opts: AnswerAllOptions = {}): void {
  const { skipQ1d = false, skipOrder = false, overrides = {} } = opts;
  const mc = (q: number) => {
    nav(d, q);
    for (const [i, o] of Object.entries(MC[q])) {
      if (skipQ1d && q === 1 && i === "d") continue;
      opt(d, q, i, o);
    }
  };
  mc(1);
  nav(d, 2);
  for (const [i, v] of Object.entries(MATCH[2]))
    setSelect(d, `select[data-q="2"][data-i="${i}"]`, v);
  if (overrides.q2e) setSelect(d, 'select[data-q="2"][data-i="e"]', overrides.q2e);
  nav(d, 3);
  for (const [i, v] of Object.entries(MATCH[3]))
    setSelect(d, `select[data-q="3"][data-i="${i}"]`, v);
  for (const [i, o] of Object.entries(MC[3])) opt(d, 3, i, o);
  mc(4);
  nav(d, 5);
  const V = { ...VOCAB, ...(overrides.vocab || {}) };
  for (const [i, v] of Object.entries(V))
    setInput(d, `input[data-q="5"][data-i="${i}"]`, v);
  mc(6);
  mc(7);
  nav(d, 8);
  if (!skipOrder) solveOrder(d);
  mc(9);
  mc(10);
}
