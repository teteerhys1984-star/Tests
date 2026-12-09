import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import App from "@/App";
import { EXAM_ADDED_AT, EXAM_ID, EXAM_TITLE } from "@/config";
import { DISPLAY_ORDER, QUESTIONS, totalMarks } from "@/data/questions";
import { VALIDATION, VALIDATION_PASSED } from "@/data/validate";
import { gradeExam, type AnswerMap } from "@/lib/scoring";
import { buildReport } from "@/lib/report";
import { LewisCl2Figure } from "@/components/Figures";
import { ResultsScreen } from "@/components/ResultsScreen";

beforeAll(() => {
  window.scrollTo = (() => undefined) as typeof window.scrollTo;
  Element.prototype.scrollIntoView = (() => undefined) as typeof Element.prototype.scrollIntoView;
  window.print = (() => undefined) as typeof window.print;
});

beforeEach(() => {
  window.localStorage.clear();
  // All UI tests use a local Mock Fetch. No real Sheets request is made.
  vi.stubGlobal("fetch", vi.fn(async () => ({ text: async () => JSON.stringify({ ok: true }) })));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function correctAnswers(): AnswerMap {
  const answers: AnswerMap = {};
  for (const question of QUESTIONS) {
    for (const branch of question.branches) {
      if (branch.kind === "mcq") answers[branch.id] = branch.answer;
      else if (branch.kind === "tf") answers[branch.id] = { j: branch.answer, c: branch.correction };
      else if (branch.kind === "number") answers[branch.id] = String(branch.answer);
      else if (branch.kind === "numbers") answers[branch.id] = branch.fields.map((field) => String(field.answer));
      else if (branch.kind === "short") answers[branch.id] = branch.answerText;
      else if (branch.kind === "formula") answers[branch.id] = branch.blanks.map(String);
      else if (branch.kind === "match") answers[branch.id] = branch.items.map((item) => item.answer);
    }
  }
  return answers;
}

function clickButton(label: string, index = 0) {
  const matches = Array.from(document.querySelectorAll("button")).filter((button) => button.textContent?.trim() === label);
  if (!matches[index]) throw new Error(`Button not found: ${label} [${index}]`);
  fireEvent.click(matches[index]);
}

function startExam(name = "طالب اختبار") {
  render(<App />);
  fireEvent.change(screen.getByLabelText("Student Name — اسم الطالب"), { target: { value: name } });
  clickButton("بدء الاختبار");
}

describe("source content and validation", () => {
  it("preserves the ten source questions and their original display order", () => {
    expect(QUESTIONS.map((question) => question.id)).toEqual(["Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Q7", "Q8", "Q9", "Q10"]);
    expect(DISPLAY_ORDER).toEqual(["Q7", "Q3", "Q1", "Q9", "Q5", "Q10", "Q4", "Q6", "Q2", "Q8"]);
    expect(new Set(QUESTIONS.map((question) => question.id)).size).toBe(10);
    expect(QUESTIONS.reduce((count, question) => count + question.branches.length, 0)).toBe(30);
    expect(new Set(QUESTIONS.flatMap((question) => question.branches.map((branch) => branch.id))).size).toBe(30);
    expect(totalMarks()).toBe(100);
  });

  it("assigns every scored branch once across lessons and does not double-count integrated Q10", () => {
    const totals = { 1: { branches: 0, marks: 0 }, 2: { branches: 0, marks: 0 }, 3: { branches: 0, marks: 0 } };
    for (const branch of QUESTIONS.flatMap((question) => question.branches)) {
      totals[branch.lesson].branches += 1;
      totals[branch.lesson].marks += branch.mark;
    }
    expect(totals).toEqual({
      1: { branches: 10, marks: 33 },
      2: { branches: 10, marks: 36 },
      3: { branches: 10, marks: 31 },
    });
    expect(Object.values(totals).reduce((sum, lesson) => sum + lesson.marks, 0)).toBe(100);
    expect(QUESTIONS.find((question) => question.id === "Q10")!.branches.map((branch) => branch.lesson)).toEqual([1, 2, 3]);
  });

  it("has no question hints and retains an explanation for every scored branch", () => {
    const branches = QUESTIONS.flatMap((question) => question.branches);
    expect(branches.every((branch) => !("hint" in branch))).toBe(true);
    expect(branches.every((branch) => "explanation" in branch && branch.explanation.trim().length > 0)).toBe(true);
    expect(VALIDATION_PASSED).toBe(true);
    expect(VALIDATION.filter((check) => !check.ok)).toEqual([]);
  });

  it("keeps four answer options and valid answer indices for each MCQ", () => {
    for (const branch of QUESTIONS.flatMap((question) => question.branches)) {
      if (branch.kind === "mcq") {
        expect(branch.options).toHaveLength(4);
        expect(branch.answer).toBeGreaterThanOrEqual(0);
        expect(branch.answer).toBeLessThan(4);
      }
    }
  });

  it("corrects the Cl₂ Lewis diagram to one shared pair (two electrons)", () => {
    const { container } = render(<LewisCl2Figure />);
    const sharedElectrons = container.querySelectorAll('svg[aria-label="تمثيل لويس لجزيء الكلور"] circle[fill="#E4A64A"]');
    expect(sharedElectrons).toHaveLength(2);
    expect(QUESTIONS.find((question) => question.id === "Q8")!.branches[0].explanation).toContain("زوج إلكتروني مشترك واحد");
    expect(QUESTIONS.find((question) => question.id === "Q4")!.branches[0].explanation).toContain("إلكترونان في N");
  });

  it("uses a unique exam identity and teacher password", () => {
    expect(EXAM_ID).toBe("grade-8-chemistry-l1-3-fri");
    expect(EXAM_TITLE).toBe("Grade 8 Chemistry L1-3-FRI");
    expect(EXAM_ADDED_AT).toBe("09-12-2026");
  });
});

describe("automatic grading and report", () => {
  it("awards 100/100 for the complete source answer key", () => {
    const grade = gradeExam(QUESTIONS, correctAnswers());
    expect(grade.obtained).toBe(100);
    expect(grade.max).toBe(100);
    expect(grade.percent).toBe(100);
    expect(grade.correct).toBe(30);
    expect(grade.unanswered).toBe(0);
  });

  it("awards field-level partial credit without changing the answer key", () => {
    const answers = correctAnswers();
    answers.Q10a = ["13", "10", "0", "0"];
    answers.Q10b = "رابطة مشتركة";
    const grade = gradeExam(QUESTIONS, answers);
    const question10 = grade.questions.find((question) => question.question.id === "Q10")!;
    expect(question10.branches[0].obtained).toBe(2);
    expect(question10.branches[1].obtained).toBe(1);
    expect(grade.partial).toBeGreaterThanOrEqual(2);
  });

  it("creates a UTF-8 report with all questions, branches, correct answers and explanations", () => {
    const grade = gradeExam(QUESTIONS, correctAnswers());
    const report = buildReport("طالب اختبار", grade);
    expect(report).toContain("Grade 8 Chemistry L1-3-FRI");
    expect(report).toContain("العلامة النهائية: 100 من 100");
    expect(report).toContain("الإجابة الصحيحة");
    expect(report).toContain("التفسير العلمي");
    for (let index = 1; index <= 10; index += 1) expect(report).toContain(`السؤال ${index} من 10`);
    for (const branch of QUESTIONS.flatMap((question) => question.branches)) expect(report).toContain(`[${branch.id}]`);
    expect(report).not.toMatch(/إجابة نموذجية قبل التسليم|تلميح/);
  });
});

describe("student workflow", () => {
  it("requires a student name before starting", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "بدء الاختبار" }));
    expect(screen.getByRole("alert").textContent).toMatch(/اسم الطالب/);
  });

  it("saves and restores progress under an EXAM_ID-isolated storage key", () => {
    startExam();
    clickButton("السؤال التالي");
    clickButton("السؤال التالي");
    const storageKey = `${EXAM_ID}.attempt.v1`;
    const raw = window.localStorage.getItem(storageKey);
    expect(raw).toBeTruthy();
    const saved = JSON.parse(raw!);
    expect(saved.name).toBe("طالب اختبار");
    expect(saved.order).toEqual(DISPLAY_ORDER);
    expect(saved.current).toBe(2);
    expect(saved.startedAt).toBeTruthy();
    expect(saved.submitted).toBe(false);

    cleanup();
    render(<App />);
    expect(screen.getAllByText(/Question 03/).length).toBeGreaterThan(0);
    expect(JSON.parse(window.localStorage.getItem(storageKey)!).current).toBe(2);
    expect(window.localStorage.getItem("g8chem.attempt.v1")).toBeNull();
  });

  it("offers a complete pre-submit review without revealing keys or explanations", () => {
    startExam();
    clickButton("مراجعة الإجابات");
    expect(screen.getByText("راجع إجاباتك قبل تأكيد التسليم")).toBeTruthy();
    expect(screen.getAllByText("إجابة الطالب").length).toBeGreaterThan(0);
    expect(document.body.textContent).not.toContain("الإجابة الصحيحة");
    expect(document.body.textContent).not.toContain("التفسير العلمي");
    expect(document.body.textContent).not.toContain("الإجابة النموذجية");
    clickButton("تعديل السؤال");
    expect(Array.from(document.querySelectorAll("button")).some((button) => button.textContent?.trim() === "مراجعة الإجابات")).toBe(true);
  });

  it("grades only after review confirmation, then displays detailed results and a verified send state", async () => {
    startExam();
    clickButton("مراجعة الإجابات");
    expect(screen.queryByText("Final Score")).toBeNull();
    clickButton("تأكيد التسليم والتصحيح");
    expect(screen.getByText("Final Score")).toBeTruthy();
    expect(screen.getAllByText("الإجابة الصحيحة")).toHaveLength(30);
    expect(screen.getAllByText("التفسير العلمي")).toHaveLength(30);
    await waitFor(() => expect(document.querySelector('[data-send-status="success"]')).toBeTruthy());
    expect(document.body.textContent).toContain("أكّد الخادم استلام النتيجة");
    expect(window.localStorage.getItem(`${EXAM_ID}.attempt.v1`)).toBeNull();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("shows an unconfirmed send honestly and offers a resend action", () => {
    const onResend = vi.fn();
    render(
      <ResultsScreen
        name="طالب اختبار"
        grade={gradeExam(QUESTIONS, {})}
        onDownload={vi.fn()}
        onRestart={vi.fn()}
        sendStatus="failed"
        onResend={onResend}
      />,
    );
    expect(document.querySelector('[data-send-status="failed"]')).toBeTruthy();
    expect(document.body.textContent).toContain("لم يصل تأكيد استلام النتيجة");
    expect(document.body.textContent).not.toContain("أكّد الخادم استلام النتيجة");
    clickButton("إعادة إرسال النتيجة");
    expect(onResend).toHaveBeenCalledOnce();
  });

  it("does not display a timer", () => {
    startExam();
    expect(document.body.textContent).not.toMatch(/المؤقّت|الوقت المتبقي|الزمن المنقضي|دقائق|ثوان/);
    expect(document.querySelector("[data-timer]")).toBeNull();
  });
});

describe("teacher gate", () => {
  it("accepts somer173 and rejects a wrong password", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "منطقة المعلم" }));
    fireEvent.change(screen.getByLabelText("كلمة المرور"), { target: { value: "wrong" } });
    fireEvent.click(screen.getByRole("button", { name: "دخول" }));
    expect(screen.getByRole("alert").textContent).toMatch(/غير صحيحة/);
    fireEvent.change(screen.getByLabelText("كلمة المرور"), { target: { value: "somer173" } });
    fireEvent.click(screen.getByRole("button", { name: "دخول" }));
    expect(screen.getByText(/اجتاز بنك الأسئلة/)).toBeTruthy();
  });
});
