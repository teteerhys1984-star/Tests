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

describe("واجهات التطبيق تُرسم دون أخطاء", () => {
  it("غلاف الطالب", () => {
    const html = renderToStaticMarkup(
      <Cover value="" onValue={noop} onSubmit={noop} error="" busy={false} pending={[]} onResend={noop} />,
    );
    expect(html).toContain("اختبار");
    expect(html).toContain("100 درجة");
    expect(html).toContain("ابدأ الاختبار");
  });

  it("شاشة الأسئلة تعرض المعادلة والرسم والاختيارات", () => {
    const html = renderToStaticMarkup(
      <Exam name="طالب" answers={fullAnswers()} idx={20} onAnswer={noop} onGo={noop} onReview={noop} />,
    );
    expect(html).toContain("تمت الإجابة عن 31 من 31");
    expect(html).toContain("katex");
    expect(html).toContain("<svg");
    expect(html).toContain("أثبت أن");
  });

  it("كل فرع هندسي يعرض نص المسألة والرسم فوق الطلب (لا عند أول فرع فقط)", () => {
    // n=22 فرع ثانٍ من السؤال الهندسي g=7، و n=31 الفرع الأخير من g=9
    for (const idx of [20, 21, 22, 27, 28, 29, 30]) {
      const html = renderToStaticMarkup(
        <Exam name="طالب" answers={{}} idx={idx} onAnswer={noop} onGo={noop} onReview={noop} />,
      );
      expect(html).toContain("في الشكل المجاور");
      expect(html).toContain('class="figure"');
      expect(html).toContain("<svg");
      expect(html.indexOf("class=\"figure\"")).toBeLessThan(html.indexOf("<h3>"));
    }
    // أسئلة بلا رسمة لا تعرض شكلاً
    const noFigure = renderToStaticMarkup(
      <Exam name="طالب" answers={{}} idx={6} onAnswer={noop} onGo={noop} onReview={noop} />,
    );
    expect(noFigure).not.toContain('class="figure"');
  });

  it("شاشة المراجعة تعرض 31 سؤالاً وحالة الإكمال", () => {
    const html = renderToStaticMarkup(
      <Review name="طالب" answers={fullAnswers()} busy={false} onGo={noop} onBack={noop} onSubmit={noop} />,
    );
    expect(html).toContain("مراجعة الإجابات قبل التسليم");
    expect(html).toContain("جميع الأسئلة والفروع مكتملة");
    expect((html.match(/badge-soft full/g) ?? []).length).toBe(31);
    expect(html).toContain("تسليم الاختبار");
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
    // 13 فرعاً هندسياً (g ≥ 6) كل واحد يعرض رسمته ونص مسألته
    expect((html.match(/class="figure/g) ?? []).length).toBe(13);
    expect(buildReport("طالب", answers, result)).toContain("100 من 100");
  });

  it("واجهة المعلم تطلب كلمة المرور أولاً", () => {
    const html = renderToStaticMarkup(<Teacher attempts={[]} onSelect={noop} onBackHome={noop} />);
    expect(html).toContain("منطقة المعلم");
    expect(html).toContain("كلمة المرور");
    expect(html).not.toContain("نتائج الطلاب");
  });
});
