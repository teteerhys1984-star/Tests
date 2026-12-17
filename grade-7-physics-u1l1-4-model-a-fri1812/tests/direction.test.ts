import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Rich } from "../src/components/Rich";

describe("mixed Arabic and physics notation direction", () => {
  it("declares the document Arabic and RTL, and isolates KaTeX as LTR", () => {
    const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
    const css = readFileSync(new URL("../src/index.css", import.meta.url), "utf8");
    expect(html).toMatch(/<html\s+lang="ar"\s+dir="rtl"/);
    expect(css).toMatch(/\.tex-iso\s*\{[^}]*direction:\s*ltr;[^}]*unicode-bidi:\s*isolate;/s);
  });

  it("keeps Arabic prose around an equation while emitting an isolated LTR formula and unit", () => {
    const markup = renderToStaticMarkup(createElement(Rich, {
      text: "احسب السرعة $v = \\frac{d}{t} = 20\\,\\text{m/s}$ ثم اكتب الوحدة الصحيحة.",
    }));
    expect(markup).toContain("احسب السرعة ");
    expect(markup).toContain("ثم اكتب الوحدة الصحيحة.");
    expect(markup).toMatch(/<span dir="ltr" class="tex-iso[^\"]*">/);
    expect(markup).toContain("m/s");
  });

  it("keeps calculation entry fields and scale values in explicit LTR contexts", () => {
    const inputs = readFileSync(new URL("../src/components/Inputs.tsx", import.meta.url), "utf8");
    const figures = readFileSync(new URL("../src/components/Figures.tsx", import.meta.url), "utf8");
    expect(inputs).toMatch(/className="math-input" dir="ltr"/);
    expect(inputs).toMatch(/className="palette-keys" dir="ltr"/);
    expect(figures).toMatch(/className="scale-badge" dir="ltr"/);
  });
});
