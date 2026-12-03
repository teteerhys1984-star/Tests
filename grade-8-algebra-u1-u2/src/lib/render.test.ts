import { describe, expect, it } from "vitest";
import katex from "katex";
import { ALL_ITEMS, QUESTIONS } from "../data/exam";

/** Extract every inline $...$ fragment from an Arabic solution/rule string. */
function inlineMath(s: string): string[] {
  return s
    .split(/\$([^$]+)\$/g)
    .filter((_, i) => i % 2 === 1);
}

function render(tex: string): string {
  return katex.renderToString(tex, { throwOnError: true, displayMode: false, strict: false });
}

describe("KaTeX rendering of the whole exam", () => {
  it("renders every prompt, option, key and solution without errors", () => {
    const texs: string[] = [];
    for (const q of QUESTIONS) {
      if (q.stem) texs.push(...inlineMath(q.stem));
      for (const sp of q.subparts) {
        if (sp.intro) texs.push(...inlineMath(sp.intro));
        for (const it of sp.items) {
          if (it.tex) texs.push(it.tex);
          if (it.correctTex) texs.push(it.correctTex);
          if (it.label) texs.push(...inlineMath(it.label));
          texs.push(...inlineMath(it.solution));
          texs.push(...inlineMath(it.rule));
          if (it.common) texs.push(...inlineMath(it.common));
          for (const o of it.options ?? []) if (o.tex) texs.push(o.tex);
          for (const l of it.left ?? []) texs.push(l.tex);
          for (const r of it.right ?? []) texs.push(r.tex);
        }
      }
    }
    expect(texs.length).toBeGreaterThan(150);
    for (const t of texs) {
      expect(() => render(t), t).not.toThrow();
      const html = render(t);
      expect(html, t).toContain("katex");
      expect(html, t).not.toContain("katex-error");
      // the visible (katex-html) portion must never contain raw LaTeX commands
      const visible = html.slice(html.indexOf("katex-html"));
      expect(visible, t).not.toContain("\\");
    }
  });

  it("keeps every inline-math delimiter balanced so nothing shows raw LaTeX", () => {
    const texts: string[] = [];
    for (const q of QUESTIONS) {
      if (q.stem) texts.push(q.stem);
      for (const sp of q.subparts) {
        if (sp.intro) texts.push(sp.intro);
        for (const it of sp.items) {
          texts.push(it.solution, it.rule);
          if (it.label) texts.push(it.label);
          if (it.common) texts.push(it.common);
        }
      }
    }
    for (const t of texts) {
      const dollars = (t.match(/\$/g) ?? []).length;
      expect(dollars % 2, t).toBe(0);
    }
  });

  it("renders nested fractions, exponents, roots and comparison symbols", () => {
    const nested = render("\\sqrt{\\frac{49}{64}}");
    expect(nested).toContain("sqrt");
    expect(nested).toContain("frac");
    expect(render("\\left(-\\frac{2}{5}\\right)^{-2}")).toContain("mord");
    expect(render("10^{-2}<10^{-1}<10^{0}<10^{3}")).toContain("rel");
    expect(render("a\\times10^{n}")).toContain("times");
  });

  it("keeps the blueprint intact after all edits", () => {
    expect(QUESTIONS).toHaveLength(10);
    const total = ALL_ITEMS.reduce((s, i) => s + i.points, 0);
    expect(total).toBe(100);
    for (const q of QUESTIONS) {
      const sum = q.subparts.reduce(
        (s, sp) => s + sp.items.reduce((t, i) => t + i.points, 0),
        0,
      );
      expect(sum).toBe(10);
      expect(q.subparts.length).toBeGreaterThanOrEqual(2);
      expect(q.subparts.length).toBeLessThanOrEqual(4);
    }
  });
});
