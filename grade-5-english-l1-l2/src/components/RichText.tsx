import { Fragment } from "react";
import katex from "katex";

/**
 * Renders text with inline `$...$` KaTeX math segments (LTR isolated),
 * matching the source helper `R(s)` in `5th-Eng-L1-2/standalone/app.js`
 * (`<span class="m">` + `katex.renderToString(t, { throwOnError: false })`).
 */
export function RichText({ text }: { text: string }) {
  const parts = String(text).split(/(\$[^$]+\$)/g);
  return (
    <>
      {parts.map((seg, idx) => {
        if (seg.startsWith("$") && seg.endsWith("$") && seg.length > 2) {
          const latex = seg.slice(1, -1);
          const html = katex.renderToString(latex, { throwOnError: false });
          return (
            <span
              key={idx}
              className="m"
              dir="ltr"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }
        return <Fragment key={idx}>{seg}</Fragment>;
      })}
    </>
  );
}
