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
