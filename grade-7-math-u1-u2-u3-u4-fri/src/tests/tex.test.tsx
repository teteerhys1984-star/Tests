import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { M, MathText, findInvalidTex } from "../components/MathText";
import { QUESTIONS } from "../data/questions";
import { FIGURE_META } from "../components/figures";

describe("حماية محددات LaTeX وKaTeX", () => {
  it("يكشف القوس المفتوح غير المغلق (انحدار المصدر في 6 فروع)", () => {
    const broken = String.raw`النقطة \(M`;
    const issues = findInvalidTex(broken);
    expect(issues).toHaveLength(1);
    expect(issues[0]).toContain("unbalanced");
    expect(findInvalidTex(String.raw`المساحة \(1\,\mathrm{cm}^2\)`)).toEqual([]);
  });

  it("يكشف \[ غير المغلق والأقواس المتقاطعة", () => {
    expect(findInvalidTex(String.raw`\[x+1`)).not.toEqual([]);
    expect(findInvalidTex(String.raw`\(x\[y\)z\]`)).not.toEqual([]);
    expect(findInvalidTex(String.raw`\[\frac{1}{2}\]`)).toEqual([]);
  });

  it("يكشف أوامر LaTeX العارية خارج المحددات (انحدار answerTex)", () => {
    const issues = findInvalidTex(String.raw`-\frac{1}{6}`);
    expect(issues.some((m) => m.includes("outside delimiters"))).toBe(true);
    expect(findInvalidTex(String.raw`\(-\frac{1}{6}\)`)).toEqual([]);
    expect(findInvalidTex("نص عربي صرف دون أوامر: 42 درجة")).toEqual([]);
  });

  it("يكشف صيغة KaTeX غير الصالحة داخل المحددات", () => {
    expect(findInvalidTex(String.raw`\(\frac{1}\)`)).not.toEqual([]);
    expect(findInvalidTex(String.raw`\(\unknowncmd{1}\)`)).not.toEqual([]);
  });

  it("كل نصوص البنك بعد التصحيح خالية من أخطاء المحددات وKaTeX", () => {
    const failures: string[] = [];
    const check = (where: string, value: string | undefined) => {
      if (!value) return;
      for (const issue of findInvalidTex(value)) failures.push(`${where}: ${issue}`);
    };
    for (const q of QUESTIONS) {
      check(`${q.id}.intro`, q.intro);
      for (const p of q.parts) {
        check(`${p.id}.prompt`, p.prompt);
        check(`${p.id}.answerTex`, p.answerTex);
        check(`${p.id}.explanation`, p.explanation);
        p.steps.forEach((s, i) => check(`${p.id}.step${i + 1}`, s));
        if (p.kind === "numeric") {
          check(`${p.id}.unitTex`, p.unitTex ? `\\(${p.unitTex}\\)` : undefined);
          p.partial?.forEach((rule) => check(`${p.id}.partial`, rule.reason));
        }
        if (p.kind === "mcq") p.options.forEach((o, i) => check(`${p.id}.opt${i}`, o));
        if (p.kind === "order") p.items.forEach((item) => check(`${p.id}.${item.id}`, `\\(${item.tex}\\)`));
      }
    }
    expect(failures).toEqual([]);
  });

  it("البيانات الوصفية للرسومات العشرة مكتملة", () => {
    expect(FIGURE_META).toHaveLength(10);
    for (const f of FIGURE_META) {
      expect(f.id).toBeTruthy();
      expect(f.title).toBeTruthy();
      expect(f.data).toBeTruthy();
    }
  });

  it("MathText يعرض الكسور عبر KaTeX ولا يترك LaTeX خامًا ظاهرًا", () => {
    const rich = String.raw`الناتج \(-\frac{21}{126}=-\frac{1}{6}\).`;
    const { container } = render(<MathText text={rich} />);
    expect(container.querySelector(".katex")).not.toBeNull();
    expect(container.querySelector(".katex-error")).toBeNull();
    expect(container.textContent).not.toContain(String.raw`\frac`);
    expect(container.textContent).not.toContain("…");
    const { container: m } = render(<M tex={String.raw`\widehat{A}=120^\circ`} />);
    expect(m.querySelector(".katex")).not.toBeNull();
  });
});
