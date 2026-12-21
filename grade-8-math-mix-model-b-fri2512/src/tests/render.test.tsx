import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Cover } from "../pages/Cover";
import { Exam } from "../pages/Exam";
import { Review } from "../pages/Review";
import { Results } from "../pages/Results";
import { Teacher } from "../pages/Teacher";
import { gradeExam } from "../lib/grade";
import { buildReport } from "../lib/report";
import { fullAnswers } from "./fixtures";

const noop = () => {};

const examHtml = (idx: number, answers = fullAnswers()) =>
  renderToStaticMarkup(
    <Exam name="طالب" answers={answers} idx={idx} busy={false} onAnswer={noop} onGo={noop} onSubmit={noop} />,
  );

describe("واجهات التطبيق تُرسم دون أخطاء", () => {
  it("غلاف الطالب بتصميم المصدر", () => {
    const html = renderToStaticMarkup(
      <Cover value="" onValue={noop} onSubmit={noop} error="" busy={false} pending={[]} onResend={noop} />,
    );
    expect(html).toContain("اختبار الرياضيات");
    expect(html).toContain("100 درجة");
    expect(html).toContain("ابدأ الاختبار");
    expect(html).toContain("جميع الأسئلة والفروع إلزامية");
    expect(html).toContain("اسم الطالب");
    expect(html).toContain('class="welcome"');
  });

  it("شاشة الأسئلة تعرض المعادلة والرسم والاختيارات", () => {
    const html = examHtml(20);
    expect(html).toContain("تمت الإجابة عن 30 من 30");
    expect(html).toContain("katex");
    expect(html).toContain("<svg");
    expect(html).toContain("أثبت أن");
    expect(html).toContain('class="panel"');
  });

  it("الرسم ونص المسألة يظهران فوق الطلب في كل فروع الهندسة (19–30)", () => {
    for (const idx of [18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29]) {
      const html = examHtml(idx, {});
      expect(html).toContain("في الشكل المجاور");
      expect(html).toContain('class="diagram"');
      expect(html.indexOf('class="diagram"')).toBeLessThan(html.indexOf("<h3>"));
    }
    const noFigure = examHtml(6, {});
    expect(noFigure).not.toContain('class="diagram"');
  });

  it("الاختيارات الأربعة تُرسم بأزرار المصدر", () => {
    const html = examHtml(0, {});
    expect((html.match(/<strong>[أبجد]<\/strong>/g) ?? []).length).toBe(4);
    expect(html).toContain('class="options"');
  });

  it("شاشة المراجعة تعرض 30 فرعاً وحالة الإكمال", () => {
    const html = renderToStaticMarkup(
      <Review name="طالب" answers={fullAnswers()} busy={false} onGo={noop} onBack={noop} onSubmit={noop} />,
    );
    expect(html).toContain("مراجعة الإجابات قبل التسليم");
    expect(html).toContain("جميع الأسئلة والفروع مكتملة");
    expect((html.match(/badge-soft full/g) ?? []).length).toBe(30);
    expect(html).toContain("تسليم الاختبار");
    expect(html).toContain("100");
  });

  it("صفحة النتيجة تعرض المجموع والدروس والحل والإجابة النموذجية", () => {
    const answers = fullAnswers();
    const result = gradeExam(answers);
    const html = renderToStaticMarkup(
      <Results name="طالب" answers={answers} result={result} onDownload={noop} onHome={noop} sendStatus="success" />,
    );
    expect(html).toContain("نتيجة الاختبار");
    expect(html).toContain("100 / 100");
    expect(html).toContain("ممتاز");
    expect(html).toContain("توزيع العلامات على الدروس");
    expect(html).toContain("تم تأكيد استلام النتيجة");
    expect(html).toContain("الإجابة الصحيحة");
    // 12 فرعاً هندسياً (g ≥ 6) يعرض كل منها رسمته
    expect((html.match(/class="diagram/g) ?? []).length).toBe(12);
    expect(buildReport("طالب", answers, result)).toContain("100 من 100");
    expect(buildReport("طالب", answers, result)).toContain("توزيع الدروس");
  });

  it("واجهة المعلم تطلب كلمة المرور أولاً", () => {
    const html = renderToStaticMarkup(<Teacher attempts={[]} onSelect={noop} onBackHome={noop} />);
    expect(html).toContain("منطقة المعلم");
    expect(html).toContain("كلمة المرور");
    expect(html).not.toContain("محاولة محفوظة");
  });
});
