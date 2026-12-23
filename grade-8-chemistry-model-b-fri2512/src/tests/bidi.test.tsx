import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RichText } from "@/lib/sci";
import { QUESTIONS } from "@/data/quiz";

describe("اتجاه الصيغ الكيميائية LTR داخل النص العربي RTL", () => {
  it("كل صيغة #…# تصبح عنصراً معزول الاتجاه .sci ولا يبقى رمز خام", () => {
    const html = renderToStaticMarkup(<RichText text="عدد ذرّات الأكسجين في #Al_2(SO_4)_3# يساوي 12" />);
    expect(html).toContain('class="sci"');
    expect(html).not.toContain("#Al_2");
    expect(html).not.toContain("katex-error");
  });

  it("الترتيب المنطقي للرموز والأرقام السفلية محفوظ في كل صيغ الأسئلة", () => {
    for (const q of QUESTIONS) {
      for (const part of q.parts) {
        const html = renderToStaticMarkup(<RichText text={part.prompt} />);
        expect(html, part.id).not.toMatch(/#[^#\n]+#|@[^@\n]+@/);
      }
    }
  });

  it("المعادلة الرياضية @…@ معزولة أيضاً", () => {
    const html = renderToStaticMarkup(<RichText text="القانون @y = 2(n)^2@" />);
    expect(html).toContain('class="sci"');
    expect(html).not.toContain("@y");
  });
});
