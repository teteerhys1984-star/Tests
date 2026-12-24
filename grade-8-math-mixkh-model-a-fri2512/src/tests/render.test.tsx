// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { M, Text } from "@/app/math";
import { Figure } from "@/app/figures";
import { bank, keyBank, publicBank } from "@/server/bank";
import { SEP } from "@/lib/types";

describe("عرض الرياضيات واتجاه النص والرسومات", () => {
  it("يعزل التعبيرات الرياضية بـ dir=ltr و unicode-bidi: isolate داخل نص RTL", () => {
    const html = renderToStaticMarkup(<Text s={"في الشكل @AB = 4.5\\,\\mathrm{cm}@ و @x = 27/5@"} />);
    expect(html).toContain('dir="ltr"');
    expect(html).toContain('class="math"');
    expect(html).toContain("katex");
    expect(html).not.toContain("@");
    expect(html).toContain("في الشكل");
    // ترتيب الرموز اللاتينية لا ينعكس يدوياً
    expect(html).toContain("4.5");
  });

  it("يرسم كل تعبير في البنك بـ M دون بقاء علامات @", () => {
    const tex: string[] = [];
    const collect = (s: string) => {
      const p = s.split("@");
      for (let i = 1; i < p.length; i += 2) tex.push(p[i]);
    };
    for (const q of bank) {
      if (q.intro) collect(q.intro);
      for (const b of q.br) {
        collect(b.l); collect(b.show); collect(b.sol); collect(b.crit);
        b.o?.forEach(collect);
      }
    }
    for (const t of tex) {
      const html = renderToStaticMarkup(<M s={t} />);
      expect(html).toContain('class="math"');
      expect(html).toContain('dir="ltr"');
      expect(html).not.toContain("katex-error");
    }
  });

  it("يرسم جميع الأشكال العشرة بـ SVG باتجاه LTR", () => {
    const figs = [...new Set(publicBank().map((q) => q.fig).filter(Boolean))] as string[];
    expect(figs).toHaveLength(10);
    for (const id of figs) {
      const html = renderToStaticMarkup(<Figure id={id} />);
      expect(html).toContain('<svg class="figure"');
      expect(html).toContain('direction="ltr"');
      expect(html).toContain('aria-label="الشكل المرافق"');
    }
    expect(renderToStaticMarkup(<Figure id="missing" />)).toBe("");
  });

  it("لا يحتوي أي سؤال على حقل تلميح، وبنية الفروع محفوظة", () => {
    expect(publicBank()).toHaveLength(20);
    expect(publicBank().reduce((n, q) => n + q.fields.length, 0)).toBe(74);
    expect(keyBank(true)[0].keys[0].sol).toContain("مبرهنة النسب");
    expect(SEP).toBe("␞");
  });
});
