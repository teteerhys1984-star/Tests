import { afterEach, describe, expect, it, vi } from "vitest";
import type { AnswerMap } from "../types";
import { EXAM_ID, EXAM_TITLE } from "../config";
import { QUESTIONS } from "../data/questions";
import { LESSONS } from "../data/lessons";
import { gradeExam } from "../lib/math";
import {
  buildTextReport,
  downloadTextReport,
  plainStudentAnswer,
  richToPlain,
  texToPlain,
} from "../lib/report";
import { getPart } from "../data/questions";

describe("تقرير TXT", () => {
  const answers: AnswerMap = {
    q1a: { kind: "point", x: "-3", y: "2" },
    q1b: { kind: "mcq", value: 3 },
    q2a: { kind: "numeric", value: "1/12" },
    q4a: { kind: "order", value: ["n5", "n1", "z", "p2", "p3"] },
    q4d: { kind: "numeric", value: "0" },
  };
  const result = gradeExam(answers);

  it("texToPlain وrichToPlain يزيلان أوامر LaTeX مع إبقاء الرموز المقروءة", () => {
    expect(texToPlain("\\frac{-21}{126}=-\\frac{1}{6}")).toBe("(-21/126)=-(1/6)");
    expect(texToPlain("24\\,\\mathrm{cm}^2")).toBe("24 cm²");
    expect(texToPlain("120^\\circ")).toBe("120°");
    expect(texToPlain("\\widehat{A}=120^{\\circ}")).toBe("∠A=120°");
    expect(texToPlain("\\mathbb{N}\\subset\\mathbb{Z}\\subset\\mathbb{Q}")).toBe("ℕ⊂ℤ⊂ℚ");
    const plain = richToPlain("الزاويتان \\(l_1\\parallel l_2\\) متوازيتان");
    expect(plain).not.toContain("\\(");
    expect(plain).not.toContain("\\parallel");
    expect(plain).toContain("∥");
  });

  it("plainStudentAnswer يصف كل نوع بلا LaTeX خام", () => {
    const mcq = getPart("q1b")!;
    expect(plainStudentAnswer(mcq, answers.q1b)).toBe("الربع الرابع");
    const order = getPart("q4a")!;
    expect(plainStudentAnswer(order, answers.q4a)).toContain("-5 < -1 < 0 < 2 < 3");
    expect(plainStudentAnswer(getPart("q2b")!, undefined)).toBe("غير مجاب");
  });

  it("يتضمن الهوية والطالبة والعلامة والوحدات الأربع والدروس الـ16 وملاحظة عدم التكرار", () => {
    const text = buildTextReport("سارة أحمد", result, answers, undefined, {
      attemptId: "report-att-1",
      startAt: "2026-12-09T08:00:00.000Z",
      submitAt: "2026-12-09T08:25:00.000Z",
    });
    expect(text).toContain(EXAM_TITLE);
    expect(text).toContain(EXAM_ID);
    expect(text).toContain("report-att-1");
    expect(text).toContain("سارة أحمد");
    expect(text).toContain("توزيع العلامات على الوحدات");
    expect(text).toContain("توزيع العلامات على الدروس");
    expect(text).toContain("دون احتساب مزدوج");
    for (const unit of [1, 2, 3, 4]) expect(text).toContain(`الوحدة ${unit} —`);
    for (const lesson of LESSONS) expect(text).toContain(lesson.title);
    expect(text).toContain("استخدمتِ");
    expect(text).toContain("المهندس سومر شاهين");
    expect(text).toContain("0930215022");
    expect(text).toContain("https://wa.me/963930215022");
    expect(text).not.toContain("\\frac");
    expect(text).not.toContain("\\(");
    expect(text).toContain("\r\n");
  });

  it("يغطي الفروع الـ66 كلها بمفتاحها وخطواتها وتفسيرها", () => {
    const text = buildTextReport("سارة", result, answers);
    for (const q of QUESTIONS) {
      for (const p of q.parts) {
        expect(text, p.id).toContain(richToPlain(p.answerTex));
        expect(text, `${p.id} explanation`).toContain(richToPlain(p.explanation));
        for (const step of p.steps) expect(text, `${p.id} step`).toContain(richToPlain(step));
      }
    }
  });

  it("downloadTextReport ينشئ Blob نصيًا UTF-8 يبدأ بـ BOM وباسم ملف آمن", async () => {
    const create = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:mock-report");
    const revoke = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => undefined);
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);
    let captured: Blob | null = null;
    create.mockImplementation((blob: Blob | MediaSource) => {
      captured = blob as Blob;
      return "blob:mock-report";
    });
    try {
      downloadTextReport("سارة/أحمد", result, answers, undefined, { attemptId: "dl-1" });
      expect(captured).not.toBeNull();
      expect(captured!.type).toBe("text/plain;charset=utf-8");
      const buffer = new Uint8Array(await captured!.arrayBuffer());
      expect([...buffer.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
      const decoded = new TextDecoder("utf-8").decode(buffer);
      expect(decoded).toContain("dl-1");
      expect(click).toHaveBeenCalledOnce();
      expect(revoke).toHaveBeenCalledWith("blob:mock-report");
    } finally {
      create.mockRestore();
      revoke.mockRestore();
      click.mockRestore();
    }
  });
});

afterEach(() => vi.restoreAllMocks());
