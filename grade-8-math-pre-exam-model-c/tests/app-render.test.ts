import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import App from "../src/App";

describe("تشغيل الواجهة (تصيير أولي بلا متصفح)", () => {
  const html = renderToString(createElement(App));

  it("الصفحة الرئيسية تُصيَّر بلا خطأ", () => {
    expect(html.length).toBeGreaterThan(1000);
    expect(html).toContain("الرياضيات");
    expect(html).toContain("الصف الثامن");
    expect(html).toContain("اسم الطالب");
    expect(html).toContain("ابدأ الاختبار");
  });

  it("حقائق الاختبار معروضة: 3 أقسام و36 فرعاً و600 درجة", () => {
    expect(html).toContain("3 أقسام رئيسية");
    expect(html).toMatch(/36(<\!-- -->)? فرعًا/);
    expect(html).toMatch(/600(<\!-- -->)? درجة/);
  });

  it("بوابة المعلم وتذييل المهندس سومر شاهين موجودان", () => {
    expect(html).toContain("منطقة المعلم");
    expect(html).toContain("المهندس سومر شاهين");
    expect(html).toContain("0930215022");
  });

  it("الهيكل العربي RTL محفوظ في المستند المنشور", () => {
    const doc = readFileSync("index.html", "utf8");
    expect(doc).toContain('lang="ar"');
    expect(doc).toContain('dir="rtl"');
    expect(doc).toContain('name="exam-id" content="grade-8-math-pre-exam-model-c"');
  });
});
