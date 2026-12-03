import { useMemo } from "react";
import katex from "katex";

interface MathProps {
  tex: string;
  display?: boolean;
  className?: string;
}

/** Renders a LaTeX expression with KaTeX. Always isolated LTR. */
export function Math({ tex, display = false, className = "" }: MathProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, {
        throwOnError: false,
        displayMode: display,
        strict: false,
        trust: false,
      });
    } catch {
      return "";
    }
  }, [tex, display]);

  if (display) {
    return (
      <div
        dir="ltr"
        className={`math-block ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }
  return (
    <span
      dir="ltr"
      className={`math ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/**
 * Renders Arabic text that may contain inline mathematics delimited by $...$.
 * The Arabic stays RTL while every expression remains LTR.
 */
export function Rich({ text, className = "" }: { text: string; className?: string }) {
  const parts = text.split(/\$([^$]+)\$/g);
  return (
    <span className={className}>
      {parts.map((p, i) =>
        i % 2 === 1 ? <Math key={i} tex={p} /> : <span key={i}>{p}</span>,
      )}
    </span>
  );
}
