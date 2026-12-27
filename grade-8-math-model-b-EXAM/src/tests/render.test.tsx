import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Cover } from "../pages/Cover";
import { Exam } from "../pages/Exam";
import { Review } from "../pages/Review";
import { Results } from "../pages/Results";
import { Teacher } from "../pages/Teacher";
import { items, TOTAL_MARKS } from "../data/exam";
import { makeResult } from "../lib/grade";
import { buildReport } from "../lib/report";
import { fullAnswers, perfectCriteria } from "./fixtures";

const noop = () => {};

describe("واجهات التطبيق تُرسم دون أخطاء", () => {
  it("غلاف الطالب يعرض المجموع الجديد", () => {
    const html = renderToStaticMarkup(
      <Cover value="" onValue={noop} onSubmit={noop} error="" busy={false} pending={[]} onResend={noop} />,
    );
    expect(html).toContain("اختبار");
    expect(html).toContain("600 درجة");
    expect(html).toContain("ابدأ الاختبار");
  });

  it("شاشة الأسئلة تعرض الرياضيات والاختيارات والتقدم", () => {
    const html = renderToStaticMarkup(
      <Exam name="طالب" answers={fullAnswers()} idx={0} onAnswer={noop} onGo={noop} onReview={noop} />,
    );
    expect(html).toContain(`من ${items.length} سؤالاً`);
    expect(html).toContain("katex");
    expect(html).toContain("choices");
    expect(html).toContain("600");
  });

  it("شاشة المراجعة تعرض حالة الإكمال والتسليم", () => {
    const html = renderToStaticMarkup(
      <Review name="طالب" answers={fullAnswers()} busy={false} onGo={noop} onBack={noop} onSubmit={noop} />,
    );
    expect(html).toContain("مراجعة الإجابات قبل التسليم");
    expect(html).toContain("جميع الأسئلة والجزئيات مكتملة");
    expect(html).toContain("تسليم الاختبار");
  });

  it("النتيجة والتقرير يعرضان 600 والحل والإثراء", () => {
    const answers = fullAnswers();
    const result = makeResult(perfectCriteria(), answers);
    const html = renderToStaticMarkup(
      <Results name="طالب" answers={answers} result={result} onDownload={noop} onHome={noop} sendStatus="success" />,
    );
    expect(html).toContain("نتيجة الاختبار");
    expect(html).toContain("600 / 600");
    expect(html).toContain("ممتاز");
    expect(html).toContain("توزيع العلامات على الأقسام");
    expect(html).toContain("الشرح الإثرائي");
    expect(buildReport("طالب", answers, result)).toContain("600 من 600");
    expect(TOTAL_MARKS).toBe(600);
  });

  it("واجهة المعلم تطلب كلمة المرور أولاً", () => {
    const html = renderToStaticMarkup(<Teacher attempts={[]} onSelect={noop} onBackHome={noop} />);
    expect(html).toContain("منطقة المعلم");
    expect(html).toContain("كلمة المرور");
    expect(html).not.toContain("نتائج الطلاب");
  });
});
