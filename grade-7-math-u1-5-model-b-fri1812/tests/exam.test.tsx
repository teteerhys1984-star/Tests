import { expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import exam from "../src/content/exam.json";
import type { ExamData } from "../src/lib/exam-types";
import { ProofLine } from "../src/components/ProofLine";
import { MathText } from "../src/components/MathText";
import { gradePart, gradeAttempt } from "../src/lib/grading";
import {
  buildPayload,
  sendWithRetry,
  retryPending,
  pendingKey,
  ATTEMPT_TIMEOUT_MS,
} from "../src/lib/submit";
const { questions } = exam as ExamData;
const parts = questions.flatMap((q) => q.parts);
const part = (id: string) => parts.find((p) => p.id === id)!;
const slots = parts.flatMap((p) => p.proofSlots ?? []);

it("checks every marked expression and all unmarked mixed fields", () => {
  let marked = 0,
    raw = 0;
  JSON.stringify(questions, (key, v) => {
    if (["accepted", "matches", "sourceDrawing"].includes(key)) return;
    if (typeof v === "string" && /[\u0600-\u06ff]|\\\(/.test(v)) {
      const html = renderToStaticMarkup(<MathText>{v}</MathText>);
      expect(html).not.toContain("math-invalid");
      const count = v.match(/\\\(/g)?.length ?? 0;
      expect(html.match(/class="math-run" dir="ltr"/g)?.length ?? 0).toBe(
        count,
      );
      marked += count;
      raw += html.match(/<bdi dir="ltr">/g)?.length ?? 0;
      const plain = renderToStaticMarkup(
        <MathText>{v.replace(/\\\(.*?\\\)/g, "")}</MathText>,
      );
      expect(
        plain.replace(/<bdi.*?<\/bdi>/g, "").replace(/<[^>]+>/g, ""),
      ).not.toMatch(/[A-Za-z0-9]/);
    }
    return v;
  });
  expect(raw).toBe(108);
  expect(marked).toBe(209);
});
it("checks all ten slots and groups only the two equations", () => {
  expect(slots).toHaveLength(10);
  const lines = slots.map((slot) =>
    renderToStaticMarkup(
      <ProofLine slot={slot}>
        <input />
      </ProofLine>,
    ),
  );
  expect(lines.filter((h) => h.includes("proof-expression"))).toHaveLength(2);
  for (const unit of ["cm", "m", "mm", "km", "cm²", "m²"]) {
    const html = renderToStaticMarkup(
      <ProofLine slot={{ ...slots[2], after: ` ${unit}.` }}>
        <input />
      </ProofLine>,
    );
    expect(html).toMatch(/proof-expression" dir="ltr">.*AM=.*<input\/>/);
    expect(html).toContain(`<input/> ${unit}</bdi>`);
  }
});
it("accepts all source math variants and awarded partial work", () => {
  for (const p of parts)
    for (const final of p.accepted ?? [])
      expect(gradePart(p, { final }).earned, final).toBe(p.maxScore);
  for (const [id, final] of [
    ["q14b", "-10/24"],
    ["q08a", "٣٦ cm²"],
    ["q04a", "7+4*x"],
    ["q03b", "(-10/2,0)"],
  ])
    expect(gradePart(part(id), { final }).status).toBe("correct");
  expect(gradePart(part("q08a"), { final: "36 cm" }).earned).toBe(2);
  expect(gradePart(part("q12b"), { final: "x=50" }).earned).toBe(0);
  expect(gradePart(part("q12b"), { steps: ["3x=15"] }).status).toBe("partial");
});
it("preserves payload, timeouts, backoff, pending key and attempt ID with mock fetch", async () => {
  const answers = { q05b: { proof: { halfAC: "MC" } } };
  const payload = buildPayload({
    id: "abc",
    studentName: "Test",
    startAt: "2026-12-17T12:00:00Z",
    submitAt: "2026-12-17T12:01:00Z",
    answers,
    currentQuestion: 0,
    submitted: true,
    result: gradeAttempt(questions, { answers }),
  });
  expect(payload.summary).toMatchObject({
    max: 100,
    total: 0.6,
    partialQuestions: 1,
    unansweredSubparts: 44,
  });
  expect(payload.elapsedSec).toBe(60);
  expect(payload.details).toHaveLength(45);
  expect(payload.reportText).toContain("\u2066AM= MC\u2069");
  const map = new Map<string, string>();
  const storage = {
    get length() {
      return map.size;
    },
    key: (i: number) => [...map.keys()][i],
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => map.set(k, v),
    removeItem: (k: string) => map.delete(k),
  };
  const sleep = vi.fn(async () => {}),
    fetchImpl = vi.fn(async () => ({ text: async () => '{"ok":false}' }));
  expect(ATTEMPT_TIMEOUT_MS).toBe(30000);
  expect(await sendWithRetry(payload, { storage, sleep, fetchImpl })).toBe(
    false,
  );
  expect(sleep.mock.calls).toEqual([[2000], [5000]]);
  expect(fetchImpl).toHaveBeenCalledTimes(3);
  expect(map.has(pendingKey("abc"))).toBe(true);
  fetchImpl.mockResolvedValue({ text: async () => '{"ok":true}' });
  expect(await retryPending({ storage, fetchImpl })).toBe(1);
  expect(fetchImpl).toHaveBeenLastCalledWith(
    expect.any(String),
    expect.objectContaining({
      body: JSON.stringify(payload),
      headers: { "Content-Type": "text/plain;charset=utf-8" },
    }),
  );
  expect(map.size).toBe(0);
});
