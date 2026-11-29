import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import App from "../App";
import { ATTEMPT_KEY, EXAM_ID, EXAM_TITLE } from "../config";
import { allCorrectAnswers } from "./testUtils";
import { newAttempt, saveAttempt } from "./storage";
import { pendingKey, type FetchLike, type SubmissionPayload } from "./submit";

let origFetch: typeof globalThis.fetch;

beforeEach(() => {
  localStorage.clear();
  window.location.hash = "";
  origFetch = globalThis.fetch;
  globalThis.fetch = (() => Promise.reject(new Error("Real fetch blocked in tests"))) as typeof fetch;
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  window.location.hash = "";
  globalThis.fetch = origFetch;
});

describe("End-to-end interactive student and teacher workflow", () => {
  it("supports starting, auto-saving, restoring on refresh, pre-submit review jumping, incomplete confirmation, Sheets retry, and TXT download", async () => {
    const calls: SubmissionPayload[] = [];
    let shouldSucceed = false;
    const mockFetch: FetchLike = async (_url, init) => {
      calls.push(JSON.parse(String(init.body)) as SubmissionPayload);
      if (!shouldSucceed) throw new TypeError("Offline");
      return { text: async () => JSON.stringify({ ok: true }) };
    };
    const sendOptions = { fetchImpl: mockFetch, sleep: async () => {} };

    const { unmount } = render(<App sendOptions={sendOptions} />);

    // 1. Start screen renders exact required title
    expect(screen.getByRole("heading", { name: EXAM_TITLE })).toBeTruthy();
    fireEvent.change(screen.getByLabelText(/Your name/i), { target: { value: "Khalil Ali" } });
    fireEvent.click(screen.getByRole("button", { name: "Start Exam" }));

    // 2. Answer Q1a on Question 1 and check auto-save in isolated localStorage key
    expect(screen.getByText(/Question 1 of 12/i)).toBeTruthy();
    const q1aGroup = screen.getByRole("radiogroup", { name: "Choices for question q1a" });
    fireEvent.click(within(q1aGroup).getByRole("radio", { name: "Khalil" }));
    expect(screen.getByText("1 / 92 answered")).toBeTruthy();

    const rawSaved = localStorage.getItem(ATTEMPT_KEY);
    expect(rawSaved).toBeTruthy();
    const savedAttempt = JSON.parse(rawSaved!);
    expect(savedAttempt.name).toBe("Khalil Ali");
    expect(savedAttempt.answers.q1a).toBe("Khalil");

    // 3. Simulate browser refresh: unmount and mount a fresh <App />
    unmount();
    render(<App sendOptions={sendOptions} />);
    expect(screen.getByText("Khalil Ali")).toBeTruthy();
    expect(screen.getByText("1 / 92 answered")).toBeTruthy();

    // 4. Open Pre-Submit Review Screen, inspect answered/unanswered counts, and jump directly to Q10c
    fireEvent.click(screen.getByRole("button", { name: "Review" }));
    expect(screen.getByRole("heading", { name: "Review Your Answers" })).toBeTruthy();
    expect(screen.getByText("1 answered")).toBeTruthy();
    expect(screen.getByText("91 unanswered")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /Jump to question 10 branch c/i }));
    expect(screen.getByText(/Question 10 of 12/i)).toBeTruthy();
    const q10cInput = screen.getByLabelText("Your answer for q10c") as HTMLInputElement;
    expect(document.activeElement).toBe(q10cInput);
    fireEvent.change(q10cInput, { target: { value: "tomatoes" } });
    expect(screen.getByText("2 / 92 answered")).toBeTruthy();

    // 5. Attempt to submit incomplete exam -> confirmation dialog appears
    fireEvent.click(screen.getByRole("button", { name: "Submit Exam" }));
    const dialog = screen.getByRole("alertdialog");
    expect(within(dialog).getByText(/Your exam is not complete yet!/i)).toBeTruthy();
    expect(within(dialog).getByText(/90/)).toBeTruthy();

    // Dismiss first, then submit incomplete exam explicitly
    fireEvent.click(within(dialog).getByRole("button", { name: "Keep Answering" }));
    expect(screen.queryByRole("alertdialog")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Submit Exam" }));
    fireEvent.click(screen.getByRole("button", { name: "Yes, Submit Incomplete Exam" }));

    // 6. Results screen appears immediately even though Sheets mock fetch failed
    expect(screen.getByText("Student: Khalil Ali")).toBeTruthy();
    expect(screen.getByLabelText("2 out of 100")).toBeTruthy();
    expect(screen.getByText("Unanswered")).toBeTruthy();

    await waitFor(() => {
      expect(screen.getByRole("status").getAttribute("data-send-status")).toBe("failed");
    });
    // 3 retry attempts were made with the same attemptId, and pending key was stored
    expect(calls).toHaveLength(3);
    const firstAttemptId = calls[0].attemptId;
    expect(calls.every((c) => c.attemptId === firstAttemptId)).toBe(true);
    expect(calls[0].examId).toBe(EXAM_ID);
    expect(localStorage.getItem(pendingKey(firstAttemptId))).toBeTruthy();

    // 7. Download TXT report works even while Sheets failed
    const origCreate = URL.createObjectURL;
    const origRevoke = URL.revokeObjectURL;
    let downloadedBlob: Blob | null = null;
    URL.createObjectURL = (b: Blob | MediaSource) => {
      if (b instanceof Blob) downloadedBlob = b;
      return "blob:workflow-report";
    };
    URL.revokeObjectURL = () => {};
    try {
      fireEvent.click(screen.getByRole("button", { name: "Download Report (TXT)" }));
      expect(downloadedBlob).not.toBeNull();
    } finally {
      URL.createObjectURL = origCreate;
      URL.revokeObjectURL = origRevoke;
    }

    // 8. Retry Sending succeeds with the exact same attemptId and clears pending storage
    shouldSucceed = true;
    fireEvent.click(screen.getByRole("button", { name: "Retry Sending" }));
    await waitFor(() => {
      expect(screen.getByRole("status").getAttribute("data-send-status")).toBe("success");
    });
    expect(calls).toHaveLength(4);
    expect(calls[3].attemptId).toBe(firstAttemptId);
    expect(localStorage.getItem(pendingKey(firstAttemptId))).toBeNull();
  });

  it("submits immediately with no confirmation dialog when all 92 branches are complete", async () => {
    const completeAttempt = {
      ...newAttempt("Sara Ahmad", Date.now() - 120_000, "attempt-complete-100"),
      answers: allCorrectAnswers(),
    };
    saveAttempt(completeAttempt);

    const mockFetch: FetchLike = async () => ({ text: async () => JSON.stringify({ ok: true }) });
    render(<App sendOptions={{ fetchImpl: mockFetch, sleep: async () => {} }} />);

    expect(screen.getByText("92 / 92 answered")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Submit Exam" }));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(screen.getByLabelText("100 out of 100")).toBeTruthy();

    await waitFor(() => {
      expect(screen.getByRole("status").getAttribute("data-send-status")).toBe("success");
    });
  });

  it("protects the Teacher Area with password somer173 and displays answer key and lesson marks", () => {
    window.location.hash = "#teacher";
    render(<App sendOptions={{ fetchImpl: async () => ({ text: async () => "{}" }) }} />);

    expect(screen.getByRole("heading", { name: "Teacher Area" })).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "wrongpass" } });
    fireEvent.click(screen.getByRole("button", { name: "Open Answer Key" }));
    expect(screen.getByRole("alert").textContent).toMatch(/not correct/i);

    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "somer173" } });
    fireEvent.click(screen.getByRole("button", { name: "Open Answer Key" }));

    expect(screen.getByRole("heading", { name: "Teacher Answer Key" })).toBeTruthy();
    expect(screen.getByText(/Total: 100 marks/i)).toBeTruthy();
    expect(screen.getByText(/Lesson 1: Sentence Structure/i)).toBeTruthy();
    expect(screen.getByText(/Lesson 18: Singular and Plural/i)).toBeTruthy();
  });

  it("retries pending Google Sheets submissions automatically when the exam opens", async () => {
    const pendingPayload = {
      token: "old",
      attemptId: "pending-from-earlier-visit",
      examId: EXAM_ID,
      examTitle: EXAM_TITLE,
      studentName: "Adam",
      startAt: "2026-11-29T08:00:00.000Z",
      submitAt: "2026-11-29T08:10:00.000Z",
      elapsedSec: 600,
      summary: {
        total: 100,
        max: 100,
        percentage: 100,
        gradeLabel: "ممتاز",
        fullQuestions: 12,
        partialQuestions: 0,
        wrongQuestions: 0,
        correctSubparts: 92,
        partialSubparts: 0,
        wrongSubparts: 0,
        unansweredSubparts: 0,
      },
      lessons: [],
      details: [],
      reportText: "Report",
    } satisfies SubmissionPayload;

    localStorage.setItem(pendingKey(pendingPayload.attemptId), JSON.stringify(pendingPayload));

    const flushed: SubmissionPayload[] = [];
    const mockFetch: FetchLike = async (_url, init) => {
      flushed.push(JSON.parse(String(init.body)) as SubmissionPayload);
      return { text: async () => JSON.stringify({ ok: true }) };
    };

    render(<App sendOptions={{ fetchImpl: mockFetch, sleep: async () => {} }} />);

    await waitFor(() => {
      expect(flushed).toHaveLength(1);
      expect(localStorage.getItem(pendingKey(pendingPayload.attemptId))).toBeNull();
    });
    expect(flushed[0].attemptId).toBe("pending-from-earlier-visit");
  });

  it("supports word-order tiles, multi-select partial credit, review unanswered filter, and starting a new attempt", async () => {
    const mockFetch: FetchLike = async () => ({ text: async () => JSON.stringify({ ok: true }) });
    render(<App sendOptions={{ fetchImpl: mockFetch, sleep: async () => {} }} />);

    fireEvent.change(screen.getByLabelText(/Your name/i), { target: { value: "Mia" } });
    fireEvent.click(screen.getByRole("button", { name: "Start Exam" }));

    // Jump to Question 2 via question map and build sentence q2a ("They play football.")
    fireEvent.click(screen.getByRole("button", { name: /^Question 2,/i }));
    expect(screen.getByText(/Question 2 of 12/i)).toBeTruthy();
    const q2aItem = document.getElementById("part-q2a")!;
    fireEvent.click(within(q2aItem).getByRole("button", { name: "They" }));
    fireEvent.click(within(q2aItem).getByRole("button", { name: "play" }));
    fireEvent.click(within(q2aItem).getByRole("button", { name: "football" }));
    expect(screen.getByText("1 / 92 answered")).toBeTruthy();

    // Jump to Question 6 and select 2 of 3 nouns in q6a (earns 1/2 partial credit)
    fireEvent.click(screen.getByRole("button", { name: /^Question 6,/i }));
    const q6aItem = document.getElementById("part-q6a")!;
    fireEvent.click(within(q6aItem).getByRole("button", { name: "teacher" }));
    fireEvent.click(within(q6aItem).getByRole("button", { name: "school" }));
    expect(screen.getByText("2 / 92 answered")).toBeTruthy();

    // Open Review, toggle "Show unanswered only", then submit incomplete
    fireEvent.click(screen.getByRole("button", { name: "Review" }));
    fireEvent.click(screen.getByRole("button", { name: "Show unanswered only" }));
    expect(screen.getByRole("button", { name: "Showing unanswered only" })).toBeTruthy();
    fireEvent.click(screen.getAllByRole("button", { name: "Submit Exam" })[0]);
    fireEvent.click(screen.getByRole("button", { name: "Yes, Submit Incomplete Exam" }));

    // Score = 2 (q2a) + 1 (q6a partial) = 3 / 100
    expect(screen.getByLabelText("3 out of 100")).toBeTruthy();
    expect(screen.getByText("Partly correct: 1 / 2")).toBeTruthy();

    // Start a New Attempt returns cleanly to StartScreen
    fireEvent.click(screen.getByRole("button", { name: "Start a New Attempt" }));
    expect(screen.getByRole("button", { name: "Start Exam" })).toBeTruthy();
  });
});
