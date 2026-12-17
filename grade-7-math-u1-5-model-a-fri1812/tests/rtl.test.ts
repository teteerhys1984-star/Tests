import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Rich } from "../src/components/Tex";
import { BlanksForm } from "../src/components/Blanks";
import { TB } from "../src/data/h";
import { geo } from "../src/lib/match";

function rich(text: string): string {
  return renderToStaticMarkup(createElement(Rich, { text }));
}

describe("RTL: و المفردة (تشبه حرف g بخط Cairo)", () => {
  it("يلتف حول و المفردة بوسم .waw", () => {
    const html = rich("إذا كان $[AC]$ و $[BD]$");
    expect(html).toContain('<span class="waw">و</span>');
    // الو ملتفوف خارج نطاق KaTeX (mathspan)
    const wawPos = html.indexOf('<span class="waw">');
    const mathPos = html.indexOf('class="mathspan');
    expect(wawPos).toBeGreaterThanOrEqual(0);
    expect(mathPos).toBeGreaterThanOrEqual(0);
    expect(wawPos).not.toBe(mathPos);
  });

  it("لا يلتف حول و داخل كلمة", () => {
    expect(rich("والقطعتان المستقيمتان")).not.toContain('class="waw"');
    expect(rich("طول")).not.toContain('class="waw"');
  });

  it("يُطبق في سطر الفراغات نفسه المُصوَّر في بلاغ الخطأ", () => {
    const html = renderToStaticMarkup(
      createElement(BlanksForm, {
        lines: ["إذا كان $[AC]$ و $[BD]$ يتقاطعان في $M$ فإن $MA=$ {{m1}}."],
        blanks: { m1: TB(geo("MC", "CM"), "$MC$", { type: "math" as const, w: 5, m: 0.5 }) },
        value: {},
        onChange: () => {},
      })
    );
    expect(html).toContain('<span class="waw">و</span>');
    expect(html).toContain('dir="rtl"');
    // عزل الرياضيات باقٍ كما هو
    expect(html).toContain('dir="ltr" class="mathspan');
  });

  it("يُطبق عند حدود الفقرة وبعد علامة ترقيم", () => {
    expect(rich("و")).toContain('<span class="waw">و</span>');
    expect(rich("، و")).toContain('<span class="waw">و</span>');
    expect(rich("و ")).toContain('<span class="waw">و</span>');
  });

  it("يُطبق على كل أسطر الفراغات المحتوية على و مفردة في بنك الأسئلة", () => {
    // سطر من q3 يمر عبر Rich كما في BlanksForm
    const line = "القطعتان المستقيمتان $[AB]$ و $[DC]$ متوازيتان.";
    expect(rich(line)).toContain('<span class="waw">و</span>');
  });
});

describe("RTL: المعادلة والفراغ في جزء LTR واحد (يصبح OA= قبل الفراغ لا على يمينه)", () => {
  function lineHtml(line: string): string {
    return renderToStaticMarkup(
      createElement(BlanksForm, {
        lines: [line],
        blanks: { b1: TB(geo("OA′", "OA'", "A′O", "A'O"), "$OA'$", { type: "math" as const, w: 5 }) },
        value: {},
        onChange: () => {},
      })
    );
  }

  it("يجمع المعادلة والفراغ داخل span واحد dir=ltr بالترتيب المعادلة ثم الفراغ", () => {
    const html = lineHtml("إذن $OA=$ {{b1}}");
    const blankIdx = html.indexOf("blank-wrap");
    expect(blankIdx).toBeGreaterThan(0);
    // آخر غلاف dir=ltr قبل الفراغ = الغلاف الجديد الموحّد
    const wrapIdx = html.lastIndexOf('<span dir="ltr">', blankIdx);
    expect(wrapIdx).toBeGreaterThan(0);
    // بين فتح الغلاف وبداية الفراغ: فتحات أكثر من إغلاقات بواحدة واحدة
    // (الواحدة هي وسم <span الموحد الخاص بالفراغ نفسه) → أي أن الفراغ ما زال
    // داخل الغلاف ولم يُغلق الغلاف قبله. لو خرج الفراغ للخارج لظهر إغلاق الغلاف فورًا.
    const between = html.slice(wrapIdx + '<span dir="ltr">'.length, blankIdx);
    const opens = (between.match(/<span/g) || []).length;
    const closes = (before => (before.match(/<\/span>/g) || []).length)(between);
    expect(opens - closes).toBe(1);
    // والرياضيات (mathspan) داخل الغلاف قبل الفراغ
    expect(between.indexOf("mathspan")).toBeGreaterThanOrEqual(0);
    // الغلاف يظهر بعد النص العربي "إذن"
    expect(wrapIdx).toBeGreaterThan(html.indexOf("إذن"));
  });

  it("لا يغيّر الأسطر التي لا يسبق الفراغ فيها معادلة", () => {
    const html = lineHtml("النقاط تقع على {{b1}}");
    expect(html).not.toContain('<span dir="ltr"><span dir="ltr" class="mathspan');
    expect(html).toContain("blank-wrap");
  });
});
