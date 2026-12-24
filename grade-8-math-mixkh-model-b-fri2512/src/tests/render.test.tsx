// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MathText, Text } from "@/app/math";
import { Figure } from "@/app/figures";
import { questions } from "@/lib/exam";
import { SEP } from "@/lib/exam";

describe("عرض الرياضيات واتجاه النص والرسومات", () => {
  it("يعزل التعبيرات الرياضية بـ dir=ltr و unicode-bidi: isolate داخل نص RTL", () => {
    const html = renderToStaticMarkup(<Text s={"الطول @AB=6\\ \\mathrm{cm}@ و @x=5@"} />);
    expect(html).toContain('dir="ltr"');
    expect(html).toContain('class="math"');
    expect(html).toContain("katex");
    expect(html).not.toContain("@");
    expect(html).toContain("الطول");
  });

  it("يرسم كل تعبير في الأسئلة بـ MathText دون خطل KaTeX ودون بقاء @", () => {
    const tex: string[] = [];
    const collect = (s: string) => {
      const p = s.split("@");
      for (let i = 1; i < p.length; i += 2) tex.push(p[i]);
    };
    for (const q of questions) {
      collect(q.intro);
      for (const p of q.parts) {
        collect(p.prompt);
        p.options?.forEach(collect);
      }
    }
    expect(tex.length).toBeGreaterThan(80);
    for (const t of tex) {
      const html = renderToStaticMarkup(<MathText tex={t} />);
      expect(html).toContain('class="math"');
      expect(html).toContain('dir="ltr"');
      expect(html).not.toContain("katex-error");
    }
  });

  it("يرسم جميع الأشكال العشرة بـ SVG باتجاه LTR", () => {
    const figs = [...new Set(questions.map((q) => q.fig).filter(Boolean))] as string[];
    expect(figs).toHaveLength(10);
    for (const id of figs) {
      const html = renderToStaticMarkup(<Figure id={id} />);
      expect(html).toContain('<svg class="figure"');
      expect(html).toContain('direction="ltr"');
      expect(html).toContain('aria-label="الشكل المرافق"');
    }
    expect(renderToStaticMarkup(<Figure id="missing" />)).toBe("");
  });

  it("بنية الفروع محفوظة وفاصل البراهين ثابت", () => {
    expect(SEP).toBe("␞");
    expect(questions).toHaveLength(20);
  });
});
