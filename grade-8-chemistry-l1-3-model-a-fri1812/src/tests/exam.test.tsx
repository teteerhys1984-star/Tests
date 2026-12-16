import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { getAuditSummary } from "../data/audit";
import { ALL_PARTS, QUESTIONS, TOTAL_MARKS } from "../data/questions";
import { calculateScore, gradeLabel } from "../lib/quiz";
import { buildTextReport } from "../lib/report";
import { ADDED_AT, EXAM_ID, EXAM_TITLE, STORAGE_KEYS, TEACHER_PASSWORD } from "../config";
import type { AnswerMap } from "../types";
import App from "../App";

function setupBrowserMocks() {
  window.scrollTo = vi.fn();
  if (!window.matchMedia) {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
  }
  if (typeof globalThis.IntersectionObserver === "undefined") {
    class MockIntersectionObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    globalThis.IntersectionObserver = MockIntersectionObserver as unknown as typeof IntersectionObserver;
  }
}

describe("Exam integrity, scoring, and content preservation", () => {
  it("passes all 19 built-in audit checks with 12 questions, 36 parts, and 100 marks", () => {
    const audit = getAuditSummary();
    expect(audit.failed).toBe(0);
    expect(audit.passed).toBe(19);
    expect(QUESTIONS).toHaveLength(12);
    expect(ALL_PARTS).toHaveLength(36);
    expect(TOTAL_MARKS).toBe(100);
  });

  it("isolates all storage keys by EXAM_ID and keeps fixed metadata", () => {
    expect(EXAM_ID).toBe("grade-8-chemistry-l1-3-model-a-fri1812");
    expect(EXAM_TITLE).toBe("Grade 8 Chemistry L1-3-Model-A-FRI1812");
    expect(ADDED_AT).toBe("16-12-2026");
    for (const key of Object.values(STORAGE_KEYS)) {
      expect(key).toContain(EXAM_ID);
    }
  });

  it("has zero hints and zero duplicate prompts across all 36 parts", () => {
    const prompts = ALL_PARTS.map((part) => part.prompt.trim());
    expect(new Set(prompts).size).toBe(36);
    for (const part of ALL_PARTS) {
      expect("hint" in part).toBe(false);
      expect(part.prompt).not.toMatch(/\bHint\b|تلميح/i);
    }
  });

  it("applies exact platform gradeLabel thresholds", () => {
    expect(gradeLabel(100)).toBe("ممتاز");
    expect(gradeLabel(95)).toBe("ممتاز");
    expect(gradeLabel(94.9)).toBe("جيد جداً");
    expect(gradeLabel(85)).toBe("جيد جداً");
    expect(gradeLabel(84.9)).toBe("جيد");
    expect(gradeLabel(75)).toBe("جيد");
    expect(gradeLabel(74.9)).toBe("مقبول");
    expect(gradeLabel(65)).toBe("مقبول");
    expect(gradeLabel(64.9)).toBe("ضعيف");
    expect(gradeLabel(50)).toBe("ضعيف");
    expect(gradeLabel(49.9)).toBe("يحتاج إلى دعم");
    expect(gradeLabel(0)).toBe("يحتاج إلى دعم");
  });

  it("calculates full, partial, wrong, and lesson totals accurately", () => {
    const answers: AnswerMap = {};
    for (const part of ALL_PARTS) answers[part.id] = part.correct;
    const perfect = calculateScore(answers);
    expect(perfect.score).toBe(100);
    expect(perfect.percentage).toBe(100);
    expect(perfect.gradeLabel).toBe("ممتاز");
    expect(perfect.fullQuestions).toBe(12);
    expect(perfect.partialQuestions).toBe(0);
    expect(perfect.wrongQuestions).toBe(0);
    expect(perfect.lessons.map((l) => l.max)).toEqual([33, 33, 34]);
    expect(perfect.lessons.map((l) => l.awarded)).toEqual([33, 33, 34]);

    // Check report includes Arabic linguistic fixes and no old typos
    const report = buildTextReport("طالب اختبار", answers, {
      attemptId: "rep-1",
      startAt: new Date("2026-12-16T08:00:00Z"),
      submitAt: new Date("2026-12-16T08:10:00Z"),
      elapsedMs: 600000,
    });
    expect(report).toContain("فيكتسبهما الأكسجين");
    expect(report).toContain("لأن العددين الكتليين مختلفان");
    expect(report).toContain("شحنات الهيدروجين الثلاث");
    expect(report).toContain("تتشارك الذرّتان");
    expect(report).toContain("في الجسيمين");
    expect(report).not.toContain("فيكتسبها الأكسجين");
    expect(report).not.toContain("مختلفين.");
    expect(report).not.toContain("في الجسمين.");
  });
});

describe("End-to-end UI workflow (welcome, persistence, review, results, resend, teacher)", () => {
  beforeEach(() => {
    cleanup();
    setupBrowserMocks();
    localStorage.clear();
    sessionStorage.clear();
    window.location.hash = "";
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok: true, status: 200, text: async () => JSON.stringify({ ok: false }) })),
    );
  });

  it("runs student flow: enters name, saves/restores progress, reviews, submits, shows failed status + resend button", async () => {
    const first = render(<App />);
    const input = screen.getByLabelText("اسم الطالب");
    fireEvent.change(input, { target: { value: "طالب تجريبي" } });
    fireEvent.click(screen.getByRole("button", { name: /ابدأ الاختبار/ }));

    // Answer first subpart of Q1 with B (correct)
    const part1 = screen.getByRole("radiogroup", { name: "خيارات الفرع 1" });
    fireEvent.click(within(part1).getByDisplayValue("B"));

    // Verify localStorage isolation
    const saved = localStorage.getItem(STORAGE_KEYS.session);
    expect(saved).not.toBeNull();
    expect(JSON.parse(saved!).answers["q01-p1"]).toBe("B");

    // Simulate reload
    first.unmount();
    render(<App />);
    expect(screen.getByText("طالب تجريبي")).toBeTruthy();

    // Open Review screen before final submission (no scores/answers leaked)
    fireEvent.click(screen.getByRole("button", { name: /مراجعة وتسليم/ }));
    expect(screen.getByText("مراجعة محايدة قبل التسليم")).toBeTruthy();
    expect(screen.queryByText("التفسير العلمي")).toBeNull();

    // Confirm final submission
    fireEvent.click(screen.getByRole("button", { name: /تأكيد التسليم النهائي/ }));
    expect(await screen.findByText(/نتيجتك يا طالب تجريبي/)).toBeTruthy();
    expect(screen.getByText(/التقدير:/)).toBeTruthy();
    expect(screen.getByText("يحتاج إلى دعم")).toBeTruthy();
    expect(screen.getByRole("img", { name: "العلامة 3 من 100" })).toBeTruthy();

    // Resend button appears when mocked fetch rejects receipt
    const resendBtn = await screen.findByRole("button", { name: /إعادة الإرسال/ }, { timeout: 10000 });
    expect(resendBtn).toBeTruthy();

    const pendingKeys = Object.keys(localStorage).filter((k) => k.startsWith(`pending:${EXAM_ID}:`));
    expect(pendingKeys).toHaveLength(1);
    const originalAttemptId = pendingKeys[0].replace(`pending:${EXAM_ID}:`, "");

    // Now simulate successful resend with same attemptId
    const sentAttemptIds: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body)) as { attemptId: string };
        sentAttemptIds.push(body.attemptId);
        return { ok: true, status: 200, text: async () => JSON.stringify({ ok: true }) };
      }),
    );

    fireEvent.click(resendBtn);
    expect(await screen.findByText(/تم تأكيد استلام النتيجة في سجل المعلم/)).toBeTruthy();
    expect(sentAttemptIds).toEqual([originalAttemptId]);
  }, 15000);

  it("protects teacher workspace with the existing platform password", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /منطقة المعلم/ }));
    const pw = screen.getByLabelText("كلمة المرور");
    fireEvent.change(pw, { target: { value: "wrong" } });
    fireEvent.click(screen.getByRole("button", { name: /دخول منطقة المعلم/ }));
    expect(screen.getByRole("alert").textContent).toContain("كلمة المرور غير صحيحة");

    fireEvent.change(pw, { target: { value: TEACHER_PASSWORD } });
    fireEvent.click(screen.getByRole("button", { name: /دخول منطقة المعلم/ }));
    expect(screen.getByText(/12 سؤالاً رئيسياً · 36 فرعاً · 100 علامة/)).toBeTruthy();
    expect(sessionStorage.getItem(STORAGE_KEYS.teacherSession)).toBe("granted");
  });
});
