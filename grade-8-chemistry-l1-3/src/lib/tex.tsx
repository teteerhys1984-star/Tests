import { useMemo } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";

const MATH = /\$([^$]+)\$/g;

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/** Renders a KaTeX expression to HTML (never throws). */
export function texToHtml(src: string, displayMode = false): string {
  try {
    return katex.renderToString(src.trim(), {
      throwOnError: false,
      displayMode,
      strict: false,
      output: "html",
    });
  } catch {
    return `<span class="chem-tex">${escapeHtml(src)}</span>`;
  }
}

/**
 * Renders a mixed Arabic/scientific string.
 * Every $...$ segment becomes an isolated LTR KaTeX span so RTL text can never
 * flip the order of symbols, charges or numbers.
 */
export function renderMixed(src: string): string {
  let out = "";
  let last = 0;
  const re = new RegExp(MATH.source, "g");
  let m: RegExpExecArray | null;
  while ((m = re.exec(src)) !== null) {
    out += escapeHtml(src.slice(last, m.index));
    out += `<span class="chem-tex" dir="ltr" style="direction:ltr;unicode-bidi:isolate">${texToHtml(m[1])}</span>`;
    last = m.index + m[0].length;
  }
  out += escapeHtml(src.slice(last));
  return out;
}

export function Tex({
  children,
  className = "",
}: {
  children: string;
  className?: string;
}) {
  const html = useMemo(() => renderMixed(children), [children]);
  return (
    <span
      className={`tex-text ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/** A standalone (block) scientific expression, isolated LTR. */
export function TexBlock({
  tex,
  className = "",
}: {
  tex: string;
  className?: string;
}) {
  const html = useMemo(() => texToHtml(tex, true), [tex]);
  return (
    <div
      className={`chem-tex-block ${className}`}
      dir="ltr"
      style={{ direction: "ltr", unicodeBidi: "isolate" }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/** Best-effort plain-text form for the TXT report (no raw LaTeX is ever shown). */
export function texToPlain(src: string): string {
  return src
    // isotopes:  ^{12}_{6}C  →  [C-12]
    .replace(
      /\^\{(\d+)\}_\{(\d+)\}([A-Za-z]{1,2})/g,
      (_m, a, _z, el) => `[${el}-${a}]`,
    )
    .replace(/\\(rightarrow|longrightarrow|to)\s*/g, " \u2192 ")
    .replace(/\\times/g, "\u00d7")
    .replace(/\\cdot/g, "\u00b7")
    .replace(/\\pm/g, "\u00b1")
    .replace(/\\(,|;|:|!| |quad|qquad)/g, " ")
    .replace(/\\(mathrm|text|mathbf|textbf|operatorname)\s*\{/g, "")
    .replace(/\\[a-zA-Z]+/g, "")
    .replace(/[{}$^_]/g, "")
    .replace(/\\/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
