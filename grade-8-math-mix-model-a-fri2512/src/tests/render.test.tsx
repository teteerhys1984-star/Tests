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
    expect(buildReport("طالب", answers, result)).toContain("100 من 100");
  });

  it("واجهة المعلم تطلب كلمة المرور أولاً", () => {
    const html = renderToStaticMarkup(<Teacher attempts={[]} onSelect={noop} onBackHome={noop} />);
    expect(html).toContain("منطقة المعلم");
    expect(html).toContain("كلمة المرور");
    expect(html).not.toContain("نتائج الطلاب");
  });
});
